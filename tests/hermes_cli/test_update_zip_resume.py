"""Real HTTP range/resume regression for the existing Hermes ZIP update path.

No external services, production install, or game code/assets are involved.
"""
from __future__ import annotations

import hashlib
import http.server
import io
import json
from pathlib import Path
import re
import tempfile
import threading
import unittest
from unittest.mock import patch
import zipfile

from hermes_cli.update_cmd_zip import _archive_commit, _fetch_update_zip
from pm.downloader import Download, DownloadPaused, Source

MIB = 1024 * 1024
COMMIT = "1" * 40


def archive(fill: bytes) -> bytes:
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w", compression=zipfile.ZIP_STORED) as z:
        z.comment = COMMIT.encode("ascii")
        z.writestr("hermes-agent-main/payload.bin", fill * (5 * MIB))
    return stream.getvalue()


class RangeServer(http.server.ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, payload: bytes):
        super().__init__(("127.0.0.1", 0), RangeHandler)
        self.payload = payload
        self.etag = '"first"'
        self.ranged = True
        self.pause_gate = None
        self.ranges = []
        self.mutex = threading.Lock()


class RangeHandler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        server = self.server
        with server.mutex:
            data, etag = server.payload, server.etag
            requested = self.headers.get("Range")
            match = re.fullmatch(r"bytes=(\d+)-(\d+)", requested or "")
            ranged = bool(server.ranged and match and self.headers.get("If-Range", etag) == etag)
            if ranged:
                start, end = int(match[1]), int(match[2]) + 1
                if end > len(data) or start >= end:
                    self.send_error(416)
                    return
                if (start, end) != (0, 1):
                    server.ranges.append((start, end))
                gate = server.pause_gate
            else:
                start, end, gate = 0, len(data), None
        self.send_response(206 if ranged else 200)
        self.send_header("Content-Length", str(end - start))
        self.send_header("ETag", etag)
        if ranged:
            self.send_header("Content-Range", f"bytes {start}-{end-1}/{len(data)}")
        self.end_headers()
        try:
            for position in range(start, end, MIB):
                self.wfile.write(data[position:min(position + MIB, end)])
                self.wfile.flush()
                if gate is not None and end - start > MIB:
                    gate.wait(3)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass


class ZipDownloadResumeTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.partials = self.root / "partials"
        self.server = RangeServer(archive(b"A"))
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.thread.join, 5)
        self.addCleanup(self.server.shutdown)
        self.url = f"http://127.0.0.1:{self.server.server_port}/update.zip"
        self.dest = self.root / "update.zip"
        self.patches = patch("pm.paths.partials_root", return_value=self.partials)
        self.patches.start()
        self.addCleanup(self.patches.stop)

    def seed_partial(self):
        gate = threading.Event()
        self.server.pause_gate = gate
        job = Download([Source(self.url, self.dest)], connections=1, partials_dir=self.partials)

        def progress(done, total, _ranges):
            if 0 < done < total:
                job.pause()
                gate.set()

        try:
            with self.assertRaises(DownloadPaused):
                job.run(progress)
        finally:
            gate.set()
            self.server.pause_gate = None

        self.assertFalse(self.dest.exists())
        key = hashlib.sha256(self.url.encode()).hexdigest()
        record = json.loads((self.partials / f"{key}.ranges").read_text(encoding="utf-8"))
        durable = sum(end - start for start, end in record["ranges"])
        self.assertGreater(durable, 0)
        self.assertLess(durable, len(self.server.payload))
        with self.server.mutex:
            self.server.ranges.clear()
        return record["ranges"], durable

    def test_resume_reuses_durable_bytes(self):
        covered, durable = self.seed_partial()
        _fetch_update_zip(self.url, str(self.dest))
        self.assertEqual(self.dest.read_bytes(), self.server.payload)
        self.assertEqual(_archive_commit(str(self.dest)), COMMIT)
        requested = self.server.ranges
        self.assertEqual(sum(end - start for start, end in requested), len(self.server.payload) - durable)
        for start, end in requested:
            for old_start, old_end in covered:
                self.assertFalse(start < old_end and old_start < end)
        print(f"RESUME_REUSED_BYTES={durable}; TRANSFERRED_BYTES={len(self.server.payload)-durable}; TOTAL={len(self.server.payload)}")

    def test_new_etag_restarts_instead_of_mixing_versions(self):
        self.seed_partial()
        with self.server.mutex:
            self.server.etag = '"second"'
            self.server.payload = archive(b"B")
        _fetch_update_zip(self.url, str(self.dest))
        self.assertEqual(self.dest.read_bytes(), self.server.payload)
        self.assertEqual(sum(end - start for start, end in self.server.ranges), len(self.server.payload))
        print("ETAG_CHANGE_RESTART=PASS")

    def test_no_range_uses_full_download(self):
        self.server.ranged = False
        _fetch_update_zip(self.url, str(self.dest))
        self.assertEqual(self.dest.read_bytes(), self.server.payload)
        self.assertEqual(self.server.ranges, [])
        print("NO_RANGE_FULL_DOWNLOAD=PASS")

    def test_transport_refusal_preserves_existing_destination(self):
        self.dest.write_bytes(b"existing")
        with self.assertRaises(ValueError):
            _fetch_update_zip("http://example.invalid/update.zip", str(self.dest))
        self.assertEqual(self.dest.read_bytes(), b"existing")
        print("TRANSPORT_REFUSAL_PRESERVES_DEST=PASS")

    def test_local_archive_fixture_still_supported(self):
        source = self.root / "source.zip"
        source.write_bytes(self.server.payload)
        _fetch_update_zip(source.as_uri(), str(self.dest))
        self.assertEqual(self.dest.read_bytes(), source.read_bytes())
        self.assertEqual(_archive_commit(str(self.dest)), COMMIT)


if __name__ == "__main__":
    unittest.main(verbosity=2)

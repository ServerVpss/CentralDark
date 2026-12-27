#!/usr/bin/env python3
"""Rebuild the locally verified OmniRoute 3.8.55 health-annotation image.

No pull, deployment, credentials, or production data. Requires the exact base
image to have been loaded by the existing EasyPanel image acquisition workflow.
"""
from __future__ import annotations

import argparse
import gzip
import io
import json
import hashlib
import os
from pathlib import Path
import subprocess
import tarfile
from threading import Timer
from tempfile import TemporaryDirectory
from uuid import uuid4

BASE_DIGEST = "cf580ab2d06161e1b5ab56fc16474344a6fb6c3dac336c7483052ca95fcaded6"
BASE = "cheaperinference/omniroute@sha256:" + BASE_DIGEST
TAG = "centraldark/omniroute:3.8.55-health-read-cd-20261227-01"
CHUNK = "/app/.build/next/server/chunks/2990.js"
BASE_SHA = "5651be9788e44311ae1b35bca178a024b94383b8303ad7b41d73db367f697bbc"
PATCH_SHA = "d6fa1ea91265d4aa1a5aae0bdaf2f858ff0704f485ad15152dbc75c852a95a27"
KNOWN_OVERLAY = "sha256:443f3e1a8db8c7835d4caed1033018935d58f125ffa7f4c2bc8543f41d49d969"
OVERLAY_LIMIT = 4 * 1024 * 1024
PARENT_DIRS = ("app", "app/.build", "app/.build/next", "app/.build/next/server",
               "app/.build/next/server/chunks")
NEEDLE = (b'registerTool("omniroute_get_health",{description:"Returns OmniRoute health status '
          b'including uptime, memory, circuit breakers, rate limits, and cache stats",inputSchema:l.nu}')
PATCHED = NEEDLE[:-1] + b',annotations:{readOnlyHint:true,destructiveHint:false}}'

def sha(data):
    return hashlib.sha256(data).hexdigest()

def patch(data):
    if sha(data) != BASE_SHA or data.count(NEEDLE) != 1:
        raise RuntimeError("Base chunk provenance/needle mismatch; stop, do not patch another build")
    result = data.replace(NEEDLE, PATCHED, 1)
    if sha(result) != PATCH_SHA or result.replace(PATCHED, NEEDLE, 1) != data:
        raise RuntimeError("Patched chunk integrity mismatch")
    return result

def docker(args, *, timeout=30, input_data=None, capture=True, env=None):
    return subprocess.run(["docker", *args], input=input_data, check=True, timeout=timeout,
                          stdout=subprocess.PIPE if capture else None,
                          stderr=subprocess.PIPE if capture else None, env=env)

def image_metadata(image):
    # Image config is compared in memory; never print environment or metadata values.
    return json.loads(docker(["image", "inspect", image]).stdout)[0]

def validate_image_metadata(base, candidate):
    if base["Id"] != "sha256:" + BASE_DIGEST:
        raise RuntimeError("Exact base image is not loaded")
    base_layers = base["RootFS"]["Layers"]
    candidate_layers = candidate["RootFS"]["Layers"]
    if (base["RootFS"]["Type"] != "layers" or candidate["RootFS"]["Type"] != "layers"
            or candidate_layers[:-1] != base_layers or len(candidate_layers) != len(base_layers) + 1
            or any(candidate.get(key) != base.get(key)
                   for key in ("Config", "Architecture", "Os", "Variant"))):
        raise RuntimeError("Derived image provenance/config differs from exact base")
    return candidate_layers[-1]

def validate_overlay(data, expected):
    if sha(data) != expected.removeprefix("sha256:"):
        raise RuntimeError("Overlay digest mismatch")
    observed = set()
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:") as archive:
        for member in archive:
            name = member.name.rstrip("/")
            if name in observed or member.pax_headers or member.uid != 1000 or member.gid != 1000:
                raise RuntimeError("Unexpected overlay metadata")
            observed.add(name)
            if name in PARENT_DIRS:
                if not member.isdir() or member.mode != 0o755 or member.size != 0:
                    raise RuntimeError("Unexpected overlay directory")
            elif name == CHUNK.lstrip("/"):
                if not member.isfile() or member.mode != 0o664 or member.size > OVERLAY_LIMIT:
                    raise RuntimeError("Unexpected overlay chunk")
                if sha(archive.extractfile(member).read()) != PATCH_SHA:
                    raise RuntimeError("Overlay chunk digest mismatch")
            else:
                raise RuntimeError("Unexpected overlay path")
    if observed != {*PARENT_DIRS, CHUNK.lstrip("/")}:
        raise RuntimeError("Incomplete overlay")

def verify_overlay_from_image(image, expected):
    # Stream the saved image; never persist an archive or print its config. The
    # known layer is small. A new build may have different archive timestamps.
    proc = subprocess.Popen(["docker", "image", "save", image], stdout=subprocess.PIPE,
                            stderr=subprocess.DEVNULL)
    timer = Timer(180, proc.kill)
    timer.start()
    found = False
    try:
        with tarfile.open(fileobj=proc.stdout, mode="r|*") as outer:
            for member in outer:
                if not member.isfile() or not 0 < member.size <= OVERLAY_LIMIT:
                    continue
                data = outer.extractfile(member).read()
                if data.startswith(b"\x1f\x8b"):
                    try:
                        data = gzip.GzipFile(fileobj=io.BytesIO(data)).read(OVERLAY_LIMIT + 1)
                    except (OSError, EOFError):
                        continue
                if len(data) <= OVERLAY_LIMIT and sha(data) == expected.removeprefix("sha256:"):
                    validate_overlay(data, expected)
                    found = True
                    break
        if not found:
            raise RuntimeError("Could not verify the new overlay; do not deploy")
    finally:
        timer.cancel()
        proc.stdout.close()
        if proc.poll() is None:
            proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait(timeout=10)

def verify_image(base, image, destination):
    candidate = image_metadata(image)
    overlay = validate_image_metadata(base, candidate)
    if overlay != KNOWN_OVERLAY:
        verify_overlay_from_image(candidate["Id"], overlay)
    if sha(extract(candidate["Id"], destination)) != PATCH_SHA:
        raise RuntimeError("Derived image chunk mismatch; do not deploy")
    return candidate["Id"]

def extract(image, destination):
    # Never start this disposable container. Image has no declared volumes.
    cid = docker(["create","--pull=never","--network","none","--read-only",
                  "--name","cd-omni-health-extract-"+uuid4().hex,
                  "--entrypoint","/bin/true",image]).stdout.decode().strip()
    try:
        docker(["cp",cid+":"+CHUNK,str(destination)],timeout=30)
        return destination.read_bytes()
    finally:
        docker(["rm",cid],timeout=30)

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--verify-source",type=Path,help="Verify transformation against an existing base chunk; no Docker")
    ap.add_argument("--build",action="store_true",help="Build a local derived image only when verified tag is absent")
    args=ap.parse_args()
    if args.verify_source:
        assert sha(patch(args.verify_source.read_bytes())) == PATCH_SHA
        print("SOURCE_PATCH_VERIFIED", PATCH_SHA)
        return
    base = image_metadata(BASE)
    if base["Id"] != "sha256:"+BASE_DIGEST:
        raise RuntimeError("Exact base image is not loaded")
    with TemporaryDirectory(prefix="cd-omni-health-build-") as tmp:
        root=Path(tmp)
        output=patch(extract(BASE,root/"2990.base.js"))
        try:
            existing=image_metadata(TAG)
        except subprocess.CalledProcessError:
            existing=None
        if existing is not None:
            verified=verify_image(base,TAG,root/"2990.verify.js")
            print("EXISTING_IMAGE_VERIFIED",verified,PATCH_SHA)
            return
        if not args.build:
            raise RuntimeError("Verified image absent; pass --build within the authorized isolated build scope")
        (root/"2990.candidate.js").write_bytes(output)
        (root/"2990.candidate.js").chmod(0o664)
        (root/"Dockerfile").write_text(
            f"FROM {BASE}\nCOPY --chown=node:node 2990.candidate.js {CHUNK}\n",
            encoding="utf-8")
        # Syntax only, disconnected container, no production mounts.
        docker(["run","--rm","--pull=never","--network","none","--read-only",
                "--memory","128m","--cpus","0.5","--pids-limit","32",
                "--cap-drop","ALL","--security-opt","no-new-privileges",
                "-i","--entrypoint","node",BASE,"--check","-"],input_data=output)
        docker(["build","--pull=false","--network","none","-t",TAG,str(root)],
               timeout=180,capture=False,env={**os.environ,"DOCKER_BUILDKIT":"0"})
        built=verify_image(base,TAG,root/"2990.verify.js")
        print("LOCAL_IMAGE_VERIFIED",built,PATCH_SHA)

if __name__ == "__main__":
    main()

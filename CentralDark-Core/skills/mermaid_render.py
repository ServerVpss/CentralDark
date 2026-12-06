#!/usr/bin/env python3
"""Renderizador da Casa: reutiliza pretty-mermaid, mmdc e Kroki autorizado.

--install-deps prepara as dependências travadas no package-lock.json.
--allow-external autoriza envio da fonte ao Kroki; nunca usar por padrão.
A saída validada substitui o destino apenas após sucesso.
"""
import argparse
import os
from pathlib import Path
import shutil
import re
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET

SKILL_DIR = Path(__file__).resolve().parent
PRETTY_SKILL = SKILL_DIR / "pretty-mermaid"


def run(cmd, cwd=None, timeout=90):
    try:
        return subprocess.run(cmd, cwd=cwd, timeout=timeout,
                              capture_output=True).returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        return False


def pretty_ready():
    return (shutil.which("node") is not None
            and all((PRETTY_SKILL / "node_modules" / p / "package.json").is_file()
                    for p in ("beautiful-mermaid", "@resvg/resvg-js")))


def install_deps():
    if pretty_ready():
        return True
    npm = shutil.which("npm.cmd") if os.name == "nt" else shutil.which("npm")
    if not npm or not (PRETTY_SKILL / "package-lock.json").is_file():
        return False
    return (run([npm, "ci", "--ignore-scripts", "--no-audit", "--no-fund"],
                cwd=PRETTY_SKILL, timeout=180) and pretty_ready())


def valid_output(path, fmt):
    try:
        if fmt == "svg":
            root = ET.parse(path).getroot()
            return root.tag in ("svg", "{http://www.w3.org/2000/svg}svg") and len(root) > 0
        if fmt == "png":
            data = path.read_bytes()
            return (len(data) >= 33 and data[:8] == b"\x89PNG\r\n\x1a\n"
                    and data[12:16] == b"IHDR"
                    and int.from_bytes(data[16:20], "big") > 0
                    and int.from_bytes(data[20:24], "big") > 0)
        return bool(path.read_text(encoding="utf-8").strip())
    except (OSError, ValueError, ET.ParseError):
        return False


def render_pretty(source, target, fmt, theme, width):
    if not pretty_ready():
        return False
    # beautiful-mermaid accepts the graph body, not Mermaid YAML frontmatter.
    # Only adapt the title-only header; configs and other metadata require mmdc.
    raw = source.read_text(encoding="utf-8-sig")
    if raw.startswith("---\n"):
        match = re.match(r"\A---\n(title:[^\n]+)\n---\n+", raw)
        if not match:
            return False
        normalized = target.parent / "pretty-input.mmd"
        normalized.write_text(raw[match.end():], encoding="utf-8")
        source = normalized
    cmd = ["node", "scripts/render.mjs", "--input", str(source),
           "--output", str(target), "--theme", theme,
           "--format", "ascii" if fmt == "txt" else fmt,
           "--node-spacing", "48", "--layer-spacing", "65", "--padding", "65"]
    if os.name == "nt":
        cmd += ["--font", "Arial"]
    if fmt == "txt":
        cmd += ["--color-mode", "none"]
    elif fmt == "png":
        cmd += ["--width", str(width)]
    return run(cmd, cwd=PRETTY_SKILL) and valid_output(target, fmt)


def render_mmdc(source, target, fmt, width):
    cli = shutil.which("mmdc")
    return bool(cli and fmt in ("svg", "png")
                and run([cli, "-i", str(source), "-o", str(target), "-w", str(width)])
                and valid_output(target, fmt))


def render_kroki(source, target, fmt):
    curl = shutil.which("curl")
    return bool(curl and fmt in ("svg", "png")
                and run([curl, "--fail", "--silent", "--show-error", "--max-time", "45",
                         "-H", "Content-Type: text/plain", "--data-binary",
                         "@" + str(source), "-o", str(target),
                         "https://kroki.io/mermaid/" + fmt])
                and valid_output(target, fmt))


def render(source, destination, fmt, theme, allow_external=False, width=2400):
    # Temporary output in the destination filesystem; never replace a valid
    # existing export with a failed response or a stale file.
    with tempfile.TemporaryDirectory(prefix=".mermaid-", dir=destination.parent) as d:
        target = Path(d) / ("diagram." + fmt)
        routes = [("pretty-mermaid", lambda: render_pretty(source, target, fmt, theme, width)),
                  ("mmdc", lambda: render_mmdc(source, target, fmt, width))]
        if allow_external:
            routes.append(("kroki", lambda: render_kroki(source, target, fmt)))
        for name, attempt in routes:
            target.unlink(missing_ok=True)
            if attempt() and valid_output(target, fmt):
                os.replace(target, destination)
                return name
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mmd")
    ap.add_argument("--svg")
    ap.add_argument("--png")
    ap.add_argument("--ascii")
    ap.add_argument("--theme", default="tokyo-night")
    ap.add_argument("--width", type=int, default=2400, help="largura PNG local (100-10000)")
    ap.add_argument("--install-deps", action="store_true",
                    help="preparar dependências locais pelo lockfile existente")
    ap.add_argument("--allow-external", action="store_true",
                    help="autorizar envio da fonte ao serviço externo Kroki")
    args = ap.parse_args()
    if not 100 <= args.width <= 10000:
        ap.error("width deve estar entre 100 e 10000")
    source = Path(args.mmd).resolve()
    if not source.is_file():
        ap.error("fonte Mermaid inexistente")
    if args.install_deps and not install_deps():
        print("DEPENDENCIAS_LOCAIS_INDISPONIVEIS", file=sys.stderr)
    targets = [(p, f) for p, f in ((args.svg, "svg"), (args.png, "png"),
                                   (args.ascii, "txt")) if p]
    if not targets:
        targets = [("out.svg", "svg")]
    for p, fmt in targets:
        destination = Path(p).resolve()
        if destination == source:
            ap.error("destino nao pode sobrescrever a fonte")
        engine = render(source, destination, fmt, args.theme, args.allow_external, args.width)
        if not engine:
            print("RENDER_FAILED: " + str(destination), file=sys.stderr)
            return 1
        print(f"OK: {destination} ({fmt}) engine={engine}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

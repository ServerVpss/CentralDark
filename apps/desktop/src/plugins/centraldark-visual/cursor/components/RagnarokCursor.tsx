import "./RagnarokCursor.css";

import { useEffect, useRef, useState } from "react";

import { useViewedInterval } from "@hermes/plugin-sdk";

import { useNativeVisualRest } from "../../native-visual-rest";
import arrow0 from "../assets/ragnarok-cursor/frame-0.png";
import arrow1 from "../assets/ragnarok-cursor/frame-1.png";
import arrow2 from "../assets/ragnarok-cursor/frame-2.png";
import arrow3 from "../assets/ragnarok-cursor/frame-3.png";
import arrow4 from "../assets/ragnarok-cursor/frame-4.png";
import arrow5 from "../assets/ragnarok-cursor/frame-5.png";
import hand13 from "../assets/ragnarok-cursor/hand-frame-13.png";
import hand14 from "../assets/ragnarok-cursor/hand-frame-14.png";

const arrowFrames = [arrow0, arrow1, arrow2, arrow3, arrow4, arrow5, arrow0, arrow0, arrow0, arrow0, arrow0];
const handFrames = [hand13, hand14, hand14];
const SOURCE_SIZE = 60;
const CURSOR_SIZE = 32;

// Preserve the proven pixel-art crop and hotspot, and use one native 32px
// cursor everywhere. Chromium rejects larger cursors crossing viewport edges.
async function cursorBitmap(url: string): Promise<string> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SOURCE_SIZE;
  const context = canvas.getContext("2d");
  if (!context) {throw new Error("cursor canvas unavailable");}
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0, SOURCE_SIZE, SOURCE_SIZE);
  const hand = handFrames.includes(url);
  const compact = document.createElement("canvas");
  compact.width = compact.height = CURSOR_SIZE;
  const compactContext = compact.getContext("2d");
  if (!compactContext) {throw new Error("cursor bitmap canvas unavailable");}
  compactContext.imageSmoothingEnabled = false;
  const side = hand ? 32 : 40;
  compactContext.drawImage(canvas, 0, 0, side, side, 0, 0, CURSOR_SIZE, CURSOR_SIZE);
  const data = compact.toDataURL("image/png");
  const check = new Image();
  check.src = data;
  await check.decode();
  return 'url("' + data + '") 0 0, ' + (hand ? "pointer" : "default");
}

export function RagnarokCursor({ scope = ".agent-native-shell" }: { scope?: string } = {}) {
  const resting = useNativeVisualRest();
  const tickRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);
  useViewedInterval(() => tickRef.current?.(), 50, ready && !resting);
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>(scope);
    if (!shell) {return;}
    let disposed = false;
    setReady(false);
    let lastArrow = "";
    let lastHand = "";
    const unique = [...new Set([...arrowFrames, ...handFrames])];
    void Promise.all(unique.map(async (url) => [url, await cursorBitmap(url)] as const)).then((entries) => {
      if (disposed) {return;}
      const cursors = new Map(entries);
      const started = performance.now();
      function tick() {
        const elapsed = Math.max(0, performance.now() - started);
        const arrow = cursors.get(arrowFrames[Math.floor(elapsed / 100) % arrowFrames.length])!;
        const hand = cursors.get(handFrames[Math.floor(elapsed / 200) % handFrames.length])!;
        if (arrow !== lastArrow) {
          shell!.style.setProperty("--cd-ragnarok-arrow", arrow);
          lastArrow = arrow;
        }
        if (hand !== lastHand) {
          shell!.style.setProperty("--cd-ragnarok-hand", hand);
          lastHand = hand;
        }
      }
      tick();
      shell.classList.add("cd-ragnarok-ready");
      tickRef.current = tick;
      setReady(true);
    }).catch(() => { /* Keep the browser's cursor if any original frame fails. */ });
    return () => {
      disposed = true;
      tickRef.current = null;
      shell.classList.remove("cd-ragnarok-ready");
      shell.style.removeProperty("--cd-ragnarok-arrow");
      shell.style.removeProperty("--cd-ragnarok-hand");
    };
  }, [scope]);
  return null;
}
import { useEffect } from "react";
import arrow0 from "../assets/ragnarok-cursor/frame-0.png";
import arrow1 from "../assets/ragnarok-cursor/frame-1.png";
import arrow2 from "../assets/ragnarok-cursor/frame-2.png";
import arrow3 from "../assets/ragnarok-cursor/frame-3.png";
import arrow4 from "../assets/ragnarok-cursor/frame-4.png";
import arrow5 from "../assets/ragnarok-cursor/frame-5.png";
import hand13 from "../assets/ragnarok-cursor/hand-frame-13.png";
import hand14 from "../assets/ragnarok-cursor/hand-frame-14.png";
import "./RagnarokCursor.css";

const arrowFrames = [arrow0, arrow1, arrow2, arrow3, arrow4, arrow5, arrow0, arrow0, arrow0, arrow0, arrow0];
const handFrames = [hand13, hand14, hand14];
const CURSOR_SIZE = 60;

// Preserve original sprite and hotspot; give Chromium an actual cursor bitmap.
// No synthetic pointer over the UI and no system-wide cursor mutation.
async function cursorBitmap(url: string): Promise<string> {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = CURSOR_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("cursor canvas unavailable");
  context.imageSmoothingEnabled = false;
  context.drawImage(image, 0, 0, CURSOR_SIZE, CURSOR_SIZE);
  const data = canvas.toDataURL("image/png");
  const check = new Image();
  check.src = data;
  await check.decode();
  return 'url("' + data + '") 0 0, default';
}

export function RagnarokCursor() {
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>(".agent-native-shell");
    if (!shell) return;
    let disposed = false;
    let timer = 0;
    let lastArrow = "";
    let lastHand = "";
    const unique = [...new Set([...arrowFrames, ...handFrames])];
    void Promise.all(unique.map(async (url) => [url, await cursorBitmap(url)] as const)).then((entries) => {
      if (disposed) return;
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
      timer = window.setInterval(tick, 50);
    }).catch(() => { /* Keep the browser's cursor if any original frame fails. */ });
    return () => {
      disposed = true;
      window.clearInterval(timer);
      shell.classList.remove("cd-ragnarok-ready");
      shell.style.removeProperty("--cd-ragnarok-arrow");
      shell.style.removeProperty("--cd-ragnarok-hand");
    };
  }, []);
  return null;
}
"use client";

import { useEffect, useRef } from "react";
import { activatedWithin, burstEvent, feedback, noteActivation, type BurstDetail } from "@/lib/feedback";

/**
 * The living background (slow motes in the area colours) and the burst layer
 * that celebrations draw on. One animation loop for both; it idles at ~30fps,
 * runs at full rate only while a burst is in flight, and stops when the tab is
 * hidden or the user prefers reduced motion. See docs/design-system.md §7.
 */

type Mote = { x: number; y: number; r: number; vx: number; vy: number; phase: number; color: number };
type Bit = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  spin: number;
  angle: number;
  shape: "dot" | "strip";
};

const areaVars = ["--c-routine", "--c-task", "--c-food", "--c-train", "--c-body", "--c-gold"];
const confettiVars = ["--c-routine", "--c-task", "--c-food", "--c-train", "--c-body", "--c-gold", "--c-health"];

function readColors(names: string[]) {
  const style = getComputedStyle(document.documentElement);
  return names.map((name) => style.getPropertyValue(name).trim() || "#6c4df5");
}

export function Ambient() {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    if (!back || !front) return;
    const bctx = back.getContext("2d");
    const fctx = front.getContext("2d");
    if (!bctx || !fctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let colors = readColors(areaVars);
    let dark = document.documentElement.dataset.theme === "dark";
    let motes: Mote[] = [];
    let bits: Bit[] = [];
    let hadBits = false;
    let lastInput = performance.now();
    let seededWidth = 0;
    let seededHeight = 0;
    let last = 0;
    let running = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      for (const canvas of [back, front] as HTMLCanvasElement[]) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }
      bctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Mobile URL bars resize the viewport while scrolling: keep the motes then.
      if (seededWidth === width && Math.abs(seededHeight - height) < 150 && motes.length) {
        drawBack(0);
        return;
      }
      seededWidth = width;
      seededHeight = height;
      const count = Math.round(Math.min(42, Math.max(18, (width * height) / 26000)));
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.2 + Math.random() * 3.2,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -0.08 - Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        color: Math.floor(Math.random() * areaVars.length),
      }));
      drawBack(0);
    }

    function drawBack(time: number) {
      bctx!.clearRect(0, 0, width, height);
      const alpha = dark ? 0.28 : 0.2;
      for (const mote of motes) {
        const sway = Math.sin(time / 2600 + mote.phase) * 0.25;
        mote.x += mote.vx + sway * 0.2;
        mote.y += mote.vy;
        if (mote.y < -10) {
          mote.y = height + 10;
          mote.x = Math.random() * width;
        }
        if (mote.x < -10) mote.x = width + 10;
        if (mote.x > width + 10) mote.x = -10;
        const twinkle = 0.65 + Math.sin(time / 1400 + mote.phase) * 0.35;
        bctx!.globalAlpha = alpha * twinkle;
        bctx!.fillStyle = colors[mote.color] ?? "#6c4df5";
        bctx!.beginPath();
        bctx!.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
        bctx!.fill();
      }
      bctx!.globalAlpha = 1;
    }

    function drawFront(dt: number) {
      fctx!.clearRect(0, 0, width, height);
      const step = dt / 16.7;
      bits = bits.filter((bit) => bit.life < bit.max);
      for (const bit of bits) {
        bit.life += dt;
        bit.vy += (bit.shape === "strip" ? 0.16 : 0.12) * step;
        bit.vx *= bit.shape === "strip" ? 0.985 : 0.95;
        bit.vy *= bit.shape === "strip" ? 0.99 : 0.95;
        bit.x += bit.vx * step;
        bit.y += bit.vy * step;
        bit.angle += bit.spin * step;
        const fade = 1 - bit.life / bit.max;
        fctx!.globalAlpha = Math.max(0, Math.min(1, fade * 1.6));
        fctx!.fillStyle = bit.color;
        if (bit.shape === "dot") {
          fctx!.beginPath();
          fctx!.arc(bit.x, bit.y, bit.size * (0.4 + fade * 0.6), 0, Math.PI * 2);
          fctx!.fill();
        } else {
          fctx!.save();
          fctx!.translate(bit.x, bit.y);
          fctx!.rotate(bit.angle);
          fctx!.scale(1, Math.cos(bit.angle * 1.7));
          fctx!.fillRect(-bit.size / 2, -bit.size / 4, bit.size, bit.size / 2);
          fctx!.restore();
        }
      }
      fctx!.globalAlpha = 1;
    }

    function loop(time: number) {
      if (!running) return;
      const dt = last ? time - last : 16.7;
      const busy = bits.length > 0 || hadBits;
      // Idle background runs at ~15fps; bursts get every frame.
      if (busy || dt >= 66) {
        last = time;
        if (!reduce.matches) drawBack(time);
        if (busy) {
          drawFront(Math.min(dt, 48));
          hadBits = bits.length > 0;
        }
      }
      // Stop when motion is reduced, or after 20s with no input (battery);
      // the next pointer, scroll or key wakes it.
      if ((reduce.matches || time - lastInput > 20000) && !bits.length && !hadBits) {
        running = false;
        return;
      }
      requestAnimationFrame(loop);
    }

    function start() {
      if (running || document.hidden) return;
      if (reduce.matches && bits.length === 0) {
        drawBack(0);
        return;
      }
      running = true;
      last = 0;
      requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
    }

    function onBurst(event: Event) {
      const detail = (event as CustomEvent<BurstDetail>).detail;
      if (!detail) return;
      const palette = detail.spread === "confetti" ? readColors(confettiVars) : [detail.color];
      for (let i = 0; i < detail.count; i += 1) {
        if (detail.spread === "confetti") {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
          const speed = 9 + Math.random() * 9;
          bits.push({
            x: detail.x + (Math.random() - 0.5) * 60,
            y: detail.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            max: 1500 + Math.random() * 900,
            size: 7 + Math.random() * 6,
            color: palette[i % palette.length] ?? detail.color,
            spin: (Math.random() - 0.5) * 0.4,
            angle: Math.random() * Math.PI,
            shape: "strip",
          });
        } else {
          const angle = (i / detail.count) * Math.PI * 2 + Math.random() * 0.4;
          const speed = 2.6 + Math.random() * 3.2;
          bits.push({
            x: detail.x,
            y: detail.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1,
            life: 0,
            max: 520 + Math.random() * 320,
            size: 2 + Math.random() * 2.6,
            color: palette[0] ?? detail.color,
            spin: 0,
            angle: 0,
            shape: "dot",
          });
        }
      }
      if (!running) {
        running = true;
        last = 0;
        requestAnimationFrame(loop);
      }
    }

    function onTheme() {
      dark = document.documentElement.dataset.theme === "dark";
      colors = readColors(areaVars);
      if (!running) drawBack(0);
    }
    function onInput() {
      lastInput = performance.now();
      if (!running) start();
    }
    function onVisibility() {
      if (document.hidden) stop();
      else {
        lastInput = performance.now();
        start();
      }
    }
    function onReduce() {
      stop();
      start();
    }

    resize();
    start();
    window.addEventListener("resize", resize);
    window.addEventListener(burstEvent, onBurst);
    window.addEventListener("pointerdown", onInput, { passive: true });
    window.addEventListener("scroll", onInput, { passive: true });
    window.addEventListener("keydown", onInput, { passive: true });
    window.addEventListener("routine-theme-change", onTheme);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", onReduce);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      window.removeEventListener(burstEvent, onBurst);
      window.removeEventListener("pointerdown", onInput);
      window.removeEventListener("scroll", onInput);
      window.removeEventListener("keydown", onInput);
      window.removeEventListener("routine-theme-change", onTheme);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onReduce);
    };
  }, []);

  useGlobalFeedback();

  return (
    <>
      <canvas ref={backRef} className="ambient-canvas" aria-hidden="true" />
      <canvas ref={frontRef} className="burst-canvas" aria-hidden="true" />
    </>
  );
}

const tickSelector = ".nav-tab, .segmented button, .chip-toggle, .day-chip, .switch, .sub-nav a, .auth-language button";

/** App-wide responses that need no wiring per screen: tap haptics, selection ticks, error buzz. */
function useGlobalFeedback() {
  useEffect(() => {
    // `click` only fires on a real activation, so scrolling over a button never ticks.
    function onClick(event: MouseEvent) {
      noteActivation();
      const target = event.target instanceof Element ? event.target : null;
      const control = target?.closest("button, a, summary, [role='button']");
      if (!control || (control as HTMLButtonElement).disabled) return;
      if (control.matches(tickSelector)) feedback("select");
      else feedback("tap");
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Enter" || event.key === " ") noteActivation();
    }

    // A field or error notice turning invalid answers with a buzz; the CSS shakes it.
    // Only right after the person did something: leaving a field (blur validation)
    // or a background refresh failing stays silent.
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        const node = record.target;
        if (
          record.type === "attributes" &&
          node instanceof Element &&
          node.getAttribute("aria-invalid") === "true" &&
          record.oldValue !== "true" &&
          activatedWithin(500)
        ) {
          feedback("error");
          return;
        }
        if (record.type === "childList") {
          for (const added of record.addedNodes) {
            if (added instanceof Element && added.matches('[role="alert"].notice') && activatedWithin(4000)) {
              feedback("error");
              return;
            }
          }
        }
      }
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-invalid"],
      attributeOldValue: true,
    });
    document.addEventListener("click", onClick, { capture: true, passive: true });
    document.addEventListener("keydown", onKeyDown, { capture: true, passive: true });
    return () => {
      observer.disconnect();
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("keydown", onKeyDown, { capture: true });
    };
  }, []);
}

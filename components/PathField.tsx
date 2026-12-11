"use client";

import { useEffect, useRef } from "react";

/**
 * Decorative hero background: a bundle of simulated mean-reverting paths
 * drifting slowly right-to-left. Purely illustrative — no real data.
 * Seeded from the clock, so every visit draws a different bundle.
 */

const STEP = 7; // px between samples
const SPEED = 13; // px per second
const COUNT = 36;

// The highlighted path is steadier than the rest and is drawn with a gentle
// upward tilt, so it rarely slopes down on screen. LEAD_RISE is its average
// rise across the visible span, in the same units as the paths themselves.
const LEAD_RISE = 0.25;
const LEAD_BETA = 0.4;
const LEAD_THETA = 0.06;
const LEAD_SIGMA = 0.002;

type Path = {
  mu: number; // long-run level, in units of half the canvas height
  beta: number; // loading on the shared factor
  x: number;
  v: number;
  theta: number;
  sigma: number;
  alpha: number;
  width: number;
  lead: boolean;
  buf: Float32Array;
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function PathField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rand = mulberry32(Date.now());
    const gauss = () => {
      const u = Math.max(rand(), 1e-9);
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
    };

    let width = 0;
    let height = 0;
    let samples = 0;
    let midRatio = 0.5;
    let fromRatio = 0; // where the visible (unmasked) span starts, 0..1
    let paths: Path[] = [];
    let factor = 0;
    let factorV = 0;
    let frac = 0; // progress toward the next sample, 0..1
    let raf = 0;
    let last = 0;
    let visible = true;

    const advance = () => {
      // Shared slow factor so the bundle moves together.
      factorV = factorV * 0.94 + gauss() * 0.0016;
      factor += factorV - factor * 0.012;
      for (const p of paths) {
        p.v = p.v * 0.9 + gauss() * p.sigma;
        p.x += p.v - p.x * p.theta;
        p.buf.copyWithin(0, 1);
        p.buf[samples - 1] = p.mu + p.beta * factor + p.x;
      }
    };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const style = getComputedStyle(canvas);
      midRatio = parseFloat(style.getPropertyValue("--field-mid")) || 0.5;
      fromRatio = parseFloat(style.getPropertyValue("--field-from")) || 0;

      samples = Math.ceil(width / STEP) + 4;
      paths = Array.from({ length: COUNT }, (_, i) => {
        const lead = i === COUNT - 1;
        return {
          mu: lead ? 0.02 : gauss() * 0.24,
          beta: lead ? LEAD_BETA : 0.7 + rand() * 0.8,
          x: 0,
          v: 0,
          theta: lead ? LEAD_THETA : 0.01 + rand() * 0.02,
          sigma: lead ? LEAD_SIGMA : 0.0016 + rand() * 0.0022,
          alpha: lead ? 0.95 : 0.1 + rand() * 0.26,
          width: lead ? 1.6 : 1,
          lead,
          buf: new Float32Array(samples),
        };
      });
      // Warm up so every buffer is full and the processes are stationary.
      for (let i = 0; i < samples + 240; i++) advance();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const mid = height * midRatio;
      const scale = Math.min(height * 0.42, 380);
      const shift = (1 + frac) * STEP;
      const spanStart = width * fromRatio;
      const span = Math.max(1, width - spanStart);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      for (const p of paths) {
        ctx.beginPath();
        for (let i = 0; i < samples; i++) {
          const px = i * STEP - shift;
          // The tilt pivots on the middle of the visible span.
          const tilt = p.lead ? LEAD_RISE * ((px - spanStart) / span - 0.5) : 0;
          const py = mid - (p.buf[i] + tilt) * scale;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.lineWidth = p.width;
        if (p.lead) {
          ctx.shadowColor = "rgba(106, 165, 232, 0.9)";
          ctx.shadowBlur = 14;
          ctx.strokeStyle = `rgba(190, 220, 255, ${p.alpha})`;
        } else {
          ctx.shadowBlur = 0;
          ctx.strokeStyle = `rgba(106, 165, 232, ${p.alpha})`;
        }
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(now - (last || now), 100) / 1000;
      last = now;
      frac += (dt * SPEED) / STEP;
      while (frac >= 1) {
        frac -= 1;
        advance();
      }
      draw();
      schedule();
    };

    const schedule = () => {
      if (!raf && visible && !reduceMotion.matches) {
        raf = requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };

    const onResize = () => {
      const rect = canvas.getBoundingClientRect();
      if (Math.round(rect.width) === width && Math.round(rect.height) === height) return;
      build();
      draw();
    };

    const onMotionChange = () => {
      stop();
      draw();
      schedule();
    };

    build();
    draw();
    schedule();

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else stop();
    });
    intersectionObserver.observe(canvas);

    reduceMotion.addEventListener("change", onMotionChange);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      reduceMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={ref} className="field" aria-hidden="true" />;
}

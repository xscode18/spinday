"use client";

import { useEffect, useRef } from "react";

/**
 * The soft light field behind the hero: one full-screen triangle and one small fragment shader (no 3D library).
 * It is drawn at a low resolution and scaled up, stops when it scrolls out of view or the tab is hidden,
 * draws a single still frame for people who ask for reduced motion, and falls back to a CSS gradient without WebGL.
 */

/** Shared with the spinner: `energy` speeds the drift up while the reel turns, `pulse` is the flash when it lands. */
export const backdropFx = { energy: 0, pulse: 0 };

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time, u_drift, u_energy, u_pulse, u_dark;
uniform vec3 u_bg, u_accent;
uniform vec2 u_ptr;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
/* One layer of soft out-of-focus dots drifting upward. */
float dots(vec2 p, float scale, float speed, float seed){
  vec2 q = p * scale + vec2(seed * 7.3, u_drift * speed + seed);
  vec2 id = floor(q), f = fract(q) - .5;
  float r = hash(id + seed);
  vec2 off = (vec2(hash(id + 3.1), hash(id + 9.7)) - .5) * .55;
  float size = mix(.05, .16, hash(id + 5.5));
  float d = length(f - off);
  return smoothstep(size, size * .35, d) * step(.55, r) * (.35 + .65 * hash(id + 1.3));
}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (gl_FragCoord.xy - .5 * u_res) / u_res.y;
  p += u_ptr * .02;
  float t = u_time;

  /* Slow folded noise: the moving light. */
  float n = noise(p * 1.4 + vec2(t * .05, -t * .035));
  float m = noise(p * 2.3 + vec2(-t * .04, t * .03) + n * 1.6);

  /* A pool of light behind the reel that fades to the plain page colour at the bottom edge. */
  float pool = smoothstep(1.05, 0., length((uv - vec2(.5, .62)) * vec2(1., 1.25)));
  float fade = smoothstep(0., .4, uv.y);
  float glow = pool * (.09 + .2 * m) * (1. + u_energy * .7 + u_pulse * 1.2);

  vec3 tint = mix(u_accent, vec3(.42, .78, 1.), n * .6);
  vec3 col = mix(u_bg, tint, clamp(glow * fade, 0., .5));

  /* Three depths of dust; nearer layers are larger, move faster and shift more with the pointer. */
  float d = dots(p + u_ptr * .010, 5., .10, 1.) * .5
          + dots(p + u_ptr * .025, 3.2, .16, 2.) * .7
          + dots(p + u_ptr * .050, 2., .24, 3.);
  float da = d * fade * (.10 + .10 * u_energy + .12 * u_pulse);
  col = mix(col, mix(u_accent, vec3(1.), u_dark * .35), clamp(da, 0., .4));

  col += (hash(gl_FragCoord.xy + t) - .5) / 160.;
  gl_FragColor = vec4(col, 1.);
}`;

function cssColor(name: string): [number, number, number] {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const m = /^#([0-9a-f]{6})$/i.exec(v);
  if (!m) return [0.5, 0.5, 0.5];
  const n = parseInt(m[1], 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export default function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = { res: u("u_res"), time: u("u_time"), drift: u("u_drift"), energy: u("u_energy"), pulse: u("u_pulse"), dark: u("u_dark"), bg: u("u_bg"), accent: u("u_accent"), ptr: u("u_ptr") };

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const dark = matchMedia("(prefers-color-scheme: dark)");
    const coarse = matchMedia("(pointer: coarse)").matches;
    const frameMs = coarse ? 1000 / 30 : 1000 / 60;

    let raf = 0, visible = true, lost = false;
    let last = 0, time = Math.random() * 40, drift = time, energy = 0;
    const ptr = [0, 0], ptrTo = [0, 0];

    const colors = () => {
      const bg = cssColor("--bg");
      gl.uniform3fv(U.bg, bg);
      gl.uniform3fv(U.accent, cssColor("--accent"));
      gl.uniform1f(U.dark, bg[0] + bg[1] + bg[2] < 1.2 ? 1 : 0);
    };
    const size = () => {
      // Soft shapes only, so a fraction of the screen's pixels is plenty; capped so big monitors stay cheap.
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const scale = Math.min(0.6, Math.sqrt(420000 / Math.max(1, w * h)));
      canvas.width = Math.max(2, Math.round(w * scale));
      canvas.height = Math.max(2, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.res, canvas.width, canvas.height);
    };
    const draw = () => {
      gl.uniform1f(U.time, time);
      gl.uniform1f(U.drift, drift);
      gl.uniform1f(U.energy, energy);
      gl.uniform1f(U.pulse, backdropFx.pulse);
      gl.uniform2f(U.ptr, ptr[0], ptr[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = now - last;
      if (dt < frameMs - 2) return;
      last = now;
      const s = Math.min(dt, 100) / 1000;
      energy += (backdropFx.energy - energy) * Math.min(1, s * 4);
      backdropFx.pulse = Math.max(0, backdropFx.pulse - s * 1.1);
      time += s;
      drift += s * (1 + energy * 9);
      ptr[0] += (ptrTo[0] - ptr[0]) * 0.06;
      ptr[1] += (ptrTo[1] - ptr[1]) * 0.06;
      draw();
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (lost) return;
      if (reduce.matches) { draw(); return; }
      if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    const onResize = () => { size(); if (!raf) draw(); };
    const onTheme = () => { colors(); if (!raf) draw(); };
    const onPtr = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ptrTo[0] = (e.clientX / innerWidth) * 2 - 1;
      ptrTo[1] = 1 - (e.clientY / innerHeight) * 2;
    };
    const onLost = (e: Event) => { e.preventDefault(); lost = true; sync(); canvas.classList.remove("on"); };

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); });
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    addEventListener("resize", onResize);
    addEventListener("pointermove", onPtr, { passive: true });
    reduce.addEventListener("change", sync);
    dark.addEventListener("change", onTheme);
    canvas.addEventListener("webglcontextlost", onLost);

    colors();
    size();
    draw();
    canvas.classList.add("on");
    sync();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onPtr);
      reduce.removeEventListener("change", sync);
      dark.removeEventListener("change", onTheme);
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}

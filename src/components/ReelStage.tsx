"use client";

import { useEffect, useRef } from "react";

/**
 * The inside of the reel window: dust that drifts up behind the words, stretches into light streaks while the reel
 * turns, and a ring of light when it lands. One full-screen triangle and one small fragment shader, no 3D library.
 * It draws at reduced resolution, stops when off screen or in a hidden tab, shows one still frame for people who
 * ask for reduced motion, and leaves the CSS background showing when WebGL is missing.
 */

/** Shared with the spinner: `energy` is how hard the reel is turning (0 to 1), `pulse` is the flash when it lands. */
export const stageFx = { energy: 0, pulse: 0 };

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time, u_drift, u_energy, u_pulse;
uniform vec2 u_ptr;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

/* One depth of dust. Each column moves at its own pace; spinning squashes the pattern vertically, which draws the
   round dots out into streaks. */
float layer(vec2 p, float scale, float speed, float seed){
  float stretch = 1. + u_energy * 9.;
  vec2 q = vec2(p.x * scale + seed * 3.7, p.y * scale / stretch);
  float cx = floor(q.x);
  q.y += hash(vec2(cx, seed)) * 17. - u_drift * speed * (.6 + .8 * hash(vec2(cx, seed + 1.)));
  vec2 id = vec2(cx, floor(q.y)), f = fract(q) - .5;
  f.x += (hash(id + seed + 4.) - .5) * .5;
  float w = mix(.05, .13, hash(id + 2.));
  return smoothstep(w, w * .15, length(f)) * step(.58, hash(id + seed)) * (.35 + .65 * hash(id + 7.));
}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (gl_FragCoord.xy - .5 * u_res) / u_res.y;
  vec3 blue = vec3(.36, .50, 1.), ice = vec3(.80, .86, 1.);

  /* The window is a slice of a cylinder: lit across the middle, falling away to the top and bottom. */
  float cyl = cos((uv.y - .5) * 3.14159);
  vec3 col = vec3(.030, .038, .070) * (.3 + 1.1 * cyl);

  /* Glow behind the centred word. */
  vec2 g = p * vec2(.5, 2.1);
  col += blue * exp(-dot(g, g) * 3.) * (.20 + .25 * u_energy + .55 * u_pulse);

  float d = layer(p + u_ptr * .01, 9., .35, 1.) * .45
          + layer(p + u_ptr * .02, 6., .55, 2.) * .7
          + layer(p + u_ptr * .04, 3.6, .85, 3.);
  col += mix(blue, ice, .55) * d * (.42 + .5 * u_energy) * cyl;

  /* Ribs on the drum's surface: evenly spaced around the cylinder, so they bunch up toward the top and bottom
     edges as they turn. This is what makes the window read as a curved, rotating thing. */
  float ang = asin(clamp((uv.y - .5) * 2., -1., 1.));
  float rib = abs(fract(ang * 2.6 - u_drift * .06) - .5);
  col += blue * smoothstep(.035, 0., rib) * (.05 + .16 * u_energy) * cyl;

  /* Landing: a ring of light opens out from the centre. */
  float r = (1. - u_pulse) * 1.9;
  float ring = smoothstep(.09, 0., abs(length(p * vec2(1., 2.6)) - r)) * u_pulse;
  col += ice * ring * .55;

  col += (hash(gl_FragCoord.xy + u_time) - .5) / 120.;
  gl_FragColor = vec4(col, 1.);
}`;

export default function ReelStage() {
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
    const U = { res: u("u_res"), time: u("u_time"), drift: u("u_drift"), energy: u("u_energy"), pulse: u("u_pulse"), ptr: u("u_ptr") };

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = matchMedia("(pointer: coarse)").matches;
    const frameMs = coarse ? 1000 / 30 : 1000 / 60;

    let raf = 0, visible = true, lost = false;
    let last = 0, time = Math.random() * 40, drift = time, energy = 0;
    const ptr = [0, 0], ptrTo = [0, 0];

    const size = () => {
      // Soft shapes only, so one canvas pixel per CSS pixel is plenty; capped so wide screens stay cheap.
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const scale = Math.min(1, Math.sqrt(300000 / Math.max(1, w * h)));
      canvas.width = Math.max(2, Math.round(w * scale));
      canvas.height = Math.max(2, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.res, canvas.width, canvas.height);
    };
    const draw = () => {
      gl.uniform1f(U.time, time);
      gl.uniform1f(U.drift, drift);
      gl.uniform1f(U.energy, energy);
      gl.uniform1f(U.pulse, stageFx.pulse);
      gl.uniform2f(U.ptr, ptr[0], ptr[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = now - last;
      if (dt < frameMs - 2) return;
      last = now;
      const s = Math.min(dt, 100) / 1000;
      energy += (stageFx.energy - energy) * Math.min(1, s * 4);
      stageFx.pulse = Math.max(0, stageFx.pulse - s * 1.1);
      time += s;
      drift += s * (1 + energy * 26);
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
    canvas.addEventListener("webglcontextlost", onLost);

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
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}

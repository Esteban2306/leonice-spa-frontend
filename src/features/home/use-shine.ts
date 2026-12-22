import { useEffect, type RefObject } from "react";

// La toma horizontal completa; en vertical se ve un recorte de ella (mobile_crop en hero-photo.py).
const CROP = { left: 0.405, width: 0.45 };
const FRAME_MS = 1000 / 40;

const VERTEX = `
attribute vec2 corner;
varying vec2 uv;
void main() {
  uv = vec2(corner.x + 1.0, 1.0 - corner.y) * 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

// Cada mechón tiene su propio ruido: sus reflejos caen a otra altura, con otra fuerza y se
// mueven a otro ritmo. Las bandas son anchas y se enlazan, como la luz sobre un pelo liso.
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;
uniform sampler2D strands;
uniform vec2 light;
uniform vec2 crop;
uniform float phase;

// Sin senos de números grandes: en la GPU de un celular perderían toda la precisión.
float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float band(float y, float centre, float size) {
  float d = (y - centre) / size;
  return exp(-d * d);
}

void main() {
  float strand = texture2D(strands, uv).a;
  if (strand < 0.004) discard;
  vec2 p = vec2(crop.x + uv.x * crop.y, uv.y);

  // Coordenada a través del pelo: sigue la caída de cada lado desde la raya.
  float right = 0.60 + 0.20 * smoothstep(0.05, 0.9, p.y) - 0.05 * p.y;
  float left = 0.57 - 0.09 * smoothstep(0.08, 0.45, p.y) - 0.03 * p.y;
  // Los dos lados se funden en la raya: un corte seco dejaría una línea en la coronilla.
  float side = smoothstep(0.55, 0.62, p.x);
  float fromLeft = p.x - left + 0.37;
  float fromRight = p.x - right;
  float lock = mix(noise(vec2(fromLeft * 46.0, p.y * 2.2)), noise(vec2(fromRight * 46.0, p.y * 2.2)), side);
  float wide = mix(noise(vec2(fromLeft * 19.0 + 7.0, p.y * 3.1)), noise(vec2(fromRight * 19.0 + 7.0, p.y * 3.1)), side);
  float fine = mix(noise(vec2(fromLeft * 150.0, p.y * 7.0)), noise(vec2(fromRight * 150.0, p.y * 7.0)), side);

  vec2 d = light - vec2(0.68, 0.42);
  float sway = sin(phase + wide * 6.283) * 0.022;
  float shift = (lock - 0.5) * 0.15 + (wide - 0.5) * 0.09 + sway;
  float tilt = (p.x - light.x) * (wide - 0.35) * 0.5;

  float glow = band(p.y, 0.19 + d.y * 0.22 + shift * 0.6 + tilt, 0.050)
             + band(p.y, 0.43 + d.y * 0.48 + shift + tilt, 0.060) * 0.95
             + band(p.y, 0.68 + d.y * 0.34 - shift * 1.3, 0.075) * 0.75
             + band(p.y, 0.90 + d.y * 0.20 + shift * 0.8, 0.070) * 0.55;

  // Cerca del puntero la luz sube un poco, sin formar un círculo.
  float near = band(p.x, light.x + (lock - 0.5) * 0.12, 0.16) * band(p.y, light.y + shift, 0.26);
  float strength = (0.35 + 0.85 * smoothstep(0.2, 0.8, lock)) * (0.75 + 0.5 * fine);

  float alpha = clamp(strand * (glow * strength * (0.85 + near * 0.8) + near * 0.2), 0.0, 0.48);
  vec3 colour = mix(vec3(0.86, 0.72, 0.60), vec3(1.0, 0.93, 0.84), clamp(glow * 0.6, 0.0, 1.0));
  gl_FragColor = vec4(colour * alpha, alpha);
}`;

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/**
 * La luz sobre el cabello. El puntero (o el dedo) mueve una fuente de luz que llega con
 * retraso, y cada mechón la refleja a su manera. Sin puntero la luz deriva sola; con
 * movimiento reducido queda quieta.
 */
export function useShine(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    const canvas = root?.querySelector<HTMLCanvasElement>("canvas[data-shine]");
    const image = root?.querySelector<HTMLImageElement>("[data-shine-source]");
    const gl = canvas?.getContext("webgl", { antialias: false });
    const program = gl && createProgram(gl);
    if (!root || !canvas || !image || !gl || !program) return;

    // Todo lo que vive en la GPU: se vuelve a crear si el navegador suelta el contexto.
    const setup = (built: WebGLProgram) => {
      gl.useProgram(built);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const corner = gl.getAttribLocation(built, "corner");
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [key, value] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      ]) {
        gl.texParameteri(gl.TEXTURE_2D, key, value);
      }
      const uniform = (name: string) => gl.getUniformLocation(built, name);
      return { light: uniform("light"), crop: uniform("crop"), phase: uniform("phase") };
    };
    let uniforms = setup(program);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const light = { x: 0.68, y: 0.42 };
    let pointer: { x: number; y: number } | null = null;
    let portrait = false;
    let ready = false;
    let visible = true;
    let frame = 0;
    let last = 0;
    let clock = 0; // segundos de vaivén; en pausa no avanza

    const draw = () => {
      const t = clock;
      let target = { x: 0.68 + Math.sin(t * 0.31) * 0.09, y: 0.42 + Math.sin(t * 0.47) * 0.17 };
      if (pointer) {
        const box = canvas.getBoundingClientRect();
        const x = (pointer.x - box.left) / box.width;
        target = { x: portrait ? CROP.left + x * CROP.width : x, y: (pointer.y - box.top) / box.height };
      }
      // La luz persigue su destino: nunca va pegada al puntero.
      light.x += (target.x - light.x) * 0.06;
      light.y += (target.y - light.y) * 0.06;
      gl.uniform2f(uniforms.light, light.x, light.y);
      gl.uniform1f(uniforms.phase, (t * 0.55) % (Math.PI * 2));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      const step = Math.min(now - last, 100) / 1000;
      last = now;
      const paused = "paused" in root.dataset;
      if (!paused) clock += step;
      // En pausa solo responde si hay un puntero encima.
      if (pointer || !paused) draw();
    };
    // El bucle solo corre con el hero a la vista.
    const run = () => {
      if (ready && visible && !still && !frame) frame = requestAnimationFrame(tick);
    };
    const halt = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const load = () => {
      if (gl.isContextLost() || !image.complete || !image.naturalWidth) return;
      portrait = image.currentSrc.includes("movil");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.uniform2f(uniforms.crop, portrait ? CROP.left : 0, portrait ? CROP.width : 1);
      ready = true;
      canvas.parentElement?.setAttribute("data-live", "");
      draw();
      run();
    };

    // En iOS el contexto se pierde al volver de segundo plano: queda la imagen hasta recuperarlo.
    const lost = (event: Event) => {
      event.preventDefault();
      halt();
      ready = false;
      canvas.parentElement?.removeAttribute("data-live");
    };
    const restored = () => {
      const rebuilt = createProgram(gl);
      if (!rebuilt) return;
      uniforms = setup(rebuilt);
      load();
    };

    const follow = (event: PointerEvent) => {
      if (!still && ready) pointer = { x: event.clientX, y: event.clientY };
    };
    const release = () => {
      pointer = null;
    };
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) run();
      else halt();
    });

    watch.observe(root);
    image.addEventListener("load", load);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    load();
    root.addEventListener("pointermove", follow, { passive: true });
    root.addEventListener("pointerleave", release);
    root.addEventListener("pointercancel", release);
    return () => {
      halt();
      watch.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      canvas.parentElement?.removeAttribute("data-live");
      image.removeEventListener("load", load);
      root.removeEventListener("pointermove", follow);
      root.removeEventListener("pointerleave", release);
      root.removeEventListener("pointercancel", release);
    };
  }, [rootRef]);
}

'use client'

import { useEffect, useRef } from 'react'
import { useTheme } from '@/contexts/ThemeContext'

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`

/* Slow, soft white clouds over pale yellow (day) or navy (night). */
const FRAG = `
precision highp float;
uniform vec2 res; uniform float t; uniform float night; uniform float scroll;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / res;
  vec2 p = vec2(uv.x * res.x / res.y, uv.y);

  float c = fbm(p * vec2(1.7, 2.4) + vec2(t * .015, -scroll * .25));
  c = smoothstep(.36, .74, c);
  // Low contrast on purpose: it sets a mood and never competes with content.
  vec3 low = mix(vec3(1., .962, .855), vec3(.088, .122, .188), night);
  vec3 high = mix(vec3(1., .990, .955), vec3(.052, .075, .122), night);
  vec3 cloud = mix(vec3(1., 1., .995), vec3(.125, .165, .245), night);
  vec3 col = mix(mix(low, high, uv.y), cloud, c * .8);
  gl_FragColor = vec4(col, 1.);
}`

/** Fixed page background. Drawn small, at 30fps, and only while visible. */
export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  const night = useRef(0)
  const redraw = useRef<() => void>(() => {})

  useEffect(() => {
    night.current = theme === 'dark' ? 1 : 0
    redraw.current()
  }, [theme])

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
    if (!canvas || !gl) return // the CSS gradient behind the canvas stays

    const program = gl.createProgram()!
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.bindAttribLocation(program, 0, 'a')
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0)
    const u = (name: string) => gl.getUniformLocation(program, name)
    const loc = { res: u('res'), t: u('t'), night: u('night'), scroll: u('scroll') }

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    const now = () => (performance.now() - start) / 1000

    const draw = () => {
      gl.uniform2f(loc.res, canvas.width, canvas.height)
      gl.uniform1f(loc.t, still ? 8 : now())
      gl.uniform1f(loc.night, night.current)
      gl.uniform1f(loc.scroll, still ? 0 : window.scrollY / window.innerHeight)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const size = () => {
      const k = Math.min(0.6, 900 / window.innerWidth)
      canvas.width = Math.round(window.innerWidth * k)
      canvas.height = Math.round(window.innerHeight * k)
      gl.viewport(0, 0, canvas.width, canvas.height)
      draw()
    }
    size()
    redraw.current = draw
    window.addEventListener('resize', size)
    if (still) return () => window.removeEventListener('resize', size)

    let raf = 0
    let last = 0
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop)
      if (ms - last < 32) return
      last = ms
      draw()
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
    }
  }, [])

  return (
    <div aria-hidden className="sky-fallback pointer-events-none fixed inset-0 -z-10">
      <canvas ref={ref} className="h-full w-full" />
    </div>
  )
}

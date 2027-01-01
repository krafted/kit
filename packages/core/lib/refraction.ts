import { backdrop, observeBackdrop, scrolling } from './backdrop'
// Sample a local backdrop through a rounded lens. Distances are in CSS pixels.
const vertex = `#version 300 es
void main(){
  vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D backdrop;
uniform vec2 size;
uniform vec2 shift;
uniform float radius;
uniform float density;
uniform float knob;
uniform float frost;
uniform float sheen;
out vec4 color;

vec4 sampleAt(vec2 p){
  vec2 uv=.5+(p+shift)/(2.*size);
  if(frost>=4.) return textureLod(backdrop,uv,log2(frost*float(textureSize(backdrop,0).x)/(2.*size.x)));
  vec2 d=vec2(.4*frost)/size;
  return texture(backdrop,uv)*.4+.15*(
    texture(backdrop,uv+d)+texture(backdrop,uv-d)+
    texture(backdrop,uv+vec2(d.x,-d.y))+texture(backdrop,uv+vec2(-d.x,d.y)));
}
// A broad overhead light reflected by the top and bottom edges of the glass.
float surfaceLight(vec2 p,vec2 normal,float depth){
  float x=2.*p.x/size.x;
  float weight=(1.-.77*x*x)*abs(normal.y);
  float line=.28*exp(-1.05*depth)*(1.-smoothstep(.84,1.16,depth));
  float wash=.10*exp(-.61*depth);
  return sheen*weight*(line+wash);
}
void main(){
  // Keep opposite reflections symmetric after rounding the canvas to whole pixels.
  vec2 scale=knob==0. ? round(size*density)/size : vec2(density);
  vec2 p=gl_FragCoord.xy/scale-size*.5;
  p.y=-p.y;
  vec2 corner=abs(p)-size*.5+radius;
  float depth=radius-length(max(corner,0.))-min(max(corner.x,corner.y),0.);
  vec2 normal=sign(p)*normalize(max(corner,vec2(.0001)));
  float rim=1.-smoothstep(0.,clamp(radius*.5,.001,11.),depth);
  float bend=radius*mix(.39,.57,knob);
  float curve=sin(3.14159*rim)*.6-rim*rim;
  // Bend the track along the capsule normals. The outer lip reflects a thin
  // strip of the track back around the perimeter, including both end caps.
  float edge=max(0.,depth)/max(.001,radius);
  float lip=.20*sin(3.14159*rim)-1.68*exp(-edge*19.);
  vec2 track=p*vec2(1.035,1.31)+normal*bend*lip;
  vec2 at=mix(p+normal*bend*curve,track,knob);
  vec4 pixel=sampleAt(at);
  float glint,shade;
  if(knob==0.){
    glint=surfaceLight(p,normal,max(depth,0.));
    shade=.045*rim;
  }else{
    float light=abs(dot(normal,vec2(-.35,-.937)));
    glint=.50*sheen*pow(light,6.)*exp(-1.9*abs(depth-1.));
    shade=.20*rim*(1.-light)+.18*exp(-depth*.24)*max(0.,-normal.y);
    shade+=.18*smoothstep(-.5, .55, -normal.y)*exp(-abs(edge-.52)*5.);
    shade+=.15*exp(-edge*5.);
  }
  pixel.rgb*=1.-shade;
  pixel.rgb=mix(pixel.rgb,vec3(1.),glint*(1.-knob*.4)+.028);
  pixel.a=mix(pixel.a,1.,glint+.07*rim);
  pixel.a*=1.-knob*.36*exp(-edge*18.);
  color=pixel;
}`

function shader(gl: WebGL2RenderingContext, program: WebGLProgram, kind: number, source: string) {
  const stage = gl.createShader(kind)!
  gl.shaderSource(stage, source)
  gl.compileShader(stage)
  gl.attachShader(program, stage)
  gl.deleteShader(stage)
}
function init() {
  const surface = document.createElement('canvas')
  const gl = surface.getContext('webgl2', { antialias: false, premultipliedAlpha: false, depth: false })
  if (!gl) return null
  const program = gl.createProgram()!
  shader(gl, program, gl.VERTEX_SHADER, vertex)
  shader(gl, program, gl.FRAGMENT_SHADER, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  surface.addEventListener('webglcontextlost', () => {
    last = undefined
    renderer = undefined
  })
  gl.useProgram(program)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  return {
    surface,
    gl,
    size: uniform('size'),
    shift: uniform('shift'),
    radius: uniform('radius'),
    density: uniform('density'),
    knob: uniform('knob'),
    frost: uniform('frost'),
    sheen: uniform('sheen'),
  }
}
// One GPU context for all instances. Each visible lens retains its own last frame.
let renderer: ReturnType<typeof init> | undefined
type Frame = {
  node: HTMLElement
  width: number
  height: number
  density: number
  radius: number
  reuse: boolean
  dx: number
  dy: number
  knob: boolean
  frost: number
  sheen: number
}
type Paint = ((ctx: CanvasRenderingContext2D, frame: Frame) => void) & { cache?: boolean }
// Only the last uploaded texture is resident in the shared WebGL context.
let last: { paint: Paint; rect: DOMRect; key: string } | undefined
function reuse(frame: Frame, paint: Paint) {
  if (last?.paint !== paint) return false
  const r = frame.node.getBoundingClientRect()
  frame.dx = r.x - last.rect.x
  frame.dy = r.y - last.rect.y
  return inside(frame, last.key)
}
function key(f: Frame) {
  return [f.width, f.height, f.density, f.frost, getComputedStyle(f.node).backgroundColor].join('/')
}
function inside(f: Frame, previous: string) {
  return previous === key(f) && Math.abs(f.dx) < f.width * 0.5 - 16 && Math.abs(f.dy) < f.height * 0.5 - 16
}
function invalidate(paint: Paint) {
  if (last?.paint === paint) last = undefined
}

function gpu() {
  if (renderer === undefined) renderer = init()
  return renderer
}
const reduced = '(forced-colors:active), (prefers-reduced-transparency:reduce)'
let scheduled = false
// Compile once outside the first pointer interaction when the browser has idle time.
export function warmGlass() {
  if (scheduled) return
  if (!('requestIdleCallback' in window)) return
  scheduled = true
  requestIdleCallback(() => {
    if (!matchMedia(reduced).matches) gpu()
    scheduled = renderer !== undefined
  })
}
function usable(pipeline: ReturnType<typeof gpu>): pipeline is NonNullable<ReturnType<typeof gpu>> {
  return !!pipeline && !pipeline.gl.isContextLost()
}
function draw(ctx: CanvasRenderingContext2D, texture: HTMLCanvasElement, frame: Frame) {
  const pipeline = gpu()
  if (!usable(pipeline)) return false
  const { surface, gl } = pipeline

  const { width, height, density, radius, knob, frost } = frame
  resize(surface, ctx.canvas.width, ctx.canvas.height)
  gl.viewport(0, 0, surface.width, surface.height)
  gl.uniform2f(pipeline.size, width, height)
  gl.uniform1f(pipeline.radius, radius)
  gl.uniform1f(pipeline.knob, Number(knob))
  gl.uniform1f(pipeline.frost, frost)
  gl.uniform1f(pipeline.sheen, frame.sheen)
  gl.uniform1f(pipeline.density, density)
  gl.uniform2f(pipeline.shift, frame.dx, frame.dy)
  if (!frame.reuse) upload(gl, texture, frost)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  ctx.globalCompositeOperation = 'copy'
  ctx.drawImage(surface, 0, 0)
  return true
}
function upload(gl: WebGL2RenderingContext, texture: HTMLCanvasElement, frost: number) {
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture)
  blur(gl, frost)
}
function blur(gl: WebGL2RenderingContext, frost: number) {
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, frost >= 4 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
  if (frost >= 4) gl.generateMipmap(gl.TEXTURE_2D)
}
function resize(canvas: HTMLCanvasElement, width: number, height: number) {
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
}
// Keep the curved rim sharp on high-DPI screens and bound large surfaces.
function densityLimit(node: HTMLElement, width: number, height: number) {
  if (scrolling.has(node)) return 1
  return Math.min(3, Math.sqrt(262144 / (width * height)))
}
function dimensions(node: HTMLElement, knob: boolean) {
  const width = node.offsetWidth,
    height = node.offsetHeight
  const style = getComputedStyle(node)
  const radius = Math.min(parseFloat(style.borderTopLeftRadius), width / 2, height / 2)
  const frost = knob ? 0 : parseFloat(style.getPropertyValue('--glass-blur')) || 0
  const density = Math.min(
    devicePixelRatio,
    densityLimit(node, width, height),
    1024 / Math.max(width, height),
  )
  const sheen = Number(style.getPropertyValue('--glass-sheen'))
  return { node, width, height, radius, density, knob, frost, sheen, reuse: false, dx: 0, dy: 0 }
}
function render(
  node: HTMLElement,
  ctx: CanvasRenderingContext2D,
  scene: CanvasRenderingContext2D,
  paint: Paint,
) {
  const frame = dimensions(node, paint === track)
  const { width, height, density } = frame
  if (width * height === 0) return false

  resize(ctx.canvas, Math.round(width * density), Math.round(height * density))
  frame.reuse = reuse(frame, paint)
  if (!frame.reuse) prepare(ctx, scene, frame, paint)
  return draw(ctx, scene.canvas, frame)
}
function prepare(ctx: CanvasRenderingContext2D, scene: CanvasRenderingContext2D, frame: Frame, paint: Paint) {
  last = undefined
  const { density } = frame
  // Frosted panels discard fine detail. Rasterize fewer source pixels while
  // retaining full output resolution for the specular edge.
  const scale = frame.frost >= 6 ? Math.min(0.5 / density, 1) : 1
  resize(scene.canvas, ctx.canvas.width * 2 * scale, ctx.canvas.height * 2 * scale)
  scene.resetTransform()
  scene.clearRect(0, 0, scene.canvas.width, scene.canvas.height)
  scene.setTransform(density * scale, 0, 0, density * scale, scene.canvas.width / 2, scene.canvas.height / 2)
  paint(scene, frame)
  tint(scene, frame)
  if (paint.cache) last = { paint, rect: frame.node.getBoundingClientRect(), key: key(frame) }
}
function tint(ctx: CanvasRenderingContext2D, frame: Frame) {
  if (frame.knob) return
  ctx.fillStyle = getComputedStyle(frame.node).backgroundColor
  ctx.fillRect(-frame.width, -frame.height, 2 * frame.width, 2 * frame.height)
}
function sliderTrack(ctx: CanvasRenderingContext2D, rail: HTMLElement, thumb: HTMLElement) {
  const rect = rail.getBoundingClientRect()
  const lens = thumb.getBoundingClientRect()
  const start = rect.left - lens.left - lens.width / 2
  const height = rect.height * 1.35
  const rtl = rail.matches(':dir(rtl)')
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(start, -height / 2, rect.width, height, height / 2)
  ctx.clip()
  ctx.fillStyle = getComputedStyle(rail).backgroundColor
  ctx.fillRect(start, -height / 2, rect.width, height)
  ctx.fillStyle = getComputedStyle(rail, '::before').backgroundColor
  ctx.beginPath()
  ctx.roundRect(0, -height / 2, rtl ? rect.width : -rect.width, height, height / 2)
  ctx.fill()
  ctx.restore()
}
function track(ctx: CanvasRenderingContext2D, { node: thumb }: Frame) {
  const root = thumb.parentElement!
  const rail = root.querySelector<HTMLElement>('.kit-slider-track')
  if (rail) return sliderTrack(ctx, rail, thumb)
  const rect = root.getBoundingClientRect(),
    lens = thumb.getBoundingClientRect()
  const dx = rect.left + rect.width / 2 - lens.left - lens.width / 2
  const width = root.offsetWidth
  const height = root.offsetHeight

  ctx.fillStyle = getComputedStyle(root, '::before').backgroundColor
  ctx.beginPath()
  ctx.roundRect(dx - width / 2, -height / 2, width, height, height / 2)
  ctx.fill()
}

function photo(node: HTMLElement, image: HTMLImageElement): Paint {
  return (ctx) => {
    const r = image.getBoundingClientRect()
    const lens = node.getBoundingClientRect()
    const zoom = Math.max(r.width / image.naturalWidth, r.height / image.naturalHeight)
    const w = image.naturalWidth * zoom,
      h = image.naturalHeight * zoom
    ctx.drawImage(
      image,
      r.left - lens.left + (r.width - lens.width - w) / 2,
      r.top - lens.top + (r.height - lens.height - h) / 2,
      w,
      h,
    )
  }
}
type Source = HTMLImageElement | 'dom' | undefined
export function refraction(node: HTMLElement, image?: Source) {
  const ctx = document.createElement('canvas').getContext('2d')
  const scene = document.createElement('canvas').getContext('2d')
  if (!ctx || !scene) return () => {}
  return connect(node, image, ctx, scene)
}
function painter(node: HTMLElement, image: Source): Paint {
  if (image === 'dom') return Object.assign(backdrop(node), { cache: true })
  return image ? photo(node, image) : track
}
function connect(
  node: HTMLElement,
  image: Source,
  ctx: CanvasRenderingContext2D,
  scene: CanvasRenderingContext2D,
) {
  warmGlass()
  const paint = painter(node, image)
  let visible = !image || node.hasAttribute('popover')
  const reduce = matchMedia(reduced)
  const canvas = ctx.canvas
  canvas.ariaHidden = 'true'
  canvas.className = 'kit-refraction'
  let frame = 0
  function refresh() {
    frame = 0
    if (!enabled(node, image, reduce)) return retire(canvas, image)
    present(node, ctx, scene, paint)
    if (moving(node, image)) request()
  }
  function request() {
    if (visible && !frame) frame = requestAnimationFrame(refresh)
  }
  const release = watch(node, image, request, reduce, () => {
    invalidate(paint)
    request()
  })
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) request()
  })
  if (image) visibility.observe(node)
  request()
  return () => {
    invalidate(paint)
    visibility.disconnect()
    release()
    cancelAnimationFrame(frame)
    canvas.remove()
  }
}
// Keep the last refracted frame under the returning opaque thumb. Transition
// end requests one last refresh, without repainting the lens during release.
function retire(canvas: HTMLCanvasElement, image: Source) {
  const thumb = canvas.parentElement
  if (!thumb) return
  if (canRemove(thumb, image)) canvas.remove()
}
function canRemove(thumb: HTMLElement, image: Source) {
  return !!image || getComputedStyle(thumb, '::before').opacity === '1'
}
function enabled(node: HTMLElement, image: Source, reduce: MediaQueryList) {
  return !reduce.matches && ready(node, image) && !!gpu()
}
function moving(node: HTMLElement, image?: Source) {
  if (image) return node.getAnimations().some((a) => a.playState === 'running')
  return node
    .parentElement!.getAnimations({ subtree: true })
    .some((a) => a instanceof CSSTransition && a.playState === 'running')
}
function mountCanvas(node: HTMLElement, canvas: HTMLCanvasElement) {
  if (!canvas.isConnected) node.prepend(canvas)
}
function present(
  node: HTMLElement,
  ctx: CanvasRenderingContext2D,
  scene: CanvasRenderingContext2D,
  paint: Paint,
) {
  try {
    if (!render(node, ctx, scene, paint)) return ctx.canvas.remove()
    mountCanvas(node, ctx.canvas)
  } catch {
    invalidate(paint)
    scene.canvas.width = 0
    // Cross-origin images can prevent texture uploads. Leave native backdrop effects in place.
    ctx.canvas.remove()
  }
}
function sourceElement(node: HTMLElement, image: Source) {
  return image ? node : node.parentElement!
}
function watch(
  node: HTMLElement,
  image: Source,
  request: () => void,
  reduce: MediaQueryList,
  repaint: () => void,
) {
  const target = sourceElement(node, image)
  const events = new AbortController()
  const observer = new MutationObserver(request)
  observer.observe(target, { attributes: true, attributeFilter: ['style', 'data-pressed', 'data-dragging'] })
  const size = new ResizeObserver(request)
  size.observe(node)
  const options = { signal: events.signal }
  node.addEventListener('transitionrun', request, options)
  node.addEventListener('animationstart', request, options)
  if (image === 'dom') observeBackdrop(node, repaint, events.signal)
  else if (image) {
    size.observe(image)
    image.addEventListener('load', request, options)
  } else target.addEventListener('transitionend', request, options)
  reduce.addEventListener('change', request, options)
  return () => {
    events.abort()
    observer.disconnect()
    size.disconnect()
  }
}
function ready(node: HTMLElement, image?: Source) {
  if (image === 'dom') return true
  if (image) return image.naturalWidth > 0
  return node.parentElement!.hasAttribute('data-pressed')
}

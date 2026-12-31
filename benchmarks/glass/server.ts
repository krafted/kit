// Run bun benchmarks/glass/server.ts and open the printed URL on the same host.
const output = await Bun.build({ entrypoints: [import.meta.dir + '/scene.ts'], target: 'browser' })
if (!output.success) throw new AggregateError(output.logs)
const files = new Map(output.outputs.map((file) => ['/' + file.path.split('/').pop(), file]))
const shell = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/scene.css">
<style>
body{margin:0;background:#141416;color:white;font:16px system-ui}
main {overflow:auto;height:100svh}
article{display:flex;align-items:center;gap:12px;height:48px}
i{width:32px;height:32px;border-radius:10px;background:hsl(var(--h) 75% 58%)}
section{position:fixed;left:5%;top:30%;width:84%;height:160px;padding:3%;border-radius:24px;--glass-tint:#18181899;--glass-blur:12px}
</style><main></main><section></section><script type="module" src="/scene.js"></script>`
const server = Bun.serve({
  hostname: '127.0.0.1',
  port: 4287,
  async fetch(req) {
    const path = new URL(req.url).pathname
    if (path === '/results') {
      console.log(await req.text())
      return new Response('ok')
    }
    if (path === '/') return new Response(shell, { headers: { 'Content-Type': 'text/html' } })
    return new Response(files.get(path))
  },
})
console.log(server.url.href)

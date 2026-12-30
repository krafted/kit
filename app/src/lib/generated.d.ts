declare module '*generated/snippets.json' {
  const snippets: {
    icons: { ids: Record<string, { name: string; token: string }>; symbols: string }
    styles: string
    blocks: Record<string, string>
  }
  export default snippets
}

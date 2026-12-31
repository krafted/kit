declare module '*generated/snippets.json' {
  const snippets: {
    icons: { ids: Record<string, { name: string; token: string }>; symbols: string }
    styles: string
    blocks: Record<string, string>
  }
  export default snippets
}

declare module '*generated/api.json' {
  const catalog: Record<string, Record<string, import('../components/docs/components/api/fields').Part[]>>
  export default catalog
}

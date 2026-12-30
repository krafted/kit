import snippets from '../../../generated/snippets.json'

export function FileSprite() {
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      style={{ position: 'absolute' }}
      dangerouslySetInnerHTML={{ __html: snippets.icons.symbols }}
    />
  )
}

export function FileIcon({ name }: { name: string }) {
  const ext = name.split('.').at(-1)!
  const ids: Record<string, { name: string; token: string }> = snippets.icons.ids
  const { name: id, token } = ids[ext]
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="file-icon"
      data-icon-token={token}
    >
      <use href={'#' + id} />
    </svg>
  )
}

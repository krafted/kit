import { File } from '@pierre/diffs/react'
export default function Highlight({
  name,
  contents,
  numbered,
}: {
  name: string
  contents: string
  numbered?: boolean
}) {
  return (
    <File
      file={{ name, contents }}
      options={{
        theme: 'github-dark',
        themeType: 'dark',
        disableFileHeader: true,
        disableLineNumbers: !numbered,
        unsafeCSS:
          ':host, pre, [data-code], [data-gutter], [data-content], [data-line-type] { background:transparent !important; }',
        overflow: 'scroll',
      }}
    />
  )
}

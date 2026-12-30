import { File } from '@pierre/diffs/react'
export default function Highlight({ name, contents }: { name: string; contents: string }) {
  return (
    <File
      file={{ name, contents }}
      options={{
        theme: 'pierre-dark',
        themeType: 'dark',
        disableFileHeader: true,
        disableLineNumbers: true,
        overflow: name === 'install.sh' ? 'wrap' : 'scroll',
      }}
    />
  )
}

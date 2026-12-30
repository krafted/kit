export const validTitle = (title: string) =>
  /^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(\([\w./-]+\))?!?: \S.*$/.test(title)
if (import.meta.main) {
  const [, , argument, file] = process.argv
  const title = argument === '--file' ? (await Bun.file(file).text()).split(/\r?\n/, 1)[0] : (argument ?? '')
  if (!validTitle(title)) {
    console.error('Use a Conventional Commit title such as feat(composer): support queued messages')
    process.exit(1)
  }
}

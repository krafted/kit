export const validTitle = (title: string) =>
  /^(build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(\([\w./-]+\))?!?: \S.*$/.test(title)
if (import.meta.main) {
  const title = process.argv[2] ?? ''
  if (!validTitle(title)) {
    console.error('Use a Conventional Commit title such as feat(composer): support queued messages')
    process.exit(1)
  }
}

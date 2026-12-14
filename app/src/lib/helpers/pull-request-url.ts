/** Gitea resolves a missing base ref to the repository's PR target branch. */
export function getPullRequestURL(
  targetURL: string,
  base: string | undefined,
  head: string,
  forkFullName?: string
): string {
  const source = forkFullName ? encodePath(forkFullName) + ':' : ''
  const range = base ? encodePath(base) + '...' : ''
  return `${targetURL.replace(/\/$/, '')}/compare/${range}${source}${encodePath(
    head
  )}`
}

function encodePath(value: string) {
  return value.split('/').map(encodeURIComponent).join('/')
}

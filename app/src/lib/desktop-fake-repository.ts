import { Repository } from '../models/repository'
import { GitHubRepository } from '../models/github-repository'
import { Owner } from '../models/owner'

// HACK: This is needed because the `Rich`Text` component needs to know what
// repo to link issues against. Used when we can't rely on the repo info we keep
// in state because we it need Desktop specific, so we've stubbed out this repo
const desktopOwner = new Owner('yuhongwei380', 'https://github.com', -1)
const desktopUrl = 'https://github.com/yuhongwei380/gitea-desktop-dev'
export const DesktopFakeRepository = new Repository(
  '',
  -1,
  new GitHubRepository(
    'gitea-desktop-dev',
    desktopOwner,
    -1,
    false,
    desktopUrl
  ),
  true
)

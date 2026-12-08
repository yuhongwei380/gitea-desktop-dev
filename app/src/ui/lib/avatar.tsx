import * as React from 'react'
import { IAvatarUser } from '../../models/avatar'
import { Octicon, OcticonSymbolVariant } from '../octicons'
import { TooltippedContent } from './tooltipped-content'
import { TooltipDirection } from './tooltip'
import { Account } from '../../models/account'

/**
 * This maps contains avatar URLs that have failed to load and
 * the last time they failed to load (in milliseconds since the epoc)
 *
 * This is used to prevent us from retrying to load avatars where the
 * server returned an error (or was unreachable). Since browsers doesn't
 * cache the error itself and since we re-mount our image tags when
 * scrolling through our virtualized lists we can end up making a lot
 * of redundant requests to the server when it's busy or down. So
 * when an avatar fails to load we'll remember that and not attempt
 * to load it again for a while (see RetryLimit)
 */
const FailingAvatars = new Map<string, number>()

/**
 * Don't attempt to load an avatar that failed to load more than
 * once every 5 minutes
 */
const RetryLimit = 5 * 60 * 1000

function pruneExpiredFailingAvatars() {
  const expired = new Array<string>()

  for (const [url, lastError] of FailingAvatars.entries()) {
    if (Date.now() - lastError > RetryLimit) {
      expired.push(url)
    } else {
      // Map is sorted by insertion order so we can bail out early assuming
      // we can trust the clock (which I know we can't but it's good enough)
      break
    }
  }

  expired.forEach(url => FailingAvatars.delete(url))
}

interface IAvatarProps {
  /** The user whose avatar should be displayed. */
  readonly user?: IAvatarUser

  /**
   * The title of the avatar.
   * Defaults to the name and email if undefined and is
   * skipped completely if title is null
   */
  readonly title?: string | JSX.Element | null

  readonly accounts: ReadonlyArray<Account>

  /** Defaults true */
  readonly tooltip?: boolean

  readonly 'aria-hidden'?: React.AriaAttributes['aria-hidden']
}

interface IAvatarState {
  readonly user?: IAvatarUser
  readonly candidates: ReadonlyArray<string>
  readonly imageError: boolean
}

/**
 * This is the person octicon from octicons v5 (which we're using at time of writing).
 * The octicon has been tweaked to add some padding and so that it scales nicely in
 * a square aspect ratio.
 */
const DefaultAvatarSymbol: OcticonSymbolVariant = {
  w: 16,
  h: 16,
  p: [
    'M13 13.145a.844.844 0 0 1-.832.855H3.834A.846.846 0 0 1 3 13.142v-.856c0-2.257 3.333-3.429 3.333-3.429s.191-.35 0-.857c-.7-.531-.786-1.363-.833-3.429C5.644 2.503 7.056 2 8 2s2.356.502 2.5 2.571C10.453 6.637 10.367 7.47 9.667 8c-.191.506 0 .857 0 .857S13 10.03 13 12.286v.859z',
  ],
}

function getAvatarUrlCandidates(
  user: IAvatarUser | undefined
): ReadonlyArray<string> {
  return user?.avatarURL ? [user.avatarURL] : []
}

const getInitialStateForUser = (
  user: IAvatarUser | undefined
): Pick<IAvatarState, 'user' | 'candidates'> => ({
  user,
  candidates: getAvatarUrlCandidates(user),
})

/** A component for displaying a user avatar. */
export class Avatar extends React.Component<IAvatarProps, IAvatarState> {
  public static getDerivedStateFromProps(
    props: IAvatarProps,
    state: IAvatarState
  ) {
    if (
      props.user?.email !== state.user?.email ||
      props.user?.endpoint !== state.user?.endpoint ||
      props.user?.name !== state.user?.name ||
      props.user?.avatarURL !== state.user?.avatarURL
    ) {
      return getInitialStateForUser(props.user)
    }

    return null
  }

  public constructor(props: IAvatarProps) {
    super(props)

    const { user } = props

    this.state = {
      ...getInitialStateForUser(user),
      imageError: false,
    }
  }

  private getTitle() {
    const { title, accounts } = this.props
    const { user } = this.state

    if (title === null) {
      return undefined
    }

    if (title !== undefined) {
      return title
    }

    if (user?.name) {
      return (
        <>
          <Avatar title={null} user={user} accounts={accounts} />
          <div>
            <div>
              <strong>{user.name}</strong>
            </div>
            <div>{user.email}</div>
          </div>
        </>
      )
    }

    return user?.email ?? 'Unknown user'
  }

  private onImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { src } = e.currentTarget
    const candidates = this.state.candidates.filter(x => x !== src)
    this.setState({ candidates, imageError: candidates.length === 0 })
  }

  private onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (this.state.imageError) {
      this.setState({ imageError: false })
    }
  }

  public render() {
    const title = this.getTitle()

    if (this.props.tooltip === false) {
      return <div className="avatar-container">{this.renderAvatar()}</div>
    }

    return (
      <TooltippedContent
        className="avatar-container"
        tooltipClassName={this.props.title ? undefined : 'user-info'}
        tooltip={title}
        direction={TooltipDirection.NORTH}
        tagName="div"
      >
        {this.renderAvatar()}
      </TooltippedContent>
    )
  }

  private renderAvatar = () => {
    const { imageError, user } = this.state
    const alt = user
      ? `Avatar for ${user.name || user.email}`
      : `Avatar for unknown user`
    const now = Date.now()
    const src = this.state.candidates.find(c => {
      const lastFailed = FailingAvatars.get(c)
      return lastFailed === undefined || now - lastFailed > RetryLimit
    })

    return (
      <>
        {(!src || imageError) && (
          <Octicon symbol={DefaultAvatarSymbol} className="avatar" />
        )}
        {src && (
          <img
            className="avatar"
            // This is critical for the functionality of onImageRef, we need a
            // new Image element for each unique url.
            key={src}
            ref={this.onImageRef}
            src={src}
            alt={alt}
            onLoad={this.onImageLoad}
            onError={this.onImageError}
            style={{ display: imageError ? 'none' : undefined }}
            aria-hidden={this.props['aria-hidden']}
          />
        )}
      </>
    )
  }

  private onImageRef = (img: HTMLImageElement | null) => {
    // This is different from the onImageLoad react event handler because we're
    // never unsubscribing from this. If we were to use the react event handler
    // we'd miss errors that happen after the Avatar component (or img
    // component) has unmounted. We use a `key` on the img element to ensure
    // we're always using a new img element for each unique url.
    img?.addEventListener('error', () => {
      // Keep the map sorted on last failure, see pruneExpiredFailingAvatars
      FailingAvatars.delete(img.src)
      FailingAvatars.set(img.src, Date.now())
    })
  }

  private resetAvatarCandidates() {
    this.setState(getInitialStateForUser(this.state.user))
  }

  public componentDidMount() {
    window.addEventListener('online', this.onInternetConnected)
    pruneExpiredFailingAvatars()
  }

  public componentWillUnmount() {
    window.removeEventListener('online', this.onInternetConnected)
  }

  private onInternetConnected = () => {
    // Let's assume us being offline was the reason for failing to
    // load the avatars
    FailingAvatars.clear()

    // If we've been offline and therefore failed to load an avatar
    // we'll automatically retry when the user becomes connected again.
    if (this.state.candidates.length === 0) {
      this.resetAvatarCandidates()
    }
  }
}

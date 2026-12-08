import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Avatar } from '../../src/ui/lib/avatar'
import { AuthenticationForm } from '../../src/ui/lib/authentication-form'
import { getHTMLURL, getEndpointForRepository } from '../../src/lib/api'
import { reportError } from '../../src/main-process/exception-reporting'
import { Account } from '../../src/models/account'
import { findAccountForRemoteURL } from '../../src/lib/find-account'

describe('Gitea independence', () => {
  const user = {
    name: 'Example',
    email: 'example@example.com',
    avatarURL: undefined,
    endpoint: 'https://git.example.com/api/v1',
  }

  it('uses a local avatar fallback without a server-provided avatar', () => {
    const avatar = new Avatar({ accounts: [], user })
    assert.deepEqual(avatar.state.candidates, [])
  })

  it('uses the Gitea-provided avatar URL', () => {
    const avatarURL = 'https://git.example.com/avatars/example'
    const avatar = new Avatar({ accounts: [], user: { ...user, avatarURL } })
    assert.deepEqual(avatar.state.candidates, [avatarURL])
    assert(
      Avatar.getDerivedStateFromProps(
        { accounts: [], user: { ...user, avatarURL: `${avatarURL}-new` } },
        avatar.state
      )
    )
  })

  it('offers token sign-in without upstream OAuth credentials', () => {
    const html = renderToStaticMarkup(
      createElement(AuthenticationForm, {
        onBrowserSignInRequested: () => {},
        onTokenSignInRequested: () => {},
      })
    )
    assert.match(html, /Personal Access Token/)
    assert.doesNotMatch(html, /Use browser instead/)
  })

  it('submits a token from a dialog without nesting HTML forms', () => {
    const tokens: string[] = []
    const props = {
      embedded: true,
      onBrowserSignInRequested: () => assert.fail('Unexpected OAuth sign-in'),
      onTokenSignInRequested: (token: string) => tokens.push(token),
    }
    const html = renderToStaticMarkup(createElement(AuthenticationForm, props))
    assert.doesNotMatch(html, /<form/)
    const form = new AuthenticationForm(props)
    form.state = {
      token: 'example-token',
      useToken: true,
      showInstructions: false,
    }
    form.submit()
    assert.deepEqual(tokens, ['example-token'])
  })

  it('preserves the configured Gitea server port in links and endpoints', () => {
    assert.equal(
      getHTMLURL('https://git.example.com:3000/api/v1'),
      'https://git.example.com:3000'
    )
    assert.equal(
      getEndpointForRepository('https://git.example.com:3000/team/project'),
      'https://git.example.com:3000/api/v1'
    )
  })

  it('selects the account for a Gitea remote with a custom port', async () => {
    const account = new Account(
      'example',
      'https://git.example.com:3000/api/v1',
      'example-token',
      [],
      '',
      1,
      'Example'
    )
    const selected = await findAccountForRemoteURL(
      'https://git.example.com:3000/team/project.git',
      [account],
      async () =>
        assert.fail(
          'The matching account should be selected without probing other servers'
        )
    )
    assert.equal(selected, account)
  })

  it('keeps crash reports local', async t => {
    const fetch = t.mock.method(globalThis, 'fetch', () => {
      throw new Error('Crash reports must stay local')
    })
    await reportError(new Error('example'), { example: 'context' })
    assert.equal(fetch.mock.callCount(), 0)
  })
})

import { describe, it } from 'node:test'
import assert from 'node:assert'
import { Account } from '../../src/models/account'
import { findAccountForRemoteURL } from '../../src/lib/find-account'
import {
  getPlaceholderEndpoint,
  getGiteaAPIURL,
  getHTMLURL,
} from '../../src/lib/api'

describe('findAccountForRemoteURL', () => {
  const mockCanAccessRepository = (
    account: Account,
    owner: string,
    name: string
  ) => {
    // private repository, only this person can access it
    if (
      account.endpoint === getPlaceholderEndpoint() &&
      account.login === 'joan' &&
      owner === 'desktop' &&
      name === 'repo-fixture'
    ) {
      return Promise.resolve(true)
    }

    // public repository is accessible to everyone
    if (
      account.endpoint === getPlaceholderEndpoint() &&
      owner === 'inkscape' &&
      name === 'inkscape'
    ) {
      return Promise.resolve(true)
    }

    return Promise.resolve(false)
  }

  const accounts: ReadonlyArray<Account> = [
    new Account(
      'joan',
      getPlaceholderEndpoint(),
      'deadbeef',
      [],
      '',
      1,
      'Gitea',
      'free'
    ),
    new Account(
      'joel',
      getGiteaAPIURL('https://git.mycompany.com'),
      'deadbeef',
      [],
      '',
      2,
      'My Company',
      'free'
    ),
  ]

  it('gives no account for an unconfigured server', async () => {
    const account = await findAccountForRemoteURL(
      'https://gitlab.com/inkscape/inkscape.git',
      accounts,
      mockCanAccessRepository
    )
    assert(account === null)
  })

  it('gives no account for a non-existent owner/name repository', async () => {
    const account = await findAccountForRemoteURL(
      'desktop/nonexistent-repo-fixture',
      accounts,
      mockCanAccessRepository
    )
    assert(account === null)
  })

  it('finds the anonymous account for a public owner/name repository', async () => {
    const account = await findAccountForRemoteURL(
      'inkscape/inkscape',
      [],
      mockCanAccessRepository
    )
    assert(account !== null)
    assert.deepStrictEqual(account, Account.anonymous())
  })

  it('finds the anonymous account for a public repository on the placeholder endpoint', async () => {
    const account = await findAccountForRemoteURL(
      `${getHTMLURL(getPlaceholderEndpoint())}/inkscape/inkscape`,
      [],
      mockCanAccessRepository
    )
    assert(account !== null)
    assert.deepStrictEqual(account, Account.anonymous())
  })

  it('finds the account for an owner/name repository', async () => {
    const account = await findAccountForRemoteURL(
      'inkscape/inkscape',
      accounts,
      mockCanAccessRepository
    )
    assert(account !== null)
    assert.deepStrictEqual(account.login, 'joan')
  })

  it('finds the account for a configured Gitea endpoint', async () => {
    const account = await findAccountForRemoteURL(
      `${getHTMLURL(getPlaceholderEndpoint())}/inkscape/inkscape.git`,
      accounts,
      mockCanAccessRepository
    )
    assert(account !== null)
    assert.deepStrictEqual(account.login, 'joan')
  })

  it('finds the account for another Gitea endpoint', async () => {
    const account = await findAccountForRemoteURL(
      'https://git.mycompany.com/inkscape/inkscape.git',
      accounts,
      mockCanAccessRepository
    )
    assert(account !== null)
    assert.deepStrictEqual(account.login, 'joel')
  })

  it('finds the account for a private owner/name repository', async () => {
    const account = await findAccountForRemoteURL(
      'desktop/repo-fixture',
      accounts,
      mockCanAccessRepository
    )
    assert(account !== null)
    assert.deepStrictEqual(account.login, 'joan')
  })

  it('cannot see a private owner/name repository without credentials', async () => {
    const account = await findAccountForRemoteURL(
      'desktop/repo-fixture',
      [],
      mockCanAccessRepository
    )
    assert(account === null)
  })
})

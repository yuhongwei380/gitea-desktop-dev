import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { getPullRequestURL } from '../../src/lib/helpers/pull-request-url'

describe('getPullRequestURL', () => {
  const repo = 'https://git.example.org/team/nebula-ng'

  it('opens the Gitea compare page for a published branch', () => {
    assert.equal(
      getPullRequestURL(repo, 'master', 'change-issue-type'),
      `${repo}/compare/master...change-issue-type`
    )
  })

  it('preserves branch paths and escapes URL delimiters', () => {
    assert.equal(
      getPullRequestURL(repo + '/', 'release/v1', 'fix/#12%'),
      `${repo}/compare/release/v1...fix/%2312%25`
    )
  })

  it('identifies a renamed fork on the parent compare page', () => {
    assert.equal(
      getPullRequestURL(repo, 'main', 'topic', 'alice/my-fork'),
      `${repo}/compare/main...alice/my-fork:topic`
    )
  })

  it('leaves the base to Gitea when unspecified', () => {
    assert.equal(
      getPullRequestURL(repo, undefined, 'topic'),
      `${repo}/compare/topic`
    )
  })
})

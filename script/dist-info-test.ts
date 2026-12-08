import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { getUpdatesURL, shouldMakeDelta } from './dist-info'

describe('Gitea Desktop updates', () => {
  for (const channel of ['production', 'beta', 'test', 'development']) {
    for (const arch of ['x64', 'arm64']) {
      it(`disables the upstream feed and deltas for ${channel}/${arch}`, t => {
        const previousEnv = { ...process.env }
        t.after(() => {
          process.env = previousEnv
        })
        process.env.RELEASE_CHANNEL = channel
        process.env.npm_config_arch = arch

        assert.equal(getUpdatesURL(), '')
        assert.equal(shouldMakeDelta(), false)
      })
    }
  }
})

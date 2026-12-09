import { afterEach, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'fs/promises'
import { join } from 'path'
import { tmpdir } from 'os'
import { LicenseNotices } from '../../src/lib/branding'
import {
  confirmLicense,
  showLicenseDialog,
} from '../../src/main-process/license'

describe('License acceptance', () => {
  let userDataPath: string

  beforeEach(async () => {
    userDataPath = await mkdtemp(join(tmpdir(), 'gitea-license-'))
  })

  afterEach(() => rm(userDataPath, { recursive: true, force: true }))

  it('blocks use when the user declines and asks again on the next launch', async () => {
    let prompts = 0
    const decline = async () => {
      prompts++
      return false
    }
    assert.equal(await confirmLicense(userDataPath, decline), false)
    await assert.rejects(readFile(join(userDataPath, 'accepted-license')))
    assert.equal(await confirmLicense(userDataPath, decline), false)
    assert.equal(prompts, 2)
  })

  it('persists explicit acceptance and skips the prompt on subsequent launches', async () => {
    assert.equal(await confirmLicense(userDataPath, async () => true), true)
    assert.equal(
      await readFile(join(userDataPath, 'accepted-license'), 'utf8'),
      JSON.stringify(LicenseNotices)
    )
    assert.equal(
      await confirmLicense(userDataPath, async () =>
        assert.fail('The current notices have already been accepted')
      ),
      true
    )
  })

  it('requires renewed acceptance when the stored notices differ', async () => {
    await writeFile(join(userDataPath, 'accepted-license'), 'Older notices')
    assert.equal(await confirmLicense(userDataPath, async () => false), false)
  })

  it('does not allow use when acceptance cannot be saved', async () => {
    await assert.rejects(
      confirmLicense(userDataPath, async () => {
        await mkdir(join(userDataPath, 'accepted-license'))
        return true
      })
    )
  })

  it('does not allow use when the acceptance record cannot be read', async () => {
    const invalidPath = join(userDataPath, 'not-a-directory')
    await writeFile(invalidPath, '')
    await assert.rejects(
      confirmLicense(invalidPath, async () =>
        assert.fail('Unreadable acceptance must stop startup')
      )
    )
  })

  it('does not allow use when the license prompt fails', async () => {
    await assert.rejects(
      confirmLicense(userDataPath, async () => {
        throw new Error('Unable to display license')
      }),
      /Unable to display license/
    )
  })
})

describe('License dialog languages', () => {
  for (const [locale, language] of [
    ['zh-TW', 'zh'],
    ['en-US', 'en'],
  ] as const) {
    it(`shows ${language} notices for ${locale} and treats closing as refusal`, async () => {
      assert.equal(
        await showLicenseDialog(locale, async options => {
          assert(options.detail?.includes(LicenseNotices[language][0]))
          assert.equal(options.defaultId, 0)
          assert.equal(options.cancelId, 0)
          return { response: 0, checkboxChecked: false }
        }),
        false
      )
    })
  }

  it('switches Chinese to English and back without accepting the license', async () => {
    let prompts = 0
    const responses = [2, 2, 0]
    assert.equal(
      await showLicenseDialog('zh-CN', async options => {
        const language = prompts === 1 ? 'en' : 'zh'
        assert(options.detail?.includes(LicenseNotices[language][0]))
        return { response: responses[prompts++], checkboxChecked: false }
      }),
      false
    )
    assert.equal(prompts, 3)
  })

  it('allows use only after explicit agreement', async () => {
    assert.equal(
      await showLicenseDialog('en-US', async () => ({
        response: 1,
        checkboxChecked: false,
      })),
      true
    )
  })
})

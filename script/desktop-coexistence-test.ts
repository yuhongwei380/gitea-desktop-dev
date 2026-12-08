import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve, win32, posix } from 'node:path'
import { runInNewContext } from 'node:vm'
import { ModuleKind, transpileModule } from 'typescript'
import { parseRemote } from '../app/src/lib/remote-parsing'

const requireModule = createRequire(resolve('package.json'))

function loadSource(
  file: string,
  modules: Record<string, unknown>,
  globals: Record<string, unknown>
) {
  const exports = {}
  const { outputText } = transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ModuleKind.CommonJS, esModuleInterop: true },
  })
  runInNewContext(outputText, {
    exports,
    require: (name: string) => modules[name] ?? requireModule(name),
    log: { error: () => {} },
    ...globals,
  })
  return exports as Record<string, (...args: unknown[]) => Promise<void>>
}

describe('Desktop coexistence', () => {
  it('installs gitea-desktop commands and removes only its own legacy aliases on Windows', async () => {
    const root = 'C:\\Apps\\GiteaDesktop'
    const bin = win32.join(root, 'bin')
    const githubBin = 'C:\\Apps\\GitHubDesktop\\bin'
    const files = new Map([
      [win32.join(bin, 'github'), 'old Gitea alias'],
      [win32.join(bin, 'github.bat'), 'old Gitea alias'],
      [win32.join(githubBin, 'github.bat'), 'GitHub command'],
    ])
    let paths = [githubBin]
    const updater = loadSource(
      'app/src/main-process/squirrel-updater.ts',
      {
        path: win32,
        'fs/promises': {
          mkdir: async () => {},
          writeFile: async (path: string, data: string) =>
            files.set(path, data),
          rm: async (path: string) => files.delete(path),
        },
        '../lib/process/win32': {
          getPathSegments: () => paths,
          setPathSegments: async (value: string[]) =>
            (paths = Array.from(value)),
        },
        '../ui/lib/path-exists': {},
      },
      {
        process: {
          execPath: win32.join(root, 'app-0.0.1', 'GiteaDesktop.exe'),
        },
      }
    )

    await updater.installWindowsCLI()
    await updater.installWindowsCLI()
    assert.match(
      files.get(win32.join(bin, 'gitea-desktop.bat'))!,
      /static\\gitea-desktop\.bat/
    )
    assert.match(
      files.get(win32.join(bin, 'gitea-desktop'))!,
      /static\/gitea-desktop\.sh/
    )
    assert(!files.has(win32.join(bin, 'github.bat')))
    assert(!files.has(win32.join(bin, 'github')))
    assert.equal(
      files.get(win32.join(githubBin, 'github.bat')),
      'GitHub command'
    )
    assert.deepEqual(paths, [githubBin, bin])

    await updater.uninstallWindowsCLI()
    assert.deepEqual(paths, [githubBin])
  })

  for (const dev of [false, true]) {
    it(`launches the Gitea executable from the Windows CLI (dev=${dev})`, () => {
      let executable = ''
      let launchArgs: string[] = []
      const child = { on: () => child, unref: () => {} }
      const env = { ELECTRON_RUN_AS_NODE: '1' }
      loadSource(
        'app/src/cli/main.ts',
        {
          path: win32,
          '../lib/remote-parsing': { parseRemote },
          child_process: {
            spawn: (path: string, args: string[]) => {
              executable = path
              launchArgs = Array.from(args)
              return child
            },
          },
        },
        {
          __DEV__: dev,
          __dirname: 'C:\\Apps\\GiteaDesktop\\app-0.0.1\\resources\\app',
          process: {
            platform: 'win32',
            argv: ['node', 'cli.js', 'open', 'D:\\repos\\example'],
            env,
          },
        }
      )
      assert.equal(
        executable,
        `C:\\Apps\\GiteaDesktop\\app-0.0.1\\GiteaDesktop${
          dev ? '-dev' : ''
        }.exe`
      )
      assert.deepEqual(launchArgs, ['--cli-open=D:\\repos\\example'])
      assert(!('ELECTRON_RUN_AS_NODE' in env))
    })
  }

  for (const url of [
    'https://git.example.com/team/project.git',
    'git@git.example.com:team/project.git',
    'team/project',
    '',
  ]) {
    it(`requires an explicit server when cloning: ${url || '(empty)'}`, () => {
      const launches: string[][] = []
      const child = { on: () => child, unref: () => {} }
      const invoke = () =>
        loadSource(
          'app/src/cli/main.ts',
          {
            path: win32,
            '../lib/remote-parsing': { parseRemote },
            child_process: {
              spawn: (_path: string, args: string[]) => {
                launches.push(Array.from(args))
                return child
              },
            },
          },
          {
            __DEV__: false,
            __dirname: 'C:\\Apps\\GiteaDesktop\\app-0.0.1\\resources\\app',
            process: {
              platform: 'win32',
              argv: ['node', 'cli.js', 'clone', url],
              env: {},
              stderr: { write: () => {} },
              exit: (code: number) => {
                throw new Error(`exit:${code}`)
              },
            },
          }
        )
      if (parseRemote(url)) {
        invoke()
        assert.deepEqual(launches, [[`--cli-clone=${url}`]])
      } else {
        assert.throws(invoke, /exit:1/)
        assert.equal(launches.length, 0)
      }
    })
  }

  for (const legacyOwner of ['GitHub', 'Gitea']) {
    it(`installs the macOS CLI while respecting the ${legacyOwner} legacy command`, async () => {
      const packagedPath =
        '/Applications/Gitea Desktop.app/Contents/Resources/app/static/gitea-desktop.sh'
      const legacyTarget =
        legacyOwner === 'Gitea'
          ? '/Applications/Gitea Desktop.app/Contents/Resources/app/static/github.sh'
          : '/Applications/GitHub Desktop.app/Contents/Resources/app/static/github.sh'
      const links = new Map([
        ['/usr/local/bin/github', legacyTarget],
        ['/usr/local/bin/gitea', '/opt/homebrew/bin/gitea'],
        ['/usr/local/bin/tea', '/opt/homebrew/bin/tea'],
        ['/usr/local/bin/gt', '/opt/homebrew/bin/gt'],
      ])
      const installer = loadSource(
        'app/src/ui/lib/install-cli.ts',
        {
          path: posix,
          'fs-admin': {},
          'fs/promises': {
            mkdir: async () => {},
            readlink: async (path: string) => {
              if (!links.has(path)) {
                throw Object.assign(new Error('missing'), { code: 'ENOENT' })
              }
              return links.get(path)
            },
            unlink: async (path: string) => {
              if (!links.delete(path)) {
                throw Object.assign(new Error('missing'), { code: 'ENOENT' })
              }
            },
            symlink: async (target: string, path: string) =>
              links.set(path, target),
          },
        },
        { __dirname: '/Applications/Gitea Desktop.app/Contents/Resources/app' }
      )

      await installer.installCLI()
      await installer.installCLI()
      assert.equal(links.get('/usr/local/bin/gitea-desktop'), packagedPath)
      assert.equal(links.get('/usr/local/bin/gitea'), '/opt/homebrew/bin/gitea')
      assert.equal(links.get('/usr/local/bin/tea'), '/opt/homebrew/bin/tea')
      assert.equal(links.get('/usr/local/bin/gt'), '/opt/homebrew/bin/gt')
      assert.equal(
        links.get('/usr/local/bin/github'),
        legacyOwner === 'Gitea' ? undefined : legacyTarget
      )
    })
  }
})

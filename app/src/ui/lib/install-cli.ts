import * as Path from 'path'

import * as fsAdmin from 'fs-admin'
import { mkdir, readlink, symlink, unlink } from 'fs/promises'

/** The path for the installed command line tool. */
export const InstalledCLIPath = '/usr/local/bin/gitea-desktop'

/** The path to the packaged CLI. */
const PackagedPath = Path.resolve(__dirname, 'static', 'gitea-desktop.sh')

/** Install the command line tool on macOS. */
export async function installCLI(): Promise<void> {
  const installedPath = await getResolvedInstallPath()
  if (installedPath !== PackagedPath) {
    try {
      await symlinkCLI(false)
    } catch (e) {
      // If we error without running as an admin, try again as an admin.
      await symlinkCLI(true)
    }
  }

  for (const legacyPath of ['/usr/local/bin/github', '/usr/local/bin/gitea']) {
    const legacyTarget = await getResolvedInstallPath(legacyPath)
    if (
      legacyTarget !== null &&
      [PackagedPath, Path.resolve(__dirname, 'static', 'github.sh')].includes(
        Path.resolve(Path.dirname(legacyPath), legacyTarget)
      )
    ) {
      try {
        await removeExistingSymlink(false, legacyPath)
      } catch (e) {
        await removeExistingSymlink(true, legacyPath)
      }
    }
  }
}

async function getResolvedInstallPath(
  installedPath = InstalledCLIPath
): Promise<string | null> {
  try {
    return await readlink(installedPath)
  } catch {
    return null
  }
}

function removeExistingSymlink(
  asAdmin: boolean,
  installedPath = InstalledCLIPath
) {
  if (!asAdmin) {
    return unlink(installedPath).catch(error => {
      if (error.code !== 'ENOENT') {
        throw error
      }
    })
  }

  return new Promise<void>((resolve, reject) => {
    fsAdmin.unlink(installedPath, error => {
      if (
        error !== null &&
        (error as NodeJS.ErrnoException).code !== 'ENOENT'
      ) {
        reject(
          new Error(
            `Failed to remove file at ${installedPath}. Authorization of Gitea Desktop Helper is required.`
          )
        )
        return
      }

      resolve()
    })
  })
}

function createDirectories(asAdmin: boolean) {
  const path = Path.dirname(InstalledCLIPath)

  if (!asAdmin) {
    return mkdir(path, { recursive: true })
  }

  return new Promise<void>((resolve, reject) => {
    fsAdmin.makeTree(path, error => {
      if (error !== null) {
        reject(
          new Error(
            `Failed to create intermediate directories to ${InstalledCLIPath}`
          )
        )
        return
      }

      resolve()
    })
  })
}

function createNewSymlink(asAdmin: boolean) {
  if (!asAdmin) {
    return symlink(PackagedPath, InstalledCLIPath)
  }

  return new Promise<void>((resolve, reject) => {
    fsAdmin.symlink(PackagedPath, InstalledCLIPath, error => {
      if (error !== null) {
        reject(
          new Error(`Failed to symlink ${PackagedPath} to ${InstalledCLIPath}`)
        )
        return
      }

      resolve()
    })
  })
}

async function symlinkCLI(asAdmin: boolean): Promise<void> {
  await removeExistingSymlink(asAdmin)
  await createDirectories(asAdmin)
  await createNewSymlink(asAdmin)
}

import * as path from 'path'
import { promisify } from 'util'

import { ProjectURL } from '../../app/src/lib/branding'

import _legalEagle from 'legal-eagle'
const legalEagle = promisify(_legalEagle)

import { getVersion } from '../../app/package-info'
import { readFile, writeFile } from 'fs/promises'

const assertValidLicensesIn = async (dir: string) => {
  const summary = await legalEagle({
    path: dir,
    omitPermissive: true,
  })

  // Sourced from OSPOs license-policy
  const additionalAllowedLicenses = [
    '0BSD',
    'BlueOak-1.0.0',
    'Python-2.0',
    'MPL-2.0',
    'CC0-1.0',
  ]

  for (const key in summary) {
    const license = summary[key]
    if (additionalAllowedLicenses.includes(license.license)) {
      delete summary[key]
    }
  }

  if (Object.keys(summary).length > 0) {
    let licensesMessage = ''
    for (const key in summary) {
      const license = summary[key]
      licensesMessage += `${key} (${license.repository}): ${license.license}\n`
    }

    const message = `The following dependencies have unknown or non-permissive licenses. Review these dependencies before distributing the application:\n${licensesMessage}`
    throw new Error(message)
  }
}

export async function updateLicenseDump(
  projectRoot: string,
  outRoot: string
): Promise<void> {
  const appRoot = path.join(projectRoot, 'app')
  const outPath = path.join(outRoot, 'static', 'licenses.json')

  await assertValidLicensesIn(projectRoot)
  await assertValidLicensesIn(appRoot)

  const summary = await legalEagle({
    path: appRoot,
  })

  // legal-eagle still chooses to ignore the LICENSE at the root
  // this injects the current license and pins the source URL before we
  // dump the JSON file to disk
  const licenseSource = path.join(projectRoot, 'LICENSE')
  const licenseText = await readFile(licenseSource, { encoding: 'utf-8' })
  const appVersion = getVersion()

  summary[`gitea-desktop@${appVersion}`] = {
    repository: ProjectURL,
    license: 'MIT',
    source: `${ProjectURL}/blob/main/LICENSE`,
    sourceText: licenseText,
  }

  await writeFile(outPath, JSON.stringify(summary), { encoding: 'utf8' })
}

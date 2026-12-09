import { mkdir, readFile, writeFile } from 'fs/promises'
import { join } from 'path'
import type { MessageBoxOptions, MessageBoxReturnValue } from 'electron'
import { LicenseLanguage, LicenseNotices } from '../lib/branding'
import { isErrnoException } from '../lib/errno-exception'

/** Require acceptance before creating the application window or handling actions. */
export async function confirmLicense(
  userDataPath: string,
  requestAcceptance: () => Promise<boolean>
): Promise<boolean> {
  const acceptancePath = join(userDataPath, 'accepted-license')
  const notices = JSON.stringify(LicenseNotices)

  try {
    if ((await readFile(acceptancePath, 'utf8')) === notices) {
      return true
    }
  } catch (error) {
    if (!isErrnoException(error) || error.code !== 'ENOENT') {
      throw error
    }
  }

  if (!(await requestAcceptance())) {
    return false
  }

  // Store the accepted text so changed notices require renewed acceptance.
  await mkdir(userDataPath, { recursive: true })
  await writeFile(acceptancePath, notices, 'utf8')
  return true
}

export async function showLicenseDialog(
  locale: string,
  showMessageBox: (options: MessageBoxOptions) => Promise<MessageBoxReturnValue>
): Promise<boolean> {
  let language: LicenseLanguage = locale.startsWith('zh') ? 'zh' : 'en'
  while (true) {
    const isChinese = language === 'zh'
    const { response } = await showMessageBox({
      type: 'info',
      title: isChinese
        ? 'Gitea Desktop unofficial — 许可与声明'
        : 'Gitea Desktop unofficial — License and Notices',
      message: isChinese
        ? '使用 Gitea Desktop 前，请阅读许可与声明'
        : 'Review the license and notices before using Gitea Desktop',
      detail: `${LicenseNotices[language].join('\n\n')}\n\n${
        isChinese
          ? '点击“同意并继续”表示接受上述条款；如不同意，软件将退出。'
          : 'Choose Agree and Continue to accept these terms. If you disagree, the application will exit.'
      }`,
      icon: join(
        __dirname,
        'static',
        __WIN32__ ? 'icon-logo.ico' : 'gitea.png'
      ),
      buttons: isChinese
        ? ['不同意并退出', '同意并继续', 'English']
        : ['Decline and Exit', 'Agree and Continue', '中文'],
      defaultId: 0,
      cancelId: 0,
      noLink: true,
    })
    if (response !== 2) {
      return response === 1
    }
    language = isChinese ? 'en' : 'zh'
  }
}

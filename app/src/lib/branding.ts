export const ProjectURL = 'https://github.com/yuhongwei380/gitea-desktop-dev'
export const ProjectIssuesURL = `${ProjectURL}/issues`
export const ProjectReleasesURL = `${ProjectURL}/releases`
export const UserGuideURL = 'https://docs.gitea.cn/'
export const UnofficialNotice =
  'An independent, unofficial desktop client for Gitea. Not affiliated with or endorsed by the Gitea project.'

export type LicenseLanguage = 'en' | 'zh'

export const LicenseNotices: Readonly<
  Record<LicenseLanguage, ReadonlyArray<string>>
> = {
  en: [
    UnofficialNotice,
    'This is an open source project derived from the MIT-licensed GitHub Desktop source. Its user interface follows GitHub Desktop, with compatibility adaptations for Gitea. This project is not affiliated with or endorsed by GitHub.',
    'The Gitea logo is used to identify the product this client works with. Product names, logos, trademarks, interface assets and other copyrighted materials remain the property of their respective rights holders. Referencing or reusing them does not transfer ownership or grant trademark rights; their original licenses and usage terms still apply.',
    'This software is provided under the MIT license, AS IS, without warranty. Use, copying, modification and distribution must preserve the applicable copyright and permission notices. Included open source components retain their respective licenses and copyright notices, available in Help > About > Open Source Notices.',
    'Usage statistics and crash reports are not uploaded. Diagnostic logs remain on your device. Connecting to a Gitea server or Git remote sends the requests needed for the operation to that server; its terms and privacy policy apply.',
  ],
  zh: [
    '本项目是独立开发的非官方 Gitea 桌面客户端，与 Gitea 项目不存在隶属或官方认可关系。',
    '本项目为基于 GitHub Desktop 的 MIT 许可源代码衍生的开源项目。用户界面沿用 GitHub Desktop 的设计，并针对 Gitea 进行了兼容性改造。本项目与 GitHub 不存在隶属或官方认可关系。',
    '本项目引用 Gitea Logo，以标识本客户端所兼容的产品。产品名称、Logo、商标、界面素材及其他受版权保护的内容，其权利仍归各自权利人所有。引用或复用不代表权利转让，也不授予商标使用权；相关内容仍须遵守原有许可和使用条款。',
    '本软件按 MIT 许可证以“现状”提供，不作任何担保。使用、复制、修改和分发时，须保留适用的版权声明及许可声明。所含开源组件仍适用各自的许可证和版权声明，可在 Help（帮助）> About（关于）> Open Source Notices（开源声明）中查看。',
    '本软件不上传使用统计或崩溃报告，诊断日志保留在本机。连接 Gitea 服务器或 Git 远程仓库时，会向该服务器发送执行操作所需的请求，并适用该服务器的条款和隐私政策。',
  ],
}

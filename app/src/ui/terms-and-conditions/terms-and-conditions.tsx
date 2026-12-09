import * as React from 'react'
import { Dialog, DialogContent, DefaultDialogFooter } from '../dialog'
import { LinkButton } from '../lib/link-button'
import { LicenseLanguage, LicenseNotices, ProjectURL } from '../../lib/branding'

interface ITermsAndConditionsProps {
  readonly onDismissed: () => void
}

interface ITermsAndConditionsState {
  readonly language: LicenseLanguage
}

export class TermsAndConditions extends React.Component<
  ITermsAndConditionsProps,
  ITermsAndConditionsState
> {
  public state: ITermsAndConditionsState = {
    language: navigator.language.startsWith('zh') ? 'zh' : 'en',
  }

  private toggleLanguage = () => {
    this.setState(({ language }) => ({
      language: language === 'zh' ? 'en' : 'zh',
    }))
  }

  public render() {
    const { language } = this.state
    const isChinese = language === 'zh'
    return (
      <Dialog
        id="terms-and-conditions"
        title={
          isChinese
            ? 'Gitea Desktop Unofficial — 许可与隐私'
            : 'Gitea Desktop Unofficial — License and Privacy'
        }
        onSubmit={this.props.onDismissed}
        onDismissed={this.props.onDismissed}
      >
        <DialogContent>
          <LinkButton onClick={this.toggleLanguage}>
            {isChinese ? 'English' : '中文'}
          </LinkButton>
          {LicenseNotices[language].map(notice => (
            <p key={notice} lang={language}>
              {notice}
            </p>
          ))}
          <LinkButton uri={`${ProjectURL}/blob/main/LICENSE`}>
            {isChinese ? 'MIT 许可证' : 'MIT license'}
          </LinkButton>
        </DialogContent>
        <DefaultDialogFooter buttonText={isChinese ? '关闭' : 'Close'} />
      </Dialog>
    )
  }
}

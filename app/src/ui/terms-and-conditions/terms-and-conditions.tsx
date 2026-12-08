import * as React from 'react'
import { Dialog, DialogContent, DefaultDialogFooter } from '../dialog'
import { LinkButton } from '../lib/link-button'
import { ProjectURL, UnofficialNotice } from '../../lib/branding'

interface ITermsAndConditionsProps {
  readonly onDismissed: () => void
}

export class TermsAndConditions extends React.Component<ITermsAndConditionsProps> {
  public render() {
    return (
      <Dialog
        id="terms-and-conditions"
        title="Gitea Desktop Unofficial — License and Privacy"
        onSubmit={this.props.onDismissed}
        onDismissed={this.props.onDismissed}
      >
        <DialogContent>
          <p>{UnofficialNotice}</p>
          <p>
            This application is provided under the MIT license, without
            warranty. Included open source components retain their respective
            licenses and copyright notices, available in Open Source Notices.
          </p>
          <p>
            Usage statistics and crash reports are not uploaded. Diagnostic logs
            remain on your device. Connecting to a Gitea server or Git remote
            sends the requests needed for the operation to that server; its
            terms and privacy policy apply.
          </p>
          <LinkButton uri={`${ProjectURL}/blob/main/LICENSE`}>
            MIT license
          </LinkButton>
        </DialogContent>
        <DefaultDialogFooter />
      </Dialog>
    )
  }
}

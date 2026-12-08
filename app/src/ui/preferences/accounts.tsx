import * as React from 'react'
import { Account } from '../../models/account'
import { lookupPreferredEmail } from '../../lib/email'
import { getHTMLURL } from '../../lib/api'
import { Button } from '../lib/button'
import { Row } from '../lib/row'
import { DialogContent, DialogPreferredFocusClassName } from '../dialog'
import { Avatar } from '../lib/avatar'

interface IAccountsProps {
  readonly accounts: ReadonlyArray<Account>
  readonly onEnterpriseSignIn: () => void
  readonly onLogout: (account: Account) => void
}

export class Accounts extends React.Component<IAccountsProps> {
  private logout = (account: Account) => () => this.props.onLogout(account)

  public render() {
    return (
      <DialogContent className="accounts-tab">
        <h2>Gitea accounts</h2>
        {this.props.accounts.map(account => (
          <Row
            className="account-info"
            key={`${account.endpoint}:${account.id}`}
          >
            <div className="user-info-container">
              <Avatar
                accounts={this.props.accounts}
                user={{
                  name: account.name,
                  email: lookupPreferredEmail(account),
                  avatarURL: account.avatarURL,
                  endpoint: account.endpoint,
                }}
              />
              <div className="user-info">
                <div className="account-title">@{account.login}</div>
                <div className="endpoint">{getHTMLURL(account.endpoint)}</div>
              </div>
            </div>
            <Button onClick={this.logout(account)}>
              {__DARWIN__ ? 'Sign Out' : 'Sign out'}
            </Button>
          </Row>
        ))}
        <Button
          onClick={this.props.onEnterpriseSignIn}
          className={DialogPreferredFocusClassName}
        >
          Add Gitea account
        </Button>
      </DialogContent>
    )
  }
}

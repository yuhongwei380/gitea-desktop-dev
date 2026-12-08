import { AccountsStore } from './accounts-store'
import { ICopilotCommitMessage } from '../copilot-commit-message'
import { Emitter, Disposable } from 'event-kit'

/** Compatibility surface for the disabled upstream AI integration. */
export class CopilotStore {
  private readonly emitter = new Emitter()

  public constructor(_accountsStore: AccountsStore) {}

  public async generateCommitMessage(
    _diff: string,
    _repositoryPath: string
  ): Promise<ICopilotCommitMessage> {
    throw new Error(
      'AI commit message generation is unavailable in Gitea Desktop Unofficial.'
    )
  }

  public onDidError(fn: (e: Error) => void): Disposable {
    return this.emitter.on('did-error', fn)
  }
}

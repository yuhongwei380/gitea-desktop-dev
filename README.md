# Gitea Desktop Unofficial

<img src="app/static/logos/gitea.png" width="128" alt="Gitea Desktop Unofficial logo" />

An independent, unofficial Git desktop client for Gitea, built with Electron,
TypeScript, and React. This project is not affiliated with or endorsed by Gitea.

## Download and updates

Download installers from this repository's [Releases](https://github.com/yuhongwei380/gitea-desktop-dev/releases).
Builds target Windows, macOS (Intel and Apple Silicon), and Linux.
Unsigned builds may require confirmation from your operating system.

Automatic updates are disabled until this project has its own compatible update
feed. This application never installs GitHub Desktop updates. Install a release
from this repository to update manually.

## Connect to Gitea

Add your Gitea instance URL and sign in with a Personal Access Token generated in
your instance's **Settings → Applications**. Browser sign-in requires an OAuth2
application registered with that instance and credentials supplied when building:
`DESKTOP_OAUTH_CLIENT_ID` and `DESKTOP_OAUTH_CLIENT_SECRET`. The production callback
is `x-gitea-desktop-auth://oauth`; development uses `x-gitea-desktop-dev-auth://oauth`.

Clone with a complete HTTPS or SSH repository URL, for example
`https://git.example.com/owner/repository.git`. No default hosting provider is
inferred from `owner/repository`.

## Desktop command and coexistence

The desktop launcher command is **`gitea-desktop`**:

```sh
gitea-desktop open /path/to/repository
gitea-desktop clone https://git.example.com/owner/repository.git
```

On Windows, installation adds the app's own `bin` directory to the user PATH.
On macOS, use the application's install command-line tool action.
The desktop command is separate from Gitea's CLI tools and does not replace
`gt`, `tea`, or a separately installed `gitea` server command.

Gitea Desktop uses its own executable, application identity, data directory,
single-instance lock, and `x-gitea-client` / `x-gitea-desktop-auth` protocols.
It can run alongside GitHub Desktop. Migration removes legacy desktop aliases
only when they belong to this application; another installation's commands and
protocol handlers are preserved.

## Privacy

Usage statistics and crash reports are not uploaded. Diagnostic logs remain on
your device. Avatars use URLs returned by the configured server, with a local
fallback. GitHub Copilot integration is unavailable. Git and Gitea operations
communicate with the servers you configure. Git remotes hosted elsewhere remain
usable as ordinary Git repositories.

## Development

Install Node.js 24 and the vendored Yarn dependencies, then build:

```sh
node vendor/yarn-1.21.1.js install
node vendor/yarn-1.21.1.js build:prod
node vendor/yarn-1.21.1.js package
```

Use `RELEASE_CHANNEL=production` for a production app. Unsigned packaging uses
`RELEASE_CHANNEL=development`; this does not change the already built app's identity.
See [build documentation](docs/contributing/setup.md) for prerequisites.

Publishing a GitHub Release triggers `.github/workflows/release.yml`, which builds
the release tag and attaches installers. Pushing a tag alone does not trigger that
workflow. A manual run can also build an existing tag. GitHub is used for source
hosting, issue tracking, and release artifact distribution.

## License and origin

Released under the [MIT license](LICENSE). This project derives from the MIT-licensed
GitHub Desktop source. Upstream copyright notices and dependency licenses are
retained; they do not imply affiliation or endorsement. The Gitea logo identifies
the software this unofficial client works with and does not imply an official product.

On first launch, a license window explains the project's open source license,
GitHub Desktop UI origin, Gitea compatibility changes, and third-party ownership
of product names and logos. You must choose **Agree and Continue** to open the
application; declining or closing the window exits. Acceptance is saved locally,
and updated notices require acceptance again. The notices can also be reviewed
in **Help → About → License and Privacy**. Both windows offer Chinese and English
versions, initially following the system language, with a language switch.

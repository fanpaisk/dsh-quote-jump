# Release checklist

As of 2026-12-17. No GitHub repository has been created, nothing has been pushed, and no npm package has been published.

## Current state

- Source: G:/pugin-creat/dsh-quote-jump.
- npm name dsh-quote-jump was free on the registry at check time.
- GitHub account fanpaisk exists and owns fanpaisk/dsh-pushplus-notify. The name fanpaisk/dsh-quote-jump returned 404 at check time, so it appears free.
- The package points at https://github.com/fanpaisk/dsh-quote-jump and author fanpaisk. Confirm both before publishing.
- Installed in the Web profile only, via a link. Desktop profile is untouched.
- Verification: npm test passes (18 tests); browser E2E was run against DSH 0.2.2-rc.5 and asserts the exact highlighted text.
- Latest DSH on npm is 0.3.0-rc.3, which requires Node ^24.22.3 or >=26.13.1. This machine has Node 24.14.0, so 0.3.x is not runtime-tested; see docs/DECISIONS.md D11.
- Prepared materials: docs/UPSTREAM_DISCUSSION.md (draft GitHub Discussions proposal) and docs/SUBMISSIONS.md (marketplace copy/checklist).

## Blocking decisions

1. Whether to publish a standalone plugin given the prior art in docs/DECISIONS.md.
2. Which index or marketplace to list in. The in-app Discover tab requires configured index URLs. dsh-plugin.org is community-run and requires a README authorization statement; that statement has deliberately not been added yet. Prepared copy is in docs/SUBMISSIONS.md.
3. Post the upstream Discussion. The official repository has issues disabled and does not accept external pull requests at the moment; proposals go through GitHub Discussions. A GitHub sign-in is required. See docs/UPSTREAM_DISCUSSION.md.

## Steps that need the user's credentials

1. Confirm the GitHub account and create the public repository fanpaisk/dsh-quote-jump.
2. Push the local git history (no remote exists yet).
3. Log in to npm (npm whoami currently fails with 401) and run npm publish.
4. Add the dsh-plugin GitHub topic and fill the repository description.
5. If submitting to dsh-plugin.org, add the required authorization sentence to README, then submit through its issue form. An npm package is required for its plugin center.
6. Optionally add a public marketplace index (for example a community index) to DSH's Discover settings.
7. Install through the desktop app's Plugins → Add plugin dialog (the CLI refuses to manage the desktop profile), then restart the app.

## Suggested release commands

    npm test
    npm pack --dry-run
    git tag v0.1.1
    git push origin main --tags
    npm publish --access public

## Rollback of the local Web profile install

The Web profile config was backed up before linking the plugin:

    ~/.dsh/profiles/web/package.json.bak-20261217-112836
    ~/.dsh/profiles/web/cordis.patch.yml.bak-20261217-112836
    ~/.dsh/profiles/web/pnpm-lock.yaml.bak-20261217-112836

To remove the plugin from that profile, run dsh plugin --profile web remove dsh-quote-jump or restore package.json from the backup and rerun the profile's package install command. This does not affect the desktop app.

# Release checklist

As of 2026-12-17. There is no GitHub repository yet, nothing has been pushed or published, and the upstream Discussion is posted as #15908. Independent release (A) and the upstream proposal (B) are now running in parallel.

## Current state

- Source: G:/pugin-creat/dsh-quote-jump.
- Upstream proposal is posted: https://github.com/deepseek-ai/deepseek-harness/discussions/15908.
- A (standalone release) was approved by the user on 2026-12-17 and is being prepared in parallel with B.
- dsh-plugin.org listing authorization is now in both READMEs; submission is pending a public repo and npm release.
- npm name dsh-quote-jump was free on the registry at check time.
- GitHub account fanpaisk exists and owns fanpaisk/dsh-pushplus-notify. The name fanpaisk/dsh-quote-jump returned 404 at check time, so it appears free.
- The package points at https://github.com/fanpaisk/dsh-quote-jump and author fanpaisk. Confirm both before publishing.
- Installed in the Web profile only, via a link. Desktop profile is untouched.
- Verification: npm test passes (18 tests); browser E2E was run against DSH 0.2.2-rc.5 and asserts the exact highlighted text.
- Latest DSH on npm is 0.3.0-rc.3, which requires Node ^24.22.3 or >=26.13.1. This machine has Node 24.14.0, so 0.3.x is not runtime-tested; see docs/DECISIONS.md D11.
- Upstream proposal text: docs/UPSTREAM_DISCUSSION.md (posted as #15908).
- Marketplace submission copy: docs/SUBMISSIONS.md.
- Credential check (2026-12-17): GITHUB_TOKEN/GH_TOKEN/NPM_TOKEN/NODE_AUTH_TOKEN unset; gh not installed; npm whoami returns 401; no git remote or credential.helper; GitHub repo fanpaisk/dsh-quote-jump returns 404; npm name dsh-quote-jump is free.

## Decisions and current blockers

1. Publish a standalone plugin (A) while the upstream proposal (B) is pending — decided by the user on 2026-12-17.
2. Primary marketplace target: dsh-plugin.org (community-run). Its required README authorization sentence is now present. Submission is pending a public GitHub repository and an npm release.
3. The upstream Discussion is posted at https://github.com/deepseek-ai/deepseek-harness/discussions/15908. Monitor replies and add the public repo link once A is live.
4. GitHub and npm credentials are still missing, so the repository cannot be created/pushed and no package can be published yet.

## Steps that need the user's credentials

1. Confirm the GitHub account and create the public repository fanpaisk/dsh-quote-jump.
2. Push the local git history (no remote exists yet).
3. Log in to npm (npm whoami currently fails with 401) and run npm publish.
4. Add the dsh-plugin GitHub topic and fill the repository description.
5. Submit to dsh-plugin.org through its issue form; the required README authorization sentence is already present. An npm package is required for its plugin center.
6. Optionally add a public marketplace index (for example a community index) to DSH's Discover settings.
7. Install through the desktop app's Plugins → Add plugin dialog (the CLI refuses to manage the desktop profile), then restart the app.
8. Once the repo is public, edit Discussion #15908 to add the repository/demo link.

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

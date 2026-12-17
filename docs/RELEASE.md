# Release checklist

As of 2026-12-17. The public GitHub repo exists and main is pushed (commit 860521a). No npm package has been published. The upstream Discussion is posted as #15908. A (standalone release) and B (upstream proposal) are running in parallel.

## Current state

- Source: G:/pugin-creat/dsh-quote-jump.
- GitHub: https://github.com/fanpaisk/dsh-quote-jump (public, default branch main). Local origin uses SSH and main tracks origin/main; commit 860521a was pushed on 2026-12-17.
- Upstream proposal is posted: https://github.com/deepseek-ai/deepseek-harness/discussions/15908.
- A (standalone release) was approved by the user on 2026-12-17 and is running in parallel with B.
- dsh-plugin.org listing authorization is in both READMEs; repository description/topics, the npm release, and the issue-form submission are still pending.
- npm name dsh-quote-jump was free on the registry at check time.
- Installed in the Web profile only, via a link. Desktop profile is untouched.
- Verification: npm test passes (18 tests); browser E2E was run against DSH 0.2.2-rc.5 and asserts the exact highlighted text.
- Latest DSH on npm is 0.3.0-rc.3, which requires Node ^24.22.3 or >=26.13.1. This machine has Node 24.14.0, so 0.3.x is not runtime-tested; see docs/DECISIONS.md D11.
- Upstream proposal text: docs/UPSTREAM_DISCUSSION.md (posted as #15908).
- Marketplace submission copy: docs/SUBMISSIONS.md.
- Credential check (2026-12-17, after push): git push over SSH works. npm whoami returns 401; gh is not installed; no GITHUB_TOKEN/GH_TOKEN/NPM_TOKEN/NODE_AUTH_TOKEN env; no git credential.helper. GitHub API actions (repo description/topics, Discussion edits, marketplace issue) still need an authenticated GitHub API session.

## Decisions and current blockers

1. Publish a standalone plugin (A) while the upstream proposal (B) is pending — decided by the user on 2026-12-17.
2. Primary marketplace target: dsh-plugin.org (community-run). Its required README authorization sentence is present. Submission is pending the public repo metadata, an npm release and the issue form.
3. The upstream Discussion is posted at https://github.com/deepseek-ai/deepseek-harness/discussions/15908. Monitor replies and add the public repo link.
4. Remaining blockers: npm authentication is missing, and GitHub API authentication is missing. Git push itself works via SSH.

## Steps that need the user's credentials

1. Log in to npm (for example, run npm login and complete the browser flow). After that the agent can run npm publish and push the v0.1.1 tag.
2. For GitHub API operations, install GitHub CLI and run gh auth login (or do the remaining GitHub web steps manually). This unlocks the repository description/topics, edits or comments on Discussion #15908, and the dsh-plugin.org submission.
   - Suggested description: Click a quote in the DSH composer to jump back to its source message and highlight only the quoted text.
   - Suggested topics: dsh-plugin, deepseek-harness, dsh.
3. Submit to dsh-plugin.org through its issue form (the README authorization sentence is already present). An npm package is required for its plugin center.
4. Optionally add a public marketplace index (for example a community index) to DSH's Discover settings.
5. Install through the desktop app's Plugins -> Add plugin dialog (the CLI refuses to manage the desktop profile), then restart the app. The public repo can be used with a github: spec.
6. Once npm is published, update Discussion #15908 with the repository/demo/npm links.

## Suggested release commands

    npm test
    npm pack --dry-run
    npm publish --access public
    git tag v0.1.1
    git push origin v0.1.1

Note: .github/workflows/publish.yml also publishes on tag pushes when an NPM_TOKEN secret is configured. Choose one publish path to avoid a second publish.

## Rollback of the local Web profile install

The Web profile config was backed up before linking the plugin:

    ~/.dsh/profiles/web/package.json.bak-20261217-112836
    ~/.dsh/profiles/web/cordis.patch.yml.bak-20261217-112836
    ~/.dsh/profiles/web/pnpm-lock.yaml.bak-20261217-112836

To remove the plugin from that profile, run dsh plugin --profile web remove dsh-quote-jump or restore package.json from the backup and rerun the profile's package install command. This does not affect the desktop app.

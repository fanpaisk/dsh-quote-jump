# Release checklist

As of 2026-12-17. dsh-quote-jump 0.1.1 is live on GitHub and npm. The upstream Discussion is posted and the dsh-plugin.org submission issue is open. A (standalone release) and B (upstream proposal) were handled in parallel.

## Artifacts

- GitHub repo: https://github.com/fanpaisk/dsh-quote-jump
- npm: https://www.npmjs.com/package/dsh-quote-jump (0.1.1, latest tag)
- GitHub release/tag: https://github.com/fanpaisk/dsh-quote-jump/releases/tag/v0.1.1
- Upstream proposal: https://github.com/deepseek-ai/deepseek-harness/discussions/15908
- Upstream comment with repo and npm links: https://github.com/deepseek-ai/deepseek-harness/discussions/15908#discussioncomment-20480228
- dsh-plugin.org submission issue: https://github.com/dshplugin/dsh-plugin-hub/issues/1171

## Verification

- npm test: 18/18 tests pass on Node 24.14.0.
- Browser E2E against DSH 0.2.2-rc.5 (Windows, Web profile): quote jump and precise highlight confirmed.
- npm view dsh-quote-jump: 0.1.1 is published and latest points to 0.1.1.
- Isolated npm install test using the bundled DSH 0.2.2-rc.5 CLI in a temporary DSH_HOME:
    dsh plugin --profile test add dsh-quote-jump@0.1.1
  This succeeded (added dsh-quote-jump 0.1.1) and did not modify the real ~/.dsh profiles.
- GitHub repository description and topics are set (dsh-plugin, deepseek-harness, dsh); homepage points at the npm package.
- GitHub Actions test workflow is configured. The run for 860521a passed; later commits are docs/workflow-only.
- Git push works via SSH.

## Release notes

- 0.1.1 was published manually after npm interactive 2FA. A 0.0.0-stage placeholder from staged publishing remains in the versions list but latest is 0.1.1.
- .github/workflows/publish.yml is manual-only (workflow_dispatch) so pushing the v0.1.1 tag cannot republish an already-published version.
- Compatibility: engines.dsh >=0.2.2-rc.5 <0.3.0; Node >=20. Runtime-tested only with DSH 0.2.2-rc.5 on Windows Web. Desktop Plugins -> Add plugin was not separately verified. DSH 0.3.0-rc.3 has the same composer-quote DOM hooks but was not runtime-tested here because it requires a newer Node.
- The local Web profile still links to the source checkout. Switching that profile to npm is optional and uses the same command as the README.
- The README now carries the dsh-plugin.org listing authorization in English and Chinese; the topic and install command are in place. dsh-plugin.org auto-scans the dsh-plugin topic, and issue #1171 requests review.

## Remaining optional work

- Wait for dsh-plugin.org review or auto-indexing; record the public listing URL when available.
- Verify the desktop app's Plugins -> Add plugin path and restart the app.
- Test compatibility with DSH 0.3.x once a Node version satisfying ^24.22.3 || >=26.13.1 is available.
- Add screenshots or a demo asset to the README and listing (optional).
- Submit to other community indexes (awesome-dsh-plugin, dsh-market) if desired. No official DSH plugin submission endpoint was found on 2026-12-17; dsh-plugin.org is community-run.
- Configure NPM_TOKEN if future releases should use .github/workflows/publish.yml via manual workflow dispatch.

## Rollback of the local Web profile install

The Web profile config was backed up before linking the plugin:

    ~/.dsh/profiles/web/package.json.bak-20261217-112836
    ~/.dsh/profiles/web/cordis.patch.yml.bak-20261217-112836
    ~/.dsh/profiles/web/pnpm-lock.yaml.bak-20261217-112836

To remove the plugin from that profile, run dsh plugin --profile web remove dsh-quote-jump or restore package.json from the backup and rerun the profile's package install command. This does not affect the desktop app.

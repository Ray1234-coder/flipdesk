# Notices

FlipDesk combines a local dashboard and Windows launcher with a modified distribution of **AI Marketplace Monitor** by Bo Peng and contributors.

- Upstream: https://github.com/BoPeng/ai-marketplace-monitor
- Source checkout base commit: `eaecfa4e8ce8c14710e8014fde26e0278bf3a816`
- Upstream project version in this snapshot: `0.10.16`
- Upstream license: GNU Affero General Public License, version 3 (see the included LICENSE and upstream source notices).

The `monitor/` directory contains source rather than binaries or private runtime data. Local modifications include manual browser login/session handling, shared local Chromium support, a signed-in Codex CLI review adapter, persistent review deduplication, watch hours, and structured exports to FlipDesk. Seller auto-outreach is not included. The dashboard, Telegram adapter, launcher, portable path/configuration integration, and setup files are included as corresponding source.

Upstream source/license notices are retained. Package dependencies retain their own licenses; Setup installs them from their package registries, and they are not vendored here.

This repository deliberately omits the original user's private databases, account sessions, credentials, local logs, unrelated project files, personal configuration and Git history.

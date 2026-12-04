# FlipDesk



A local Windows dashboard for reviewing Marketplace deals, rating new finds, and receiving Telegram alerts.



**Bring your own accounts.** This repository contains application source, not a hosted monitoring service. It includes no Facebook session, Telegram token, listing database, or AI subscription. No seller messaging or purchasing is built into the FlipDesk workflow.



## What's included



- **Deal Desk:** photos, listing links, exact 3/5 and 4/5 filters, minimum-rating filters, newest-first/rating sorting, status tracking, risks, and full AI notes.

- **Live Monitor:** Start/Stop, activity/errors, editable searches, and the bundled advanced monitor.

- **Add a Listing:** manual capture, cost assumptions, and user-supplied completed-sale evidence.

- **Settings:** Telegram connection, notification tests/tally/history, desktop alerts, and deal criteria.

- Expected resale, net profit, and ROI after fees, transportation, repairs, and other expenses.

- A modified copy of [BoPeng/ai-marketplace-monitor](https://github.com/BoPeng/ai-marketplace-monitor), including the Codex CLI adapter and dashboard export connection.



Resale uses at least three matching eBay sale records, including item price plus buyer-paid shipping. AI resale guesses are ignored. Model/capacity, condition and controller bundle must match; hidden Best Offers, unconfirmed shipping quotes, duplicates and sales over 90 days old are excluded. Without enough usable matches, resale and ROI remain unknown. The app does not scrape eBay or automatically retrieve sold data. Telegram's acceptance of a message does not prove iPhone push receipt.



## Windows quick start



1. Install **Node.js 24+** from [nodejs.org](https://nodejs.org/) and **Python 3.12** from [python.org](https://www.python.org/downloads/windows/). Include pip and the Python launcher. Reopen your terminal after installation.

2. Download this repository with **Code → Download ZIP**, extract it, and double-click **Setup.cmd**. This creates a private `.venv`, installs Python dependencies and Chromium, and copies the example configuration. Initial downloads may be several hundred MB.

3. Edit `config/monitor.toml` for your own location, radius, search terms, and buying limits. The example city is a placeholder; replace it before starting searches. Xbox and PS5 example limits are $399, strictly below $400.

4. Install and sign in to your own **Codex CLI** if you want AI reviews. You can run the dashboard and manually add listings without it. Optionally set `model` in the config to a model supported by your account; the default uses your CLI's default model. Reviews consume your own plan allowance. No API key is bundled or required by the default adapter.

5. Double-click **Open FlipDesk.cmd**. Or run `npm start` and open [localhost:4318](http://localhost:4318) for the browser dashboard.

6. Click **Start monitor**. Complete Facebook sign-in manually in the monitor browser if prompted. Never share that saved session.



The native window uses Microsoft Edge WebView2; install the official [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) if Windows reports it missing. Keep the computer awake, online, and the background services running. Closing the dashboard window does not stop the monitor; use **Stop** to pause searches.



The example schedule checks five newest results every five minutes between **7 a.m. and 11 p.m. America/New_York**. Search checks do not themselves invoke AI; unseen listings trigger reviews. The bundled browser monitor is experimental: Facebook layouts, access rules, and account checks can change. Use only access authorized for your account, follow the service's rules, and complete verification yourself. Manual listing capture remains available when automated access is unavailable.



## Telegram alerts



1. Open Telegram's **@BotFather**, send `/newbot`, and create a bot.

2. In **Settings → Notifications**, paste its token into the masked local form.

3. Open the generated bot link, tap **Start**, and finish connecting in FlipDesk. The matching private chat is saved automatically.

4. Lock your phone and click **Send Telegram test**. Confirm receipt before relying on alerts.



The initial threshold is **3/5 or better**. Old reviews are not replayed when connecting or resuming. Duplicate listing IDs are retained in SQLite; uncertain deliveries are not automatically repeated. Your bot token is stored in the local database, **not encrypted at rest**. Protect your Windows account and private runtime folders.



## Data and configuration



| Path | Purpose | Share it? |

|---|---|---|

| `app/`, `monitor/src/` | Application source | Yes |

| `config/monitor.example.toml` | Clean example configuration | Yes |

| `config/monitor.toml` | Your active configuration | No |

| `app/data/` | Listings, token, notification history, webview storage | No |

| `state/` | Browser session, cache, review exports, monitor logs | No |

| `.venv/` | Installed Python environment | No |



These private paths are in `.gitignore`. Do not override those exclusions or publish logs, screenshots of credentials, or database files. Each recipient runs their own copy and signs in independently.



Advanced environment overrides: `FLIP_STATE`, `FLIP_DATA`, `FLIP_CONFIG_PATH`, `FLIP_PYTHON`, and `FLIP_NODE`. Defaults are relative to the extracted repository. The example watch hours are implemented in `monitor/src/ai_marketplace_monitor/watch_hours.py`; change that file if using another timezone/schedule, and keep dashboard schedule labels in sync. Dashboard valuation settings do not change monitor scheduling.



## Development and checks



```powershell

npm test

```



The Node tests use local fixtures and a fake Telegram transport. They do not contact sellers, buy items, or send real alerts. The dashboard has no npm runtime dependencies and uses Node's built-in SQLite. Windows desktop/real-account monitoring must be verified separately; CI checks do not prove Facebook access or phone delivery.



## License and credits



Distributed under **AGPL-3.0-only**, including the bundled modified monitor. Preserve the license and notices when redistributing. See [NOTICE.md](NOTICE.md), [LICENSE](LICENSE), and [monitor/README.md](monitor/README.md) for upstream attribution and documentation. This project is not affiliated with Meta, Telegram, or OpenAI.


## Sold-comparison workflow

Deal cards show the asking price and approximate straight-line miles from the nearer town center, Ann Arbor or Jericho. Missing town coordinates display as unavailable. Distance is not road mileage or a pickup address. City coordinates are bundled for offline use; attribution and license are in `app/city-coordinates-LICENSE.txt`.

To research resale, use eBay sold listings. In **Edit evidence & costs**, confirm its comparable model, condition and included controller count. In **Settings → Deal Criteria → Sold eBay comparisons**, record the source item link, date, item price and original shipping charge. Explicit free shipping is $0; a current destination quote is not the historical amount paid. Records are user-supplied, not independently verified. They are reused automatically for matching listings. Saving the same eBay item updates it.

The median is calculated from **item price + buyer shipping**, with at least three usable matches. Local pickup resale applies the configured local adjustment. For eBay resale, configure selling fees and outbound postage/packaging under Deal Criteria; buyer-paid shipping is revenue, not pure profit. FlipDesk does not include tax in the comparable-price total.

The official sold-data API is [restricted](https://developer.ebay.com/api-docs/buy/static/ref-buy-browse-filters.html). No paid service or unapproved scraper is enabled. Use authorized sale evidence; do not treat a hidden accepted offer or asking price as a confirmed sale.

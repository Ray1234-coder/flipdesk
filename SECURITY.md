# Private data and bug reports

Run the app on a trusted local computer. The dashboard and monitor interfaces are intended for localhost use; do not expose them to the internet or add port forwarding. The monitor's local browser debugging endpoint can control its signed-in browser.

Do not put tokens, cookies, active configurations, logs, databases or browser profile directories into issues or pull requests. `app/data/`, `state/`, `.venv/`, and `config/monitor.toml` must remain private. The Telegram bot token is stored in local SQLite and is not encrypted at rest.

If a token is exposed, revoke it in BotFather. If a Facebook session is exposed, end the affected session using Facebook's account controls. No credentials should be sent to maintainers.

Report reproducible bugs with the app version, operating system and a redacted description. Use a private GitHub security advisory for a vulnerability instead of posting exploit details with credentials.

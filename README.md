# vibewkd

Personal dashboard + project downloads, live at **https://vibewkd-coder.github.io/vibewkd/**.

## What's here

- `index.html` — the dashboard home
- `terabox-download.html` — download + setup page for **Terabox Drive Manager**
- `app.js`, `styles.css` — site behaviour and styling
- `assets/` — images used on the site

## Projects

### Terabox Drive Manager
A Windows desktop tool that mounts TeraBox accounts as drive letters in **This PC**, with an optional SSD cache. Ships as a self-contained ZIP that auto-installs its only dependency (WinFsp) and its engine (bclone) on first run.

- Download: https://vibewkd-coder.github.io/vibewkd/terabox-download.html
- Release: https://github.com/vibewkd-coder/vibewkd/releases/latest

No accounts, cookies or personal data are included — each user connects their own TeraBox account, and data stays on their PC.

### Verifying downloads
SHA-256 fingerprints of the release files are listed on the [download page](https://vibewkd-coder.github.io/vibewkd/terabox-download.html) and in [`SHA256SUMS.txt`](SHA256SUMS.txt). Check with:

```powershell
Get-FileHash .\TeraboxDriveManager-Windows.zip -Algorithm SHA256
```

## License

MIT — see [LICENSE](LICENSE).

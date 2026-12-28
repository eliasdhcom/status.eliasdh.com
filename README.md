![logo](https://eliasdh.com/assets/media/images/logo-github.png)
# 💙🤍status.eliasdh.com🤍💙

The EliasDH status website: [status.eliasdh.com](https://status.eliasdh.com). It shows whether the EliasDH website and webservices are online, how they performed over the last 90 days and which incidents happened recently.

The site is hosted on **GitHub Pages**, separate from our own infrastructure, so it stays online when our infrastructure is down.

## Structure

- `App/Monitor`: the checks. `.github/workflows/status.yaml` runs them every 5 minutes and keeps the history in the `status-data` branch. It also draws the cards of the GitHub profile (`cards/*.svg`).
- `App/Frontend`: Angular site that shows `data/status.json`.

## Contact

info@eliasdh.com
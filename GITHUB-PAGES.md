# GitHub Pages portfolio demonstration

This repository includes the original editable source and a static demonstration in `docs/`. Original production/storefront source is intact. GitHub Pages is a portfolio demonstration with a sample catalog. WhatsApp contact and order-inquiry links open a chat at +93 730 989 820 with a prefilled message; visitors review and send messages in WhatsApp themselves. The demo script blocks backend catalog and order API calls. No payments or confirmed orders are processed by GitHub Pages.

**Publish:** Create a repository on your GitHub account, commit the contents of this folder, and in Settings → Pages set Source to Deploy from a branch, Branch to main and Folder to /docs. Save. The Pages URL appears in Settings after deployment.

**Edit:** For React projects, edit the source in `src/` or `shared/`, then run `npm ci` and `npm run build`. For the restaurant edit the HTML and JavaScript in `dist/`. Then run `node scripts/prepare-pages.mjs` and commit the updated `docs/` folder.

**Important:** A public GitHub repository exposes editable source code and any bundled sample contacts. Do not commit real credentials or use GitHub Pages as a commercial storefront. Node.js and PostgreSQL, where included, require separate application hosting. Demo image assets are illustrative.

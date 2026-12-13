# __SITE_TITLE__

A personal image gallery made with [BG-creator](https://github.com/sarang-cmd/BG-creator). This repository contains only the images and metadata supplied by its owner; it does not include images from the sarang.bg collection.

## Run locally

Requires Node.js 22 or later.

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, then inspect it with `npm run preview`.

## Publish automatically

### Windows

Double-click `publish.bat`, or run it from a terminal in this folder. It launches `publish.ps1`.

### macOS or Linux

```sh
chmod +x publish.sh
./publish.sh
```

The publisher asks for:

1. A GitHub username or organization.
2. A repository name (default: `__REPO_NAME__`).
3. A GitHub personal access token. Input is hidden and the token is never saved in this repository or added to the remote URL.

Use a classic PAT with **`repo` and `workflow`** permissions. The script creates a public repository, commits the files, pushes `main`, and enables GitHub Pages using the included GitHub Actions workflow. If the repository already exists, choose another name rather than overwriting it.

Your site will be available at **__PAGES_URL__** after the Actions deployment finishes. You can also enable Pages manually in **Settings → Pages → GitHub Actions**.

## Add or change images

- Local files are bundled in `public/originals/` and are included in the ZIP.
- URL images are fetched when possible. If a host blocks browser access (CORS), the gallery keeps the external URL instead of bundling the file. Check that the host permits hotlinking and that you have permission to use the image.
- Edit `src/data/images.generated.json` to change titles, source credits, rights notes, and prompts. Keep IDs unique.
- `CREDITS.md` and `PROMPTS.md` are created from your entries and can be edited as your collection grows.

## Gallery features

- Original/altered comparison when an original is supplied.
- Search, category filters, and a dedicated Credits page.
- Select images to copy links, download source ZIPs, or convert locally to PNG, JPEG, or WebP ZIPs.
- A disclosure-first prompt quiz and prompt library.
- Smooth scrolling with reduced-motion support and a custom draggable page scrollbar.

## Hosting and security notes

The site is static: GitHub Pages serves the production build and no backend is required. Image conversion happens in the browser. Groq is optional in BG-creator and is not required by this gallery; no API key is included here.

The original images retain their owners’ rights. Review every source and license before publishing. The website code is released under the [MIT license](LICENSE).

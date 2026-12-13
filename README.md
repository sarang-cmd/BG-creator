# BG-creator

Build a personal image-gallery repository from **your own images** - local files, direct URLs, or both. BG-creator is a static React/Vite website with no backend and no images from the sarang.bg collection.

**Live builder:** https://sarang-cmd.github.io/BG-creator/

## What it does

- Accepts multiple local image files and one-per-line image URLs.
- Lets you edit image titles, creators, and rights notes.
- Starts prompt creation with a full disclosure, asks where the image will be used, and offers a mini quiz, tailored prompt, variations, and a direct prompt library.
- Optionally refines a prompt with a **Groq** API key. The key is held only in memory for the current tab and is never included in the repository.
- Downloads a complete repository ZIP containing a React/Vite gallery, images or external URL references, metadata, prompts, credits, conversion/download tools, and a hosting guide.
- Includes separate `publish.bat`, `publish.ps1`, and `publish.sh` scripts that ask for a repository name and PAT, create the repository, commit and push `main`, and enable GitHub Pages.
- Uses Lenis for smooth scrolling with reduced-motion support and a custom draggable page scrollbar.

## Run BG-creator locally

Requires Node.js 22 or later.

```sh
npm install
npm run dev
```

Create a production build:

```sh
npm run build
npm run preview
```

## Use the builder

1. **Images:** drop local files or paste direct image URLs. Edit titles and optional credit fields.
2. **Prompt:** read the disclosure, answer the two-question quiz, or open the prompt library. Optionally paste a Groq API key and model name to refine the selected prompt.
3. **Repository:** choose a gallery title, repository name, GitHub owner, and description. Click **Build & download ZIP**.
4. **Publish:** extract the ZIP and run the publisher for your platform. The publisher asks for the repository name and PAT locally.

Remote images are fetched directly from their hosts when possible. If CORS prevents bundling, the gallery retains the external URL and records a note in `URL-NOTES.txt`. Check hotlinking and licensing before publishing.

## Publisher security

Use a **classic GitHub PAT with `repo` and `workflow` permissions**. The scripts:

- Read the PAT with hidden input.
- Create a public repository under the token owner or an organization.
- Commit the files and push using an authorization header, not a token-bearing remote URL.
- Enable Pages with the included GitHub Actions workflow.
- Clear the token variables afterward and never write them into the ZIP or repository.

The scripts intentionally stop if repository creation fails (for example, if the name already exists) rather than overwriting an existing repository. Review the files before running them.

## Your repository

The project includes:

| Path | Purpose |
| --- | --- |
| `public/originals/` | Local or successfully fetched image files |
| `src/data/images.generated.json` | Gallery entries, source URLs, credits, and prompts |
| `src/` | React gallery, comparison lightbox, selection/conversion tools, prompt wizard, and Credits page |
| `CREDITS.md` | Editable source and rights notes |
| `PROMPTS.md` | Collection and image-specific prompts |
| `links/` | URL lists for background managers |
| `publish.bat`, `publish.ps1`, `publish.sh` | Local GitHub repository and Pages publisher |
| `.github/workflows/deploy.yml` | GitHub Actions Pages deployment |

The Vite config uses a relative base, so it works for any repository name. The site is static and does not need Groq or any API key at runtime.

## Deploy BG-creator itself

The included workflow builds BG-creator and publishes `dist/` to the `gh-pages` branch on pushes to `main` and on manual dispatch. In **Settings → Pages**, choose **Deploy from a branch**, then select `gh-pages` and `/ (root)`.

## License

The code is released under the [MIT license](LICENSE). Images supplied to BG-creator remain the responsibility and property of their respective owners. Review every source and license before publishing.

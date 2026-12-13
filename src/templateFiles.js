import packageJson from '../template/package.json?raw';
import viteConfig from '../template/vite.config.js?raw';
import indexHtml from '../template/index.html?raw';
import gitignore from '../template/.gitignore?raw';
import readme from '../template/README.md?raw';
import license from '../template/LICENSE?raw';
import main from '../template/src/main.jsx?raw';
import app from '../template/src/App.jsx?raw';
import styles from '../template/src/styles.css?raw';
import util from '../template/src/util.js?raw';
import icons from '../template/src/Icons.jsx?raw';
import downloads from '../template/src/downloads.js?raw';
import selection from '../template/src/SelectionPanel.jsx?raw';
import lightbox from '../template/src/Lightbox.jsx?raw';
import credits from '../template/src/CreditsPage.jsx?raw';
import wizard from '../template/src/PromptWizard.jsx?raw';
import customScrollbar from '../template/src/CustomScrollbar.jsx?raw';
import workflow from '../template/.github/workflows/deploy.yml?raw';
import publishBat from '../template/publish.bat?raw';
import publishPs1 from '../template/publish.ps1?raw';
import publishSh from '../template/publish.sh?raw';
import generalPrompt from '../template/prompts/general-wallpaper-prompt.md?raw';
import basicPrompt from '../template/prompts/basic-outpaint-prompt.md?raw';

export const templateFiles = {
  'package.json': packageJson,
  'vite.config.js': viteConfig,
  'index.html': indexHtml,
  '.gitignore': gitignore,
  'README.md': readme,
  'LICENSE': license,
  'src/main.jsx': main,
  'src/App.jsx': app,
  'src/styles.css': styles,
  'src/util.js': util,
  'src/Icons.jsx': icons,
  'src/downloads.js': downloads,
  'src/SelectionPanel.jsx': selection,
  'src/Lightbox.jsx': lightbox,
  'src/CreditsPage.jsx': credits,
  'src/PromptWizard.jsx': wizard,
  'src/CustomScrollbar.jsx': customScrollbar,
  '.github/workflows/deploy.yml': workflow,
  'publish.bat': publishBat,
  'publish.ps1': publishPs1,
  'publish.sh': publishSh,
  'prompts/general-wallpaper-prompt.md': generalPrompt,
  'prompts/basic-outpaint-prompt.md': basicPrompt,
  'public/.gitkeep': '',
};

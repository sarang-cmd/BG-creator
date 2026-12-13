import JSZip from 'jszip';
import { templateFiles } from './templateFiles.js';
import { saveBlob, slugify } from './util.js';

const escapeHtml = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const extension = (name, mime = '') => {
  const fromName = String(name || '').split('.').pop().toLowerCase();
  if (['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif'].includes(fromName) && fromName !== name.toLowerCase()) return fromName === 'jpeg' ? 'jpg' : fromName;
  const fromMime = mime.split('/').pop();
  return ['jpeg', 'png', 'webp', 'avif', 'gif'].includes(fromMime) ? (fromMime === 'jpeg' ? 'jpg' : fromMime) : 'jpg';
};
const filenameFromUrl = (url) => {
  try { return decodeURIComponent(new URL(url).pathname.split('/').pop() || 'image'); } catch { return 'image'; }
};
const uniqueId = (title, used) => {
  const base = slugify(title);
  let id = base; let number = 2;
  while (used.has(id)) id = `${base}-${number++}`;
  used.add(id);
  return id;
};
const textOr = (value, fallback) => String(value || '').trim() || fallback;

function replaceTokens(text, settings) {
  const values = {
    __SITE_TITLE__: escapeHtml(settings.siteTitle),
    __DESCRIPTION__: escapeHtml(settings.description),
    __REPO_NAME__: settings.repoName,
    __OWNER__: settings.owner,
    __PAGES_URL__: settings.pagesUrl,
    __REPO_URL__: settings.repoUrl,
  };
  return text.replace(/__SITE_TITLE__|__DESCRIPTION__|__REPO_NAME__|__OWNER__|__PAGES_URL__|__REPO_URL__/g, (token) => values[token]);
}

function docsFor(entries, settings, prompt) {
  const credits = ['# Credits', '', 'These notes were generated from the information supplied to BG-creator. Review and complete them before publishing. No ownership of third-party images is implied.', ''];
  const prompts = ['# Prompts', '', 'The prompt below was created with BG-creator. Edit it to suit each image and your image editor.', '', '## Collection prompt', '', prompt || '_No prompt was added._', ''];
  entries.forEach((image) => {
    const c = image.credit;
    credits.push(`## ${image.title}`, '', `- Source status: ${c.status === 'found' ? 'Source URL supplied' : 'Details needed'}`, `- Creator: ${c.author}`, `- Rights: ${c.license}`, `- Original filename: ${image.originalFilename}`, '');
    (c.sources || []).forEach((source) => credits.push(`- Source: [${source.label}](${source.url})`));
    if (c.note) credits.push(`- Note: ${c.note}`);
    credits.push('');
    prompts.push(`## ${image.title}`, '', `File id: \`${image.id}\``, '', ...(image.prompts.length ? image.prompts.map((text, index) => `${index + 1}. ${text}`) : ['_No image-specific prompt was added._']), '');
  });
  return { credits: credits.join('\n'), prompts: prompts.join('\n') };
}

async function resolveItem(item, index, total, onProgress) {
  if (item.kind === 'local') return { item, blob: item.file, warning: null };
  onProgress?.({ index, total, label: item.title, phase: 'Fetching URL' });
  try {
    const response = await fetch(item.url, { mode: 'cors' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    return { item, blob, warning: null };
  } catch (error) {
    return { item, blob: null, warning: `${item.title}: kept as an external URL (${error.message}).` };
  }
}

export async function buildRepositoryZip({ items, settings: input, prompt, onProgress }) {
  const settings = {
    siteTitle: textOr(input.siteTitle, 'My image collection'),
    description: textOr(input.description, 'A personal image gallery built with BG-creator.'),
    repoName: slugify(input.repoName || 'my-backgrounds', 'my-backgrounds'),
    owner: textOr(input.owner, 'your-github-username'),
  };
  if (!/^[A-Za-z0-9_.-]+$/.test(settings.owner)) throw new Error('GitHub owner contains unsupported characters.');
  settings.repoUrl = `https://github.com/${settings.owner}/${settings.repoName}`;
  settings.pagesUrl = `https://${settings.owner}.github.io/${settings.repoName}/`;
  const zip = new JSZip();
  Object.entries(templateFiles).forEach(([file, content]) => zip.file(file, replaceTokens(content, settings)));
  const used = new Set(); const entries = []; const warnings = [];
  for (let index = 0; index < items.length; index += 1) {
    const resolved = await resolveItem(items[index], index, items.length, onProgress);
    const { item, blob, warning } = resolved;
    if (warning) warnings.push(warning);
    const id = uniqueId(item.title, used);
    const title = textOr(item.title, `Image ${index + 1}`);
    const originalName = item.kind === 'local' ? item.file.name : filenameFromUrl(item.url);
    let path = item.url;
    let raw = item.url;
    let file = originalName;
    if (blob) {
      const ext = extension(originalName, blob.type || item.file?.type || '');
      file = `${id}.${ext}`;
      path = `originals/${file}`;
      raw = `https://raw.githubusercontent.com/${settings.owner}/${settings.repoName}/main/public/originals/${file}`;
      zip.file(`public/${path}`, blob);
    }
    const source = item.url ? [{ label: 'Source image URL', url: item.url }] : [];
    const credit = {
      status: item.url ? 'found' : 'unknown',
      author: textOr(item.author, item.url ? new URL(item.url).hostname : 'Add creator or source'),
      org: 'Your collection',
      license: textOr(item.license, 'Add the image rights and license information before publishing.'),
      sources: source,
      note: warning || (item.kind === 'local' ? 'Local file supplied through BG-creator.' : 'External URL supplied through BG-creator.'),
    };
    entries.push({
      id, title, shortTitle: title, category: 'My collection', subject: title,
      originalFilename: originalName, alteredFilename: file,
      credit, prompts: prompt ? [prompt] : [], promptNote: 'Generated with BG-creator. Edit this entry to add image-specific notes.',
      identical: false, editLabel: 'Your image',
      original: null,
      altered: { file, path, raw, thumb: path },
    });
    onProgress?.({ index: index + 1, total: items.length, label: title, phase: 'Packaging' });
  }
  const repo = { owner: settings.owner, name: settings.repoName, branch: 'main' };
  const generated = { repo, pagesUrl: settings.pagesUrl, repoUrl: settings.repoUrl, images: entries };
  const docs = docsFor(entries, settings, prompt);
  zip.file('src/data/images.generated.json', JSON.stringify(generated, null, 2));
  zip.file('CREDITS.md', docs.credits);
  zip.file('PROMPTS.md', docs.prompts);
  zip.file('links/altered.txt', `${entries.map((image) => image.altered.raw).join('\n')}${entries.length ? '\n' : ''}`);
  zip.file('links/originals.txt', '');
  zip.file('collection.json', JSON.stringify({ settings, images: entries, warnings }, null, 2));
  if (warnings.length) zip.file('URL-NOTES.txt', `${warnings.join('\n')}\n`);
  onProgress?.({ index: items.length, total: items.length, label: 'Compressing repository', phase: 'Compressing' });
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } }, (metadata) => onProgress?.({ index: items.length, total: items.length, label: 'Compressing repository', phase: 'Compressing', percent: metadata.percent }));
  return { blob, entries, warnings, settings };
}

export function downloadRepositoryZip(result) {
  saveBlob(result.blob, `${result.settings.repoName}.zip`);
}

export async function buildPublisherZip(settings) {
  const zip = new JSZip();
  ['publish.bat', 'publish.ps1', 'publish.sh'].forEach((file) => zip.file(file, templateFiles[file]));
  zip.file('PUBLISHING.md', `# Publish your gallery\n\nPlace these scripts in the root of your generated repository, then run publish.bat on Windows or ./publish.sh on macOS/Linux.\n\nThe scripts ask for a GitHub owner, repository name, and PAT with repo and workflow permissions. They create a public repository, commit and push main, and enable GitHub Pages. The token is hidden and never saved.\n\nPlanned repository: ${settings.repoUrl}\nPlanned Pages URL: ${settings.pagesUrl}\n`);
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}

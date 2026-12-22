// Nightly Hive site index — reads every Hive repo and writes:
//   data/site-index.json  one search across every Hive page (title, summary, words)
//   data/whats-new.json   pages added or changed in the last 7 days
//   data/updated.json     "Last updated" date for every page
//   data/broken-links.json links between Hive pages that lead nowhere
// Node 20, no packages. Runs in the -weber-county-hive-index repo's GitHub job.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ORG = 'Weber-County-Hive';
const WORK = process.env.HIVE_WORK || '/tmp/hive-repos';
const repos = JSON.parse(readFileSync('hive-repos.json', 'utf8'));
const NOW = new Date();
const WEEK_AGO = new Date(NOW - 7 * 864e5);
const TEXT_MAX = 10000; // characters of page words kept for search
const SKIP = /^(google[0-9a-f]+\.html|404\.html)$|(^|\/)(PREVIEW|preview-|test-|draft-)/i;
const BOT = /(bot|github-actions)/i; // automatic data refreshes don't count as page updates
// layout-only changes (menus, fold boxes, footers) don't count either; add [layout] to a commit message to skip it
const LAYOUT = /\[layout\]|jump box|fold(ing)? (section|link)|section-link tags|footer|\bmenu\b|nav (bar|links)|last updated|dead links marked|stylesheet|typo/i;

const git = (dir, args, opts = {}) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 256 << 20, ...opts });

// a list entry is a repo name (Weber-County-Hive) or owner/name (second account)
const whose = entry => entry.includes('/') ? entry.split('/') : [ORG, entry];
const siteOf = owner => `https://${owner.toLowerCase()}.github.io`;

function fetchRepo(entry) {
  const [owner, name] = whose(entry);
  const dir = join(WORK, owner === ORG ? name : `${owner}__${name}`);
  if (existsSync(join(dir, '.git'))) {
    git(dir, ['fetch', '-q', '--filter=blob:limit=2m', 'origin']);
    git(dir, ['reset', '-q', '--soft', 'FETCH_HEAD']);
  } else {
    mkdirSync(WORK, { recursive: true });
    execFileSync('git', ['clone', '-q', '--filter=blob:limit=2m', '--no-checkout', '--', `https://github.com/${owner}/${name}.git`, dir]);
  }
  return dir;
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', middot: '·', rarr: '→', larr: '←' };
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
  return ENT[e.toLowerCase()] ?? m;
});
const clean = s => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

function readPage(html) {
  const title = clean((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
  const h1 = clean((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');
  const desc = clean((html.match(/<meta[^>]+name=["']?description["']?[^>]*content=["']([^"']*)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']?description["']?/i) || [])[1] || '');
  const body = html
    .replace(/<(script|style|svg|noscript|template|head)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(nav|footer|aside)\b[\s\S]*?<\/\1>/gi, ' ') // menus and footers repeat on every page
    .replace(/<!--[\s\S]*?-->/g, ' ');
  return { title: title || h1, h1, desc, text: clean(body).slice(0, TEXT_MAX) };
}

const pages = [];
const updated = {};
const problems = [];
const sitemapGaps = []; // pages a site's sitemap.xml leaves out, and sitemap entries with no page behind them
const siteFiles = {};   // 'host/repo' -> every file in that repo, for the link check
const pageLinks = [];   // links and pictures on every page, checked after all repos are read
for (const entry of repos) {
  const [owner, name] = whose(entry);
  let dir;
  try { dir = fetchRepo(entry); } catch (e) { problems.push(`${name}: could not read (${String(e.message).split('\n')[0]})`); continue; }
  const files = new Set(git(dir, ['ls-tree', '-r', '--name-only', 'HEAD']).split('\n').filter(f => f.endsWith('.html') && !SKIP.test(f)));
  // newest first: first human change seen = last updated; last "A" seen = added
  const last = {}, added = {};
  let when = null, human = true;
  for (const line of git(dir, ['log', '--no-renames', '--name-status', '--format=@%cI|%an|%s', 'HEAD']).split('\n')) {
    if (line.startsWith('@')) { const [d, who, ...subj] = line.slice(1).split('|'); when = d; human = !BOT.test(who || '') && !LAYOUT.test(subj.join('|')); continue; }
    const m = line.match(/^([AMD])\t(.+)$/);
    if (!m || !files.has(m[2])) continue;
    if (human && !last[m[2]]) last[m[2]] = when;
    if (m[1] === 'A') added[m[2]] = when;
  }
  // sitemap check: what Google is told about vs what the site has
  let sm = '';
  try { sm = git(dir, ['show', 'HEAD:sitemap.xml']); } catch { sitemapGaps.push({ repo: entry, problem: 'no sitemap.xml' }); }
  const base = `${siteOf(owner)}/${name}/`.toLowerCase();
  const listed = new Set();
  const allFiles = new Set(git(dir, ['ls-tree', '-r', '--name-only', 'HEAD']).split('\n'));
  siteFiles[`${owner.toLowerCase()}.github.io/${name.toLowerCase()}`] = allFiles;
  for (const m of sm.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)) {
    let u = m[1].split('#')[0].split('?')[0];
    if (!u.toLowerCase().startsWith(base)) continue;
    let pth = decodeURIComponent(u.slice(base.length)) || 'index.html';
    if (pth.endsWith('/')) pth += 'index.html';
    listed.add(pth);
    if (!allFiles.has(pth)) sitemapGaps.push({ repo: entry, problem: 'listed but no page', url: m[1] });
  }
  for (const f of files) {
    let html = '';
    try { html = git(dir, ['show', `HEAD:${f}`]); } catch { problems.push(`${name}/${f}: could not read`); continue; }
    const forwarding = /http-equiv=["']?refresh/i.test(html) || /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html);
    if (sm && !forwarding && !listed.has(f)) sitemapGaps.push({ repo: entry, problem: 'page missing from sitemap', page: f });
    if (sm && forwarding && listed.has(f)) sitemapGaps.push({ repo: entry, problem: 'forwarding page listed in sitemap', page: f });
    if (forwarding) continue; // "this page has moved" forwarding pages stay up but aren't listed
    const pageUrl = `${siteOf(owner)}/${name}/${f}`;
    const seen = new Set();
    for (const m of html.replace(/<!--[\s\S]*?-->/g, ' ').matchAll(/\s(href|src)\s*=\s*["']([^"']+)["']/gi)) {
      const link = decode(m[2].trim());
      if (!link || seen.has(link) || /^(#|mailto:|tel:|javascript:|data:|sms:|blob:|\{|\$)/i.test(link) || /\$\{|\{\{/.test(link) || /[{};]/.test(link)) continue;  // skip bits of script code that look like links
      seen.add(link);
      pageLinks.push({ repo: entry, page: f, url: pageUrl, link });
    }
    const p = readPage(html);
    const url = `${siteOf(owner)}/${name}/${f === 'index.html' ? '' : f}`;
    const up = last[f] || added[f] || null;
    const key = owner === ORG ? `${name}/${f}` : `${owner}/${name}/${f}`; // the page's own address path
    if (up) updated[key] = up.slice(0, 10);
    pages.push({ repo: owner === ORG ? name : `${owner}/${name}`, path: f, url, title: p.title || f, desc: p.desc, text: p.text, updated: up, added: added[f] || null });
  }
}

// link check: links and pictures that point at a Hive site (either GitHub account) but find no file there
const HOSTS = new Set([`${ORG.toLowerCase()}.github.io`, 'webercountyhive-coder.github.io']);
const brokenLinks = [];
for (const { repo, page, url, link } of pageLinks) {
  let u;
  try { u = new URL(link, url); } catch { continue; }
  const host = u.hostname.toLowerCase();
  if (!/^https?:$/.test(u.protocol) || !HOSTS.has(host)) continue;
  let parts;
  try { parts = decodeURIComponent(u.pathname).split('/').filter(Boolean); } catch { continue; }
  if (!parts.length) continue; // the main address forwards to the library
  const files = siteFiles[`${host}/${parts[0].toLowerCase()}`];
  if (!files) continue; // a repo outside the Hive list (or the main-address repo): not checked
  let pth = parts.slice(1).join('/');
  const tries = !pth ? ['index.html'] : u.pathname.endsWith('/') ? [pth + '/index.html'] : [pth, pth + '.html', pth + '/index.html'];
  if (tries.some(t => files.has(t))) continue;
  brokenLinks.push({ repo, page, url, link, problem: 'no file at ' + `${host}/${parts.join('/')}` });
}

pages.sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
const whatsNew = pages
  .filter(p => p.updated && new Date(p.updated) >= WEEK_AGO)
  .map(p => ({ repo: p.repo, url: p.url, title: p.title, desc: p.desc,
    kind: p.added && new Date(p.added) >= WEEK_AGO ? 'New' : 'Updated', date: p.updated }));

mkdirSync('data', { recursive: true });
const stamp = NOW.toISOString();
writeFileSync('data/site-index.json', JSON.stringify({ built: stamp, count: pages.length,
  pages: [...pages].sort((a, b) => a.url.localeCompare(b.url)).map(({ repo, url, title, desc, text, updated }) => ({ r: repo, u: url, t: title, d: desc, x: text, up: (updated || '').slice(0, 10) })) }));
writeFileSync('data/whats-new.json', JSON.stringify({ built: stamp, since: WEEK_AGO.toISOString().slice(0, 10), items: whatsNew }, null, 1) + '\n');
writeFileSync('data/sitemap-gaps.json', JSON.stringify({ built: stamp, count: sitemapGaps.length, gaps: sitemapGaps }, null, 1) + '\n');
writeFileSync('data/updated.json', JSON.stringify({ built: stamp, pages: updated }) + '\n');
writeFileSync('data/broken-links.json', JSON.stringify({ built: stamp, count: brokenLinks.length, checked: pageLinks.length, links: brokenLinks }, null, 1) + '\n');
console.log(`${repos.length} repos, ${pages.length} pages, ${whatsNew.length} new or changed this week, ${sitemapGaps.length} sitemap gaps, ${brokenLinks.length} broken links of ${pageLinks.length} checked`);
if (problems.length) console.log('Problems:\n' + problems.join('\n'));

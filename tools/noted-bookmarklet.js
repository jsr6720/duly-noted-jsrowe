// Duly Noted bookmarklet: quote + link + your take -> prefilled GitHub "new file" page.
// No token, no backend: you review the note in GitHub's editor and hit "Commit changes",
// which pushes to main and triggers the normal deploy workflows.
//
// Install: build the one-line version with `node tools/build-bookmarklet.js`
// and paste the output as the URL of a new bookmark.
(() => {
  const REPO = 'jsr6720/duly-noted-jsrowe';

  const meta = (sel) => document.querySelector(sel)?.content?.trim() || '';
  const yq = (s) => `'${String(s).replace(/'/g, "''")}'`; // YAML single-quoted string

  const selected = String(window.getSelection() || '').trim();
  const quote = prompt('Quote (paste or edit):', selected);
  if (quote === null) return;
  const take = prompt('Your take:');
  if (!take) return;

  const url = new URL(location.href);
  [...url.searchParams.keys()]
    .filter((k) => k.startsWith('utm_') || k === 's' || k === 't')
    .forEach((k) => url.searchParams.delete(k));
  url.hash = '';

  const publisher = location.hostname.replace(/^www\./, '');
  const author =
    meta('meta[name="author"]') ||
    meta('meta[property="article:author"]') ||
    meta('meta[name="twitter:creator"]') ||
    publisher;
  const headline = meta('meta[property="og:title"]') || document.title || url.href;
  const published = meta('meta[property="article:published_time"]');

  const now = new Date();
  const title = take.split(/(?<=[.!?])\s/)[0].slice(0, 80);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  const day = now.toLocaleDateString('en-CA'); // local YYYY-MM-DD

  const lines = [
    '---',
    `title: ${yq(title)}`,
    `date: '${now.toISOString()}'`,
    'tags: []',
    'isBasedOn:',
    `  headline: ${yq(headline)}`,
    `  url: ${yq(url.href)}`,
    `  author: ${yq(author)}`,
    ...(published ? [`  datePublished: ${yq(published)}`] : []),
    `  publisher: ${yq(publisher)}`,
    `guid: ${crypto.randomUUID()}`,
    '---',
    '',
    ...(quote.trim() ? [quote.trim().split('\n').map((l) => `> ${l}`).join('\n'), ''] : []),
    take.trim(),
    '',
    '---',
    '',
    `<sub>Quote Citation: <cite>${author}, "${headline}", <a href="${url.href}">${url.href}</a></cite></sub>`,
    '',
  ];

  const gh = new URL(`https://github.com/${REPO}/new/main/content/noted`);
  gh.searchParams.set('filename', `${day}-${slug || 'note'}.md`);
  gh.searchParams.set('value', lines.join('\n'));
  // Popup blockers may eat window.open after prompt(); fall back to this tab.
  if (!window.open(gh.href, '_blank')) location.href = gh.href;
})();

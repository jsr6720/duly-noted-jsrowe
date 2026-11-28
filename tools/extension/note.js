// Builds a duly-noted Markdown file from what the form collected.
// Shared by background.js (importScripts) and tests (require).

function buildNote({ quote, take, tags, page }, now = new Date()) {
  const q = (s) => JSON.stringify(String(s)); // JSON string == valid YAML double-quoted scalar
  const [firstLine, ...rest] = take.trim().split('\n');
  const title = firstLine.trim();
  const comment = rest.join('\n').trim();

  const url = new URL(page.url);
  [...url.searchParams.keys()]
    .filter((k) => k.startsWith('utm_') || k === 's' || k === 't')
    .forEach((k) => url.searchParams.delete(k));
  url.hash = '';
  const publisher = url.hostname.replace(/^www\./, '');
  const author = page.author || publisher;
  const headline = page.headline || url.href;

  const fm = ['---', `title: ${q(title)}`, `date: ${q(now.toISOString())}`];
  fm.push(...(tags.length ? ['tags:', ...tags.map((t) => `- ${q(t)}`)] : ['tags: []']));
  fm.push('isBasedOn:', '  type: NewsArticle', `  headline: ${q(headline)}`, `  url: ${q(url.href)}`, `  author: ${q(author)}`);
  if (page.published) fm.push(`  datePublished: ${q(page.published)}`);
  fm.push(`  publisher: ${q(publisher)}`, `guid: ${crypto.randomUUID()}`, '---', '');

  const body = [];
  if (quote.trim()) body.push(quote.trim().split('\n').map((l) => `> ${l}`).join('\n'), '');
  if (comment) body.push(comment, '');
  body.push('---', '', `<sub>Quote Citation: <cite>${author}, "${headline}", <a href="${url.href}">${url.href}</a></cite></sub>`, '');

  const day = now.toLocaleDateString('en-CA'); // local YYYY-MM-DD
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'note';
  return { title, path: `content/noted/${day}-${slug}.md`, text: fm.join('\n') + body.join('\n') };
}

if (typeof module !== 'undefined') module.exports = { buildNote };

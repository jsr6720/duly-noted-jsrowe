importScripts('note.js');

const DEFAULTS = { repo: 'jsr6720/duly-noted-jsrowe', branch: 'main', token: '' };

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: 'note', title: 'Duly Noted', contexts: ['selection', 'page'] });
});

const openForm = (tab) =>
  chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['form.js'] });

chrome.action.onClicked.addListener(openForm);
chrome.contextMenus.onClicked.addListener((_info, tab) => openForm(tab));

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg.type === 'save') save(msg.note).then(reply, (e) => reply({ error: e.message }));
  if (msg.type === 'options') chrome.runtime.openOptionsPage();
  return true; // async reply
});

async function save(input) {
  const cfg = { ...DEFAULTS, ...(await chrome.storage.local.get(['repo', 'branch', 'token'])) };
  if (!cfg.token) throw new Error('No GitHub token yet. Open the extension options to add one.');

  const note = buildNote(input);
  const bytes = new TextEncoder().encode(note.text);
  const content = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));

  // If the filename is taken (same title same day), add -2, -3, ...
  for (let n = 1; n <= 5; n++) {
    const path = n === 1 ? note.path : note.path.replace(/\.md$/, `-${n}.md`);
    const res = await fetch(`https://api.github.com/repos/${cfg.repo}/contents/${path}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${cfg.token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({ message: `noted: ${note.title}`, content, branch: cfg.branch }),
    });
    if (res.ok) return { ok: true, url: (await res.json()).commit.html_url };
    if (res.status !== 422) {
      const detail = (await res.json().catch(() => ({}))).message || res.statusText;
      throw new Error(`GitHub said ${res.status}: ${detail}`);
    }
  }
  throw new Error('Too many notes with this title today. Tweak the first line.');
}

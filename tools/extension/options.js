const DEFAULTS = { repo: 'jsr6720/duly-noted-jsrowe', branch: 'main', token: '' };
const ids = Object.keys(DEFAULTS);

chrome.storage.local.get(ids).then((saved) => {
  for (const id of ids) document.getElementById(id).value = saved[id] ?? DEFAULTS[id];
});

document.getElementById('save').addEventListener('click', async () => {
  const values = Object.fromEntries(ids.map((id) => [id, document.getElementById(id).value.trim()]));
  await chrome.storage.local.set(values);
  document.getElementById('msg').textContent = 'Saved ✓';
});

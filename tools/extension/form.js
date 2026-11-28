// Injected into the page on click. Builds the note form inside a shadow root
// so page styles don't leak in, and never puts page text into innerHTML.
(() => {
  const existing = document.getElementById('duly-noted-host');
  if (existing) return existing.shadowRoot.querySelector('#take').focus();

  const meta = (...sels) => {
    for (const s of sels) {
      const v = document.querySelector(s)?.content?.trim();
      if (v) return v;
    }
    return '';
  };
  const page = {
    url: location.href,
    headline: meta('meta[property="og:title"]', 'meta[name="twitter:title"]') || document.title,
    author: meta('meta[name="author"]', 'meta[property="article:author"]', 'meta[name="twitter:creator"]'),
    published: meta('meta[property="article:published_time"]', 'meta[name="date"]'),
  };

  const host = document.createElement('div');
  host.id = 'duly-noted-host';
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      :host { all: initial; }
      .scrim { position:fixed; inset:0; background:rgba(0,0,0,.45); display:flex; align-items:center; justify-content:center; font:14px/1.4 -apple-system, system-ui, sans-serif; }
      .card { width:min(560px, calc(100vw - 32px)); background:#fff; color:#1a1a1a; border-radius:12px; padding:18px; box-shadow:0 12px 40px rgba(0,0,0,.3); }
      @media (prefers-color-scheme: dark) { .card { background:#1e1e1e; color:#eee; } textarea, input { background:#2a2a2a; color:#eee; border-color:#444; } }
      .src { font-size:12px; opacity:.65; margin-bottom:12px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      label { display:block; font-weight:600; margin:10px 0 4px; }
      textarea, input { width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #ccc; border-radius:8px; font:inherit; }
      #quote { min-height:90px; font-style:italic; }
      #take { min-height:70px; }
      .hint { font-size:12px; opacity:.6; margin-top:3px; }
      .row { display:flex; justify-content:space-between; align-items:center; margin-top:14px; gap:8px; }
      button { font:inherit; padding:7px 14px; border-radius:8px; border:0; cursor:pointer; }
      #save { background:#2563eb; color:#fff; }
      #cancel { background:transparent; color:inherit; opacity:.7; }
      #status { font-size:13px; }
      #status a { color:inherit; }
    </style>
    <div class="scrim">
      <div class="card" role="dialog" aria-label="Duly Noted">
        <div class="src" id="src"></div>
        <label for="quote">Quote</label>
        <textarea id="quote"></textarea>
        <label for="take">Your take</label>
        <textarea id="take" placeholder="First line becomes the title. Anything after is your comment."></textarea>
        <label for="tags">Tags <span style="font-weight:400;opacity:.6">(optional, comma separated)</span></label>
        <input id="tags">
        <div class="row">
          <span id="status" class="hint">⌘↵ save · Esc cancel</span>
          <span><button id="cancel">Cancel</button> <button id="save">Save</button></span>
        </div>
      </div>
    </div>`;
  document.documentElement.appendChild(host);

  const $ = (id) => root.getElementById(id);
  $('src').textContent = `${page.headline} — ${location.hostname}`;
  $('quote').value = String(window.getSelection() || '').trim();
  $('take').focus();

  const close = () => host.remove();
  const status = (text, link) => {
    $('status').textContent = text;
    if (link) {
      const a = document.createElement('a');
      a.href = link; a.target = '_blank'; a.textContent = 'view commit';
      $('status').append(' ', a);
    }
  };

  let saving = false;
  async function save() {
    if (saving) return;
    const take = $('take').value.trim();
    if (!take) return status('Add your take first.'), $('take').focus();
    saving = true;
    $('save').disabled = true;
    status('Saving…');
    const tags = $('tags').value.split(',').map((t) => t.trim()).filter(Boolean);
    const res = await chrome.runtime.sendMessage({ type: 'save', note: { quote: $('quote').value, take, tags, page } });
    if (res?.ok) {
      status('Noted ✓', res.url);
      setTimeout(close, 1500);
    } else {
      saving = false;
      $('save').disabled = false;
      status(res?.error || 'Something went wrong.');
      if (/token/i.test(res?.error || '')) chrome.runtime.sendMessage({ type: 'options' });
    }
  }

  $('save').addEventListener('click', save);
  $('cancel').addEventListener('click', close);
  root.querySelector('.scrim').addEventListener('click', (e) => e.target.classList?.contains('scrim') && close());
  root.addEventListener('keydown', (e) => {
    e.stopPropagation(); // keep site shortcuts (X, GitHub, etc.) from firing while typing
    if (e.key === 'Escape') close();
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) save();
  });
})();

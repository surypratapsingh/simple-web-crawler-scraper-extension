/* Feedback button: insert-only to Supabase `feedback` table. No dependencies.
   Usage: <script src="feedback.js" data-app="slug" defer></script>
   Optional: data-bottom="72" (px, lifts the button above a bottom bar), data-side="left". */
(function (root) {
  'use strict';
  var URL_ = 'https://bjdejahnhjavsmqcteyk.supabase.co/rest/v1/feedback';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJqZGVqYWhuaGphdnNtcWN0ZXlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzOTE4MDYsImV4cCI6MjExMTk2NzgwNn0.CrRQLCBZ6ksLm6fzWXCcTi0RPOVU0ejIdmDTvRMkSx8'; // public anon key, insert-only
  var LIM = { msgMin: 3, msgMax: 2000, contact: 200, page: 300 }, MAX_SENDS = 3, WINDOW = 600000, LS = 'feedback-sends';

  function build(app, message, contact, page) {
    app = String(app || '');
    message = String(message || '').trim();
    contact = String(contact || '').trim();
    if (!/^[a-z0-9-]{2,40}$/.test(app)) return { error: 'Feedback is not set up for this page.' };
    if (message.length < LIM.msgMin) return { error: 'Please write at least 3 characters.' };
    if (message.length > LIM.msgMax) return { error: 'Message is too long (max 2000).' };
    if (contact.length > LIM.contact) return { error: 'Contact is too long (max 200).' };
    var body = { app: app, message: message, page: String(page || '').slice(0, LIM.page) };
    if (contact) body.contact = contact;
    return { body: body };
  }
  function recent(now) {
    try { return JSON.parse(root.localStorage.getItem(LS) || '[]').filter(function (t) { return now - t < WINDOW; }); }
    catch (e) { return []; }
  }
  function send(body, fetchFn) {
    return (fetchFn || root.fetch)(URL_, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(body)
    }).then(function (r) { if (r.status !== 201) throw new Error('HTTP ' + r.status); });
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { build: build, send: send, recent: recent, LIM: LIM };
  if (!root.document || !root.document.currentScript) return;

  var sc = root.document.currentScript, app = sc.getAttribute('data-app');
  var bottom = parseInt(sc.getAttribute('data-bottom'), 10) || 16, left = sc.getAttribute('data-side') === 'left';
  var d = root.document;
  function el(tag, props, kids) {
    var e = d.createElement(tag), k;
    for (k in props) e[k] = props[k];
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  function init() {
    var css = el('style', { textContent:
      '.fb-btn{position:fixed;' + (left ? 'left' : 'right') + ':12px;bottom:calc(' + bottom + 'px + env(safe-area-inset-bottom,0px));z-index:2147483000;padding:8px 12px;font:600 14px system-ui,sans-serif;color:#fff;background:#2b2f3a;border:1px solid #fff5;border-radius:999px;cursor:pointer;opacity:.92;box-shadow:0 2px 8px #0005}' +
      '.fb-btn:hover,.fb-btn:focus-visible{opacity:1;outline:2px solid #7aa7ff}' +
      '.fb-box{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;padding:12px;background:#0008;font:14px system-ui,sans-serif}' +
      '.fb-box[hidden]{display:none}' +
      '.fb-dlg{box-sizing:border-box;width:100%;max-width:420px;max-height:100%;overflow:auto;padding:16px;color:#111;background:#fff;border-radius:12px;display:flex;flex-direction:column;gap:8px}' +
      '.fb-dlg h2{margin:0;font-size:17px}.fb-dlg label{font-weight:600}' +
      '.fb-dlg textarea,.fb-dlg input{box-sizing:border-box;width:100%;padding:8px;font:inherit;color:#111;background:#fff;border:1px solid #888;border-radius:6px}' +
      '.fb-dlg textarea{min-height:110px;resize:vertical}' +
      '.fb-row{display:flex;gap:8px;justify-content:flex-end}' +
      '.fb-row button{padding:8px 14px;font:inherit;font-weight:600;border-radius:6px;border:1px solid #888;background:#eee;color:#111;cursor:pointer}' +
      '.fb-row .fb-go{background:#2b5fd9;color:#fff;border-color:#2b5fd9}.fb-row button:disabled{opacity:.5;cursor:default}' +
      '.fb-st{min-height:1.2em;margin:0}.fb-st.err{color:#b00020}.fb-st.ok{color:#0a6b2d}' });
    d.head.appendChild(css);
    var btn = el('button', { type: 'button', className: 'fb-btn', textContent: 'Feedback 💬' });
    btn.setAttribute('aria-haspopup', 'dialog');
    var ta = el('textarea', { id: 'fb-msg', maxLength: LIM.msgMax, required: true }),
      ct = el('input', { id: 'fb-ct', type: 'text', maxLength: LIM.contact, autocomplete: 'off' }),
      st = el('p', { className: 'fb-st' }), go = el('button', { type: 'submit', className: 'fb-go', textContent: 'Send' }),
      no = el('button', { type: 'button', textContent: 'Cancel' }),
      lm = el('label', { htmlFor: 'fb-msg', textContent: 'Your feedback' }),
      lc = el('label', { htmlFor: 'fb-ct', textContent: 'Email/phone (optional, to reply)' }),
      form = el('form', { className: 'fb-dlg' }, [el('h2', { textContent: 'Send feedback' }), lm, ta, lc, ct, st, el('div', { className: 'fb-row' }, [no, go])]),
      box = el('div', { className: 'fb-box', hidden: true }, [form]);
    form.setAttribute('role', 'dialog'); form.setAttribute('aria-modal', 'true'); form.setAttribute('aria-label', 'Send feedback');
    d.body.appendChild(btn); d.body.appendChild(box);
    function say(t, c) { st.textContent = t; st.className = 'fb-st ' + (c || ''); }
    function close() { box.hidden = true; btn.focus(); }
    function open() { say(''); box.hidden = false; ta.focus(); }
    btn.onclick = open; no.onclick = close;
    box.onmousedown = function (e) { if (e.target === box) close(); };
    box.onkeydown = function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = [ta, ct, no, go].filter(function (x) { return !x.disabled; }), i = f.indexOf(d.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    };
    form.onsubmit = function (e) {
      e.preventDefault();
      var r = build(app, ta.value, ct.value, root.location.pathname + root.location.hash), now = Date.now(), t = recent(now);
      if (r.error) return say(r.error, 'err');
      if (t.length >= MAX_SENDS) return say('Too many messages. Please try again in a few minutes.', 'err');
      go.disabled = true; say('Sending…');
      send(r.body).then(function () {
        t.push(now);
        try { root.localStorage.setItem(LS, JSON.stringify(t)); } catch (x) {}
        ta.value = ''; ct.value = ''; say('Thank you! Your feedback was sent.', 'ok');
      }, function () { say('Could not send. Check your connection and try again.', 'err'); })
        .then(function () { go.disabled = false; });
    };
  }
  if (d.body) init(); else d.addEventListener('DOMContentLoaded', init);
})(typeof window !== 'undefined' ? window : globalThis);

/* ==========================================================================
   Astrolabe — local-first quiz practice platform
   Vanilla JavaScript, no dependencies.

   Security model: every quiz file is untrusted. Quiz content is only ever
   inserted into the page as text (DOM APIs / textContent). innerHTML is used
   exclusively for the constant icon markup defined in ICONS below.
   ========================================================================== */
(() => {
  'use strict';

  const SCHEMA_VERSION = 1;
  const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

  const THEMES = [
    { id: 'light', name: 'Light', c: ['#f8f9fb', '#ffffff', '#1f6feb', '#151a22'] },
    { id: 'dark', name: 'Dark', c: ['#15181d', '#1a1d23', '#4d8dff', '#e8eaee'] },
    { id: 'midnight', name: 'Midnight', c: ['#0d1426', '#111a2e', '#7c9dff', '#e5eaf6'] },
    { id: 'blue', name: 'Blue', c: ['#e3edf8', '#ffffff', '#0a62c4', '#0e2340'] },
    { id: 'purple', name: 'Purple', c: ['#efe9f8', '#ffffff', '#6d3fd3', '#221935'] },
    { id: 'green', name: 'Green', c: ['#e7f1ea', '#ffffff', '#1c7f47', '#13281b'] },
  ];

  /* ------------------------------------------------------------------------
     Icons (constant, trusted markup)
     ------------------------------------------------------------------------ */
  const sv = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICONS = {
    logo: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="16" cy="16" r="12.5" stroke-width="2.4"/><circle cx="16" cy="16" r="6" stroke-width="2"/><path d="M5.5 22.5 26.5 9.5" stroke-width="2.3"/><circle cx="16" cy="16" r="1.7" fill="currentColor" stroke="none"/><path d="M16 1.8v3M16 27.2v3M1.8 16h3M27.2 16h3" stroke-width="2"/></svg>',
    home: sv('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h5v-6h4v6h5V9"/>'),
    file: sv('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    chart: sv('<path d="M4 20v-5M9.5 20V10M15 20v-7M20.5 20V5"/>'),
    gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    check: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    x: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
    target: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
    clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    upload: sv('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>'),
    download: sv('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>'),
    search: sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
    trash: sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    edit: sv('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
    copy: sv('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>'),
    flag: sv('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
    arrowLeft: sv('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    arrowRight: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    up: sv('<path d="m6 15 6-6 6 6"/>'),
    down: sv('<path d="m6 9 6 6 6-6"/>'),
    play: sv('<path d="M7 4.5v15l12-7.5z"/>'),
    bulb: sv('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'),
    grip: sv('<circle cx="9" cy="6" r="1.1" fill="currentColor"/><circle cx="15" cy="6" r="1.1" fill="currentColor"/><circle cx="9" cy="12" r="1.1" fill="currentColor"/><circle cx="15" cy="12" r="1.1" fill="currentColor"/><circle cx="9" cy="18" r="1.1" fill="currentColor"/><circle cx="15" cy="18" r="1.1" fill="currentColor"/>'),
    eye: sv('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    refresh: sv('<path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4"/>'),
    book: sv('<path d="M4 19V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13v-4"/>'),
    info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    alert: sv('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>'),
    save: sv('<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M8 3v5h7M8 21v-7h8v7"/>'),
    trophy: sv('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
    sliders: sv('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
    list: sv('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
    database: sv('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),
    palette: sv('<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.9 1.4-1.9-.4-1.2.4-2.1 1.6-2.1H18a3 3 0 0 0 3-3c0-6-4-11-9-11z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/>'),
    stack: sv('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
    help: sv('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.4M12 17h.01"/>'),
    code: sv('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
    robot: sv('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 17h5"/>'),
    sparkle: sv('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
  };

  /* ------------------------------------------------------------------------
     Small utilities
     ------------------------------------------------------------------------ */
  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const pad2 = (n) => String(n).padStart(2, '0');
  const uid = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const plural = (n, word, pl) => `${n} ${n === 1 ? word : pl || word + 's'}`;
  const truncate = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1) + '…' : String(s));

  function slugify(s) {
    return String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'quiz';
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function debounce(fn, ms) {
    let t = null;
    const d = (...args) => { clearTimeout(t); t = setTimeout(() => { t = null; fn(...args); }, ms); };
    d.flush = (...args) => { if (t) { clearTimeout(t); t = null; fn(...args); } };
    d.cancel = () => { clearTimeout(t); t = null; };
    return d;
  }
  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return `${h}h ${m}m`;
    if (m) return s && m < 10 ? `${m}m ${s}s` : `${m}m`;
    return `${s}s`;
  }
  function fmtClock(sec) {
    sec = Math.max(0, Math.ceil(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h ? `${h}:${pad2(m)}:${pad2(s)}` : `${m}:${pad2(s)}`;
  }
  const fmtPct = (p) => (p == null ? '—' : `${Math.round(p * 10) / 10}%`);
  const roundPct = (p) => Math.round(p * 10) / 10;
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayKey = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  function relDate(ts) {
    if (!ts) return '—';
    const d = new Date(ts), now = new Date();
    const days = Math.round((startOfDay(now) - startOfDay(d)) / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days > 1 && days < 7) return `${days} days ago`;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
  }
  const fmtDateTime = (ts) => (ts ? new Date(ts).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—');
  function fmtBytes(n) {
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / 1024 / 1024).toFixed(2)} MB`;
  }
  function hueFor(str) {
    let h = 0;
    for (const ch of String(str || '')) h = (h * 31 + ch.codePointAt(0)) % 360;
    return h;
  }
  function downloadJSON(filename, data) {
    const pretty = Store.getPrefs().prettyExport;
    const blob = new Blob([JSON.stringify(data, null, pretty ? 2 : 0) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: filename.replace(/[^\w.-]+/g, '_') });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /** Copy text to the clipboard; briefly relabels the clicked button. */
  async function copyText(text, button) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (e) {
      // Fallback for browsers/contexts without the async clipboard API.
      const host = (button && button.closest('dialog')) || document.body;
      const ta = h('textarea', { style: 'position:fixed;top:0;left:0;opacity:0', 'aria-hidden': 'true' }, text);
      host.append(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      ta.remove();
    }
    if (ok && button && button.lastChild && button.lastChild.nodeType === Node.TEXT_NODE) {
      const label = button.lastChild;
      const old = label.textContent;
      label.textContent = 'Copied';
      setTimeout(() => { label.textContent = old; }, 1600);
    }
    Toast.show(ok ? 'Copied to clipboard.' : 'Couldn’t copy automatically — select the text and copy it manually.', ok ? 'success' : 'error', 2200);
  }

  /* ------------------------------------------------------------------------
     DOM helpers
     ------------------------------------------------------------------------ */
  function appendChildren(el, children) {
    for (const c of children.flat(Infinity)) {
      if (c == null || c === false || c === true) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
  }
  /** Create an element. Text children are always inserted as text, never parsed as HTML. */
  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    let late = null;
    if (props) {
      for (const key of Object.keys(props)) {
        const v = props[key];
        if (v == null || v === false) continue;
        if (key === 'class') el.className = v;
        else if (key === 'icon') el.innerHTML = ICONS[v] || ''; // constant icon markup only
        else if (key === 'dataset') Object.assign(el.dataset, v);
        else if (key === 'style') el.style.cssText = v;
        else if (key === 'value' || key === 'checked' || key === 'selected') (late || (late = {}))[key] = v;
        else if (key.startsWith('on') && typeof v === 'function') el.addEventListener(key.slice(2).toLowerCase(), v);
        else if (v === true) el.setAttribute(key, '');
        else el.setAttribute(key, String(v));
      }
    }
    appendChildren(el, children);
    if (late) for (const k of Object.keys(late)) el[k] = late[k];
    return el;
  }
  const SVG_NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, ...children) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] != null) el.setAttribute(k, String(attrs[k]));
    appendChildren(el, children);
    return el;
  }
  const icon = (name, cls) => h('span', { class: 'icon' + (cls ? ' ' + cls : ''), icon: name, 'aria-hidden': 'true' });
  const badge = (text, kind, ic) => h('span', { class: 'badge' + (kind ? ' badge-' + kind : '') }, ic ? icon(ic) : null, text);
  function btn(label, { kind = '', ic = null, size = '', onClick = null, title = null, disabled = false, type = 'button', attrs = {} } = {}) {
    const cls = ['btn', kind && 'btn-' + kind, size && 'btn-' + size, !label && 'btn-icon'].filter(Boolean).join(' ');
    return h('button', { class: cls, type, title, 'aria-label': !label ? title : null, disabled, onclick: onClick, ...attrs }, ic ? icon(ic) : null, label || null);
  }
  const linkBtn = (label, href, { kind = '', ic = null, size = '' } = {}) =>
    h('a', { class: ['btn', kind && 'btn-' + kind, size && 'btn-' + size].filter(Boolean).join(' '), href }, ic ? icon(ic) : null, label);
  function switchInput({ checked, onChange, label, id }) {
    const input = h('input', { type: 'checkbox', role: 'switch', checked: !!checked, id });
    input.addEventListener('change', () => onChange(input.checked));
    return h('label', { class: 'switch' }, input, label ? h('span', null, label) : h('span', { class: 'visually-hidden' }, 'Toggle'));
  }
  function emptyState({ art = 'logo', title, text, actions = [], hero = false, compact = false }) {
    return h('div', { class: 'empty-state' + (hero ? ' empty-hero' : '') + (compact ? ' empty-compact' : '') },
      h('div', { class: 'empty-art', icon: art, 'aria-hidden': 'true' }),
      h('h3', null, title), text ? h('p', null, text) : null,
      actions.length ? h('div', { class: 'empty-actions' }, actions) : null);
  }
  function card({ title, actions, body, cls = '', bodyCls = 'card-body', headId } = {}) {
    return h('section', { class: 'card ' + cls, 'aria-labelledby': title && headId ? headId : null },
      title ? h('div', { class: 'card-header' }, h('h2', { class: 'card-title', id: headId }, title), actions ? h('div', { class: 'row' }, actions) : null) : null,
      h('div', { class: bodyCls }, body));
  }
  function notice(kind, ic, ...content) {
    return h('div', { class: `notice notice-${kind}` }, icon(ic), h('div', { class: 'grow' }, content));
  }
  /** Re-focus the element that had focus before a re-render (matched by data-fkey). */
  function keepFocus(root, renderFn) {
    const key = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fkey : null;
    const sel = key && document.activeElement.selectionStart != null ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null;
    renderFn();
    if (key) {
      const el = root.querySelector(`[data-fkey="${CSS.escape(key)}"]`);
      if (el) {
        el.focus({ preventScroll: true });
        if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text input */ }
      }
    }
  }

  /* ------------------------------------------------------------------------
     Toasts and dialogs
     ------------------------------------------------------------------------ */
  const Toast = {
    show(message, type = 'info', ms = 3800) {
      const region = document.getElementById('toasts');
      const ic = { success: 'check', error: 'alert', warning: 'alert', info: 'info' }[type] || 'info';
      const el = h('div', { class: `toast toast-${type}` }, icon(ic, 'icon-sm'), h('div', { class: 'grow' }, message));
      region.append(el);
      setTimeout(() => { el.classList.add('is-leaving'); setTimeout(() => el.remove(), 220); }, ms);
    },
  };

  const Dialog = (() => {
    const openDialogs = new Set();
    let counter = 0;
    function show({ title, body, footer, wide = false, onClose, dismissible = true }) {
      const titleId = 'dlg-title-' + (++counter);
      let closed = false;
      const api = {};
      const dlg = h('dialog', { class: 'modal' + (wide ? ' modal-wide' : ''), 'aria-labelledby': titleId },
        h('div', { class: 'modal-header' },
          h('h2', { class: 'modal-title', id: titleId }, title),
          dismissible ? btn('', { kind: 'ghost', ic: 'x', title: 'Close', onClick: () => close() }) : null),
        h('div', { class: 'modal-body' }, body),
        footer ? h('div', { class: 'modal-footer' }, footer) : null);
      function close(result) {
        if (closed) return;
        closed = true;
        openDialogs.delete(api);
        if (dlg.open) dlg.close();
        dlg.remove();
        if (onClose) onClose(result);
      }
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); if (dismissible) close(); });
      dlg.addEventListener('mousedown', (e) => { if (e.target === dlg && dismissible) close(); });
      document.body.append(dlg);
      dlg.showModal();
      Object.assign(api, { el: dlg, close });
      openDialogs.add(api);
      return api;
    }
    function confirm({ title, message, confirmText = 'Confirm', cancelText = 'Cancel', danger = false, requireText = null }) {
      return new Promise((resolve) => {
        let result = false;
        const input = requireText ? h('input', { class: 'input', autocomplete: 'off', spellcheck: 'false', 'aria-label': `Type ${requireText} to confirm` }) : null;
        const ok = btn(confirmText, { kind: danger ? 'danger-solid' : 'primary', disabled: !!requireText, onClick: () => { result = true; d.close(); } });
        if (input) {
          input.addEventListener('input', () => { ok.disabled = input.value.trim() !== requireText; });
          input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !ok.disabled) ok.click(); });
        }
        const d = show({
          title,
          body: h('div', { class: 'stack' }, typeof message === 'string' ? h('p', null, message) : message,
            input ? h('div', { class: 'field' }, h('span', { class: 'field-label' }, `Type ${requireText} to confirm`), input) : null),
          footer: [btn(cancelText, { onClick: () => d.close() }), ok],
          onClose: () => resolve(result),
        });
        setTimeout(() => (input || ok).focus(), 30);
      });
    }
    function choose({ title, message, choices }) {
      return new Promise((resolve) => {
        let result = null;
        const d = show({
          title,
          body: typeof message === 'string' ? h('p', null, message) : message,
          footer: [btn('Cancel', { onClick: () => d.close() }),
            ...choices.map((c) => btn(c.label, { kind: c.kind || '', onClick: () => { result = c.value; d.close(); } }))],
          onClose: () => resolve(result),
        });
      });
    }
    const closeAll = () => { for (const d of [...openDialogs]) d.close(); };
    const isOpen = () => openDialogs.size > 0;
    return { show, confirm, choose, closeAll, isOpen };
  })();

  /* ------------------------------------------------------------------------
     Storage (localStorage, namespaced keys)
     ------------------------------------------------------------------------ */
  const DEFAULT_PREFS = {
    theme: 'light',
    confirmSubmit: true,
    keyboardShortcuts: true,
    prettyExport: true,
    duplicateMode: 'ask', // ask | replace | copy
    quizDefaults: {},
  };

  const Store = (() => {
    const KEYS = {
      quizzes: 'astrolabe:quizzes',
      history: 'astrolabe:history',
      progress: 'astrolabe:progress',
      prefs: 'astrolabe:prefs',
      draft: 'astrolabe:studioDraft',
    };
    const cache = {};
    function load(name, fallback, check) {
      if (has(cache, name)) return cache[name];
      let value = fallback;
      let raw = null;
      try {
        raw = localStorage.getItem(KEYS[name]);
        if (raw != null) {
          const parsed = JSON.parse(raw);
          if (check(parsed)) value = parsed;
          else throw new Error('Unexpected data shape');
        }
      } catch (e) {
        console.error(`Astrolabe: stored "${name}" data is unreadable`, e);
        if (raw != null) {
          try { localStorage.setItem(KEYS[name] + ':corrupt-backup', raw); } catch (e2) { /* ignore */ }
          setTimeout(() => Toast.show(`Some saved ${name} data could not be read. A backup copy was kept in browser storage.`, 'error', 8000), 0);
        }
        value = fallback;
      }
      cache[name] = value;
      return value;
    }
    function save(name, value) {
      cache[name] = value;
      try {
        localStorage.setItem(KEYS[name], JSON.stringify(value));
        return true;
      } catch (e) {
        console.error(e);
        Toast.show('Could not save — browser storage is full or unavailable. Export your data to keep it safe.', 'error', 7000);
        return false;
      }
    }
    const quizzes = () => load('quizzes', {}, isObj);
    const history = () => load('history', [], Array.isArray);
    const progress = () => load('progress', {}, isObj);

    return {
      listQuizzes: () => Object.keys(quizzes()).map((id) => ({ id, ...quizzes()[id] })).filter((r) => r.quiz && Array.isArray(r.quiz.questions)),
      getQuiz(id) {
        const all = quizzes();
        return has(all, id) && all[id] && all[id].quiz ? { id, ...all[id] } : null;
      },
      putQuiz(quiz, { source = 'import' } = {}) {
        const all = { ...quizzes() };
        const prev = has(all, quiz.id) ? all[quiz.id] : null;
        const now = Date.now();
        all[quiz.id] = { quiz, addedAt: prev ? prev.addedAt : now, updatedAt: now, lastPlayedAt: prev ? prev.lastPlayedAt || null : null, source };
        return save('quizzes', all);
      },
      updateQuizMeta(id, patch) {
        const all = { ...quizzes() };
        if (!has(all, id)) return false;
        all[id] = { ...all[id], ...patch };
        return save('quizzes', all);
      },
      deleteQuiz(id) {
        const all = { ...quizzes() };
        delete all[id];
        save('quizzes', all);
        this.clearProgress(id);
      },
      markPlayed(id) { this.updateQuizMeta(id, { lastPlayedAt: Date.now() }); },

      getHistory: history,
      addAttempt(a) { return save('history', [...history(), a]); },
      getAttempt: (id) => history().find((a) => a.id === id) || null,
      updateAttempt(id, patch) { save('history', history().map((a) => (a.id === id ? { ...a, ...patch } : a))); },
      clearHistory() { save('history', []); },

      getAllProgress: progress,
      getProgress: (quizId) => (has(progress(), quizId) ? progress()[quizId] : null),
      setProgress(quizId, session) { const all = { ...progress() }; all[quizId] = session; return save('progress', all); },
      clearProgress(quizId) {
        if (!has(progress(), quizId)) return;
        const all = { ...progress() };
        delete all[quizId];
        save('progress', all);
      },

      getPrefs() {
        const p = load('prefs', {}, isObj);
        return { ...DEFAULT_PREFS, ...p, quizDefaults: isObj(p.quizDefaults) ? p.quizDefaults : {} };
      },
      setPrefs(patch) { return save('prefs', { ...this.getPrefs(), ...patch }); },

      getDraft: () => { const d = load('draft', null, (v) => v === null || (isObj(v) && isObj(v.quiz))); return d; },
      setDraft(d) { return save('draft', d); },
      clearDraft() { cache.draft = null; try { localStorage.removeItem(KEYS.draft); } catch (e) { /* ignore */ } },

      clearAll() {
        for (const k of Object.values(KEYS)) {
          try { localStorage.removeItem(k); localStorage.removeItem(k + ':corrupt-backup'); } catch (e) { /* ignore */ }
        }
        for (const k of Object.keys(cache)) delete cache[k];
      },
      usageBytes() {
        let n = 0;
        try {
          for (const k of Object.values(KEYS)) n += ((localStorage.getItem(k) || '').length + k.length) * 2;
        } catch (e) { /* ignore */ }
        return n;
      },
    };
  })();

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */
  const Theme = {
    apply(id) {
      if (!THEMES.some((t) => t.id === id)) id = 'light';
      document.documentElement.dataset.theme = id;
    },
    set(id) {
      Store.setPrefs({ theme: id });
      this.apply(id);
      document.querySelectorAll('[data-theme-select]').forEach((el) => { el.value = id; });
      document.querySelectorAll('.theme-swatch').forEach((el) => {
        el.classList.toggle('is-active', el.dataset.themeId === id);
        el.setAttribute('aria-checked', String(el.dataset.themeId === id));
      });
    },
  };
  function themeSelect() {
    return h('select', {
      class: 'select select-sm', 'aria-label': 'Color theme', 'data-theme-select': '', value: Store.getPrefs().theme,
      onchange: (e) => Theme.set(e.target.value),
    }, THEMES.map((t) => h('option', { value: t.id }, t.name)));
  }

  /* ------------------------------------------------------------------------
     Schema: settings, defaults, migration and validation
     ------------------------------------------------------------------------ */
  const Schema = (() => {
    const TYPES = {
      single_choice: 'Single choice',
      multiple_select: 'Multiple select',
      true_false: 'True / False',
      short_answer: 'Short answer',
    };
    const TYPE_HELP = {
      single_choice: 'Choose one answer.',
      multiple_select: 'Select all that apply.',
      true_false: 'Choose true or false.',
      short_answer: 'Type your answer.',
    };
    const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
    const B = (group, def, label, desc) => ({ group, type: 'boolean', def, label, desc });
    const SETTINGS = {
      reviewAfterQuestion: B('review', false, 'Review after each question', 'Check each answer when it is submitted and show whether it was correct.'),
      showCorrectAnswer: B('review', true, 'Show correct answer', 'Reveal correct answers in feedback and on the results page.'),
      showExplanation: B('review', true, 'Show explanations', 'Show each question’s explanation in feedback and on the results page.'),
      allowRetry: B('review', false, 'Allow retry', 'Let learners retry an incorrect question after checking it. The first answer is the one scored. Needs “Review after each question”.'),
      timed: B('timing', false, 'Timed quiz', 'Enforce the time limits below.'),
      timeLimit: { group: 'timing', type: 'integer', nullable: true, min: 10, max: 86400, def: null, unit: 's', label: 'Overall time limit', desc: 'In seconds. The quiz is submitted automatically when time runs out.' },
      questionTimeLimit: { group: 'timing', type: 'integer', nullable: true, min: 5, max: 3600, def: null, unit: 's', label: 'Per-question time limit', desc: 'In seconds. The question locks and the quiz moves on when time runs out.' },
      showTimer: B('timing', true, 'Show timer', 'Show the countdown (or elapsed time for untimed quizzes). Limits still apply when hidden.'),
      allowBackNavigation: B('navigation', true, 'Allow going back', 'Learners can return to earlier questions.'),
      allowSkipping: B('navigation', true, 'Allow skipping', 'Learners can move on without answering.'),
      shuffleQuestions: B('navigation', false, 'Shuffle questions', 'Randomize question order for each attempt.'),
      shuffleAnswers: B('navigation', false, 'Shuffle answers', 'Randomize the answer choices of choice questions.'),
      passingScore: { group: 'scoring', type: 'number', min: 0, max: 100, def: 70, unit: '%', label: 'Passing score', desc: 'Minimum percentage needed to pass.' },
      showScoreImmediately: B('scoring', true, 'Show score immediately', 'When off, results stay hidden until the learner chooses to reveal them.'),
      partialCredit: B('scoring', false, 'Partial credit', 'Multiple-select questions earn (correct picks − wrong picks) ÷ correct answers.'),
      attemptLimit: { group: 'other', type: 'integer', nullable: true, min: 1, max: 1000, def: null, label: 'Attempt limit', desc: 'Maximum number of full attempts. Empty means unlimited.' },
      randomQuestionCount: { group: 'other', type: 'integer', nullable: true, min: 1, max: 1000, def: null, label: 'Random question count', desc: 'Draw this many random questions for each attempt. Empty uses every question.' },
      showHints: B('other', true, 'Show hints', 'Let learners reveal a question’s hint.'),
    };
    const GROUPS = [['review', 'Answer review'], ['timing', 'Timing'], ['navigation', 'Navigation'], ['scoring', 'Scoring'], ['other', 'Other']];
    const TOP_KEYS = ['$schema', 'schemaVersion', 'id', 'title', 'description', 'category', 'subject', 'difficulty', 'tags', 'version', 'author', 'createdAt', 'updatedAt', 'settings', 'questions'];
    const Q_COMMON = ['id', 'type', 'question', 'explanation', 'hint', 'points', 'tags'];
    const Q_SPECIFIC = {
      single_choice: ['options', 'correctAnswers'],
      multiple_select: ['options', 'correctAnswers'],
      true_false: ['correctAnswer'],
      short_answer: ['acceptedAnswers', 'caseSensitive'],
    };
    const ALL_SPECIFIC = new Set(Object.values(Q_SPECIFIC).flat());
    const ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;

    function describe(v) {
      if (v === null) return 'null';
      if (Array.isArray(v)) return 'a list';
      if (typeof v === 'string') return `"${truncate(v, 30)}"`;
      if (typeof v === 'object') return 'an object';
      return String(v);
    }
    function settingError(key, v) {
      const spec = SETTINGS[key];
      if (v === null) return spec.nullable ? null : 'Cannot be null.';
      if (spec.type === 'boolean') return typeof v === 'boolean' ? null : `Must be true or false (found ${describe(v)}).`;
      if (typeof v !== 'number' || !Number.isFinite(v)) return `Must be a number${spec.nullable ? ' or null' : ''} (found ${describe(v)}).`;
      if (spec.type === 'integer' && !Number.isInteger(v)) return `Must be a whole number (found ${v}).`;
      if (v < spec.min || v > spec.max) return `Must be between ${spec.min} and ${spec.max} (found ${v}).`;
      return null;
    }
    /** Resolve a quiz's effective settings: quiz file → user defaults → built-in defaults. */
    function effectiveSettings(quizSettings, userDefaults) {
      const out = {};
      for (const key of Object.keys(SETTINGS)) {
        if (isObj(quizSettings) && has(quizSettings, key) && settingError(key, quizSettings[key]) === null) out[key] = quizSettings[key];
        else if (isObj(userDefaults) && has(userDefaults, key) && settingError(key, userDefaults[key]) === null) out[key] = userDefaults[key];
        else out[key] = SETTINGS[key].def;
      }
      return out;
    }
    const settingsFor = (quiz) => effectiveSettings(quiz.settings, Store.getPrefs().quizDefaults);

    /** Upgrade older/legacy files in place. Every change is reported as a warning. */
    function migrate(quiz, warn) {
      if (!Array.isArray(quiz.questions)) return;
      quiz.questions.forEach((q, i) => {
        if (!isObj(q)) return;
        const p = `questions[${i}]`;
        if (q.type === 'multiple_choice' && Array.isArray(q.correctAnswers)) {
          q.type = q.correctAnswers.length > 1 ? 'multiple_select' : 'single_choice';
          warn(`${p}.type`, `Legacy type "multiple_choice" was converted to "${q.type}".`);
        }
        if (q.type === 'true_false' && q.correctAnswer === undefined && Array.isArray(q.correctAnswers) && q.correctAnswers.length === 1) {
          const v = q.correctAnswers[0];
          const b = v === true || v === 'true' ? true : v === false || v === 'false' ? false : undefined;
          if (b !== undefined) {
            q.correctAnswer = b;
            delete q.correctAnswers;
            warn(`${p}.correctAnswers`, `Converted to "correctAnswer": ${b}.`);
          }
        }
      });
    }

    function validate(input) {
      const errors = [];
      const warnings = [];
      const err = (path, msg) => errors.push({ path, msg });
      const warn = (path, msg) => warnings.push({ path, msg });

      if (!isObj(input)) {
        err('(root)', Array.isArray(input)
          ? 'The file contains a list. A quiz file must contain a single JSON object with "title" and "questions".'
          : 'The file must contain a JSON object with "title" and "questions".');
        return { errors, warnings, quiz: null };
      }
      const quiz = clone(input);
      migrate(quiz, warn);

      for (const k of Object.keys(quiz)) {
        if (!TOP_KEYS.includes(k)) warn(k, 'Unknown property. It is kept in the file but not used by Astrolabe.');
      }
      if (quiz.schemaVersion !== undefined) {
        if (!Number.isInteger(quiz.schemaVersion) || quiz.schemaVersion < 1) err('schemaVersion', `Must be a positive whole number (found ${describe(quiz.schemaVersion)}).`);
        else if (quiz.schemaVersion > SCHEMA_VERSION) err('schemaVersion', `This quiz uses schema version ${quiz.schemaVersion}; this copy of Astrolabe supports up to version ${SCHEMA_VERSION}.`);
      }

      // Text fields
      if (typeof quiz.title !== 'string' || !quiz.title.trim()) err('title', quiz.title === undefined ? 'Required: the quiz needs a title.' : 'Must be a non-empty string.');
      else if (quiz.title.length > 200) err('title', 'Must be 200 characters or fewer.');
      const optStr = (key, max) => {
        if (quiz[key] === undefined) return;
        if (typeof quiz[key] !== 'string') err(key, `Must be a string (found ${describe(quiz[key])}).`);
        else if (quiz[key].length > max) err(key, `Must be ${max} characters or fewer.`);
      };
      optStr('description', 2000);
      optStr('category', 80);
      optStr('subject', 80);
      optStr('author', 120);
      optStr('createdAt', 64);
      optStr('updatedAt', 64);

      if (quiz.id === undefined) {
        if (typeof quiz.title === 'string' && quiz.title.trim()) {
          quiz.id = slugify(quiz.title);
          warn('id', `Missing. Generated the ID "${quiz.id}" from the title.`);
        } else err('id', 'Required.');
      } else if (typeof quiz.id !== 'string' || !ID_RE.test(quiz.id)) {
        err('id', 'Must be 1–100 characters (letters, numbers, ".", "_" or "-") starting with a letter or number.');
      }
      if (quiz.difficulty !== undefined) {
        const match = typeof quiz.difficulty === 'string' && DIFFICULTIES.find((d) => d.toLowerCase() === quiz.difficulty.trim().toLowerCase());
        if (!match) err('difficulty', `Must be one of ${DIFFICULTIES.join(', ')} (found ${describe(quiz.difficulty)}).`);
        else if (match !== quiz.difficulty) { warn('difficulty', `Normalised "${quiz.difficulty}" to "${match}".`); quiz.difficulty = match; }
      }
      if (quiz.tags !== undefined) {
        if (!Array.isArray(quiz.tags)) err('tags', 'Must be a list of strings.');
        else {
          if (quiz.tags.length > 30) err('tags', 'At most 30 tags are allowed.');
          quiz.tags.forEach((t, i) => {
            if (typeof t !== 'string' || !t.trim()) err(`tags[${i}]`, 'Must be a non-empty string.');
            else if (t.length > 40) err(`tags[${i}]`, 'Must be 40 characters or fewer.');
          });
        }
      }
      if (quiz.version !== undefined && (!Number.isInteger(quiz.version) || quiz.version < 1)) err('version', `Must be a positive whole number (found ${describe(quiz.version)}).`);

      // Settings
      if (quiz.settings !== undefined) {
        if (!isObj(quiz.settings)) err('settings', 'Must be an object.');
        else {
          for (const [k, v] of Object.entries(quiz.settings)) {
            if (!has(SETTINGS, k)) { warn(`settings.${k}`, 'Unknown setting. It is kept in the file but has no effect.'); continue; }
            const e = settingError(k, v);
            if (e) err(`settings.${k}`, e);
          }
          const eff = effectiveSettings(quiz.settings, {});
          if (quiz.settings.timed === true && eff.timeLimit == null && eff.questionTimeLimit == null) {
            err('settings.timed', 'A timed quiz needs "timeLimit" and/or "questionTimeLimit".');
          }
          if (quiz.settings.allowRetry === true && quiz.settings.reviewAfterQuestion !== true) {
            warn('settings.allowRetry', 'Has no effect unless "reviewAfterQuestion" is true.');
          }
        }
      }

      // Questions
      if (!Array.isArray(quiz.questions)) {
        err('questions', quiz.questions === undefined ? 'Required: the quiz needs a "questions" list.' : 'Must be a list of questions.');
      } else if (!quiz.questions.length) {
        err('questions', 'The quiz must contain at least one question.');
      } else if (quiz.questions.length > 1000) {
        err('questions', 'A quiz can contain at most 1000 questions.');
      } else {
        const seen = new Map();
        quiz.questions.forEach((q, i) => validateQuestion(q, i, seen, err, warn));
        const rc = isObj(quiz.settings) ? quiz.settings.randomQuestionCount : null;
        if (Number.isInteger(rc) && rc > quiz.questions.length) {
          warn('settings.randomQuestionCount', `Is ${rc} but the quiz only has ${quiz.questions.length} questions; every question will be used.`);
        }
      }
      return { errors, warnings, quiz: errors.length ? null : quiz };
    }

    function validateQuestion(q, i, seen, err, warn) {
      const p = `questions[${i}]`;
      if (!isObj(q)) { err(p, `Each question must be an object (found ${describe(q)}).`); return; }
      if (q.id === undefined) err(`${p}.id`, 'Required: every question needs a unique "id".');
      else if (typeof q.id !== 'string' || !ID_RE.test(q.id)) err(`${p}.id`, 'Must be 1–100 characters (letters, numbers, ".", "_" or "-") starting with a letter or number.');
      else if (seen.has(q.id)) err(`${p}.id`, `Duplicate question ID "${q.id}" (also used by question ${seen.get(q.id) + 1}).`);
      else seen.set(q.id, i);

      const typeOk = has(TYPES, q.type);
      if (!typeOk) err(`${p}.type`, q.type === undefined ? `Required. Use one of: ${Object.keys(TYPES).join(', ')}.` : `Unknown question type ${describe(q.type)}. Use one of: ${Object.keys(TYPES).join(', ')}.`);
      if (typeof q.question !== 'string' || !q.question.trim()) err(`${p}.question`, q.question === undefined ? 'Required: the question text is missing.' : 'Must be non-empty text.');
      else if (q.question.length > 5000) err(`${p}.question`, 'Must be 5000 characters or fewer.');
      for (const k of ['explanation', 'hint']) {
        if (q[k] !== undefined && typeof q[k] !== 'string') err(`${p}.${k}`, `Must be a string (found ${describe(q[k])}).`);
        else if (typeof q[k] === 'string' && q[k].length > 5000) err(`${p}.${k}`, 'Must be 5000 characters or fewer.');
      }
      if (q.points !== undefined && (typeof q.points !== 'number' || !Number.isFinite(q.points) || q.points <= 0 || q.points > 1000)) {
        err(`${p}.points`, `Must be a number greater than 0 and at most 1000 (found ${describe(q.points)}).`);
      }
      if (q.tags !== undefined && (!Array.isArray(q.tags) || q.tags.some((t) => typeof t !== 'string'))) err(`${p}.tags`, 'Must be a list of strings.');
      if (!typeOk) return;

      const allowed = new Set([...Q_COMMON, ...Q_SPECIFIC[q.type]]);
      for (const k of Object.keys(q)) {
        if (allowed.has(k)) continue;
        if (ALL_SPECIFIC.has(k)) warn(`${p}.${k}`, `Not used by ${q.type} questions; it will be ignored.`);
        else warn(`${p}.${k}`, 'Unknown property. It is kept in the file but not used.');
      }

      if (q.type === 'single_choice' || q.type === 'multiple_select') {
        const optIds = new Set();
        if (!Array.isArray(q.options)) err(`${p}.options`, 'Required: a list of answer options.');
        else {
          if (q.options.length < 2) err(`${p}.options`, 'Needs at least 2 options.');
          if (q.options.length > 26) err(`${p}.options`, 'At most 26 options are allowed.');
          q.options.forEach((o, j) => {
            const op = `${p}.options[${j}]`;
            if (!isObj(o)) { err(op, 'Each option must be an object with "id" and "text".'); return; }
            if (typeof o.id !== 'string' || !o.id.trim() || o.id.length > 100) err(`${op}.id`, 'Must be a non-empty string (max 100 characters).');
            else if (optIds.has(o.id)) err(`${op}.id`, `Duplicate option ID "${o.id}".`);
            else optIds.add(o.id);
            if (typeof o.text !== 'string' || !o.text.trim()) err(`${op}.text`, 'Option text must not be empty.');
            else if (o.text.length > 1000) err(`${op}.text`, 'Must be 1000 characters or fewer.');
            for (const k of Object.keys(o)) if (k !== 'id' && k !== 'text') warn(`${op}.${k}`, 'Unknown option property; it is kept but not used.');
          });
        }
        if (!Array.isArray(q.correctAnswers)) err(`${p}.correctAnswers`, 'Required: a list of the correct option IDs.');
        else {
          const set = new Set();
          q.correctAnswers.forEach((id, j) => {
            if (typeof id !== 'string') err(`${p}.correctAnswers[${j}]`, `Must be an option ID string (found ${describe(id)}).`);
            else if (Array.isArray(q.options) && !optIds.has(id)) err(`${p}.correctAnswers[${j}]`, `"${id}" does not match any option ID.`);
            else if (set.has(id)) err(`${p}.correctAnswers[${j}]`, `"${id}" is listed twice.`);
            set.add(id);
          });
          if (q.type === 'single_choice' && q.correctAnswers.length !== 1) err(`${p}.correctAnswers`, `A single-choice question needs exactly 1 correct answer (found ${q.correctAnswers.length}).`);
          if (q.type === 'multiple_select' && q.correctAnswers.length < 1) err(`${p}.correctAnswers`, 'Mark at least 1 correct answer.');
        }
      } else if (q.type === 'true_false') {
        if (typeof q.correctAnswer !== 'boolean') err(`${p}.correctAnswer`, q.correctAnswer === undefined ? 'Required: true or false.' : `Must be true or false (found ${describe(q.correctAnswer)}).`);
      } else if (q.type === 'short_answer') {
        if (!Array.isArray(q.acceptedAnswers) || !q.acceptedAnswers.length) err(`${p}.acceptedAnswers`, 'Required: a list with at least one accepted answer.');
        else q.acceptedAnswers.forEach((a, j) => {
          if (typeof a !== 'string' || !a.trim()) err(`${p}.acceptedAnswers[${j}]`, 'Accepted answers must be non-empty text.');
          else if (a.length > 500) err(`${p}.acceptedAnswers[${j}]`, 'Must be 500 characters or fewer.');
        });
        if (q.caseSensitive !== undefined && typeof q.caseSensitive !== 'boolean') err(`${p}.caseSensitive`, 'Must be true or false.');
      }
    }

    const isBundle = (d) => isObj(d) && Array.isArray(d.quizzes) && !has(d, 'questions');

    function parseJSON(text) {
      try {
        return { data: JSON.parse(text) };
      } catch (e) {
        let where = '';
        const pos = /position (\d+)/i.exec(e.message);
        if (pos) {
          const before = text.slice(0, Number(pos[1]));
          where = ` at line ${before.split('\n').length}, column ${Number(pos[1]) - before.lastIndexOf('\n')}`;
        } else {
          const lc = /line (\d+) column (\d+)/i.exec(e.message);
          if (lc) where = ` at line ${lc[1]}, column ${lc[2]}`;
        }
        return { error: `Invalid JSON syntax${where}. ${e.message}` };
      }
    }

    return { TYPES, TYPE_HELP, DIFFICULTIES, SETTINGS, GROUPS, ID_RE, validate, effectiveSettings, settingsFor, settingError, isBundle, parseJSON };
  })();

  /* ------------------------------------------------------------------------
     Grading
     ------------------------------------------------------------------------ */
  const Grader = {
    isAnswered(q, r) {
      switch (q.type) {
        case 'single_choice': return typeof r === 'string' && r !== '';
        case 'multiple_select': return Array.isArray(r) && r.length > 0;
        case 'true_false': return typeof r === 'boolean';
        case 'short_answer': return typeof r === 'string' && r.trim() !== '';
        default: return false;
      }
    },
    norm(str, caseSensitive) {
      const v = String(str).normalize('NFC').trim().replace(/\s+/g, ' ');
      return caseSensitive ? v : v.toLocaleLowerCase();
    },
    grade(q, r, settings) {
      if (!this.isAnswered(q, r)) return { status: 'unanswered', credit: 0 };
      let credit = 0;
      if (q.type === 'single_choice') credit = (q.correctAnswers || []).includes(r) ? 1 : 0;
      else if (q.type === 'true_false') credit = r === q.correctAnswer ? 1 : 0;
      else if (q.type === 'short_answer') {
        const v = this.norm(r, q.caseSensitive);
        credit = (q.acceptedAnswers || []).some((a) => typeof a === 'string' && a.trim() && this.norm(a, q.caseSensitive) === v) ? 1 : 0;
      } else if (q.type === 'multiple_select') {
        const correct = new Set(q.correctAnswers || []);
        let hits = 0, wrong = 0;
        new Set(r).forEach((id) => (correct.has(id) ? hits++ : wrong++));
        if (correct.size && hits === correct.size && wrong === 0) credit = 1;
        else if (settings && settings.partialCredit && correct.size) credit = Math.max(0, (hits - wrong) / correct.size);
      }
      return { status: credit >= 1 ? 'correct' : credit > 0 ? 'partial' : 'incorrect', credit };
    },
    optionText(q, id) {
      const o = (q.options || []).find((x) => x.id === id);
      return o ? o.text : `(removed option “${id}”)`;
    },
    responseText(q, r) {
      if (!this.isAnswered(q, r)) return 'No answer';
      if (q.type === 'single_choice') return this.optionText(q, r);
      if (q.type === 'multiple_select') return (q.options || []).filter((o) => r.includes(o.id)).map((o) => o.text).join('; ') || r.map((id) => this.optionText(q, id)).join('; ');
      if (q.type === 'true_false') return r ? 'True' : 'False';
      return r;
    },
    correctText(q) {
      if (q.type === 'single_choice' || q.type === 'multiple_select') return (q.correctAnswers || []).map((id) => this.optionText(q, id)).join('; ');
      if (q.type === 'true_false') return q.correctAnswer ? 'True' : 'False';
      return (q.acceptedAnswers || []).join('  /  ');
    },
  };

  /* ------------------------------------------------------------------------
     Statistics
     ------------------------------------------------------------------------ */
  const Stats = {
    summary() {
      const hist = Store.getHistory();
      let answered = 0, credit = 0, time = 0, sumPct = 0, best = null;
      for (const a of hist) {
        answered += a.answered || 0;
        credit += a.creditAnswered || 0;
        time += a.duration || 0;
        sumPct += a.percent || 0;
        best = best == null ? a.percent : Math.max(best, a.percent);
      }
      for (const p of Object.values(Store.getAllProgress())) time += (p && p.elapsed) || 0;
      return {
        attempts: hist.length,
        answered,
        accuracy: answered ? (credit / answered) * 100 : null,
        avgScore: hist.length ? sumPct / hist.length : null,
        best,
        studyTime: time,
        passed: hist.filter((a) => a.passed).length,
        uniqueQuizzes: new Set(hist.map((a) => a.quizId)).size,
      };
    },
    perQuiz() {
      const map = new Map();
      for (const a of Store.getHistory()) {
        const m = map.get(a.quizId) || { attempts: 0, full: 0, best: null, last: null, sum: 0 };
        m.attempts++;
        if (a.mode !== 'retry') m.full++;
        m.best = m.best == null ? a.percent : Math.max(m.best, a.percent);
        if (!m.last || a.finishedAt > m.last.finishedAt) m.last = a;
        m.sum += a.percent;
        map.set(a.quizId, m);
      }
      return map;
    },
    byGroup(field) {
      const map = new Map();
      for (const a of Store.getHistory()) {
        const key = (a[field] || '').trim() || 'Uncategorized';
        const m = map.get(key) || { answered: 0, credit: 0, attempts: 0 };
        m.answered += a.answered || 0;
        m.credit += a.creditAnswered || 0;
        m.attempts++;
        map.set(key, m);
      }
      return [...map.entries()].map(([name, m]) => ({ name, ...m, accuracy: m.answered ? (m.credit / m.answered) * 100 : null }))
        .sort((x, y) => y.attempts - x.attempts);
    },
    byDay(days) {
      const out = [];
      const today = new Date();
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
        out.push({ key: dayKey(d.getTime()), date: d, answered: 0, credit: 0, seconds: 0, attempts: 0 });
      }
      const idx = new Map(out.map((o) => [o.key, o]));
      for (const a of Store.getHistory()) {
        const o = idx.get(dayKey(a.finishedAt));
        if (!o) continue;
        o.answered += a.answered || 0;
        o.credit += a.creditAnswered || 0;
        o.seconds += a.duration || 0;
        o.attempts++;
      }
      return out;
    },
  };
  const attemptsUsed = (quizId) => Store.getHistory().filter((a) => a.quizId === quizId && a.mode !== 'retry').length;
  function scoreClass(pct, passing) {
    if (pct >= passing) return 'good';
    return pct >= passing - 15 ? 'mid' : 'bad';
  }
  function quizStatus(id, perQuiz) {
    if (Store.getProgress(id)) return 'in_progress';
    if (perQuiz.get(id)) return 'completed';
    return 'new';
  }
  const STATUS_LABEL = { new: ['Not started', ''], in_progress: ['In progress', 'warning'], completed: ['Completed', 'success'] };

  /* ------------------------------------------------------------------------
     Charts (SVG, drawn from data; nothing is fabricated)
     ------------------------------------------------------------------------ */
  const Charts = {
    niceMax(v) {
      if (v <= 0) return 1;
      const p = Math.pow(10, Math.floor(Math.log10(v)));
      for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
      return 10 * p;
    },
    frame(W, H, label) {
      return s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': label, preserveAspectRatio: 'xMidYMid meet' });
    },
    yAxis(svg, { L, R, W, y, ticks, fmt }) {
      ticks.forEach((t) => {
        svg.append(s('line', { class: 'grid-line', x1: L, x2: W - R, y1: y(t), y2: y(t) }));
        svg.append(s('text', { x: L - 8, y: y(t) + 4, 'text-anchor': 'end' }, fmt(t)));
      });
    },
    /** Line chart. values may contain null (no data) — those points are skipped. */
    line({ labels, values, tips, max = 100, height = 230, ref = null, refLabel = '', fmt = (v) => `${v}%`, label }) {
      const W = 600, H = height, L = 46, R = 16, T = 14, Bm = 30;
      const iw = W - L - R, ih = H - T - Bm;
      const n = labels.length;
      const x = (i) => L + (n === 1 ? iw / 2 : (i * iw) / (n - 1));
      const y = (v) => T + ih - (Math.max(0, Math.min(max, v)) / max) * ih;
      const svg = this.frame(W, H, label);
      this.yAxis(svg, { L, R, W, y, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1].map((f) => Math.round(f * max)), fmt });
      svg.append(s('line', { class: 'axis-line', x1: L, x2: L, y1: T, y2: T + ih }));
      const pts = values.map((v, i) => (v == null ? null : [x(i), y(v), v, i])).filter(Boolean);
      if (pts.length) {
        const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
        if (pts.length > 1) {
          svg.append(s('path', { class: 'area', d: `${d} L${pts[pts.length - 1][0].toFixed(1)},${T + ih} L${pts[0][0].toFixed(1)},${T + ih} Z` }));
          svg.append(s('path', { class: 'line', d }));
        }
        pts.forEach((p) => svg.append(s('circle', { class: 'dot', cx: p[0], cy: p[1], r: 4.5 }, s('title', null, tips ? tips[p[3]] : `${labels[p[3]]}: ${fmt(Math.round(p[2] * 10) / 10)}`))));
      }
      if (ref != null) {
        svg.append(s('line', { class: 'ref-line', x1: L, x2: W - R, y1: y(ref), y2: y(ref) }));
        svg.append(s('text', { class: 'ref-label', x: W - R, y: y(ref) - 6, 'text-anchor': 'end' }, refLabel));
      }
      const every = n > 10 ? Math.ceil(n / 8) : 1;
      labels.forEach((lb, i) => {
        if (i % every === 0 || i === n - 1) svg.append(s('text', { x: x(i), y: H - 8, 'text-anchor': 'middle' }, lb));
      });
      return svg;
    },
    bars({ labels, values, tips, height = 230, fmt = (v) => String(v), classes, label, max, showZero = false }) {
      const W = 600, H = height, L = 46, R = 12, T = 16, Bm = 30;
      const iw = W - L - R, ih = H - T - Bm;
      const top = max || this.niceMax(Math.max(...values, 0));
      const y = (v) => T + ih - (v / top) * ih;
      const svg = this.frame(W, H, label);
      this.yAxis(svg, { L, R, W, y, ticks: [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * top * 10) / 10), fmt });
      const n = labels.length;
      const slot = iw / n;
      const bw = Math.min(44, slot * 0.62);
      const every = n > 10 ? 2 : 1;
      values.forEach((v, i) => {
        const cx = L + slot * i + slot / 2;
        if (v > 0 || (showZero && v === 0)) {
          const hgt = Math.max(3, (v / top) * ih);
          svg.append(s('rect', { class: 'bar ' + (classes ? classes[i] : ''), x: cx - bw / 2, y: T + ih - hgt, width: bw, height: hgt, rx: 4 }, s('title', null, tips ? tips[i] : `${labels[i]}: ${fmt(v)}`)));
        }
        if (i % every === 0) svg.append(s('text', { x: cx, y: H - 8, 'text-anchor': 'middle' }, labels[i]));
      });
      return svg;
    },
    hbars(rows) {
      return h('div', { class: 'hbar-list' }, rows.map((r) => h('div', { class: 'hbar-row', title: r.tip || null },
        h('span', { class: 'hbar-label' }, r.label),
        h('div', { class: 'hbar-track', role: 'img', 'aria-label': `${r.label}: ${r.valueText}` },
          h('div', { class: 'hbar-fill', style: `width:${Math.max(0, Math.min(100, r.value))}%;${r.color ? 'background:' + r.color : ''}` })),
        h('span', { class: 'hbar-value' }, r.valueText))));
    },
  };

  /* ------------------------------------------------------------------------
     Shared quiz descriptions
     ------------------------------------------------------------------------ */
  function typeCounts(quiz) {
    const c = {};
    for (const q of quiz.questions) c[q.type] = (c[q.type] || 0) + 1;
    return Object.entries(c).map(([t, n]) => `${n} ${Schema.TYPES[t] ? Schema.TYPES[t].toLowerCase() : t}`);
  }
  function rulesFor(st, quiz) {
    const r = [];
    r.push(st.reviewAfterQuestion ? ['check', 'Answers are checked after each question'] : ['check', 'Answers are scored when you submit']);
    if (st.reviewAfterQuestion && st.allowRetry) r.push(['refresh', 'You can retry incorrect questions (first answer is scored)']);
    if (st.timed && st.timeLimit) r.push(['clock', `Time limit: ${fmtDuration(st.timeLimit)} — submits automatically`]);
    if (st.timed && st.questionTimeLimit) r.push(['clock', `${fmtDuration(st.questionTimeLimit)} per question`]);
    if (!st.timed) r.push(['clock', 'No time limit']);
    if (st.timed && !st.showTimer) r.push(['eye', 'The timer is hidden']);
    if (!st.allowBackNavigation) r.push(['arrowRight', 'You can’t go back to earlier questions']);
    if (!st.allowSkipping) r.push(['list', 'Answer each question before moving on']);
    if (st.shuffleQuestions) r.push(['sparkle', 'Questions are shuffled']);
    if (st.shuffleAnswers) r.push(['sparkle', 'Answer choices are shuffled']);
    if (st.randomQuestionCount && st.randomQuestionCount < quiz.questions.length) r.push(['stack', `${st.randomQuestionCount} random questions from a pool of ${quiz.questions.length}`]);
    if (st.partialCredit) r.push(['target', 'Partial credit on multiple-select questions']);
    r.push(['trophy', `Pass mark: ${st.passingScore}%`]);
    if (!st.showScoreImmediately) r.push(['eye', 'Your score is held until you choose to reveal it']);
    if (!st.showCorrectAnswer) r.push(['eye', 'Correct answers are not revealed']);
    if (st.showHints && quiz.questions.some((q) => q.hint)) r.push(['bulb', 'Hints are available']);
    if (st.attemptLimit) r.push(['flag', `Limited to ${plural(st.attemptLimit, 'attempt')}`]);
    return r;
  }
  const ruleList = (rules) => h('ul', { class: 'rule-list' }, rules.map(([ic, t]) => h('li', null, icon(ic), h('span', null, t))));

  function pageHeader({ title, subtitle, actions = [], back = null, theme = true }) {
    return h('header', { class: 'page-header' },
      h('div', { class: 'grow' },
        back ? h('a', { class: 'back-link', href: back.href }, icon('arrowLeft', 'icon-sm'), back.label) : null,
        h('h1', { class: 'page-title' }, title),
        subtitle ? h('p', { class: 'page-subtitle' }, subtitle) : null),
      h('div', { class: 'page-actions' }, actions, theme ? themeSelect() : null));
  }
  function notFound(main, title, text) {
    main.append(h('div', { class: 'page' }, pageHeader({ title: 'Not found' }),
      card({ body: emptyState({ art: 'alert', title, text, actions: [linkBtn('Go to dashboard', '#/dashboard', { kind: 'primary' }), linkBtn('My quizzes', '#/library')] }) })));
  }

  /* ------------------------------------------------------------------------
     Answer rendering — the single engine used by the player and studio preview
     ------------------------------------------------------------------------ */
  const AnswerArea = {
    /**
     * @param q question
     * @param o { response, order, locked, showResult, revealCorrect, status, onChange(value, soft), labelId }
     */
    render(q, o) {
      const labelId = o.labelId || 'q-text';
      if (q.type === 'short_answer') {
        const cls = o.showResult ? (o.status === 'correct' ? ' is-correct' : ' is-wrong') : '';
        const inp = h('input', {
          class: 'input' + cls, type: 'text', value: typeof o.response === 'string' ? o.response : '',
          disabled: o.locked, placeholder: 'Type your answer', autocomplete: 'off', spellcheck: 'false',
          maxlength: 500, 'aria-labelledby': labelId, 'data-fkey': 'short',
        });
        inp.addEventListener('input', () => o.onChange(inp.value, true));
        return h('div', { class: 'short-answer' }, inp);
      }
      const multi = q.type === 'multiple_select';
      let opts;
      let correct;
      if (q.type === 'true_false') {
        opts = [{ id: true, text: 'True' }, { id: false, text: 'False' }];
        correct = new Set([q.correctAnswer]);
      } else {
        const byId = new Map((q.options || []).map((op) => [op.id, op]));
        const order = o.order && o.order.length ? o.order : (q.options || []).map((op) => op.id);
        opts = order.map((id) => byId.get(id)).filter(Boolean);
        // include options added after the order was fixed
        for (const op of q.options || []) if (!order.includes(op.id)) opts.push(op);
        correct = new Set(q.correctAnswers || []);
      }
      const isSel = (id) => (multi ? Array.isArray(o.response) && o.response.includes(id) : o.response === id);
      const name = 'ans-' + Math.random().toString(36).slice(2, 9);
      const list = h('div', { class: 'options' + (q.type === 'true_false' ? ' tf-options' : ''), role: multi ? 'group' : 'radiogroup', 'aria-labelledby': labelId });
      opts.forEach((op, i) => {
        const sel = isSel(op.id);
        const ok = correct.has(op.id);
        let state = '';
        if (o.showResult) {
          if (sel && ok) state = 'is-correct';
          else if (sel && !ok) state = 'is-wrong';
          else if (!sel && ok && o.revealCorrect) state = multi ? 'is-correct is-missed' : 'is-correct';
        }
        const input = h('input', { type: multi ? 'checkbox' : 'radio', name, checked: sel, disabled: o.locked, 'data-fkey': `opt-${i}` });
        input.addEventListener('change', () => {
          if (o.locked) return;
          if (multi) {
            const cur = Array.isArray(o.response) ? o.response : [];
            o.onChange(input.checked ? [...cur.filter((x) => x !== op.id), op.id] : cur.filter((x) => x !== op.id));
          } else o.onChange(op.id);
        });
        const key = q.type === 'true_false' ? (op.id ? 'T' : 'F') : String.fromCharCode(65 + i);
        list.append(h('label', { class: ['option', multi && 'is-multi', sel && 'is-selected', o.locked && 'is-locked', state].filter(Boolean).join(' ') },
          input,
          h('span', { class: 'option-key', 'aria-hidden': 'true' }, key),
          h('span', { class: 'option-text' }, op.text || '(empty option)'),
          state ? h('span', { class: 'option-status' }, icon(state.includes('is-wrong') ? 'x' : 'check'),
            h('span', { class: 'visually-hidden' }, state.includes('is-wrong') ? 'Your answer, incorrect' : sel ? 'Your answer, correct' : 'Correct answer')) : null));
      });
      return list;
    },
    feedback(q, result, st, { scoredNote = null } = {}) {
      const map = {
        correct: ['is-correct', 'check', 'Correct!'],
        partial: ['is-partial', 'target', `Partially correct — ${Math.round(result.credit * 100)}% credit`],
        incorrect: ['is-incorrect', 'x', 'Incorrect'],
        unanswered: ['is-neutral', 'info', 'Not answered'],
      };
      const [cls, ic, title] = map[result.status] || map.incorrect;
      return h('div', { class: `feedback ${cls}`, role: 'status' },
        h('div', { class: 'feedback-title' }, icon(ic), title),
        result.status !== 'correct' && st.showCorrectAnswer ? h('p', { class: 'feedback-row' }, h('strong', null, 'Correct answer: '), Grader.correctText(q)) : null,
        st.showExplanation && q.explanation ? h('p', { class: 'feedback-row explanation' }, h('strong', null, 'Explanation: '), q.explanation) : null,
        scoredNote ? h('p', { class: 'feedback-row muted small' }, scoredNote) : null);
    },
  };

  /* ------------------------------------------------------------------------
     Importer (file picker + drag-and-drop + previews + duplicate handling)
     ------------------------------------------------------------------------ */
  const Importer = (() => {
    let dlg = null, listEl = null, entries = [], importedCount = 0;

    function uniqueQuizId(base) {
      let id = base.slice(0, 90), n = 2;
      while (Store.getQuiz(id)) id = `${base.slice(0, 90)}-${n++}`;
      return id;
    }

    function open({ files = [], texts = [], paste = false } = {}) {
      if (!dlg) build();
      if (files.length) handleFiles(files);
      for (const t of texts) addEntries(processText(t.name, t.text));
      if (paste) {
        dlg.pasteBox.open = true;
        setTimeout(() => dlg.pasteArea.focus(), 40);
      }
    }

    function build() {
      entries = [];
      importedCount = 0;
      const input = h('input', { type: 'file', accept: '.json,application/json', multiple: true, class: 'visually-hidden', tabindex: '-1', 'aria-hidden': 'true' });
      input.addEventListener('change', () => { handleFiles([...input.files]); input.value = ''; });
      const zone = h('div', { class: 'dropzone', role: 'button', tabindex: '0', 'aria-label': 'Choose quiz JSON files to import' },
        icon('upload'), h('strong', null, 'Drop .json quiz files here'), h('span', { class: 'muted small' }, 'or click to choose files · up to 5 MB each · several at once is fine'));
      zone.addEventListener('click', () => input.click());
      zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
      zone.addEventListener('dragover', (e) => { e.preventDefault(); e.stopPropagation(); zone.classList.add('is-over'); });
      zone.addEventListener('dragleave', () => zone.classList.remove('is-over'));
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        zone.classList.remove('is-over');
        handleFiles([...e.dataTransfer.files]);
      });
      const pasteArea = h('textarea', { class: 'textarea mono', rows: 8, spellcheck: 'false', placeholder: 'Paste quiz JSON here, for example a reply from an AI assistant…', 'aria-label': 'Quiz JSON to import' });
      const checkPaste = () => {
        if (!pasteArea.value.trim()) { Toast.show('Paste some JSON first.', 'warning', 2500); pasteArea.focus(); return; }
        if (pasteArea.value.length > MAX_IMPORT_BYTES) { Toast.show('That text is larger than 5 MB.', 'error'); return; }
        addEntries(processText('Pasted JSON', pasteArea.value, { lenient: true }));
        pasteArea.value = '';
      };
      const pasteBox = h('details', { class: 'paste-box' },
        h('summary', null, 'Or paste JSON text'),
        h('div', { class: 'stack-sm mt-1' }, pasteArea,
          h('div', { class: 'row' },
            btn('Check & preview', { kind: 'primary', size: 'sm', ic: 'check', onClick: checkPaste }),
            h('span', { class: 'muted small' }, 'Code fences (```json) and chat text around the JSON are ignored.'))));
      listEl = h('div', { class: 'import-list', 'aria-live': 'polite' });
      const importAll = btn('Import all valid', { kind: 'primary', ic: 'download', onClick: importAllValid });
      dlg = Dialog.show({
        title: 'Import quizzes',
        wide: true,
        body: [h('p', { class: 'muted', style: 'margin-bottom:14px' }, 'Each file is checked before it is added. You will see a preview of valid quizzes and a list of problems for invalid ones.'), zone, input, pasteBox, listEl],
        footer: [h('a', { class: 'btn btn-ghost', href: '#/docs', onclick: () => dlg.close() }, icon('help'), 'How to write quiz JSON'), h('span', { class: 'grow' }), importAll, btn('Done', { onClick: () => dlg.close() })],
        onClose: () => { dlg = null; if (importedCount) Router.refresh(); },
      });
      dlg.importAll = importAll;
      dlg.pasteBox = pasteBox;
      dlg.pasteArea = pasteArea;
      updateImportAll();
    }

    async function handleFiles(files) {
      for (const file of files) {
        if (!/\.json$/i.test(file.name) && file.type !== 'application/json') {
          addEntries([{ key: uid('e'), name: file.name, kind: 'error', errors: [{ path: '(file)', msg: 'Not a .json file.' }], warnings: [] }]);
          continue;
        }
        if (file.size > MAX_IMPORT_BYTES) {
          addEntries([{ key: uid('e'), name: file.name, kind: 'error', errors: [{ path: '(file)', msg: `The file is ${fmtBytes(file.size)}; the limit is 5 MB.` }], warnings: [] }]);
          continue;
        }
        let text;
        try { text = await file.text(); } catch (e) {
          addEntries([{ key: uid('e'), name: file.name, kind: 'error', errors: [{ path: '(file)', msg: 'The file could not be read.' }], warnings: [] }]);
          continue;
        }
        addEntries(processText(file.name, text));
      }
    }

    /**
     * Parse and validate one file's text. With lenient (pasted text), a surrounding ```json fence or
     * chat text before/after the JSON object is ignored — with a warning, never silently.
     */
    function processText(name, raw, { lenient = false } = {}) {
      let text = String(raw).replace(/^﻿/, '');
      const fail = (msg, path = '(file)') => [{ key: uid('e'), name, kind: 'error', errors: [{ path, msg }], warnings: [] }];
      if (!text.trim()) return fail(lenient ? 'Nothing was pasted.' : 'The file is empty.');
      let note = null;
      if (lenient) {
        const fence = /^\s*```[\w-]*[ \t]*\r?\n([\s\S]*?)\r?\n?```\s*$/.exec(text);
        if (fence) text = fence[1];
      }
      let parsed = Schema.parseJSON(text);
      if (parsed.error && lenient) {
        const a = text.indexOf('{');
        const b = text.lastIndexOf('}');
        if (a !== -1 && b > a) {
          const retry = Schema.parseJSON(text.slice(a, b + 1));
          if (!retry.error) { parsed = retry; note = 'Ignored the text before and/or after the JSON object.'; }
        }
      }
      if (parsed.error) return fail(parsed.error, '(syntax)');
      const make = (label, data) => {
        const r = Schema.validate(data);
        if (note) r.warnings.unshift({ path: '(paste)', msg: note });
        return { key: uid('e'), name: label, kind: r.errors.length ? 'error' : 'ok', errors: r.errors, warnings: r.warnings, quiz: r.quiz, status: 'pending' };
      };
      if (Schema.isBundle(parsed.data)) {
        if (!parsed.data.quizzes.length) return fail('This bundle contains no quizzes.');
        return parsed.data.quizzes.map((q, i) => make(`${name} › quiz ${i + 1} of ${parsed.data.quizzes.length}`, q));
      }
      return [make(name, parsed.data)];
    }

    function addEntries(list) {
      if (!dlg) return;
      for (const e of list) {
        entries.push(e);
        e.el = renderEntry(e);
        listEl.append(e.el);
      }
      updateImportAll();
    }
    function refreshEntries() {
      for (const e of entries) {
        const el = renderEntry(e);
        e.el.replaceWith(el);
        e.el = el;
      }
      updateImportAll();
    }
    function updateImportAll() {
      if (!dlg) return;
      const n = entries.filter((e) => e.kind === 'ok' && e.status === 'pending').length;
      dlg.importAll.disabled = n === 0;
      dlg.importAll.lastChild.textContent = n > 1 ? `Import all valid (${n})` : 'Import all valid';
    }

    function problemReport(e) {
      const lines = [`Astrolabe couldn't import "${e.name}". It reported these problems:`, ''];
      for (const it of e.errors) lines.push(`- ${it.path}: ${it.msg}`);
      if (e.warnings.length) {
        lines.push('', 'Warnings (not blocking):');
        for (const it of e.warnings) lines.push(`- ${it.path}: ${it.msg}`);
      }
      return lines.join('\n');
    }

    function issueList(items, kind, cap = 30) {
      const shown = items.slice(0, cap);
      return h('ul', { class: `issue-list is-${kind}` },
        shown.map((it) => h('li', null, h('span', null, h('span', { class: 'issue-path' }, it.path), ' ', it.msg))),
        items.length > cap ? h('li', null, `…and ${items.length - cap} more.`) : null);
    }

    function renderEntry(e) {
      if (e.kind === 'error') {
        return h('div', { class: 'import-entry is-error' },
          h('div', { class: 'import-entry-head' }, h('span', { class: 'import-file' }, e.name),
            h('div', { class: 'row' },
              btn('Copy problems', { size: 'sm', ic: 'copy', title: 'Copy this list, for example to paste back to an AI assistant', onClick: (ev) => copyText(problemReport(e), ev.currentTarget) }),
              badge(plural(e.errors.length, 'problem'), 'danger', 'x'))),
          h('p', { class: 'mt-1' }, 'This can’t be imported. Fix these problems and try again:'),
          issueList(e.errors, 'errors'),
          e.warnings.length ? h('details', { class: 'disclosure' }, h('summary', null, plural(e.warnings.length, 'warning')), issueList(e.warnings, 'warnings')) : null);
      }
      const q = e.quiz;
      const st = Schema.settingsFor(q);
      const existing = Store.getQuiz(q.id);
      const sameTitle = !existing && Store.listQuizzes().find((r) => r.quiz.title.trim().toLowerCase() === q.title.trim().toLowerCase());
      let actions;
      if (e.status === 'done') {
        actions = [badge('Imported', 'success', 'check'), linkBtn('Start quiz', `#/quiz/${encodeURIComponent(e.importedId)}`, { kind: 'primary', size: 'sm', ic: 'play' })];
      } else if (e.status === 'skipped') {
        actions = [badge('Skipped'), btn('Undo', { size: 'sm', onClick: () => { e.status = 'pending'; refreshEntries(); } })];
      } else if (existing) {
        actions = [
          btn('Replace existing', { size: 'sm', kind: 'danger', onClick: () => doImport(e, 'replace') }),
          btn('Keep both', { size: 'sm', kind: 'primary', onClick: () => doImport(e, 'copy') }),
          btn('Skip', { size: 'sm', kind: 'ghost', onClick: () => { e.status = 'skipped'; refreshEntries(); } }),
        ];
      } else {
        actions = [btn('Import', { size: 'sm', kind: 'primary', ic: 'download', onClick: () => doImport(e, 'new') })];
      }
      const highlights = [];
      if (st.timed && st.timeLimit) highlights.push(`Timed · ${fmtDuration(st.timeLimit)}`);
      if (st.timed && st.questionTimeLimit) highlights.push(`${st.questionTimeLimit}s per question`);
      if (st.reviewAfterQuestion) highlights.push('Review after each question');
      if (st.shuffleQuestions) highlights.push('Shuffled');
      if (st.randomQuestionCount) highlights.push(`${st.randomQuestionCount} random`);
      if (st.attemptLimit) highlights.push(`${plural(st.attemptLimit, 'attempt')} max`);
      highlights.push(`Pass ${st.passingScore}%`);
      return h('div', { class: 'import-entry' + (e.status === 'done' ? ' is-done' : '') },
        h('div', { class: 'import-entry-head' },
          h('div', { class: 'grow' }, h('div', { class: 'import-title' }, q.title), h('div', { class: 'import-file' }, e.name)),
          h('div', { class: 'row' }, actions)),
        q.description ? h('p', { class: 'muted mt-1' }, truncate(q.description, 280)) : null,
        h('div', { class: 'chips mt-2' },
          q.category ? badge(q.category, 'info') : null, q.subject ? badge(q.subject) : null, q.difficulty ? badge(q.difficulty) : null,
          badge(plural(q.questions.length, 'question'), 'outline'),
          typeCounts(q).map((t) => h('span', { class: 'tag' }, t))),
        h('div', { class: 'chips mt-1' }, highlights.map((t) => h('span', { class: 'tag' }, t))),
        existing && e.status === 'pending' ? h('div', { class: 'mt-2' }, notice('warning', 'alert',
          `Your library already has a quiz with the ID “${q.id}”: “${existing.quiz.title}” (${plural(existing.quiz.questions.length, 'question')}, added ${relDate(existing.addedAt)}). `,
          'Replace it, or keep both by importing this one as a copy.',
          Store.getProgress(q.id) ? ' Replacing discards its in-progress attempt.' : '')) : null,
        sameTitle && e.status === 'pending' ? h('div', { class: 'mt-2' }, notice('info', 'info', `A different quiz with the same title is already in your library (ID “${sameTitle.id}”). This one will be added separately.`)) : null,
        e.warnings.length ? h('details', { class: 'disclosure' }, h('summary', null, `${plural(e.warnings.length, 'warning')} — the quiz can still be imported`), issueList(e.warnings, 'warnings')) : null);
    }

    function doImport(e, mode) {
      if (e.status !== 'pending') return;
      const quiz = clone(e.quiz);
      if (mode === 'copy') {
        quiz.id = uniqueQuizId(`${quiz.id}-copy`);
        quiz.title = truncate(`${quiz.title} (copy)`, 200);
      }
      if (mode === 'replace') Store.clearProgress(quiz.id);
      if (!Store.putQuiz(quiz, { source: 'import' })) return;
      e.status = 'done';
      e.importedId = quiz.id;
      importedCount++;
      refreshEntries();
    }

    function importAllValid() {
      const mode = Store.getPrefs().duplicateMode;
      let done = 0, waiting = 0;
      for (const e of entries) {
        if (e.kind !== 'ok' || e.status !== 'pending') continue;
        if (Store.getQuiz(e.quiz.id)) {
          if (mode === 'ask') { waiting++; continue; }
          doImport(e, mode === 'replace' ? 'replace' : 'copy');
        } else doImport(e, 'new');
        if (e.status === 'done') done++;
      }
      if (done) Toast.show(`Imported ${plural(done, 'quiz', 'quizzes')}.`, 'success');
      if (waiting) Toast.show(`${plural(waiting, 'quiz', 'quizzes')} already in your library — choose Replace or Keep both.`, 'warning', 6000);
    }

    return { open, processText, uniqueQuizId };
  })();

  async function loadSamples() {
    try {
      const res = await fetch('quizzes/index.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const idx = await res.json();
      const files = (Array.isArray(idx.quizzes) ? idx.quizzes : []).filter((f) => typeof f === 'string' && /^[\w.-]+\.json$/.test(f));
      const texts = [];
      for (const f of files) {
        const r = await fetch(`quizzes/${f}`, { cache: 'no-store' });
        if (r.ok) texts.push({ name: f, text: await r.text() });
      }
      if (!texts.length) throw new Error('No sample files found');
      Importer.open({ texts });
    } catch (e) {
      Dialog.show({
        title: 'Load sample quizzes',
        body: h('div', { class: 'stack' },
          h('p', null, 'Your browser didn’t allow Astrolabe to read the sample files automatically. This is normal when index.html is opened directly from disk.'),
          h('p', null, 'You can still add them: choose ', h('strong', null, 'Import quizzes'), ' and select the .json files in the ', h('code', null, 'quizzes'), ' folder next to index.html.'),
          h('p', { class: 'muted small' }, 'Or serve the folder locally (for example ', h('code', null, 'python -m http.server'), ') and this button will load them directly.')),
        footer: [btn('Import quizzes', { kind: 'primary', ic: 'upload', onClick: () => { Dialog.closeAll(); Importer.open(); } })],
      });
    }
  }

  /* ------------------------------------------------------------------------
     View: Dashboard
     ------------------------------------------------------------------------ */
  function viewDashboard(main) {
    const quizzes = Store.listQuizzes();
    const hist = Store.getHistory();
    const sum = Stats.summary();
    const page = h('div', { class: 'page' });
    main.append(page);

    page.append(pageHeader({
      title: 'Dashboard',
      subtitle: hist.length ? 'Welcome back — practice quizzes, track progress, and study more effectively.' : 'Welcome to Astrolabe — practice quizzes, track progress, and study more effectively.',
    }));

    if (!quizzes.length && !hist.length) {
      page.append(card({
        body: h('div', null,
          emptyState({
            hero: true, art: 'logo', title: 'Your library is empty',
            text: 'Astrolabe runs on quiz files. Import a .json quiz, build your own in the Create Quiz studio, or start with the samples.',
            actions: [
              btn('Import quizzes', { kind: 'primary', ic: 'upload', size: 'lg', onClick: () => Importer.open() }),
              linkBtn('Create a quiz', '#/studio', { ic: 'plus', size: 'lg' }),
              btn('Load sample quizzes', { kind: 'ghost', ic: 'sparkle', size: 'lg', onClick: loadSamples }),
            ],
          }),
          h('div', { class: 'grid-2', style: 'padding:0 20px 24px' },
            notice('info', 'file', h('strong', null, 'One file, one quiz. '), 'Each JSON file holds its questions and its own settings — timers, shuffling, review mode, pass mark.'),
            notice('info', 'database', h('strong', null, 'Private by design. '), 'Everything is stored in this browser. There’s no account and nothing is uploaded.'))),
      }));
      return;
    }

    // Stats
    page.append(h('div', { class: 'stats-grid' },
      statCard('file', quizzes.length, plural(quizzes.length, 'Quiz', 'Quizzes').replace(/^\d+ /, '')),
      statCard('check', sum.answered.toLocaleString(), 'Questions Answered'),
      statCard('target', sum.accuracy == null ? '—' : fmtPct(sum.accuracy), 'Average Accuracy'),
      statCard('clock', sum.studyTime ? fmtDuration(sum.studyTime) : '0m', 'Total Study Time')));

    const perQuiz = Stats.perQuiz();
    const grid1 = h('div', { class: 'dash-grid' });
    grid1.append(card({ title: 'Continue Studying', body: continueStudying(quizzes, perQuiz) }));
    grid1.append(card({
      title: 'Quick Actions',
      body: h('div', { class: 'quick-actions' },
        h('button', { class: 'quick-action', type: 'button', onclick: () => Router.go('#/studio') }, icon('plus'), 'Create Quiz'),
        h('button', { class: 'quick-action', type: 'button', onclick: () => Importer.open() }, icon('upload'), 'Import Quiz'),
        h('button', { class: 'quick-action', type: 'button', onclick: () => Router.go('#/library') }, icon('book'), 'Browse Library'),
        h('button', { class: 'quick-action', type: 'button', onclick: () => Router.go('#/analytics') }, icon('chart'), 'View Analytics')),
    }));
    page.append(grid1);

    const grid2 = h('div', { class: 'dash-grid' });
    grid2.append(card({ title: 'Recent Quizzes', actions: [h('a', { href: '#/library', class: 'btn-link' }, 'View All', icon('arrowRight', 'icon-sm'))], body: recentQuizzes(hist, perQuiz), bodyCls: 'card-body-flush' }));
    grid2.append(card({ title: 'Study History', body: studyHistoryChart(hist) }));
    page.append(grid2);

    page.append(h('div', { class: 'mt-3' }, card({ title: 'Recent Activity', body: recentActivity(hist), actions: hist.length ? [h('a', { href: '#/analytics', class: 'btn-link' }, 'All activity', icon('arrowRight', 'icon-sm'))] : null })));
  }

  function statCard(ic, value, label) {
    return h('div', { class: 'card stat-card' }, h('div', { class: 'stat-icon' }, icon(ic)),
      h('div', null, h('div', { class: 'stat-value' }, String(value)), h('div', { class: 'stat-label' }, label)));
  }

  function continueStudying(quizzes, perQuiz) {
    const prog = Object.values(Store.getAllProgress()).filter((p) => p && Store.getQuiz(p.quizId))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 2);
    if (prog.length) {
      return h('div', null, prog.map((p) => {
        const rec = Store.getQuiz(p.quizId);
        const qmap = new Map(rec.quiz.questions.map((q) => [q.id, q]));
        const total = p.order.length;
        const done = p.order.filter((id) => qmap.get(id) && Grader.isAnswered(qmap.get(id), p.responses[id])).length;
        const pct = total ? Math.round((done / total) * 100) : 0;
        return h('div', { class: 'continue-item' },
          h('div', { class: 'grow' },
            h('div', { class: 'continue-title' }, rec.quiz.title, p.mode === 'retry' ? ' — incorrect questions' : ''),
            h('div', { class: 'muted' }, `${done} / ${total} questions (${pct}%)`),
            h('div', { class: 'progress continue-progress', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Progress' },
              h('div', { class: 'progress-bar', style: `width:${pct}%` }))),
          linkBtn('Resume', `#/play/${encodeURIComponent(p.quizId)}`, { kind: 'primary', ic: 'play' }));
      }));
    }
    if (!quizzes.length) {
      return emptyState({ compact: true, art: 'book', title: 'Nothing in progress', text: 'Import or create a quiz to get started.' });
    }
    const fresh = quizzes.filter((r) => !perQuiz.get(r.id)).sort((a, b) => b.addedAt - a.addedAt)[0];
    const weakest = quizzes.filter((r) => perQuiz.get(r.id)).sort((a, b) => perQuiz.get(a.id).best - perQuiz.get(b.id).best)[0];
    const pick = fresh || weakest;
    const st = perQuiz.get(pick.id);
    return h('div', { class: 'continue-item' },
      h('div', { class: 'grow' },
        h('div', { class: 'muted small' }, fresh ? 'Up next — not attempted yet' : 'Suggested review — your lowest best score'),
        h('div', { class: 'continue-title' }, pick.quiz.title),
        h('div', { class: 'muted' }, plural(pick.quiz.questions.length, 'question'), st ? ` · best ${fmtPct(st.best)}` : '')),
      linkBtn(fresh ? 'Start' : 'Practice', `#/quiz/${encodeURIComponent(pick.id)}`, { kind: 'primary', ic: 'play' }));
  }

  function recentQuizzes(hist, perQuiz) {
    const seen = new Set();
    const rows = [];
    for (const a of [...hist].sort((x, y) => y.finishedAt - x.finishedAt)) {
      if (seen.has(a.quizId)) continue;
      seen.add(a.quizId);
      rows.push(a);
      if (rows.length === 5) break;
    }
    if (!rows.length) return emptyState({ compact: true, art: 'list', title: 'No quizzes played yet', text: 'Your recently played quizzes will show up here.' });
    return h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Quiz'), h('th', { scope: 'col', class: 'num' }, 'Questions'), h('th', { scope: 'col', class: 'hide-mobile' }, 'Last Attempt'), h('th', { scope: 'col', class: 'num' }, 'Score'))),
      h('tbody', null, rows.map((a) => {
        const rec = Store.getQuiz(a.quizId);
        const pill = a.revealed === false ? h('span', { class: 'badge' }, 'Hidden') : h('span', { class: 'score-pill ' + scoreClass(a.percent, a.passingScore) }, `${Math.round(a.percent)}%`);
        return h('tr', null,
          h('td', null, rec ? h('a', { class: 'table-link', href: `#/quiz/${encodeURIComponent(a.quizId)}` }, rec.quiz.title) : h('span', null, a.quizTitle, ' ', h('span', { class: 'faint small' }, '(deleted)'))),
          h('td', { class: 'num' }, String(rec ? rec.quiz.questions.length : a.total)),
          h('td', { class: 'hide-mobile' }, relDate(a.finishedAt)),
          h('td', { class: 'num' }, h('a', { href: `#/results/${encodeURIComponent(a.id)}`, title: 'View results' }, pill)));
      }))));
  }

  function studyHistoryChart(hist) {
    if (!hist.length) return emptyState({ compact: true, art: 'chart', title: 'No study history yet', text: 'Complete a quiz to see your daily accuracy here.' });
    const days = Stats.byDay(7);
    const active = days.filter((d) => d.answered > 0);
    if (!active.length) return emptyState({ compact: true, art: 'chart', title: 'No activity this week', text: 'Your last 7 days of accuracy will appear once you complete a quiz.' });
    const values = days.map((d) => (d.answered ? (d.credit / d.answered) * 100 : null));
    const labels = days.map((d) => d.date.toLocaleDateString(undefined, { weekday: 'short' }));
    const tips = days.map((d, i) => (d.answered ? `${d.date.toLocaleDateString()}: ${fmtPct(values[i])} accuracy over ${plural(d.answered, 'question')}` : ''));
    return h('div', null,
      Charts.line({ labels, values, tips, label: 'Daily accuracy for the last 7 days' }),
      h('p', { class: 'muted small mt-1' }, `Daily accuracy · ${plural(active.length, 'active day')} in the last week. Days without activity are left blank.`));
  }

  function recentActivity(hist) {
    const list = [...hist].sort((a, b) => b.finishedAt - a.finishedAt).slice(0, 5);
    if (!list.length) return emptyState({ compact: true, art: 'clock', title: 'No activity yet', text: 'Completed quizzes and practice sessions appear here.' });
    return h('ul', { class: 'activity-list' }, list.map((a) => {
      const hidden = a.revealed === false;
      return h('li', null,
        h('span', { class: 'activity-dot ' + (hidden ? '' : a.passed ? 'pass' : 'fail') }, icon(hidden ? 'eye' : a.passed ? 'check' : 'x')),
        h('div', { class: 'grow' },
          h('div', { style: 'font-weight:600' }, a.quizTitle, a.mode === 'retry' ? h('span', { class: 'faint small' }, ' · incorrect-only practice') : null),
          h('div', { class: 'muted small' }, hidden ? 'Score hidden' : `${fmtPct(a.percent)} · ${a.passed ? 'Passed' : 'Not passed'}`, ` · ${fmtDuration(a.duration)} · ${relDate(a.finishedAt)}`)),
        linkBtn('Review', `#/results/${encodeURIComponent(a.id)}`, { size: 'sm' }));
    }));
  }

  /* ------------------------------------------------------------------------
     View: Library
     ------------------------------------------------------------------------ */
  const libState = { q: '', category: '', subject: '', difficulty: '', status: '', sort: 'added' };

  function viewLibrary(main) {
    const page = h('div', { class: 'page' });
    main.append(page);
    const all = Store.listQuizzes();
    page.append(pageHeader({
      title: 'My Quizzes',
      subtitle: all.length ? `${plural(all.length, 'quiz', 'quizzes')} in your library` : 'Import or create quizzes to build your library.',
      actions: [btn('Import', { ic: 'upload', onClick: () => Importer.open() }), linkBtn('Create Quiz', '#/studio', { kind: 'primary', ic: 'plus' })],
    }));
    if (!all.length) {
      page.append(card({
        body: emptyState({
          hero: true, art: 'book', title: 'No quizzes yet',
          text: 'Drag a .json quiz file anywhere onto this page, use Import, or build one in the studio.',
          actions: [btn('Import quizzes', { kind: 'primary', ic: 'upload', onClick: () => Importer.open() }), linkBtn('Create a quiz', '#/studio', { ic: 'plus' }), btn('Load sample quizzes', { kind: 'ghost', ic: 'sparkle', onClick: loadSamples })],
        }),
      }));
      return;
    }

    const uniq = (f) => [...new Set(all.map((r) => (r.quiz[f] || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    for (const k of ['category', 'subject', 'difficulty']) if (libState[k] && !uniq(k).includes(libState[k])) libState[k] = '';
    const sel = (key, label, options) => h('select', {
      class: 'select', 'aria-label': label, value: libState[key],
      onchange: (e) => { libState[key] = e.target.value; renderGrid(); },
    }, options.map(([v, t]) => h('option', { value: v }, t)));

    const search = h('input', { class: 'input', type: 'search', placeholder: 'Search quizzes', 'aria-label': 'Search quizzes', value: libState.q });
    search.addEventListener('input', debounce(() => { libState.q = search.value; renderGrid(); }, 120));
    page.append(h('div', { class: 'toolbar', role: 'search' },
      h('div', { class: 'input-icon' }, icon('search'), search),
      sel('category', 'Filter by category', [['', 'All categories'], ...uniq('category').map((c) => [c, c])]),
      sel('subject', 'Filter by subject', [['', 'All subjects'], ...uniq('subject').map((c) => [c, c])]),
      sel('difficulty', 'Filter by difficulty', [['', 'Any difficulty'], ...Schema.DIFFICULTIES.filter((d) => uniq('difficulty').includes(d)).map((c) => [c, c])]),
      sel('status', 'Filter by status', [['', 'Any status'], ['new', 'Not started'], ['in_progress', 'In progress'], ['completed', 'Completed']]),
      sel('sort', 'Sort quizzes', [['added', 'Recently added'], ['played', 'Recently played'], ['alpha', 'Title A–Z'], ['alpha-desc', 'Title Z–A']])));

    const countEl = h('p', { class: 'result-count', 'aria-live': 'polite' });
    const grid = h('div', { class: 'quiz-grid' });
    page.append(countEl, grid);

    grid.addEventListener('click', (e) => {
      const b = e.target.closest('[data-action]');
      if (!b) return;
      const id = b.dataset.id;
      const rec = Store.getQuiz(id);
      if (!rec) return;
      const act = b.dataset.action;
      if (act === 'details') showQuizDetails(rec);
      else if (act === 'meta') editQuizMeta(rec, () => Router.refresh());
      else if (act === 'export') downloadJSON(`${id}.json`, rec.quiz);
      else if (act === 'delete') deleteQuiz(rec, () => Router.refresh());
    });

    function renderGrid() {
      const perQuiz = Stats.perQuiz();
      const q = libState.q.trim().toLowerCase();
      let list = all.filter((r) => {
        const z = r.quiz;
        if (q && ![z.title, z.description, (z.tags || []).join(' '), z.category, z.subject].join(' ').toLowerCase().includes(q)) return false;
        if (libState.category && (z.category || '').trim() !== libState.category) return false;
        if (libState.subject && (z.subject || '').trim() !== libState.subject) return false;
        if (libState.difficulty && z.difficulty !== libState.difficulty) return false;
        if (libState.status && quizStatus(r.id, perQuiz) !== libState.status) return false;
        return true;
      });
      const cmp = {
        added: (a, b) => b.addedAt - a.addedAt,
        played: (a, b) => (b.lastPlayedAt || 0) - (a.lastPlayedAt || 0) || b.addedAt - a.addedAt,
        alpha: (a, b) => a.quiz.title.localeCompare(b.quiz.title, undefined, { sensitivity: 'base' }),
        'alpha-desc': (a, b) => b.quiz.title.localeCompare(a.quiz.title, undefined, { sensitivity: 'base' }),
      }[libState.sort] || (() => 0);
      list = list.sort(cmp);
      countEl.textContent = list.length === all.length ? `Showing all ${plural(all.length, 'quiz', 'quizzes')}` : `Showing ${list.length} of ${plural(all.length, 'quiz', 'quizzes')}`;
      grid.replaceChildren(...(list.length ? list.map((r) => quizCard(r, perQuiz)) : [h('div', { style: 'grid-column:1/-1' }, card({
        body: emptyState({ compact: true, art: 'search', title: 'No matching quizzes', text: 'Try a different search or clear the filters.', actions: [btn('Clear filters', { onClick: () => { Object.assign(libState, { q: '', category: '', subject: '', difficulty: '', status: '' }); Router.refresh(); } })] }),
      }))]));
    }
    renderGrid();
  }

  function quizCard(r, perQuiz) {
    const z = r.quiz;
    const status = quizStatus(r.id, perQuiz);
    const st = perQuiz.get(r.id);
    const settings = Schema.settingsFor(z);
    const used = st ? st.full : 0;
    const exhausted = settings.attemptLimit && used >= settings.attemptLimit && status !== 'in_progress';
    const [label, kind] = STATUS_LABEL[status];
    const enc = encodeURIComponent(r.id);
    const primary = status === 'in_progress'
      ? linkBtn('Resume', `#/play/${enc}`, { kind: 'primary', size: 'sm', ic: 'play' })
      : linkBtn(exhausted ? 'View' : status === 'completed' ? 'Retake' : 'Start', `#/quiz/${enc}`, { kind: 'primary', size: 'sm', ic: exhausted ? 'eye' : 'play' });
    const qCount = settings.randomQuestionCount && settings.randomQuestionCount < z.questions.length ? `${settings.randomQuestionCount} of ${z.questions.length} questions` : plural(z.questions.length, 'question');
    const iconBtn = (ic, title, action, extra = '') => h('button', { class: 'btn btn-ghost btn-icon btn-sm ' + extra, type: 'button', title, 'aria-label': `${title}: ${z.title}`, 'data-action': action, 'data-id': r.id }, icon(ic));
    return h('article', { class: 'card quiz-card', style: `--accent:hsl(${hueFor(z.category || z.subject || z.title)} 62% 52%)` },
      h('div', { class: 'quiz-card-accent' }),
      h('div', { class: 'quiz-card-body' },
        h('div', { class: 'quiz-card-top' },
          h('h3', { class: 'quiz-card-title' }, z.title),
          badge(label, kind)),
        h('div', { class: 'chips' }, z.category ? badge(z.category, 'info') : null, z.subject && z.subject !== z.category ? badge(z.subject) : null, z.difficulty ? badge(z.difficulty, 'outline') : null),
        z.description ? h('p', { class: 'quiz-card-desc' }, z.description) : h('p', { class: 'quiz-card-desc faint' }, 'No description.'),
        h('div', { class: 'quiz-card-meta' },
          h('span', null, icon('list'), qCount),
          settings.timed && settings.timeLimit ? h('span', null, icon('clock'), fmtDuration(settings.timeLimit)) : null,
          st ? h('span', { title: 'Best score' }, icon('trophy'), `Best ${fmtPct(st.best)}`) : null,
          st ? h('span', null, icon('refresh'), plural(st.attempts, 'attempt')) : null),
        z.tags && z.tags.length ? h('div', { class: 'chips' }, z.tags.slice(0, 5).map((t) => h('span', { class: 'tag' }, '#' + t))) : null,
        exhausted ? h('p', { class: 'small text-warning' }, `Attempt limit reached (${settings.attemptLimit}).`) : null),
      h('div', { class: 'quiz-card-footer' },
        primary,
        iconBtn('info', 'Details', 'details'),
        iconBtn('edit', 'Edit details', 'meta'),
        iconBtn('download', 'Export JSON', 'export'),
        iconBtn('trash', 'Delete', 'delete', 'btn-danger')));
  }

  function showQuizDetails(rec) {
    const z = rec.quiz;
    const st = Schema.settingsFor(z);
    const attempts = Store.getHistory().filter((a) => a.quizId === rec.id).sort((a, b) => b.finishedAt - a.finishedAt);
    const kv = (pairs) => h('dl', { class: 'kv' }, pairs.filter((p) => p[1] != null && p[1] !== '').map(([k, v]) => [h('dt', null, k), h('dd', null, v)]));
    const d = Dialog.show({
      title: z.title,
      wide: true,
      body: h('div', { class: 'stack' },
        z.description ? h('p', { style: 'white-space:pre-wrap' }, z.description) : h('p', { class: 'faint' }, 'No description.'),
        kv([
          ['ID', h('code', null, z.id)], ['Category', z.category], ['Subject', z.subject], ['Difficulty', z.difficulty],
          ['Tags', (z.tags || []).join(', ')], ['Author', z.author], ['Version', z.version != null ? String(z.version) : null],
          ['Questions', `${z.questions.length} (${typeCounts(z).join(', ')})`],
          ['Added', fmtDateTime(rec.addedAt)], ['Updated', fmtDateTime(rec.updatedAt)], ['Last played', rec.lastPlayedAt ? fmtDateTime(rec.lastPlayedAt) : 'Never'],
        ]),
        h('h3', { class: 'mt-2', style: 'font-size:15px' }, 'How this quiz works'),
        ruleList(rulesFor(st, z)),
        h('h3', { class: 'mt-2', style: 'font-size:15px' }, 'Your performance'),
        attempts.length
          ? h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
            h('thead', null, h('tr', null, h('th', null, 'Date'), h('th', null, 'Type'), h('th', { class: 'num' }, 'Score'), h('th', { class: 'num' }, 'Time'), h('th', null, ''))),
            h('tbody', null, attempts.slice(0, 8).map((a) => h('tr', null,
              h('td', null, fmtDateTime(a.finishedAt)), h('td', null, a.mode === 'retry' ? 'Incorrect only' : 'Full quiz'),
              h('td', { class: 'num' }, a.revealed === false ? 'Hidden' : h('span', { class: 'score-pill ' + scoreClass(a.percent, a.passingScore) }, `${Math.round(a.percent)}%`)),
              h('td', { class: 'num' }, fmtDuration(a.duration)),
              h('td', { class: 'right' }, h('a', { href: `#/results/${encodeURIComponent(a.id)}`, onclick: () => d.close() }, 'Review')))))))
          : h('p', { class: 'muted' }, 'Not attempted yet.')),
      footer: [
        btn('Delete', { kind: 'danger', ic: 'trash', onClick: () => { d.close(); deleteQuiz(rec, () => Router.refresh()); } }),
        h('span', { class: 'grow' }),
        btn('Export JSON', { ic: 'download', onClick: () => downloadJSON(`${rec.id}.json`, z) }),
        btn('Edit details', { ic: 'edit', onClick: () => { d.close(); editQuizMeta(rec, () => Router.refresh()); } }),
        linkBtn('Open in Studio', `#/studio/edit/${encodeURIComponent(rec.id)}`, { ic: 'sliders' }),
        linkBtn(Store.getProgress(rec.id) ? 'Resume' : 'Start', Store.getProgress(rec.id) ? `#/play/${encodeURIComponent(rec.id)}` : `#/quiz/${encodeURIComponent(rec.id)}`, { kind: 'primary', ic: 'play' }),
      ],
    });
  }

  function editQuizMeta(rec, after) {
    const z = rec.quiz;
    const f = {
      title: h('input', { class: 'input', value: z.title, maxlength: 200, required: true }),
      description: h('textarea', { class: 'textarea', maxlength: 2000 }, z.description || ''),
      category: h('input', { class: 'input', value: z.category || '', maxlength: 80 }),
      subject: h('input', { class: 'input', value: z.subject || '', maxlength: 80 }),
      difficulty: h('select', { class: 'select', value: z.difficulty || '' }, h('option', { value: '' }, 'Not set'), Schema.DIFFICULTIES.map((x) => h('option', { value: x }, x))),
      tags: h('input', { class: 'input', value: (z.tags || []).join(', '), placeholder: 'comma, separated, tags' }),
      author: h('input', { class: 'input', value: z.author || '', maxlength: 120 }),
    };
    const errEl = h('p', { class: 'field-error', role: 'alert' });
    const field = (label, el, help) => {
      const id = uid('f');
      el.id = id;
      return h('div', { class: 'field' }, h('label', { for: id }, label), el, help ? h('span', { class: 'field-help' }, help) : null);
    };
    const save = () => {
      const next = clone(z);
      const title = f.title.value.trim();
      if (!title) { errEl.textContent = 'The title cannot be empty.'; f.title.classList.add('is-invalid'); f.title.focus(); return; }
      next.title = title;
      for (const k of ['description', 'category', 'subject', 'author']) {
        const v = f[k].value.trim();
        if (v) next[k] = v; else delete next[k];
      }
      if (f.difficulty.value) next.difficulty = f.difficulty.value; else delete next.difficulty;
      const tags = [...new Set(f.tags.value.split(',').map((t) => t.trim()).filter(Boolean))];
      if (tags.length) next.tags = tags; else delete next.tags;
      next.updatedAt = new Date().toISOString();
      const res = Schema.validate(next);
      if (res.errors.length) { errEl.textContent = res.errors.map((e) => `${e.path}: ${e.msg}`).join(' '); return; }
      const all = Store.getQuiz(rec.id);
      Store.putQuiz(res.quiz, { source: all ? all.source : 'import' });
      d.close();
      Toast.show('Quiz details saved.', 'success');
      if (after) after();
    };
    const d = Dialog.show({
      title: 'Edit quiz details',
      body: h('form', { class: 'stack', onsubmit: (e) => { e.preventDefault(); save(); } },
        field('Title', f.title), field('Description', f.description),
        h('div', { class: 'field-row' }, field('Category', f.category), field('Subject', f.subject)),
        h('div', { class: 'field-row' }, field('Difficulty', f.difficulty), field('Author', f.author)),
        field('Tags', f.tags, 'Separate tags with commas.'),
        h('p', { class: 'muted small' }, 'To change questions or quiz settings, open the quiz in the studio.'),
        errEl, h('button', { type: 'submit', hidden: true })),
      footer: [linkBtn('Open in Studio', `#/studio/edit/${encodeURIComponent(rec.id)}`, { kind: 'ghost', ic: 'sliders' }), h('span', { class: 'grow' }), btn('Cancel', { onClick: () => d.close() }), btn('Save', { kind: 'primary', ic: 'save', onClick: save })],
    });
    setTimeout(() => f.title.focus(), 30);
  }

  async function deleteQuiz(rec, after) {
    const prog = Store.getProgress(rec.id);
    const ok = await Dialog.confirm({
      title: 'Delete quiz?',
      message: h('div', { class: 'stack' },
        h('p', null, 'This permanently removes “', h('strong', null, rec.quiz.title), '” from this browser', prog ? ', including its in-progress attempt.' : '.'),
        h('p', { class: 'muted' }, 'Your study history for this quiz is kept. If you might want the quiz again, export it first.')),
      confirmText: 'Delete quiz',
      danger: true,
    });
    if (!ok) return;
    Store.deleteQuiz(rec.id);
    Toast.show(`Deleted “${truncate(rec.quiz.title, 60)}”.`, 'success');
    if (after) after();
  }

  /* ------------------------------------------------------------------------
     Quiz session (intro + player)
     ------------------------------------------------------------------------ */
  function createSession(rec, { mode = 'full', questionIds = null } = {}) {
    const settings = Schema.settingsFor(rec.quiz);
    const all = rec.quiz.questions;
    let qs = all.slice();
    if (questionIds) qs = qs.filter((q) => questionIds.includes(q.id));
    else if (settings.randomQuestionCount && settings.randomQuestionCount < qs.length) {
      const picked = new Set(shuffle(qs).slice(0, settings.randomQuestionCount).map((q) => q.id));
      qs = qs.filter((q) => picked.has(q.id));
    }
    if (settings.shuffleQuestions) qs = shuffle(qs);
    const optionOrders = {};
    for (const q of qs) {
      if (q.options) optionOrders[q.id] = settings.shuffleAnswers ? shuffle(q.options.map((o) => o.id)) : q.options.map((o) => o.id);
    }
    const now = Date.now();
    return {
      v: 1, id: uid('s_'), quizId: rec.id, quizTitle: rec.quiz.title, mode, settings,
      order: qs.map((q) => q.id), optionOrders, current: 0,
      responses: {}, checks: {}, flags: [], hints: [], locked: [],
      elapsed: 0, qElapsed: {}, startedAt: now, updatedAt: now,
    };
  }

  function startQuiz(rec, opts = {}) {
    const st = Schema.settingsFor(rec.quiz);
    if ((opts.mode || 'full') === 'full' && st.attemptLimit && attemptsUsed(rec.id) >= st.attemptLimit) {
      Toast.show(`You’ve used all ${st.attemptLimit} attempts for this quiz.`, 'warning');
      return;
    }
    const sess = createSession(rec, opts);
    if (!sess.order.length) { Toast.show('There are no questions to practise.', 'warning'); return; }
    Store.setProgress(rec.id, sess);
    Store.markPlayed(rec.id);
    Router.go(`#/play/${encodeURIComponent(rec.id)}`);
  }

  function viewIntro(main, id) {
    const rec = Store.getQuiz(id);
    if (!rec) return notFound(main, 'Quiz not found', 'It may have been deleted. Check your library for other quizzes.');
    const z = rec.quiz;
    const st = Schema.settingsFor(z);
    const used = attemptsUsed(id);
    const pq = Stats.perQuiz().get(id);
    const prog = Store.getProgress(id);
    const exhausted = st.attemptLimit && used >= st.attemptLimit;
    const tile = (label, value) => h('div', { class: 'meta-tile' }, h('div', { class: 'meta-tile-label' }, label), h('div', { class: 'meta-tile-value' }, value));
    const qCount = st.randomQuestionCount && st.randomQuestionCount < z.questions.length ? `${st.randomQuestionCount} of ${z.questions.length}` : String(z.questions.length);

    let actions;
    if (prog) {
      actions = [
        linkBtn(prog.mode === 'retry' ? 'Resume practice' : 'Resume attempt', `#/play/${encodeURIComponent(id)}`, { kind: 'primary', size: 'lg', ic: 'play' }),
        btn('Start over', {
          size: 'lg', ic: 'refresh',
          onClick: async () => {
            if (await Dialog.confirm({ title: 'Start over?', message: 'Your in-progress answers for this quiz will be discarded.', confirmText: 'Discard and start over', danger: true })) {
              Store.clearProgress(id);
              if (exhausted) Router.refresh(); else startQuiz(rec);
            }
          },
        }),
      ];
    } else {
      actions = [btn('Start quiz', { kind: 'primary', size: 'lg', ic: 'play', disabled: !!exhausted, onClick: () => startQuiz(rec) })];
    }
    main.append(h('div', { class: 'page intro' },
      pageHeader({ title: 'Quiz overview', back: { href: '#/library', label: 'My Quizzes' } }),
      h('section', { class: 'card intro-card' }, h('div', { class: 'card-body' },
        h('div', { class: 'chips' }, z.category ? badge(z.category, 'info') : null, z.subject ? badge(z.subject) : null, z.difficulty ? badge(z.difficulty, 'outline') : null),
        h('h2', { class: 'intro-title mt-2' }, z.title),
        z.description ? h('p', { class: 'intro-desc' }, z.description) : null,
        h('div', { class: 'meta-grid' },
          tile('Questions', qCount),
          tile('Time limit', st.timed && st.timeLimit ? fmtDuration(st.timeLimit) : st.timed && st.questionTimeLimit ? `${st.questionTimeLimit}s / question` : 'None'),
          tile('Passing score', `${st.passingScore}%`),
          tile('Attempts', st.attemptLimit ? `${used} of ${st.attemptLimit}` : String(used)),
          tile('Best score', pq ? fmtPct(pq.best) : '—')),
        ruleList(rulesFor(st, z)),
        exhausted ? h('div', { class: 'mt-3' }, notice('warning', 'alert', `You’ve used all ${st.attemptLimit} attempts for this quiz. You can still review past results${pq ? ' or practise questions you got wrong from a results page' : ''}.`)) : null,
        prog ? h('div', { class: 'mt-3' }, notice('info', 'info', `You have an attempt in progress: ${plural(prog.order.filter((qid) => prog.responses[qid] !== undefined).length, 'answer')} saved, last active ${relDate(prog.updatedAt).toLowerCase()}.`)) : null,
        h('div', { class: 'results-actions mt-3' }, actions,
          pq && pq.last ? linkBtn('Last results', `#/results/${encodeURIComponent(pq.last.id)}`, { size: 'lg', ic: 'chart' }) : null)))));
  }

  const Player = (() => {
    let s = null, quiz = null, qById = null, root = null, timerId = null, lastTick = 0, lastPersist = 0, submitting = false;
    const refs = {};

    const n = () => s.order.length;
    const curId = () => s.order[s.current];
    const cur = () => qById.get(curId());
    const answered = (id) => Grader.isAnswered(qById.get(id), s.responses[id]);
    const timeLocked = (id) => s.locked.includes(id);
    const isLocked = (id) => timeLocked(id) || (!!s.checks[id] && !s.checks[id].open);
    const resolved = (id) => isLocked(id) || (answered(id) && (!s.settings.reviewAfterQuestion || !!s.checks[id]));
    const showingFeedback = (id) => !!s.checks[id] && !s.checks[id].open;

    function canJump(i) {
      if (i === s.current) return true;
      if (i < s.current) return s.settings.allowBackNavigation;
      if (s.settings.allowSkipping) return true;
      for (let k = s.current; k < i; k++) if (!resolved(s.order[k])) return false;
      return true;
    }
    const canNext = () => s.current < n() - 1 && (s.settings.allowSkipping || resolved(curId()));
    const canSubmit = () => s.settings.allowSkipping || s.order.every(resolved);

    function mount(main, quizId) {
      const rec = Store.getQuiz(quizId);
      if (!rec) { notFound(main, 'Quiz not found', 'It may have been deleted.'); return null; }
      const sess = Store.getProgress(quizId);
      if (!sess) { Router.go(`#/quiz/${encodeURIComponent(quizId)}`, true); return null; }
      const ids = new Set(rec.quiz.questions.map((q) => q.id));
      if (!Array.isArray(sess.order) || !sess.order.length || sess.order.some((id) => !ids.has(id)) || !isObj(sess.settings)) {
        Store.clearProgress(quizId);
        Toast.show('This quiz changed since you started, so your in-progress attempt was reset.', 'warning', 6000);
        Router.go(`#/quiz/${encodeURIComponent(quizId)}`, true);
        return null;
      }
      s = sess;
      for (const k of ['responses', 'checks', 'qElapsed', 'optionOrders']) if (!isObj(s[k])) s[k] = {};
      for (const k of ['flags', 'hints', 'locked']) if (!Array.isArray(s[k])) s[k] = [];
      s.current = Math.min(Math.max(0, s.current | 0), s.order.length - 1);
      quiz = rec.quiz;
      qById = new Map(quiz.questions.map((q) => [q.id, q]));
      submitting = false;
      root = h('div', { class: 'page player' });
      main.append(root);
      render();
      lastTick = Date.now();
      timerId = setInterval(tick, 1000);
      document.addEventListener('keydown', onKey);
      document.addEventListener('visibilitychange', onVisibility);
      window.addEventListener('pagehide', persist);
      Store.markPlayed(quizId);
      return { unmount };
    }

    function unmount() {
      clearInterval(timerId);
      timerId = null;
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', persist);
      if (s && !submitting) persist();
      s = null;
      root = null;
    }

    function persist() {
      if (!s || submitting) return;
      s.updatedAt = Date.now();
      Store.setProgress(s.quizId, s);
      lastPersist = Date.now();
    }
    function onVisibility() {
      if (document.hidden) persist();
      else lastTick = Date.now();
    }

    /* ---- timing ---- */
    function tick() {
      if (!s || submitting) return;
      const now = Date.now();
      let dt = (now - lastTick) / 1000;
      lastTick = now;
      const st = s.settings;
      // Untimed quizzes only count active, visible time toward study time.
      if (!st.timed && (document.hidden || dt > 5)) dt = document.hidden ? 0 : 1;
      if (dt <= 0) return;
      s.elapsed += dt;
      const id = curId();
      if (!isLocked(id)) s.qElapsed[id] = (s.qElapsed[id] || 0) + dt;
      if (st.timed && st.timeLimit && s.elapsed >= st.timeLimit) {
        s.elapsed = st.timeLimit;
        Toast.show('Time’s up — your quiz was submitted.', 'warning', 5000);
        submit({ auto: true, timedOut: true });
        return;
      }
      if (st.timed && st.questionTimeLimit && !isLocked(id) && s.qElapsed[id] >= st.questionTimeLimit) {
        questionTimeout(id);
        return;
      }
      updateTimers();
      if (now - lastPersist > 5000) persist();
    }

    function questionTimeout(id) {
      if (timeLocked(id)) return;
      const q = qById.get(id);
      if (s.settings.reviewAfterQuestion && answered(id) && !s.checks[id]) {
        const g = Grader.grade(q, s.responses[id], s.settings);
        s.checks[id] = { first: { ...g, response: clone(s.responses[id]) }, last: g, tries: 1, open: false };
      }
      if (s.checks[id]) s.checks[id].open = false;
      s.locked.push(id);
      const idx = s.order.indexOf(id);
      Toast.show(`Time’s up for question ${idx + 1}.`, 'warning');
      if (s.current === idx && s.current < n() - 1) s.current++;
      persist();
      render();
    }

    function timerChip(label) {
      const val = h('span', null, '');
      const el = h('div', { class: 'timer', role: 'timer', 'aria-live': 'off' }, icon('clock'), h('span', { class: 'timer-label' }, label), val);
      return { el, val };
    }
    function updateTimers() {
      if (!s) return;
      const st = s.settings;
      if (refs.total) {
        if (st.timed && st.timeLimit) {
          const left = st.timeLimit - s.elapsed;
          refs.total.val.textContent = fmtClock(left);
          refs.total.el.classList.toggle('is-warning', left <= Math.max(60, st.timeLimit * 0.2) && left > 15);
          refs.total.el.classList.toggle('is-danger', left <= 15);
        } else refs.total.val.textContent = fmtClock(s.elapsed);
      }
      if (refs.q) {
        const id = curId();
        if (isLocked(id)) { refs.q.val.textContent = '—'; refs.q.el.classList.remove('is-warning', 'is-danger'); } else {
          const left = st.questionTimeLimit - (s.qElapsed[id] || 0);
          refs.q.val.textContent = fmtClock(left);
          refs.q.el.classList.toggle('is-warning', left <= 10 && left > 5);
          refs.q.el.classList.toggle('is-danger', left <= 5);
        }
      }
    }

    /* ---- rendering ---- */
    function render() {
      if (!root || !s) return;
      keepFocus(root, () => {
        root.replaceChildren(header(), progressEl(), h('div', { class: 'player-layout' }, questionCard(), navPanel()));
        updateTimers();
      });
    }
    /** Update progress, footer and navigation without re-rendering the answer input (keeps typing smooth). */
    function refreshChrome() {
      const old = { progress: refs.progress, footer: refs.footer, nav: refs.nav };
      old.progress.replaceWith(progressEl());
      old.footer.replaceWith(footerEl());
      old.nav.replaceWith(navPanel());
    }

    function header() {
      const st = s.settings;
      refs.total = null;
      refs.q = null;
      const timers = h('div', { class: 'timers' });
      if (st.showTimer) {
        refs.total = timerChip(st.timed && st.timeLimit ? 'Time left' : 'Elapsed');
        timers.append(refs.total.el);
        if (st.timed && st.questionTimeLimit) { refs.q = timerChip('Question'); timers.append(refs.q.el); }
      }
      return h('div', { class: 'player-header' },
        h('div', { class: 'grow' },
          h('a', { class: 'back-link', href: '#/library', title: 'Your progress is saved' }, icon('arrowLeft', 'icon-sm'), 'Save & exit'),
          h('h1', { class: 'player-title' }, quiz.title),
          s.mode === 'retry' ? badge('Practice: incorrect questions only', 'warning', 'refresh') : null),
        timers);
    }

    function progressEl() {
      const done = s.order.filter(answered).length;
      const pct = Math.round((done / n()) * 100);
      refs.progress = h('div', { class: 'player-progress' },
        h('div', { class: 'player-progress-text' },
          h('span', null, `Question ${s.current + 1} of ${n()}`),
          h('span', null, `${done} answered${s.flags.length ? ` · ${s.flags.length} flagged` : ''}`)),
        h('div', { class: 'progress progress-sm', role: 'progressbar', 'aria-label': 'Answered', 'aria-valuemin': 0, 'aria-valuemax': n(), 'aria-valuenow': done },
          h('div', { class: 'progress-bar', style: `width:${pct}%` })));
      return refs.progress;
    }

    function questionCard() {
      const q = cur();
      const id = q.id;
      const st = s.settings;
      const fb = showingFeedback(id);
      const check = s.checks[id];
      const flagged = s.flags.includes(id);
      const hintShown = s.hints.includes(id);
      const locked = isLocked(id);

      let feedback = null;
      if (fb) {
        const firstDiffers = check.tries > 1 && check.first.status !== 'correct';
        feedback = AnswerArea.feedback(q, check.last, st, { scoredNote: firstDiffers ? `Your first answer (${check.first.status}) is the one that counts toward your score.` : null });
      } else if (timeLocked(id)) {
        feedback = h('div', { class: 'feedback is-neutral', role: 'status' }, h('div', { class: 'feedback-title' }, icon('clock'), 'Time’s up — this question is locked.'),
          h('p', { class: 'feedback-row muted' }, answered(id) ? 'Your answer was saved and will be scored when you submit.' : 'It will be marked as unanswered.'));
      }

      return h('section', { class: 'card question-card', 'aria-labelledby': 'q-text' },
        h('div', { class: 'q-meta' },
          h('span', { class: 'q-number' }, `Question ${s.current + 1}`),
          badge(Schema.TYPES[q.type]),
          q.points != null && q.points !== 1 ? badge(plural(q.points, 'point'), 'outline') : null,
          h('span', { class: 'grow' }),
          btn(flagged ? 'Flagged' : 'Flag', { size: 'sm', kind: 'ghost', ic: 'flag', onClick: toggleFlag, attrs: { class: 'btn btn-sm btn-flag' + (flagged ? ' is-on' : ''), 'aria-pressed': String(flagged), 'data-fkey': 'flag' } })),
        h('h2', { class: 'q-text', id: 'q-text' }, q.question),
        h('p', { class: 'q-instructions' }, Schema.TYPE_HELP[q.type]),
        AnswerArea.render(q, {
          response: s.responses[id], order: s.optionOrders[id], locked,
          showResult: fb, revealCorrect: st.showCorrectAnswer, status: fb ? check.last.status : null,
          onChange: setResponse,
        }),
        st.showHints && q.hint ? h('div', { class: 'hint-box' }, hintShown
          ? h('div', { class: 'hint-text' }, icon('bulb'), h('span', null, h('strong', null, 'Hint: '), q.hint))
          : btn('Show hint', { size: 'sm', kind: 'ghost', ic: 'bulb', onClick: showHint, attrs: { 'data-fkey': 'hint' } })) : null,
        feedback,
        footerEl());
    }

    function footerEl() {
      const q = cur();
      const id = q.id;
      const st = s.settings;
      const last = s.current === n() - 1;
      const fb = showingFeedback(id);
      const items = [];
      if (st.allowBackNavigation) items.push(btn('Previous', { ic: 'arrowLeft', disabled: s.current === 0, onClick: prev, attrs: { 'data-fkey': 'prev' } }));
      items.push(h('span', { class: 'spacer' }));
      let note = null;
      if (st.reviewAfterQuestion && !isLocked(id)) {
        items.push(btn('Check answer', { kind: last ? '' : 'primary', ic: 'check', disabled: !answered(id), onClick: checkAnswer, attrs: { 'data-fkey': 'check' } }));
      }
      if (fb && st.allowRetry && s.checks[id].last.status !== 'correct' && !timeLocked(id)) {
        items.push(btn('Try again', { ic: 'refresh', onClick: retry, attrs: { 'data-fkey': 'retry' } }));
      }
      if (!last) {
        const primary = !st.reviewAfterQuestion || isLocked(id);
        items.push(btn('Next', { kind: primary ? 'primary' : '', ic: 'arrowRight', disabled: !canNext(), onClick: next, attrs: { 'data-fkey': 'next' } }));
        if (!canNext()) note = st.reviewAfterQuestion && answered(id) ? 'Check your answer to continue.' : 'Answer this question to continue.';
      } else {
        items.push(btn('Submit quiz', { kind: 'primary', ic: 'check', disabled: !canSubmit(), onClick: () => submit(), attrs: { 'data-fkey': 'submit' } }));
        if (!canSubmit()) note = 'Answer every question before submitting.';
      }
      refs.footer = h('div', { class: 'player-footer' }, items, note ? h('p', { class: 'footer-note', style: 'flex-basis:100%;text-align:right' }, note) : null);
      return refs.footer;
    }

    function navPanel() {
      const st = s.settings;
      const grid = h('div', { class: 'q-nav-grid' });
      s.order.forEach((id, i) => {
        const cls = ['q-nav-btn'];
        const fbk = showingFeedback(id) ? s.checks[id].first.status : null;
        if (fbk === 'correct') cls.push('is-correct');
        else if (fbk === 'incorrect') cls.push('is-incorrect');
        else if (fbk === 'partial') cls.push('is-partial');
        else if (timeLocked(id)) cls.push('is-locked');
        else if (answered(id)) cls.push('is-answered');
        if (s.flags.includes(id)) cls.push('is-flagged');
        if (i === s.current) cls.push('is-current');
        const parts = [`Question ${i + 1}`];
        if (answered(id)) parts.push('answered');
        if (fbk) parts.push(fbk);
        if (timeLocked(id)) parts.push('locked');
        if (s.flags.includes(id)) parts.push('flagged');
        grid.append(h('button', {
          class: cls.join(' '), type: 'button', 'aria-label': parts.join(', '), 'aria-current': i === s.current ? 'step' : null,
          disabled: !canJump(i), 'data-fkey': `nav-${i}`, onclick: () => go(i),
        }, String(i + 1)));
      });
      const prefs = Store.getPrefs();
      refs.nav = h('aside', { class: 'card q-nav', 'aria-label': 'Question navigation' },
        h('h3', null, 'Questions'),
        grid,
        h('div', { class: 'q-nav-legend' },
          h('span', null, h('i', { class: 'legend-box answered' }), 'Answered'),
          h('span', null, h('i', { class: 'legend-box' }), 'Unanswered'),
          h('span', null, h('i', { class: 'legend-box flagged' }), 'Flagged'),
          st.timed && st.questionTimeLimit ? h('span', null, h('i', { class: 'legend-box locked' }), 'Timed out') : null),
        h('div', { class: 'mt-3 stack-sm' },
          btn('Submit quiz', { kind: 'primary', ic: 'check', disabled: !canSubmit(), onClick: () => submit(), attrs: { class: 'btn btn-primary btn-block', 'data-fkey': 'submit-side' } }),
          !st.allowBackNavigation ? h('p', { class: 'muted small' }, 'This quiz doesn’t allow going back.') : null),
        prefs.keyboardShortcuts ? h('details', { class: 'shortcuts' }, h('summary', null, 'Keyboard shortcuts'),
          h('dl', null,
            h('dt', null, h('kbd', { class: 'kbd' }, '1'), '–', h('kbd', { class: 'kbd' }, '9')), h('dd', null, 'Choose an answer'),
            h('dt', null, h('kbd', { class: 'kbd' }, 'Enter')), h('dd', null, st.reviewAfterQuestion ? 'Check answer / next' : 'Next question'),
            h('dt', null, h('kbd', { class: 'kbd' }, '←'), ' ', h('kbd', { class: 'kbd' }, '→')), h('dd', null, 'Previous / next'),
            h('dt', null, h('kbd', { class: 'kbd' }, 'F')), h('dd', null, 'Flag for review'),
            st.showHints ? [h('dt', null, h('kbd', { class: 'kbd' }, 'H')), h('dd', null, 'Show hint')] : null)) : null);
      return refs.nav;
    }

    /* ---- actions ---- */
    function setResponse(v, soft) {
      const id = curId();
      if (isLocked(id)) return;
      if (s.checks[id] && !s.checks[id].open) return;
      s.responses[id] = v;
      if (soft) refreshChrome(); else render();
      if (Date.now() - lastPersist > 1500) persist();
    }
    function checkAnswer() {
      const id = curId();
      if (!s.settings.reviewAfterQuestion || !answered(id) || isLocked(id)) return;
      const g = Grader.grade(cur(), s.responses[id], s.settings);
      const c = s.checks[id];
      if (!c) s.checks[id] = { first: { ...g, response: clone(s.responses[id]) }, last: g, tries: 1, open: false };
      else { c.last = g; c.tries++; c.open = false; }
      persist();
      render();
      const nb = root.querySelector(s.current < n() - 1 ? '[data-fkey="next"]' : '[data-fkey="submit"]');
      if (nb && !nb.disabled && document.activeElement && document.activeElement.dataset.fkey === 'check') nb.focus();
    }
    function retry() {
      const id = curId();
      const c = s.checks[id];
      if (!c || !s.settings.allowRetry || timeLocked(id)) return;
      c.open = true;
      delete s.responses[id];
      persist();
      render();
      const first = root.querySelector('[data-fkey="opt-0"], [data-fkey="short"]');
      if (first) first.focus();
    }
    function go(i) {
      if (!s || i < 0 || i >= n() || !canJump(i)) return;
      s.current = i;
      persist();
      render();
      const card = root.querySelector('.question-card');
      if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start' });
    }
    const next = () => { if (canNext()) go(s.current + 1); };
    const prev = () => { if (s.settings.allowBackNavigation) go(s.current - 1); };
    function toggleFlag() {
      const id = curId();
      s.flags = s.flags.includes(id) ? s.flags.filter((x) => x !== id) : [...s.flags, id];
      persist();
      render();
    }
    function showHint() {
      const id = curId();
      if (!s.settings.showHints || !cur().hint || s.hints.includes(id)) return;
      s.hints.push(id);
      persist();
      render();
    }
    function primaryAction() {
      const id = curId();
      if (s.settings.reviewAfterQuestion && !isLocked(id) && answered(id)) return checkAnswer();
      if (s.current < n() - 1) return next();
      if (canSubmit()) return submit();
    }
    function selectByIndex(i) {
      const q = cur();
      if (isLocked(q.id) || q.type === 'short_answer') return;
      const inputs = root.querySelectorAll('.options input');
      if (inputs[i]) inputs[i].click();
    }
    function onKey(e) {
      if (!s || submitting || !Store.getPrefs().keyboardShortcuts) return;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || Dialog.isOpen()) return;
      const t = e.target;
      const typing = (t.tagName === 'INPUT' && t.type === 'text') || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT';
      if (typing) {
        if (e.key === 'Enter' && t.dataset.fkey === 'short') { e.preventDefault(); primaryAction(); }
        return;
      }
      const onButton = t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'SUMMARY';
      switch (e.key) {
        case 'ArrowRight': e.preventDefault(); next(); break;
        case 'ArrowLeft': e.preventDefault(); prev(); break;
        case 'Enter': if (!onButton) { e.preventDefault(); primaryAction(); } break;
        case 'f': case 'F': e.preventDefault(); toggleFlag(); break;
        case 'h': case 'H': e.preventDefault(); showHint(); break;
        default:
          if (/^[1-9]$/.test(e.key)) { e.preventDefault(); selectByIndex(Number(e.key) - 1); }
      }
    }

    /* ---- submission ---- */
    async function submit({ auto = false, timedOut = false } = {}) {
      if (!s || submitting) return;
      if (!auto) {
        if (!canSubmit()) return;
        if (Store.getPrefs().confirmSubmit) {
          const un = s.order.filter((id) => !answered(id)).length;
          const fl = s.flags.length;
          const msgs = [];
          if (un) msgs.push(`${plural(un, 'question')} ${un === 1 ? 'is' : 'are'} unanswered and will be marked incorrect.`);
          if (fl) msgs.push(`${plural(fl, 'question')} ${fl === 1 ? 'is' : 'are'} flagged for review.`);
          const ok = await Dialog.confirm({
            title: 'Submit quiz?',
            message: h('div', { class: 'stack' }, msgs.length ? msgs.map((m) => h('p', null, m)) : h('p', null, 'You’ve answered every question.'), h('p', { class: 'muted' }, 'You can’t change your answers after submitting.')),
            confirmText: 'Submit quiz',
          });
          if (!ok || !s || submitting) return;
        }
      }
      submitting = true;
      clearInterval(timerId);
      timerId = null;
      if (root) root.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      const attempt = buildAttempt(timedOut);
      if (!Store.addAttempt(attempt)) { submitting = false; return; }
      Store.clearProgress(s.quizId);
      Store.markPlayed(s.quizId);
      s = null;
      Router.go(`#/results/${encodeURIComponent(attempt.id)}`, true);
    }

    function buildAttempt(timedOut) {
      const st = s.settings;
      const items = s.order.map((id) => {
        const q = qById.get(id);
        const c = s.checks[id];
        const g = c ? { status: c.first.status, credit: c.first.credit } : Grader.grade(q, s.responses[id], st);
        const snap = clone(q);
        if (snap.options && s.optionOrders[id]) {
          const byId = new Map(snap.options.map((o) => [o.id, o]));
          const ordered = s.optionOrders[id].map((oid) => byId.get(oid)).filter(Boolean);
          snap.options = [...ordered, ...snap.options.filter((o) => !ordered.includes(o))];
        }
        const resp = c ? c.first.response : s.responses[id];
        return {
          q: snap,
          response: resp === undefined ? null : clone(resp),
          status: g.status,
          credit: g.credit,
          points: typeof q.points === 'number' ? q.points : 1,
          flagged: s.flags.includes(id),
          hintUsed: s.hints.includes(id),
          tries: c ? c.tries : 0,
          retryStatus: c && c.tries > 1 ? c.last.status : null,
          timedOut: s.locked.includes(id),
          seconds: Math.round(s.qElapsed[id] || 0),
        };
      });
      const maxScore = items.reduce((a, it) => a + it.points, 0);
      const score = items.reduce((a, it) => a + it.credit * it.points, 0);
      const percent = maxScore ? roundPct((score / maxScore) * 100) : 0;
      const count = (stt) => items.filter((it) => it.status === stt).length;
      const unanswered = count('unanswered');
      return {
        id: uid('a_'),
        quizId: s.quizId,
        quizTitle: quiz.title,
        category: quiz.category || '',
        subject: quiz.subject || '',
        difficulty: quiz.difficulty || '',
        mode: s.mode,
        startedAt: s.startedAt,
        finishedAt: Date.now(),
        duration: Math.round(s.elapsed),
        timedOut: !!timedOut,
        total: items.length,
        answered: items.length - unanswered,
        correct: count('correct'),
        partial: count('partial'),
        incorrect: count('incorrect'),
        unanswered,
        creditAnswered: items.filter((it) => it.status !== 'unanswered').reduce((a, it) => a + it.credit, 0),
        score: Math.round(score * 100) / 100,
        maxScore,
        percent,
        passingScore: st.passingScore,
        passed: percent >= st.passingScore,
        revealed: !!st.showScoreImmediately,
        settings: { showCorrectAnswer: st.showCorrectAnswer, showExplanation: st.showExplanation, partialCredit: st.partialCredit, reviewAfterQuestion: st.reviewAfterQuestion },
        items,
      };
    }

    return { mount };
  })();

  /* ------------------------------------------------------------------------
     View: Results & review
     ------------------------------------------------------------------------ */
  function viewResults(main, attemptId) {
    const a = Store.getAttempt(attemptId);
    if (!a) return notFound(main, 'Results not found', 'This attempt is no longer in your study history.');
    const rec = Store.getQuiz(a.quizId);
    const page = h('div', { class: 'page' });
    main.append(page);
    page.append(pageHeader({ title: 'Results', subtitle: `${a.quizTitle}${a.mode === 'retry' ? ' — incorrect questions only' : ''} · ${fmtDateTime(a.finishedAt)}`, back: { href: '#/library', label: 'My Quizzes' } }));

    const navButtons = () => [linkBtn('Dashboard', '#/dashboard', { ic: 'home' }), linkBtn('Quiz library', '#/library', { ic: 'book' })];

    if (a.revealed === false) {
      page.append(card({
        body: h('div', { class: 'held-card' },
          emptyState({
            art: 'check', title: 'Attempt submitted',
            text: `Your answers to ${plural(a.total, 'question')} were saved. This quiz holds the score until you choose to see it.`,
            actions: [btn('Reveal results', { kind: 'primary', ic: 'eye', size: 'lg', onClick: () => { Store.updateAttempt(a.id, { revealed: true }); Router.refresh(); } }), ...navButtons()],
          })),
      }));
      return;
    }

    const circ = 2 * Math.PI * 52;
    const ring = h('div', { class: 'score-ring ' + (a.passed ? 'pass' : 'fail') },
      s('svg', { viewBox: '0 0 120 120', 'aria-hidden': 'true' },
        s('circle', { class: 'ring-track', cx: 60, cy: 60, r: 52, fill: 'none', 'stroke-width': 11 }),
        s('circle', { class: 'ring-value', cx: 60, cy: 60, r: 52, fill: 'none', 'stroke-width': 11, 'stroke-dasharray': circ, 'stroke-dashoffset': circ * (1 - Math.min(100, a.percent) / 100) })),
      h('div', { class: 'score-ring-label' }, h('div', { class: 'score-ring-value' }, fmtPct(a.percent)), h('div', { class: 'score-ring-sub' }, 'score')));
    const stat = (v, l, cls) => h('div', { class: 'result-stat' }, h('div', { class: 'result-stat-value ' + (cls || '') }, String(v)), h('div', { class: 'result-stat-label' }, l));

    const wrongIds = a.items.filter((it) => it.status !== 'correct').map((it) => it.q.id);
    const retryIds = rec ? wrongIds.filter((id) => rec.quiz.questions.some((q) => q.id === id)) : [];
    const st = rec ? Schema.settingsFor(rec.quiz) : null;
    const exhausted = rec && st.attemptLimit && attemptsUsed(rec.id) >= st.attemptLimit;

    const actions = [];
    if (rec) {
      actions.push(btn('Retry quiz', {
        kind: 'primary', ic: 'refresh', disabled: !!exhausted, title: exhausted ? 'Attempt limit reached' : null,
        onClick: () => confirmReplaceProgress(rec, () => startQuiz(rec)),
      }));
      if (retryIds.length) {
        actions.push(btn(`Retry incorrect only (${retryIds.length})`, { ic: 'target', onClick: () => confirmReplaceProgress(rec, () => startQuiz(rec, { mode: 'retry', questionIds: retryIds })) }));
      }
    }
    actions.push(...navButtons());

    page.append(h('section', { class: 'card results-hero' }, ring,
      h('div', null,
        h('div', { class: 'row' },
          h('h2', { style: 'font-size:22px' }, a.passed ? 'Passed' : 'Not passed'),
          badge(a.passed ? `Pass mark ${a.passingScore}%` : `Needed ${a.passingScore}%`, a.passed ? 'success' : 'danger', a.passed ? 'check' : 'x'),
          a.timedOut ? badge('Time ran out', 'warning', 'clock') : null),
        h('p', { class: 'muted mt-1' }, `You scored ${a.score} of ${a.maxScore} ${a.maxScore === 1 ? 'point' : 'points'}.`, a.mode === 'retry' ? ' This practice round counts toward your analytics but not your attempt limit.' : ''),
        h('div', { class: 'result-stats' },
          stat(a.correct, 'Correct', 'text-success'),
          stat(a.incorrect, 'Incorrect', 'text-danger'),
          a.partial ? stat(a.partial, 'Partially correct', 'text-warning') : null,
          stat(a.unanswered, 'Unanswered'),
          stat(a.answered ? fmtPct((a.creditAnswered / a.answered) * 100) : '—', 'Accuracy'),
          stat(fmtDuration(a.duration), 'Time taken')),
        h('div', { class: 'results-actions' }, actions),
        !rec ? h('p', { class: 'muted small mt-2' }, 'This quiz has been deleted from your library, so it can’t be retried.') : null)));

    // Review
    const filters = [
      ['all', 'All', a.items.length],
      ['correct', 'Correct', a.correct],
      ['wrong', 'Incorrect', a.incorrect + a.partial],
      ['unanswered', 'Unanswered', a.unanswered],
      ['flagged', 'Flagged', a.items.filter((it) => it.flagged).length],
    ].filter((f) => f[0] === 'all' || f[2] > 0);
    let filter = 'all';
    const list = h('div', { class: 'review-list' });
    const chips = h('div', { class: 'chips', role: 'toolbar', 'aria-label': 'Filter questions' });
    const renderList = () => {
      chips.replaceChildren(...filters.map(([k, label, c]) => h('button', { class: 'chip' + (filter === k ? ' is-active' : ''), type: 'button', 'aria-pressed': String(filter === k), onclick: () => { filter = k; renderList(); } }, `${label} (${c})`)));
      const shown = a.items.map((it, i) => [it, i]).filter(([it]) => filter === 'all' || (filter === 'correct' && it.status === 'correct') || (filter === 'wrong' && (it.status === 'incorrect' || it.status === 'partial')) || (filter === 'unanswered' && it.status === 'unanswered') || (filter === 'flagged' && it.flagged));
      list.replaceChildren(...shown.map(([it, i]) => reviewItem(it, i, a)));
    };
    renderList();
    page.append(h('div', { class: 'mt-4' }, card({ title: 'Question review', actions: [chips], body: list })));
  }

  async function confirmReplaceProgress(rec, fn) {
    if (Store.getProgress(rec.id)) {
      const ok = await Dialog.confirm({ title: 'Replace in-progress attempt?', message: 'You already have an attempt in progress for this quiz. Starting a new one discards it.', confirmText: 'Discard and start', danger: true });
      if (!ok) return;
      Store.clearProgress(rec.id);
    }
    fn();
  }

  function reviewItem(it, i, a) {
    const q = it.q;
    const st = a.settings || { showCorrectAnswer: true, showExplanation: true };
    const statusBadge = {
      correct: badge('Correct', 'success', 'check'),
      partial: badge(`Partial · ${Math.round(it.credit * 100)}%`, 'warning', 'target'),
      incorrect: badge('Incorrect', 'danger', 'x'),
      unanswered: badge('Unanswered', '', 'info'),
    }[it.status];
    const earned = Math.round(it.credit * it.points * 100) / 100;
    return h('article', { class: `card review-item is-${it.status}` },
      h('div', { class: 'review-head' },
        h('div', { class: 'row' }, h('strong', null, `Question ${i + 1}`), badge(Schema.TYPES[q.type] || q.type), it.flagged ? badge('Flagged', 'warning', 'flag') : null, it.hintUsed ? badge('Hint used', '', 'bulb') : null, it.timedOut ? badge('Timed out', '', 'clock') : null),
        h('div', { class: 'row' }, statusBadge, h('span', { class: 'muted small' }, `${earned} / ${it.points} ${it.points === 1 ? 'pt' : 'pts'}`))),
      h('p', { class: 'review-q' }, q.question),
      h('div', { class: 'answer-compare' },
        h('div', { class: 'answer-box ' + (it.status === 'correct' ? 'is-right' : it.status === 'unanswered' ? '' : 'is-wrong') },
          h('div', { class: 'answer-box-label' }, 'Your answer'), Grader.responseText(q, it.response)),
        h('div', { class: 'answer-box is-right' },
          h('div', { class: 'answer-box-label' }, q.type === 'short_answer' ? 'Accepted answers' : 'Correct answer'),
          st.showCorrectAnswer ? Grader.correctText(q) : h('span', { class: 'muted' }, 'Hidden by this quiz’s settings'))),
      it.retryStatus ? h('p', { class: 'muted small mt-1' }, `You retried this question ${it.tries - 1} ${it.tries - 1 === 1 ? 'time' : 'times'}; your final try was ${it.retryStatus}. The first answer is scored.`) : null,
      st.showExplanation && q.explanation ? h('p', { class: 'review-explanation' }, h('strong', null, 'Explanation: '), q.explanation) : null);
  }

  /* ------------------------------------------------------------------------
     View: Analytics
     ------------------------------------------------------------------------ */
  const anaState = { group: 'category', showAll: false };

  function viewAnalytics(main) {
    const page = h('div', { class: 'page' });
    main.append(page);
    page.append(pageHeader({ title: 'Analytics', subtitle: 'How your practice is going, based only on quizzes you’ve completed.' }));
    const hist = [...Store.getHistory()].sort((a, b) => a.finishedAt - b.finishedAt);
    const sum = Stats.summary();
    if (!hist.length) {
      page.append(card({ body: emptyState({ hero: true, art: 'chart', title: 'No study data yet', text: 'Complete a quiz and your accuracy, scores and study time will appear here. Nothing is estimated or made up.', actions: [linkBtn('Browse quizzes', '#/library', { kind: 'primary', ic: 'book' })] }) }));
      return;
    }

    page.append(h('div', { class: 'stats-grid stats-6' },
      statCard('check', sum.answered.toLocaleString(), 'Questions answered'),
      statCard('target', fmtPct(sum.accuracy), 'Overall accuracy'),
      statCard('trophy', sum.attempts, `Quizzes completed · ${plural(sum.uniqueQuizzes, 'unique quiz', 'unique quizzes')}`),
      statCard('chart', fmtPct(sum.avgScore), 'Average score'),
      statCard('sparkle', fmtPct(sum.best), 'Best score'),
      statCard('clock', fmtDuration(sum.studyTime), 'Study time')));

    // Recent performance
    const recent = hist.slice(-12);
    const perfBody = recent.length < 2
      ? emptyState({ compact: true, art: 'chart', title: 'Not enough data for a trend', text: 'Complete at least two quizzes to see your recent performance.' })
      : h('div', null,
        Charts.bars({
          labels: recent.map((a, i) => `#${hist.length - recent.length + i + 1}`),
          values: recent.map((a) => a.percent),
          classes: recent.map((a) => (a.passed ? 'pass' : 'fail')),
          tips: recent.map((a) => `${a.quizTitle} — ${fmtPct(a.percent)} on ${new Date(a.finishedAt).toLocaleDateString()}`),
          max: 100, fmt: (v) => `${v}%`, label: 'Scores of your most recent quiz attempts', showZero: true,
        }),
        h('div', { class: 'chart-legend' }, h('span', null, h('i', { class: 'legend-swatch', style: 'background:var(--success)' }), 'Passed'), h('span', null, h('i', { class: 'legend-swatch', style: 'background:var(--danger)' }), 'Not passed'), h('span', null, `Last ${plural(recent.length, 'attempt')}, oldest first`)));

    // Accuracy by category/subject
    const groups = Stats.byGroup(anaState.group);
    const groupToggle = h('div', { class: 'chips' }, [['category', 'Category'], ['subject', 'Subject']].map(([k, l]) => h('button', {
      class: 'chip' + (anaState.group === k ? ' is-active' : ''), type: 'button', 'aria-pressed': String(anaState.group === k),
      onclick: () => { anaState.group = k; Router.refresh(); },
    }, l)));
    const groupBody = Charts.hbars(groups.filter((g) => g.accuracy != null).map((g) => ({
      label: g.name, value: g.accuracy, valueText: fmtPct(g.accuracy), tip: `${plural(g.answered, 'question')} answered over ${plural(g.attempts, 'attempt')}`,
      color: `hsl(${hueFor(g.name)} 60% 50%)`,
    })));

    page.append(h('div', { class: 'grid-2 mt-3' },
      card({ title: 'Recent performance', body: perfBody }),
      card({ title: `Accuracy by ${anaState.group}`, actions: [groupToggle], body: groups.some((g) => g.accuracy != null) ? groupBody : emptyState({ compact: true, art: 'chart', title: 'No answered questions yet' }) })));

    // Study time & distribution
    const days = Stats.byDay(14);
    const studyBody = days.some((d) => d.seconds > 0)
      ? h('div', null, Charts.bars({
        labels: days.map((d) => d.date.toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })),
        values: days.map((d) => Math.round(d.seconds / 6) / 10),
        tips: days.map((d) => `${d.date.toLocaleDateString()}: ${fmtDuration(d.seconds)} across ${plural(d.attempts, 'quiz', 'quizzes')}`),
        fmt: (v) => `${v}m`, label: 'Minutes studied per day over the last 14 days',
      }), h('p', { class: 'muted small mt-1' }, 'Minutes per day from completed quizzes, counted on the day each was submitted.'))
      : emptyState({ compact: true, art: 'clock', title: 'No study time in the last 14 days' });
    const buckets = [['0–49%', 0, 50], ['50–69%', 50, 70], ['70–89%', 70, 90], ['90–100%', 90, 101]];
    const dist = buckets.map(([l, lo, hi]) => hist.filter((a) => a.percent >= lo && a.percent < hi).length);
    const distBody = Charts.bars({ labels: buckets.map((b) => b[0]), values: dist, tips: buckets.map((b, i) => `${b[0]}: ${plural(dist[i], 'attempt')}`), label: 'Number of attempts in each score range', fmt: (v) => String(v), max: Charts.niceMax(Math.max(...dist, 4)) });
    page.append(h('div', { class: 'grid-2 mt-3' },
      card({ title: 'Study time — last 14 days', body: studyBody }),
      card({ title: 'Score distribution', body: h('div', null, distBody, h('p', { class: 'muted small mt-1' }, `${sum.passed} of ${plural(sum.attempts, 'attempt')} passed.`)) })));

    // History table
    const rows = [...hist].reverse();
    const shown = anaState.showAll ? rows : rows.slice(0, 15);
    page.append(h('div', { class: 'mt-3' }, card({
      title: 'Attempt history',
      actions: [btn('Export history', { size: 'sm', ic: 'download', onClick: exportHistory })],
      bodyCls: 'card-body-flush',
      body: h('div', null, h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
        h('thead', null, h('tr', null, h('th', null, 'Date'), h('th', null, 'Quiz'), h('th', { class: 'hide-mobile' }, 'Type'), h('th', { class: 'num' }, 'Score'), h('th', { class: 'num hide-mobile' }, 'Correct'), h('th', { class: 'num hide-mobile' }, 'Time'), h('th', null, ''))),
        h('tbody', null, shown.map((a) => h('tr', null,
          h('td', { class: 'nowrap' }, relDate(a.finishedAt)),
          h('td', null, a.quizTitle),
          h('td', { class: 'hide-mobile' }, a.mode === 'retry' ? 'Incorrect only' : 'Full quiz'),
          h('td', { class: 'num' }, a.revealed === false ? h('span', { class: 'badge' }, 'Hidden') : h('span', { class: 'score-pill ' + scoreClass(a.percent, a.passingScore) }, `${Math.round(a.percent)}%`)),
          h('td', { class: 'num hide-mobile' }, `${a.correct}/${a.total}`),
          h('td', { class: 'num hide-mobile' }, fmtDuration(a.duration)),
          h('td', { class: 'right' }, linkBtn('Review', `#/results/${encodeURIComponent(a.id)}`, { size: 'sm' })))))),
      rows.length > 15 ? h('div', { style: 'padding:12px;text-align:center' }, btn(anaState.showAll ? 'Show fewer' : `Show all ${rows.length}`, { size: 'sm', onClick: () => { anaState.showAll = !anaState.showAll; Router.refresh(); } })) : null)),
    })));
  }

  function exportHistory() {
    const hist = Store.getHistory();
    if (!hist.length) { Toast.show('There’s no study history to export yet.', 'info'); return; }
    downloadJSON(`astrolabe-history-${dayKey(Date.now())}.json`, { format: 'astrolabe-history', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), attempts: hist });
  }
  function exportAllQuizzes() {
    const list = Store.listQuizzes();
    if (!list.length) { Toast.show('Your library is empty — there’s nothing to export.', 'info'); return; }
    downloadJSON(`astrolabe-quizzes-${dayKey(Date.now())}.json`, { format: 'astrolabe-bundle', schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), quizzes: list.map((r) => r.quiz) });
  }

  /* ------------------------------------------------------------------------
     View: Settings
     ------------------------------------------------------------------------ */
  function viewSettings(main) {
    const prefs = Store.getPrefs();
    const page = h('div', { class: 'page' });
    main.append(page);
    page.append(pageHeader({ title: 'Settings', subtitle: 'Appearance, default quiz behavior and your local data.', theme: false }));
    const layout = h('div', { class: 'settings-layout' });
    page.append(layout);

    // Appearance
    const themeGrid = h('div', { class: 'theme-grid', role: 'radiogroup', 'aria-label': 'Color theme' }, THEMES.map((t) => {
      const [side, surface, primary, text] = t.c;
      return h('button', {
        class: 'theme-swatch' + (prefs.theme === t.id ? ' is-active' : ''), type: 'button', role: 'radio', 'aria-checked': String(prefs.theme === t.id),
        dataset: { themeId: t.id }, onclick: () => Theme.set(t.id),
      },
      h('span', { class: 'theme-preview', 'aria-hidden': 'true' },
        h('span', { class: 'tp-side', style: `background:${side}` }, h('i', { style: `background:${primary}` }), h('i', { style: `background:${text}` }), h('i', { style: `background:${text}` })),
        h('span', { class: 'tp-main', style: `background:${surface}` }, h('i', { style: `background:${text};width:70%;opacity:.8` }), h('i', { style: `background:${primary};width:45%` }), h('i', { style: `background:${text};width:55%;opacity:.25` }))),
      h('span', { class: 'theme-name' }, t.name, icon('check', 'icon-sm')));
    }));
    layout.append(card({ title: 'Appearance', body: h('div', { class: 'stack' }, h('p', { class: 'muted' }, 'Choose a color theme. It’s saved in this browser.'), themeGrid) }));

    // Default quiz behavior
    const defaults = Schema.effectiveSettings({}, prefs.quizDefaults);
    const setDefault = (k, v) => {
      const p = Store.getPrefs();
      Store.setPrefs({ quizDefaults: { ...p.quizDefaults, [k]: v } });
    };
    const line = (name, desc, control, key) => h('div', { class: 'setting-line' },
      h('div', { class: 'setting-text' }, h('div', { class: 'setting-name' }, name), desc ? h('div', { class: 'setting-desc' }, desc) : null, key ? h('div', { class: 'setting-key' }, key) : null), control);
    const boolLine = (k) => line(Schema.SETTINGS[k].label, Schema.SETTINGS[k].desc, switchInput({ checked: defaults[k], onChange: (v) => setDefault(k, v), label: '' }), k);
    const pass = h('input', { class: 'input', type: 'number', min: 0, max: 100, step: 1, value: defaults.passingScore, 'aria-label': 'Default passing score' });
    const passErr = h('div', { class: 'field-error' });
    pass.addEventListener('change', () => {
      const v = Number(pass.value);
      if (pass.value === '' || !Number.isFinite(v) || v < 0 || v > 100) { passErr.textContent = 'Enter a number from 0 to 100.'; pass.classList.add('is-invalid'); return; }
      passErr.textContent = '';
      pass.classList.remove('is-invalid');
      setDefault('passingScore', v);
      Toast.show('Default passing score saved.', 'success', 2000);
    });
    layout.append(card({
      title: 'Default quiz behavior',
      actions: [btn('Reset', { size: 'sm', ic: 'refresh', onClick: () => { Store.setPrefs({ quizDefaults: {} }); Router.refresh(); Toast.show('Quiz defaults reset.', 'success'); } })],
      body: h('div', null,
        notice('info', 'info', 'These apply only when a quiz file doesn’t specify a setting. Settings written in the quiz file always win, so authors stay in control. New quizzes in the studio start with these values.'),
        h('div', { class: 'settings-group mt-2' }, h('h3', null, 'Answer review'), ['reviewAfterQuestion', 'showCorrectAnswer', 'showExplanation', 'allowRetry', 'showHints'].map(boolLine)),
        h('div', { class: 'settings-group' }, h('h3', null, 'Navigation & timing'), ['allowBackNavigation', 'allowSkipping', 'shuffleQuestions', 'shuffleAnswers', 'showTimer'].map(boolLine)),
        h('div', { class: 'settings-group' }, h('h3', null, 'Scoring'), ['partialCredit', 'showScoreImmediately'].map(boolLine),
          line('Passing score', 'Default minimum percentage needed to pass.', h('div', null, pass, passErr), 'passingScore')),
        h('div', { class: 'settings-group' }, h('h3', null, 'While taking a quiz'),
          line('Confirm before submitting', 'Ask for confirmation, listing unanswered and flagged questions.', switchInput({ checked: prefs.confirmSubmit, onChange: (v) => Store.setPrefs({ confirmSubmit: v }) })),
          line('Keyboard shortcuts', 'Use number keys, arrows, Enter, F and H in the quiz player.', switchInput({ checked: prefs.keyboardShortcuts, onChange: (v) => Store.setPrefs({ keyboardShortcuts: v }) })))),
    }));

    // Import / export
    const dup = h('select', { class: 'select', value: prefs.duplicateMode, 'aria-label': 'When an imported quiz has the same ID', onchange: (e) => Store.setPrefs({ duplicateMode: e.target.value }) },
      h('option', { value: 'ask' }, 'Ask me each time'), h('option', { value: 'replace' }, 'Replace the existing quiz'), h('option', { value: 'copy' }, 'Keep both (import as a copy)'));
    dup.style.width = '260px';
    layout.append(card({
      title: 'Import & export',
      body: h('div', null,
        line('Duplicate quizzes', 'What “Import all valid” does when a quiz with the same ID is already in your library. You can always decide per quiz.', dup),
        line('Readable JSON exports', 'Indent exported files so they are easy to read and edit by hand.', switchInput({ checked: prefs.prettyExport, onChange: (v) => Store.setPrefs({ prettyExport: v }) })),
        h('div', { class: 'row mt-2' },
          btn('Import quizzes', { ic: 'upload', onClick: () => Importer.open() }),
          btn('Load sample quizzes', { ic: 'sparkle', onClick: loadSamples }),
          h('a', { class: 'btn btn-ghost', href: 'quiz-schema.json', target: '_blank', rel: 'noopener' }, icon('info'), 'JSON format reference'))),
    }));

    // Data
    const quizzes = Store.listQuizzes();
    const hist = Store.getHistory();
    const prog = Object.keys(Store.getAllProgress()).length;
    layout.append(card({
      title: 'Data management',
      body: h('div', { class: 'stack' },
        h('dl', { class: 'kv' },
          h('dt', null, 'Quizzes'), h('dd', null, String(quizzes.length)),
          h('dt', null, 'Questions in library'), h('dd', null, String(quizzes.reduce((n, r) => n + r.quiz.questions.length, 0))),
          h('dt', null, 'Completed attempts'), h('dd', null, String(hist.length)),
          h('dt', null, 'Attempts in progress'), h('dd', null, String(prog)),
          h('dt', null, 'Storage used'), h('dd', null, `${fmtBytes(Store.usageBytes())} (browsers usually allow about 5 MB)`)),
        h('div', { class: 'row' },
          btn('Export all quizzes', { ic: 'download', onClick: exportAllQuizzes, disabled: !quizzes.length }),
          btn('Export study history', { ic: 'download', onClick: exportHistory, disabled: !hist.length }),
          btn('Clear study history', {
            kind: 'danger', ic: 'trash', disabled: !hist.length,
            onClick: async () => {
              if (await Dialog.confirm({ title: 'Clear study history?', message: `This permanently deletes ${plural(hist.length, 'completed attempt')} and resets your analytics. Your quizzes are kept. Consider exporting your history first.`, confirmText: 'Clear history', danger: true })) {
                Store.clearHistory();
                Toast.show('Study history cleared.', 'success');
                Router.refresh();
              }
            },
          })),
        h('p', { class: 'muted small' }, 'An exported quiz bundle can be imported again on any device with Import quizzes.')),
    }));

    layout.append(card({
      title: 'Danger zone',
      cls: 'danger-zone',
      body: h('div', { class: 'row-between' },
        h('div', null, h('strong', null, 'Clear all local data'), h('p', { class: 'muted small' }, 'Deletes every quiz, attempt, in-progress session, studio draft and preference stored by Astrolabe in this browser.')),
        btn('Clear all data', {
          kind: 'danger-solid', ic: 'trash',
          onClick: async () => {
            const ok = await Dialog.confirm({
              title: 'Clear all local data?',
              message: h('div', { class: 'stack' }, h('p', null, `This permanently deletes ${plural(quizzes.length, 'quiz', 'quizzes')}, ${plural(hist.length, 'attempt')} and all your settings from this browser. It can’t be undone.`), h('p', { class: 'muted' }, 'Export your quizzes and history first if you want to keep them.')),
              confirmText: 'Delete everything', danger: true, requireText: 'DELETE',
            });
            if (!ok) return;
            Store.clearAll();
            Theme.apply('light');
            Toast.show('All local data was cleared.', 'success');
            Router.go('#/dashboard');
            Router.refresh();
          },
        })),
    }));
  }

  /* ------------------------------------------------------------------------
     View: Docs — writing quiz JSON, and making quizzes with an AI assistant
     ------------------------------------------------------------------------ */
  const DOC = {
    minimal: {
      schemaVersion: 1,
      id: 'my-first-quiz',
      title: 'My First Quiz',
      questions: [{ id: 'q1', type: 'true_false', question: 'The Earth orbits the Sun.', correctAnswer: true }],
    },
    single_choice: {
      id: 'q1', type: 'single_choice', question: 'What is the chemical symbol for gold?',
      options: [{ id: 'a', text: 'Ag' }, { id: 'b', text: 'Au' }, { id: 'c', text: 'Gd' }, { id: 'd', text: 'Go' }],
      correctAnswers: ['b'],
      explanation: 'Au comes from aurum, the Latin word for gold.',
      hint: 'The symbol comes from the Latin name.',
    },
    multiple_select: {
      id: 'q2', type: 'multiple_select', question: 'Which of these numbers are prime? Select all that apply.',
      options: [{ id: 'a', text: '2' }, { id: 'b', text: '9' }, { id: 'c', text: '11' }, { id: 'd', text: '15' }],
      correctAnswers: ['a', 'c'],
      points: 2,
      explanation: '2 and 11 have exactly two divisors. 9 = 3 × 3 and 15 = 3 × 5.',
    },
    true_false: {
      id: 'q3', type: 'true_false', question: 'Sound travels faster in water than in air.',
      correctAnswer: true,
      explanation: 'Sound moves roughly four times faster in water than in air.',
    },
    short_answer: {
      id: 'q4', type: 'short_answer', question: 'What is the largest ocean on Earth?',
      acceptedAnswers: ['Pacific', 'Pacific Ocean', 'the Pacific Ocean'],
      caseSensitive: false,
      explanation: 'The Pacific covers about a third of Earth’s surface.',
      hint: 'It lies between Asia and the Americas.',
    },
  };
  const DOC_PRESETS = {
    practice: {
      label: 'Practice — check each answer, with retries and hints',
      make: () => ({ reviewAfterQuestion: true, showCorrectAnswer: true, showExplanation: true, allowRetry: true, showHints: true, shuffleAnswers: true, passingScore: 70 }),
    },
    exam: {
      label: 'Exam — timed, scored at the end',
      make: (min) => ({ reviewAfterQuestion: false, showCorrectAnswer: true, showExplanation: true, timed: true, timeLimit: Math.round(min * 60), showTimer: true, allowBackNavigation: true, allowSkipping: true, shuffleQuestions: true, shuffleAnswers: true, passingScore: 70, showHints: false }),
    },
    sprint: {
      label: 'Sprint — 30 seconds per question, no going back',
      make: () => ({ timed: true, questionTimeLimit: 30, showTimer: true, allowBackNavigation: false, shuffleQuestions: true, shuffleAnswers: true, partialCredit: true, showHints: false, passingScore: 60 }),
    },
    none: { label: 'No settings — use each learner’s own defaults', make: () => null },
  };
  function docFullExample() {
    return {
      schemaVersion: 1,
      id: 'mixed-knowledge-sampler',
      title: 'Mixed Knowledge Sampler',
      description: 'A short sampler showing every question type Astrolabe supports.',
      category: 'General',
      subject: 'General Knowledge',
      difficulty: 'Beginner',
      tags: ['sampler', 'example'],
      version: 1,
      author: 'Your Name',
      settings: DOC_PRESETS.practice.make(),
      questions: [DOC.single_choice, DOC.multiple_select, DOC.true_false, DOC.short_answer],
    };
  }
  const json = (v) => JSON.stringify(v, null, 2);

  function buildAIPrompt(o) {
    const types = o.types.length ? o.types : ['single_choice'];
    const settings = DOC_PRESETS[o.preset].make(o.minutes);
    const hints = !settings || settings.showHints !== false;
    const example = {
      schemaVersion: 1,
      id: 'example-quiz',
      title: 'Example Quiz',
      description: 'One or two sentences describing the quiz.',
      category: 'Science',
      subject: 'Chemistry',
      difficulty: 'Beginner',
      tags: ['example'],
    };
    if (settings) example.settings = settings;
    example.questions = types.map((t, i) => {
      const q = clone(DOC[t]);
      q.id = `q${i + 1}`;
      if (!hints) delete q.hint;
      delete q.points;
      return q;
    });
    const typeRules = {
      single_choice: '- single_choice: "options" is a list of 4 objects like {"id": "a", "text": "..."} with ids "a", "b", "c", "d". "correctAnswers" is a list with exactly ONE option id, e.g. ["c"].',
      multiple_select: '- multiple_select: "options" is a list of 4–6 {"id", "text"} objects with ids "a", "b", "c", …. "correctAnswers" lists EVERY correct option id (at least 2, but not all of them). Word the question so it is clear more than one answer can be correct.',
      true_false: '- true_false: "correctAnswer" is the boolean true or false (no quotes). Do not include "options".',
      short_answer: '- short_answer: "acceptedAnswers" is a list of every acceptable answer, including common alternative spellings and forms (e.g. ["Pacific", "Pacific Ocean"]). Answers must be short: 1–3 words or a number. Add "caseSensitive": true only when capitalization matters (e.g. chemical formulas).',
    };
    const lines = [
      'Create a quiz for Astrolabe, a quiz app that imports quizzes as JSON.',
      '',
      'QUIZ REQUEST',
      `- Topic: ${o.topic.trim() || '[describe the topic here]'}`,
      `- Number of questions: ${o.count}`,
      `- Difficulty: ${o.difficulty}`,
      `- Question types: ${types.join(', ')}${types.length > 1 ? ' (use a mix)' : ''}`,
      o.notes ? '- Source material: base every question ONLY on the study material at the end of this message. Do not add facts that are not in it.' : null,
      o.language.trim() ? `- Write all quiz text in ${o.language.trim()}.` : null,
      '',
      'OUTPUT RULES',
      '1. Reply with ONE JSON object inside a single ```json code block. No other text.',
      '2. It must be strict JSON: double quotes, no comments, no trailing commas.',
      '3. Strings are plain text: no HTML or Markdown. Use \\n for a line break.',
      '',
      'QUIZ FIELDS',
      '- "schemaVersion": 1',
      '- "id": short lowercase kebab-case ID based on the title, using only letters, numbers and "-" (e.g. "cell-biology-basics").',
      `- "title", "description" (1–2 sentences), "category" (broad area), "subject", "difficulty" ("${o.difficulty}"), "tags" (3–6 short strings).`,
      settings ? `- "settings": use exactly ${JSON.stringify(settings)}` : '- Do not include "settings".',
      `- "questions": a list of exactly ${o.count} questions.`,
      '',
      'QUESTION FIELDS',
      '- "id": "q1", "q2", "q3", … (unique).',
      `- "type": one of ${types.map((t) => `"${t}"`).join(', ')}.`,
      '- "question": the question text.',
      ...types.map((t) => typeRules[t]),
      '- "explanation": always include 1–2 sentences explaining why the correct answer is right.',
      hints ? '- "hint": include for harder questions; it must not give the answer away.' : '- Do not include hints.',
      '',
      'QUALITY',
      '- Every question must have one clearly correct answer that experts would agree on. Double-check every fact and answer key.',
      '- Wrong options must be plausible and similar in length and style to the correct one. Avoid "all of the above" and "none of the above".',
      '- Vary which option is correct, and don’t repeat the same fact across questions.',
      `- Match the ${o.difficulty} difficulty level.`,
      '',
      'EXAMPLE OF THE FORMAT (the content is only an illustration):',
      '```json',
      json(example),
      '```',
      o.notes ? '\nSTUDY MATERIAL:\n[paste your notes, textbook section or flashcards here]' : null,
    ];
    return lines.filter((l) => l !== null).join('\n');
  }

  const DOC_FIX_PROMPT = [
    'Astrolabe couldn’t import the quiz JSON you wrote. These are the problems it reported:',
    '',
    '[paste the list from “Copy problems” here]',
    '',
    'Fix every problem without changing anything else, and reply with the complete corrected JSON in one ```json code block.',
  ].join('\n');
  const DOC_EXTEND_PROMPT = [
    'Here is an Astrolabe quiz in JSON. Add 10 new questions about [topic] that don’t repeat any existing question.',
    'Use the same format, continue the question ids from the last one (for example q13, q14, …), keep every existing question unchanged, and increase "version" by 1.',
    'Reply with the complete updated JSON in one ```json code block.',
    '',
    '[paste your exported quiz JSON here]',
  ].join('\n');

  function codeBlock(text, { label = 'JSON', filename = null, data = null } = {}) {
    return h('div', { class: 'code-block' },
      h('div', { class: 'code-head' },
        h('span', null, label),
        h('div', { class: 'row', style: 'gap:4px' },
          filename ? btn('Download', { size: 'sm', kind: 'ghost', ic: 'download', onClick: () => downloadJSON(filename, data) }) : null,
          btn('Copy', { size: 'sm', kind: 'ghost', ic: 'copy', onClick: (e) => copyText(text, e.currentTarget) }))),
      h('pre', { tabindex: '0' }, h('code', null, text)));
  }
  const docTable = (head, rows) => h('div', { class: 'table-wrap' }, h('table', { class: 'table docs-table' },
    h('thead', null, h('tr', null, head.map((c) => h('th', { scope: 'col' }, c)))),
    h('tbody', null, rows.map((r) => h('tr', null, r.map((c) => h('td', null, c)))))));
  const c = (t) => h('code', null, t);

  function viewDocs(main) {
    const page = h('div', { class: 'page' });
    main.append(page);
    page.append(pageHeader({
      title: 'Docs',
      subtitle: 'How to write quizzes as JSON files, and how to have an AI assistant write them for you.',
      actions: [
        btn('Download example quiz', { ic: 'download', onClick: () => downloadJSON('mixed-knowledge-sampler.json', docFullExample()) }),
        btn('Import quiz', { kind: 'primary', ic: 'upload', onClick: () => Importer.open() }),
      ],
    }));

    const sections = [];
    const section = (id, title, ...body) => {
      sections.push([id, title]);
      return h('section', { class: 'card doc-section', id: `doc-${id}`, 'aria-labelledby': `doc-${id}-title` },
        h('div', { class: 'card-header' }, h('h2', { class: 'card-title', id: `doc-${id}-title` }, title)),
        h('div', { class: 'card-body doc-body' }, body));
    };

    const content = h('div', { class: 'docs-content' },
      section('start', 'Quick start',
        h('p', null, 'An Astrolabe quiz is a single ', c('.json'), ' file. It holds the quiz’s details, its questions and answers, and its own settings (timers, review mode, pass mark and so on). One file is one quiz, so a file is all you need to share a quiz.'),
        h('ol', { class: 'steps' },
          h('li', null, 'Create a text file ending in ', c('.json'), ', for example ', c('my-first-quiz.json'), '. Any plain-text editor works (VS Code, Notepad, TextEdit in plain-text mode).'),
          h('li', null, 'Paste in the smallest possible quiz below, then change it and add questions.'),
          h('li', null, 'In Astrolabe, open ', h('strong', null, 'My Quizzes → Import'), '. Drop the file in, or paste the JSON text. Astrolabe checks it and shows a preview or a list of problems to fix.')),
        codeBlock(json(DOC.minimal), { label: 'my-first-quiz.json', filename: 'my-first-quiz.json', data: DOC.minimal }),
        notice('info', 'info', 'Prefer not to write JSON? The ', h('a', { href: '#/studio' }, 'Create Quiz studio'), ' builds the same file with a form, and ', h('strong', null, 'Export JSON'), ' downloads it. Every studio quiz is an ordinary JSON file you can edit later.')),

      section('json', 'JSON basics',
        h('p', null, 'JSON is strict. Most import errors come from one of these:'),
        h('ul', null,
          h('li', null, 'Text, including every property name, goes in ', h('strong', null, 'double quotes'), ': ', c('"title": "Cells"'), '. Single quotes are not allowed.'),
          h('li', null, 'Separate items with commas, but put ', h('strong', null, 'no comma after the last item'), ' in a list or object.'),
          h('li', null, c('true'), ', ', c('false'), ', ', c('null'), ' and numbers have no quotes. ', c('"true"'), ' is text, not a boolean.'),
          h('li', null, 'Comments (', c('//'), ' or ', c('/* */'), ') are not allowed.'),
          h('li', null, 'Inside text, write a double quote as ', c('\\"'), ' and a line break as ', c('\\n'), '.')),
        h('p', null, 'When there’s a syntax error, Astrolabe reports the line and column so you can find it quickly.')),

      section('structure', 'Quiz file structure',
        h('p', null, 'The top level of the file is one object. Only ', c('title'), ' and ', c('questions'), ' are required, but filling in the rest makes the library easier to search, filter and analyse.'),
        docTable(['Field', 'Type', 'Required', 'Notes'], [
          [c('schemaVersion'), 'number', 'No', 'Format version. Use 1. Files without it are treated as version 1.'],
          [c('id'), 'text', 'Recommended', 'Unique ID for the quiz: 1–100 letters, numbers, “.”, “_” or “-”, starting with a letter or number, e.g. "cell-biology-basics". Used to detect duplicates on import. If missing, it is generated from the title.'],
          [c('title'), 'text', 'Yes', 'Up to 200 characters.'],
          [c('description'), 'text', 'No', 'Up to 2000 characters. Shown on the quiz card and overview.'],
          [c('category'), 'text', 'No', 'Broad area, e.g. "Science". Used for filters and “Accuracy by category”.'],
          [c('subject'), 'text', 'No', 'More specific, e.g. "Chemistry". Also used for filters and analytics.'],
          [c('difficulty'), 'text', 'No', 'One of "Beginner", "Intermediate", "Advanced", "Expert".'],
          [c('tags'), 'list of text', 'No', 'Up to 30 tags, each up to 40 characters. Searchable.'],
          [c('version'), 'whole number', 'No', 'Your own revision number. Increase it when you update a quiz.'],
          [c('author'), 'text', 'No', 'Who wrote the quiz.'],
          [c('settings'), 'object', 'No', 'How the quiz behaves. See Settings reference.'],
          [c('questions'), 'list', 'Yes', '1–1000 questions. See Questions.'],
        ])),

      section('questions', 'Questions',
        h('p', null, 'Every question is an object in the ', c('questions'), ' list. These fields work for all question types:'),
        docTable(['Field', 'Type', 'Required', 'Notes'], [
          [c('id'), 'text', 'Yes', 'Unique within the quiz, e.g. "q1", "q2". Same character rules as the quiz ID. Keep IDs stable when editing a quiz.'],
          [c('type'), 'text', 'Yes', 'One of "single_choice", "multiple_select", "true_false", "short_answer".'],
          [c('question'), 'text', 'Yes', 'The question text, up to 5000 characters. Line breaks (\\n) are kept.'],
          [c('points'), 'number', 'No', 'How much the question is worth. Defaults to 1.'],
          [c('explanation'), 'text', 'No', 'Why the answer is correct. Shown after checking an answer and on the results page (if “showExplanation” is on).'],
          [c('hint'), 'text', 'No', 'Revealed on request while answering (if “showHints” is on).'],
          [c('tags'), 'list of text', 'No', 'For your own organisation.'],
        ]),
        h('h3', null, 'Single choice — one correct answer'),
        h('p', null, c('options'), ' is a list of 2–26 ', c('{"id", "text"}'), ' objects; option IDs must be unique within the question. ', c('correctAnswers'), ' is a list with exactly one option ', h('em', null, 'ID'), ' (not its text or letter).'),
        codeBlock(json(DOC.single_choice), { label: 'single_choice' }),
        h('h3', null, 'Multiple select — several correct answers'),
        h('p', null, 'Same shape as single choice, but ', c('correctAnswers'), ' lists every correct option ID. Learners must pick exactly the right set; with the ', c('partialCredit'), ' setting they earn (correct picks − wrong picks) ÷ number of correct answers, never below 0.'),
        codeBlock(json(DOC.multiple_select), { label: 'multiple_select' }),
        h('h3', null, 'True / false'),
        h('p', null, c('correctAnswer'), ' (singular) is the boolean ', c('true'), ' or ', c('false'), '. No options are needed.'),
        codeBlock(json(DOC.true_false), { label: 'true_false' }),
        h('h3', null, 'Short answer — typed response'),
        h('p', null, c('acceptedAnswers'), ' lists every answer that counts as correct. Before comparing, Astrolabe trims spaces and collapses repeated spaces. Comparison ignores capital letters unless ', c('"caseSensitive": true'), '. There is no fuzzy matching, so include alternative spellings and forms yourself.'),
        codeBlock(json(DOC.short_answer), { label: 'short_answer' })),

      section('settings', 'Settings reference',
        h('p', null, 'Settings live in the quiz file, so the quiz behaves the same for everyone who imports it. Every setting is optional. A missing setting uses the learner’s own default (Settings → Default quiz behavior), or the built-in default below.'),
        docTable(['Setting', 'Type', 'Default', 'What it does'], Object.entries(Schema.SETTINGS).map(([k, sp]) => [
          c(k),
          sp.type === 'boolean' ? 'true / false' : sp.nullable ? `${sp.type === 'integer' ? 'whole number' : 'number'} or null` : sp.type === 'integer' ? 'whole number' : 'number',
          c(sp.def === null ? 'null' : String(sp.def)),
          `${sp.desc}${sp.min != null ? ` Range ${sp.min}–${sp.max}.` : ''}`,
        ])),
        h('h3', null, 'How settings combine'),
        h('ul', null,
          h('li', null, c('timed'), ' must be ', c('true'), ' for ', c('timeLimit'), ' or ', c('questionTimeLimit'), ' to apply, and a timed quiz needs at least one of them.'),
          h('li', null, c('allowRetry'), ' only works with ', c('reviewAfterQuestion'), '. The first checked answer is the one scored; retries are for learning.'),
          h('li', null, c('randomQuestionCount'), ' draws a fresh random set each attempt. ', c('shuffleQuestions'), ' then decides whether their order is shuffled too.'),
          h('li', null, 'Practising only the questions you got wrong doesn’t count toward ', c('attemptLimit'), '.')),
        h('h3', null, 'Ready-made combinations'),
        h('div', { class: 'grid-2' },
          codeBlock(json({ settings: DOC_PRESETS.practice.make() }), { label: 'Practice' }),
          codeBlock(json({ settings: DOC_PRESETS.exam.make(20) }), { label: 'Exam (20 minutes)' }))),

      section('full', 'Complete example',
        h('p', null, 'A full quiz using every question type and the practice settings. Download it, import it, then open it in the studio to see how each field appears there.'),
        codeBlock(json(docFullExample()), { label: 'mixed-knowledge-sampler.json', filename: 'mixed-knowledge-sampler.json', data: docFullExample() })),

      section('validation', 'Validation and troubleshooting',
        h('p', null, 'Astrolabe checks every file before importing it. ', h('strong', null, 'Errors'), ' block the import and are listed with the exact location, such as ', c('questions[2].correctAnswers[0]'), ' (questions are counted from 0). ', h('strong', null, 'Warnings'), ' don’t block the import: unknown properties are kept in the file but ignored, and older formats are converted.'),
        docTable(['Problem reported', 'Usual fix'], [
          ['Invalid JSON syntax at line X, column Y', 'Look just before that spot for a missing comma, a trailing comma, a single quote, or a comment.'],
          ['"x" does not match any option ID', 'correctAnswers must contain option ids such as "b", not the option text or a capital letter.'],
          ['A single-choice question needs exactly 1 correct answer', 'Use "multiple_select" when more than one answer is correct.'],
          ['Must be true or false (found "true")', 'Remove the quotes: true, not "true".'],
          ['Duplicate question ID', 'Give every question a different id.'],
          ['A timed quiz needs "timeLimit" and/or "questionTimeLimit"', 'Add a time limit in seconds, or set "timed" to false.'],
          ['Must be between 0 and 100', 'Numeric settings have ranges; see the Settings reference.'],
          ['This quiz uses schema version 2', 'The file was made for a newer Astrolabe; update the app.'],
        ]),
        h('p', null, 'When a quiz with the same ', c('id'), ' is already in your library, you can replace it or keep both (the new one gets a new ID).')),

      section('sharing', 'Updating and sharing quizzes',
        h('ul', null,
          h('li', null, h('strong', null, 'To update a quiz, '), 'keep its ', c('id'), ', increase ', c('version'), ', and import it again with ', h('strong', null, 'Replace existing'), '. Study history is kept; an in-progress attempt is discarded.'),
          h('li', null, h('strong', null, 'To share a quiz, '), 'send the file, or use the export button on its card in My Quizzes.'),
          h('li', null, h('strong', null, 'To move everything to another browser, '), 'use Settings → Export all quizzes. It saves a bundle (', c('{"format": "astrolabe-bundle", "quizzes": [ … ]}'), ') that Import reads in one go.'),
          h('li', null, 'The formal JSON Schema is in ', h('a', { href: 'quiz-schema.json', target: '_blank', rel: 'noopener' }, 'quiz-schema.json'), ', which editors like VS Code can use to validate as you type.'))),

      aiSection(section));

    const toc = h('nav', { class: 'card docs-toc', 'aria-label': 'On this page' },
      h('div', { class: 'studio-section-label' }, 'On this page'),
      sections.map(([id, title]) => h('button', {
        type: 'button',
        onclick: () => {
          const el = document.getElementById(`doc-${id}`);
          if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.querySelector('h2').focus({ preventScroll: true }); }
        },
      }, title)));
    page.append(h('div', { class: 'docs' }, toc, content));
    content.querySelectorAll('.doc-section h2').forEach((el) => el.setAttribute('tabindex', '-1'));
  }

  function aiSection(section) {
    const state = { topic: '', count: 15, difficulty: 'Intermediate', types: ['single_choice', 'multiple_select', 'true_false', 'short_answer'], preset: 'practice', minutes: 20, notes: false, language: '' };
    const output = h('textarea', { class: 'textarea mono prompt-output', spellcheck: 'false', 'aria-label': 'Generated prompt' });
    const update = () => { output.value = buildAIPrompt(state); };

    const topic = h('input', { class: 'input', type: 'text', placeholder: 'e.g. The French Revolution, 1789–1799', maxlength: 300 });
    topic.addEventListener('input', () => { state.topic = topic.value; update(); });
    const count = h('input', { class: 'input', type: 'number', min: 1, max: 100, value: state.count });
    count.addEventListener('input', () => { const v = Math.round(Number(count.value)); state.count = Number.isFinite(v) && v >= 1 ? Math.min(v, 100) : 15; update(); });
    const diff = h('select', { class: 'select', value: state.difficulty }, Schema.DIFFICULTIES.map((d) => h('option', { value: d }, d)));
    diff.addEventListener('change', () => { state.difficulty = diff.value; update(); });
    const preset = h('select', { class: 'select', value: state.preset }, Object.entries(DOC_PRESETS).map(([k, p]) => h('option', { value: k }, p.label)));
    const minutes = h('input', { class: 'input', type: 'number', min: 1, max: 600, value: state.minutes });
    const minutesField = h('div', { class: 'field', hidden: true }, h('label', null, 'Exam length (minutes)'), minutes);
    preset.addEventListener('change', () => { state.preset = preset.value; minutesField.hidden = preset.value !== 'exam'; update(); });
    minutes.addEventListener('input', () => { const v = Number(minutes.value); state.minutes = Number.isFinite(v) && v >= 1 ? Math.min(v, 600) : 20; update(); });
    const typeBoxes = Object.entries(Schema.TYPES).map(([k, label]) => {
      const cb = h('input', { type: 'checkbox', checked: state.types.includes(k) });
      cb.addEventListener('change', () => {
        state.types = Object.keys(Schema.TYPES).filter((t) => (t === k ? cb.checked : state.types.includes(t)));
        if (!state.types.length) { state.types = [k]; cb.checked = true; Toast.show('Pick at least one question type.', 'warning', 2200); }
        update();
      });
      return h('label', { class: 'check' }, cb, label);
    });
    const notes = h('input', { type: 'checkbox' });
    notes.addEventListener('change', () => { state.notes = notes.checked; update(); });
    const lang = h('input', { class: 'input', type: 'text', placeholder: 'Optional, e.g. Spanish', maxlength: 40 });
    lang.addEventListener('input', () => { state.language = lang.value; update(); });
    update();

    const fld = (label, control) => { const id = uid('f'); control.id = id; return h('div', { class: 'field' }, h('label', { for: id }, label), control); };

    return section('ai', 'Making quizzes with an AI assistant',
      h('p', null, 'Any chat assistant (Claude, ChatGPT, Grok, Gemini, Copilot and others) can write Astrolabe quizzes. Give it a precise description of the format and it will reply with JSON you can paste straight into the importer. The prompt builder below writes that description for you.'),
      h('h3', null, 'The workflow'),
      h('ol', { class: 'steps' },
        h('li', null, h('strong', null, 'Build a prompt'), ' with the form below and press ', h('strong', null, 'Copy prompt'), '.'),
        h('li', null, h('strong', null, 'Paste it into your assistant.'), ' To quiz yourself on your own material, tick “Use my study material” and paste your notes, a textbook section or flashcards where the prompt says so. Many assistants also accept attached PDFs or documents.'),
        h('li', null, h('strong', null, 'Copy the reply.'), ' Most assistants put a copy button on code blocks. You don’t need to trim the surrounding chat text or the ', c('```json'), ' markers.'),
        h('li', null, 'In Astrolabe, choose ', h('strong', null, 'Import → Or paste JSON text'), ', paste, and press ', h('strong', null, 'Check & preview'), '. Then import it.'),
        h('li', null, h('strong', null, 'If there are problems,'), ' press ', h('strong', null, 'Copy problems'), ' on the error card and send it back with the “fix” prompt below. Assistants are good at fixing their own JSON.'),
        h('li', null, h('strong', null, 'Review before you rely on it.'), ' AI assistants can state wrong facts confidently and can mark the wrong option as correct. Take the quiz once, read the explanations, and fix anything off in the studio.')),
      h('div', { class: 'row mt-2' }, btn('Open paste import', { ic: 'upload', onClick: () => Importer.open({ paste: true }) })),

      h('h3', null, 'Prompt builder'),
      h('div', { class: 'prompt-builder' },
        h('div', { class: 'stack' },
          fld('Topic', topic),
          h('div', { class: 'field-row' }, fld('Number of questions', count), fld('Difficulty', diff)),
          h('div', { class: 'field' }, h('span', { class: 'field-label' }, 'Question types'), h('div', { class: 'row' }, typeBoxes)),
          fld('Quiz style (settings)', preset),
          minutesField,
          fld('Language', lang),
          h('label', { class: 'check' }, notes, 'Use my study material (adds a place to paste notes)'),
          notice('info', 'info', 'Keep each request to about 40 questions or fewer. For bigger sets, make several quizzes, or use the “add more questions” prompt below.')),
        h('div', { class: 'stack-sm' },
          h('div', { class: 'row-between' }, h('span', { class: 'field-label' }, 'Your prompt'),
            h('div', { class: 'row' },
              btn('Copy prompt', { kind: 'primary', size: 'sm', ic: 'copy', onClick: (e) => copyText(output.value, e.currentTarget) }))),
          output,
          h('p', { class: 'muted small' }, 'You can edit the prompt here before copying it.'))),

      h('h3', null, 'Fixing import problems'),
      h('p', null, 'Send this along with the list from ', h('strong', null, 'Copy problems'), ':'),
      codeBlock(DOC_FIX_PROMPT, { label: 'Fix prompt' }),
      h('h3', null, 'Adding questions to an existing quiz'),
      h('p', null, 'Export the quiz from My Quizzes (the download icon on its card), open the file in a text editor and paste its contents after this prompt. Import the result and choose ', h('strong', null, 'Replace existing'), '.'),
      codeBlock(DOC_EXTEND_PROMPT, { label: 'Extend prompt' }),
      h('h3', null, 'Tips for better AI quizzes'),
      h('ul', null,
        h('li', null, 'Be specific about scope: “Chapter 4: cellular respiration, glycolysis to the electron transport chain” works better than “biology”.'),
        h('li', null, 'Ask for explanations (the builder does this). They make the quiz far more useful for learning, and they help you spot wrong answers.'),
        h('li', null, 'Quizzes built from your own material are more reliable than ones written from the assistant’s general knowledge.'),
        h('li', null, 'Short-answer questions work best for exact terms, names and numbers. For anything with many valid phrasings, use multiple choice.'),
        h('li', null, 'For a harder version, ask the assistant to “make the distractors closer to the correct answer” or to “add application questions instead of recall”.'),
        h('li', null, 'Don’t paste private or confidential material into an assistant unless you’re comfortable with that provider’s data policy.')));
  }

  /* ------------------------------------------------------------------------
     View: Quiz Creation Studio
     ------------------------------------------------------------------------ */
  const Studio = (() => {
    let d = null; // { quiz, sourceId, sel, dirty, idTouched, restored }
    let root = null, sideEl = null, mainEl = null, statusEl = null, previewEl = null;
    let issues = { errors: [], warnings: [] };
    let preview = { response: undefined, checked: false, qid: null };
    const stashes = new WeakMap();
    let dragFrom = null;

    const saveDraftSoon = debounce(() => { if (d && d.dirty) Store.setDraft(d); }, 400);
    const validateSoon = debounce(() => { if (!d) return; runValidation(); renderSide(); renderIssuesInline(); }, 300);

    function newQuiz() {
      return {
        schemaVersion: SCHEMA_VERSION, id: '', title: '', description: '', category: '', subject: '', difficulty: 'Beginner',
        tags: [], version: 1, author: '', settings: Schema.effectiveSettings({}, Store.getPrefs().quizDefaults),
        questions: [blankQuestion('single_choice', [])],
      };
    }
    function nextQid(questions) {
      let max = 0;
      for (const q of questions) { const m = /^q(\d+)$/.exec(q.id || ''); if (m) max = Math.max(max, Number(m[1])); }
      let id = `q${max + 1}`;
      while (questions.some((q) => q.id === id)) id = `q${++max + 1}`;
      return id;
    }
    function nextOptId(options) {
      const used = new Set(options.map((o) => o.id));
      for (let i = 0; i < 26; i++) { const c = String.fromCharCode(97 + i); if (!used.has(c)) return c; }
      let k = 1;
      while (used.has(`o${k}`)) k++;
      return `o${k}`;
    }
    function defaultOptions() { return ['a', 'b', 'c', 'd'].map((id) => ({ id, text: '' })); }
    function blankQuestion(type, questions) {
      const q = { id: nextQid(questions), type, question: '' };
      if (type === 'single_choice' || type === 'multiple_select') { q.options = defaultOptions(); q.correctAnswers = []; }
      else if (type === 'true_false') q.correctAnswer = true;
      else { q.acceptedAnswers = ['']; q.caseSensitive = false; }
      q.hint = '';
      q.explanation = '';
      return q;
    }
    function fromQuiz(quiz, sourceId) {
      const z = clone(quiz);
      z.settings = Schema.effectiveSettings(z.settings, {});
      for (const k of ['description', 'category', 'subject', 'author']) if (z[k] == null) z[k] = '';
      if (!Array.isArray(z.tags)) z.tags = [];
      for (const q of z.questions) { if (q.hint == null) q.hint = ''; if (q.explanation == null) q.explanation = ''; }
      return { quiz: z, sourceId, sel: 'details', dirty: false, idTouched: true, originalSettings: isObj(quiz.settings) ? Object.keys(quiz.settings) : [] };
    }
    const fresh = () => ({ quiz: newQuiz(), sourceId: null, sel: 'details', dirty: false, idTouched: false });

    const Q_ORDER = ['id', 'type', 'question', 'options', 'correctAnswers', 'correctAnswer', 'acceptedAnswers', 'caseSensitive', 'points', 'hint', 'explanation', 'tags'];
    const TOP_ORDER = ['$schema', 'schemaVersion', 'id', 'title', 'description', 'category', 'subject', 'difficulty', 'tags', 'version', 'author', 'createdAt', 'updatedAt', 'settings', 'questions'];
    function ordered(obj, order) {
      const out = {};
      for (const k of order) if (has(obj, k)) out[k] = obj[k];
      for (const k of Object.keys(obj)) if (!has(out, k)) out[k] = obj[k];
      return out;
    }
    /** Produce the JSON that will be saved/exported from the editor model. */
    function buildQuiz() {
      const z = clone(d.quiz);
      if (typeof z.title === 'string') z.title = z.title.trim();
      for (const k of ['description', 'category', 'subject', 'author']) {
        if (typeof z[k] === 'string') z[k] = z[k].trim();
        if (!z[k]) delete z[k];
      }
      z.tags = (Array.isArray(z.tags) ? z.tags : []).map((t) => String(t).trim()).filter(Boolean);
      if (!z.tags.length) delete z.tags;
      if (!z.difficulty) delete z.difficulty;
      if (!z.id) z.id = slugify(z.title || 'untitled-quiz');
      z.schemaVersion = SCHEMA_VERSION;
      z.questions = z.questions.map((q) => {
        if (typeof q.question === 'string') q.question = q.question.trim();
        for (const k of ['hint', 'explanation']) { if (typeof q[k] === 'string') q[k] = q[k].trim(); if (!q[k]) delete q[k]; }
        if (q.points === 1 || q.points === '' || q.points == null) delete q.points;
        if (Array.isArray(q.options)) q.options = q.options.map((o) => ({ ...o, text: typeof o.text === 'string' ? o.text.trim() : o.text }));
        if (Array.isArray(q.acceptedAnswers)) q.acceptedAnswers = q.acceptedAnswers.map((a) => (typeof a === 'string' ? a.trim() : a));
        if (q.type === 'short_answer' && q.caseSensitive === false) delete q.caseSensitive;
        return ordered(q, Q_ORDER);
      });
      const now = new Date().toISOString();
      if (!z.createdAt) z.createdAt = now;
      z.updatedAt = now;
      return ordered(z, TOP_ORDER);
    }
    function runValidation() { issues = Schema.validate(buildQuiz()); }
    const errorsFor = (prefix) => issues.errors.filter((e) => e.path === prefix || e.path.startsWith(prefix + '.') || e.path.startsWith(prefix + '['));
    const questionErrorCount = (i) => errorsFor(`questions[${i}]`).length;
    const detailErrors = () => issues.errors.filter((e) => !e.path.startsWith('settings') && !e.path.startsWith('questions['));

    function mount(main, editId) {
      root = h('div', { class: 'page' });
      main.append(root);
      const stored = Store.getDraft();
      if (editId) {
        const rec = Store.getQuiz(editId);
        if (!rec) { root.remove(); notFound(main, 'Quiz not found', 'It may have been deleted.'); return null; }
        if (stored && stored.dirty && stored.sourceId === editId) { d = stored; d.restored = true; }
        else if (stored && stored.dirty) {
          root.append(pageHeader({ title: 'Edit Quiz' }), card({
            body: emptyState({
              art: 'alert', title: 'You have an unsaved draft',
              text: `“${stored.quiz.title || 'Untitled quiz'}” has changes that haven’t been saved to your library. Continue that draft, or discard it to edit “${rec.quiz.title}”.`,
              actions: [
                linkBtn('Continue draft', '#/studio', { kind: 'primary' }),
                btn('Discard draft and edit', { kind: 'danger', onClick: () => { Store.clearDraft(); Router.refresh(); } }),
              ],
            }),
          }));
          return { unmount() { root = null; } };
        } else d = fromQuiz(rec.quiz, editId);
      } else {
        if (stored) { d = stored; d.restored = !!stored.dirty; }
        else d = fresh();
      }
      if (!d.quiz || !Array.isArray(d.quiz.questions)) d = fresh();
      if (!isObj(d.quiz.settings)) d.quiz.settings = Schema.effectiveSettings({}, {});
      if (typeof d.sel === 'number' && !d.quiz.questions[d.sel]) d.sel = 'details';
      runValidation();
      render();
      window.addEventListener('beforeunload', onBeforeUnload);
      return { unmount };
    }
    function unmount() {
      window.removeEventListener('beforeunload', onBeforeUnload);
      saveDraftSoon.cancel();
      validateSoon.cancel();
      if (d && d.dirty) {
        Store.setDraft(d);
        Toast.show('Your draft is saved — continue it anytime from Create Quiz.', 'info');
      }
      d = null;
      root = null;
    }
    function onBeforeUnload(e) {
      if (d && d.dirty) {
        Store.setDraft(d);
        e.preventDefault();
        e.returnValue = '';
      }
    }

    function markDirty() {
      d.dirty = true;
      saveDraftSoon();
      validateSoon();
      updateStatus();
    }
    function updateStatus() {
      if (!statusEl) return;
      statusEl.replaceChildren(d.dirty
        ? badge(d.sourceId ? 'Unsaved changes · draft autosaved' : 'Draft autosaved · not in library yet', 'warning')
        : badge(d.sourceId ? 'Saved to library' : 'New quiz', d.sourceId ? 'success' : ''));
    }

    function render() {
      statusEl = h('span');
      const title = d.sourceId ? 'Edit Quiz' : 'Create Quiz';
      root.replaceChildren();
      appendChildren(root, [
        pageHeader({
          title,
          subtitle: d.sourceId ? 'Changes apply to your library when you save. Your draft is autosaved in the meantime.' : 'Build a quiz without writing JSON. Your draft is saved automatically.',
          actions: [statusEl,
            btn('New', { ic: 'plus', onClick: newDraft, title: 'Start a new quiz' }),
            btn('Export JSON', { ic: 'download', onClick: exportJSON }),
            btn('Save & test', { ic: 'play', onClick: () => save(true) }),
            btn('Save', { kind: 'primary', ic: 'save', onClick: () => save(false) })],
          theme: false,
        }),
        d.restored ? h('div', { class: 'studio-banner' }, notice('info', 'info', 'Restored your unsaved draft from last time. ',
          h('button', { class: 'btn-link', type: 'button', onclick: discardDraft }, 'Discard it'), d.sourceId ? ' to go back to the saved version.' : ' to start over.')) : null,
        h('div', { class: 'studio' },
          sideEl = h('aside', { class: 'card studio-side', 'aria-label': 'Quiz outline' }),
          mainEl = h('div', { class: 'studio-main' }))]);
      updateStatus();
      renderSide();
      renderMain();
    }

    async function newDraft() {
      if (d.dirty && !(await Dialog.confirm({ title: 'Start a new quiz?', message: 'Your current draft has unsaved changes. Starting a new quiz discards them.', confirmText: 'Discard and start new', danger: true }))) return;
      Store.clearDraft();
      d = fresh();
      runValidation();
      if (location.hash !== '#/studio') Router.go('#/studio'); else render();
    }
    async function discardDraft() {
      if (!(await Dialog.confirm({ title: 'Discard draft?', message: 'Your unsaved changes will be lost.', confirmText: 'Discard', danger: true }))) return;
      const src = d.sourceId;
      Store.clearDraft();
      const rec = src ? Store.getQuiz(src) : null;
      d = rec ? fromQuiz(rec.quiz, src) : fresh();
      runValidation();
      render();
    }

    /* ---- outline ---- */
    function renderSide() {
      if (!sideEl) return;
      const qs = d.quiz.questions;
      const navItem = (key, ic, label, errCount) => h('button', {
        class: 'studio-nav-item' + (d.sel === key ? ' is-active' : ''), type: 'button', 'aria-current': d.sel === key ? 'true' : null,
        onclick: () => select(key),
      }, icon(ic), h('span', { class: 'grow' }, label), errCount ? badge(String(errCount), 'danger') : null);
      const list = h('ul', { class: 'q-list', 'aria-label': 'Questions (drag to reorder)' });
      qs.forEach((q, i) => {
        const errs = questionErrorCount(i);
        const li = h('li', {
          class: 'q-item' + (d.sel === i ? ' is-active' : '') + (errs ? ' has-error' : ''), draggable: 'true', dataset: { index: String(i) },
          tabindex: '0', role: 'button', 'aria-label': `Question ${i + 1}: ${q.question || 'untitled'}${errs ? `, ${plural(errs, 'problem')}` : ''}`,
        },
        h('span', { class: 'q-grip', title: 'Drag to reorder' }, icon('grip')),
        h('span', { class: 'q-num' }, String(i + 1)),
        h('span', { style: 'min-width:0' }, h('div', { class: 'q-snippet' }, q.question ? q.question : h('span', { class: 'faint' }, 'Untitled question')), h('div', { class: 'q-type' }, Schema.TYPES[q.type])));
        list.append(li);
      });
      list.addEventListener('click', (e) => { const li = e.target.closest('.q-item'); if (li) select(Number(li.dataset.index)); });
      list.addEventListener('keydown', (e) => {
        const li = e.target.closest('.q-item');
        if (!li) return;
        const i = Number(li.dataset.index);
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); }
        if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); move(i, e.key === 'ArrowUp' ? -1 : 1, true); }
      });
      list.addEventListener('dragstart', (e) => {
        const li = e.target.closest('.q-item');
        if (!li) return;
        dragFrom = Number(li.dataset.index);
        li.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(dragFrom));
      });
      list.addEventListener('dragend', () => { dragFrom = null; list.querySelectorAll('.is-dragging, .drag-over').forEach((el) => el.classList.remove('is-dragging', 'drag-over')); });
      list.addEventListener('dragover', (e) => {
        if (dragFrom == null) return;
        e.preventDefault();
        e.stopPropagation();
        list.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
        const li = e.target.closest('.q-item');
        if (li) li.classList.add('drag-over');
      });
      list.addEventListener('drop', (e) => {
        if (dragFrom == null) return;
        e.preventDefault();
        e.stopPropagation();
        const li = e.target.closest('.q-item');
        if (!li) return;
        const to = Number(li.dataset.index);
        const from = dragFrom;
        dragFrom = null;
        if (from === to) return;
        const selected = typeof d.sel === 'number' ? d.quiz.questions[d.sel] : null;
        const [q] = d.quiz.questions.splice(from, 1);
        d.quiz.questions.splice(to, 0, q);
        if (selected) d.sel = d.quiz.questions.indexOf(selected);
        afterStructure();
      });

      const typeSel = h('select', { class: 'select select-sm', 'aria-label': 'New question type' }, Object.entries(Schema.TYPES).map(([k, v]) => h('option', { value: k }, v)));
      const detailsErr = detailErrors().length;
      const settingsErr = errorsFor('settings').length;
      sideEl.replaceChildren(
        h('div', { class: 'card-header' }, h('h2', { class: 'card-title', style: 'font-size:16px' }, 'Quiz outline'),
          issues.errors.length ? badge(plural(issues.errors.length, 'problem'), 'danger') : badge('Valid', 'success', 'check')),
        h('div', { class: 'card-body' },
          navItem('details', 'file', 'Quiz details', detailsErr),
          navItem('settings', 'sliders', 'Quiz settings', settingsErr),
          h('div', { class: 'studio-section-label' }, h('span', null, `Questions (${qs.length})`)),
          list,
          h('div', { class: 'add-question' }, typeSel, btn('Add', { size: 'sm', kind: 'primary', ic: 'plus', onClick: () => addQuestion(typeSel.value) }))));
    }

    function select(key) {
      d.sel = key;
      preview = { response: undefined, checked: false, qid: null };
      saveDraftSoon();
      renderSide();
      renderMain();
      if (window.innerWidth < 980 && mainEl) mainEl.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    function afterStructure() {
      markDirty();
      runValidation();
      renderSide();
      renderMain();
    }
    function addQuestion(type) {
      const q = blankQuestion(type, d.quiz.questions);
      const at = typeof d.sel === 'number' ? d.sel + 1 : d.quiz.questions.length;
      d.quiz.questions.splice(at, 0, q);
      d.sel = at;
      afterStructure();
      const t = mainEl.querySelector('[data-fkey="q-text"]');
      if (t) t.focus();
    }
    function move(i, delta, focusList) {
      const j = i + delta;
      const qs = d.quiz.questions;
      if (j < 0 || j >= qs.length) return;
      [qs[i], qs[j]] = [qs[j], qs[i]];
      d.sel = j;
      afterStructure();
      if (focusList) { const li = sideEl.querySelector(`.q-item[data-index="${j}"]`); if (li) li.focus(); }
    }
    function duplicate(i) {
      const copy = clone(d.quiz.questions[i]);
      copy.id = nextQid(d.quiz.questions);
      d.quiz.questions.splice(i + 1, 0, copy);
      d.sel = i + 1;
      afterStructure();
      Toast.show(`Duplicated question ${i + 1}.`, 'success', 2000);
    }
    async function remove(i) {
      const q = d.quiz.questions[i];
      if (d.quiz.questions.length === 1) { Toast.show('A quiz needs at least one question.', 'warning'); return; }
      if (q.question.trim() && !(await Dialog.confirm({ title: 'Delete question?', message: `“${truncate(q.question, 120)}” will be removed from this quiz.`, confirmText: 'Delete question', danger: true }))) return;
      d.quiz.questions.splice(i, 1);
      d.sel = Math.min(i, d.quiz.questions.length - 1);
      afterStructure();
    }

    /* ---- editors ---- */
    function renderMain() {
      if (!mainEl) return;
      keepFocus(mainEl, () => {
        if (d.sel === 'details') mainEl.replaceChildren(detailsEditor());
        else if (d.sel === 'settings') mainEl.replaceChildren(settingsEditor());
        else mainEl.replaceChildren(questionEditor(d.sel));
      });
    }
    function renderIssuesInline() {
      if (!mainEl) return;
      const slot = mainEl.querySelector('[data-issues]');
      if (!slot) return;
      const prefix = slot.dataset.issues;
      const list = prefix === 'details' ? detailErrors() : errorsFor(prefix);
      slot.replaceChildren(...(list.length ? [notice('danger', 'alert', h('strong', null, `${plural(list.length, 'problem')} to fix before saving`),
        h('ul', { class: 'issue-list' }, list.slice(0, 12).map((e) => h('li', null, h('span', { class: 'issue-path' }, e.path.replace(/^questions\[\d+\]\.?/, '') || 'question'), ' ', e.msg))))] : []));
    }
    const issuesSlot = (prefix) => {
      const el = h('div', { 'data-issues': prefix });
      setTimeout(renderIssuesInline, 0);
      return el;
    };
    function field(label, control, help) {
      const id = control.id || uid('f');
      control.id = id;
      return h('div', { class: 'field' }, h('label', { for: id }, label), control, help ? h('span', { class: 'field-help' }, help) : null);
    }
    function textInput(get, set, attrs = {}, multiline = false) {
      const el = multiline
        ? h('textarea', { class: 'textarea', ...attrs }, get() || '')
        : h('input', { class: 'input', type: 'text', value: get() || '', ...attrs });
      el.addEventListener('input', () => { set(el.value); markDirty(); });
      return el;
    }

    function detailsEditor() {
      const z = d.quiz;
      const idHelp = h('span', { class: 'field-help' });
      const idInput = h('input', { class: 'input mono', type: 'text', value: z.id || '', placeholder: slugify(z.title || 'untitled-quiz'), maxlength: 100, 'data-fkey': 'd-id', spellcheck: 'false' });
      const updateIdHelp = () => {
        idHelp.textContent = z.id ? (d.sourceId && z.id !== d.sourceId ? `Saving will move this quiz from “${d.sourceId}” to the new ID.` : 'Used to detect duplicates when importing. Letters, numbers, “.”, “_” and “-”.')
          : `Will be “${slugify(z.title || 'untitled-quiz')}” (from the title) unless you set one.`;
      };
      updateIdHelp();
      idInput.addEventListener('input', () => { z.id = idInput.value.trim(); d.idTouched = !!z.id; updateIdHelp(); markDirty(); });
      const title = textInput(() => z.title, (v) => {
        z.title = v;
        if (!d.idTouched && !d.sourceId) { z.id = ''; idInput.placeholder = slugify(v || 'untitled-quiz'); }
        updateIdHelp();
        renderSide();
      }, { maxlength: 200, placeholder: 'e.g. Chemistry Fundamentals', 'data-fkey': 'd-title' });
      const diff = h('select', { class: 'select', value: z.difficulty || '', 'data-fkey': 'd-diff' }, h('option', { value: '' }, 'Not set'), Schema.DIFFICULTIES.map((x) => h('option', { value: x }, x)));
      diff.addEventListener('change', () => { z.difficulty = diff.value; markDirty(); });
      const tags = h('input', { class: 'input', type: 'text', value: (z.tags || []).join(', '), placeholder: 'periodic table, elements', 'data-fkey': 'd-tags' });
      tags.addEventListener('input', () => { z.tags = tags.value.split(',').map((t) => t.trim()).filter(Boolean); markDirty(); });
      const version = h('input', { class: 'input', type: 'number', min: 1, step: 1, value: z.version ?? 1, 'data-fkey': 'd-version' });
      version.addEventListener('input', () => { z.version = version.value === '' ? undefined : Number(version.value); markDirty(); });
      return card({
        title: 'Quiz details',
        body: h('div', { class: 'stack' },
          issuesSlot('details'),
          field('Title', title),
          field('Description', textInput(() => z.description, (v) => { z.description = v; }, { maxlength: 2000, placeholder: 'What does this quiz cover?', 'data-fkey': 'd-desc' }, true)),
          h('div', { class: 'field-row' },
            field('Category', textInput(() => z.category, (v) => { z.category = v; }, { maxlength: 80, placeholder: 'e.g. Science', 'data-fkey': 'd-cat' })),
            field('Subject', textInput(() => z.subject, (v) => { z.subject = v; }, { maxlength: 80, placeholder: 'e.g. Chemistry', 'data-fkey': 'd-subj' })),
            field('Difficulty', diff)),
          field('Tags', tags, 'Separate tags with commas.'),
          h('div', { class: 'field-row' },
            field('Author', textInput(() => z.author, (v) => { z.author = v; }, { maxlength: 120, 'data-fkey': 'd-author' })),
            field('Version', version),
            h('div', { class: 'field' }, h('label', { for: 'd-id' }, 'Quiz ID'), Object.assign(idInput, { id: 'd-id' }), idHelp))),
      });
    }

    function settingsEditor() {
      const st = d.quiz.settings;
      const groups = Schema.GROUPS.map(([g, label]) => h('div', { class: 'settings-group' }, h('h3', null, label),
        Object.entries(Schema.SETTINGS).filter(([, spec]) => spec.group === g).map(([k, spec]) => {
          let control;
          const errs = errorsFor(`settings.${k}`);
          if (spec.type === 'boolean') {
            control = switchInput({ checked: st[k] === true, id: `set-${k}`, onChange: (v) => { st[k] = v; markDirty(); if (k === 'timed' || k === 'reviewAfterQuestion') renderMain(); } });
          } else {
            const inp = h('input', {
              class: 'input' + (errs.length ? ' is-invalid' : ''), type: 'number', min: spec.min, max: spec.max, step: spec.type === 'integer' ? 1 : 'any',
              value: st[k] ?? '', placeholder: spec.nullable ? 'None' : String(spec.def), 'aria-label': spec.label, 'data-fkey': `set-${k}`,
              disabled: (k === 'timeLimit' || k === 'questionTimeLimit') && !st.timed,
            });
            const hint = h('div', { class: 'field-help' }, spec.unit === 's' && st[k] ? `= ${fmtDuration(st[k])}` : '');
            inp.addEventListener('input', () => {
              const v = inp.value === '' ? (spec.nullable ? null : spec.def) : Number(inp.value);
              st[k] = v;
              hint.textContent = spec.unit === 's' && v ? `= ${fmtDuration(v)}` : '';
              markDirty();
            });
            control = h('div', null, inp, hint);
          }
          const disabledNote = k === 'allowRetry' && !st.reviewAfterQuestion ? ' (turn on review after each question to use this)' : '';
          return h('div', { class: 'setting-line' },
            h('div', { class: 'setting-text' }, h('label', { class: 'setting-name', for: spec.type === 'boolean' ? `set-${k}` : null }, spec.label),
              h('div', { class: 'setting-desc' }, spec.desc + disabledNote), h('div', { class: 'setting-key' }, k),
              errs.map((e) => h('div', { class: 'field-error' }, e.msg))),
            control);
        })));
      return card({
        title: 'Quiz settings',
        body: h('div', null, issuesSlot('settings'),
          h('p', { class: 'muted', style: 'margin-bottom:16px' }, 'These are saved inside the quiz file, so they travel with it. They control how the quiz behaves for anyone who imports it.'),
          groups),
      });
    }

    function changeType(q, type) {
      if (q.type === type) return;
      const keep = stashes.get(q) || {};
      for (const k of ['options', 'correctAnswers', 'correctAnswer', 'acceptedAnswers', 'caseSensitive']) if (has(q, k)) { keep[k] = q[k]; delete q[k]; }
      const wasChoice = q.type === 'single_choice' || q.type === 'multiple_select';
      stashes.set(q, keep);
      q.type = type;
      if (type === 'single_choice' || type === 'multiple_select') {
        q.options = keep.options || defaultOptions();
        let ca = (keep.correctAnswers || []).filter((id) => q.options.some((o) => o.id === id));
        if (type === 'single_choice') ca = ca.slice(0, 1);
        q.correctAnswers = ca;
      } else if (type === 'true_false') q.correctAnswer = typeof keep.correctAnswer === 'boolean' ? keep.correctAnswer : true;
      else { q.acceptedAnswers = keep.acceptedAnswers || ['']; q.caseSensitive = keep.caseSensitive || false; }
      if (wasChoice && type !== 'single_choice' && type !== 'multiple_select' && keep.options && keep.options.some((o) => o.text)) {
        Toast.show('Answer options are kept while you edit — switch back to restore them.', 'info', 3000);
      }
      preview = { response: undefined, checked: false, qid: null };
    }

    function questionEditor(i) {
      const q = d.quiz.questions[i];
      const n = d.quiz.questions.length;
      const typeSel = h('select', { class: 'select', value: q.type, 'data-fkey': 'q-type' }, Object.entries(Schema.TYPES).map(([k, v]) => h('option', { value: k }, v)));
      typeSel.addEventListener('change', () => { changeType(q, typeSel.value); afterStructure(); });
      const qText = textInput(() => q.question, (v) => { q.question = v; refreshAfterEdit(i); }, { maxlength: 5000, placeholder: 'Write the question…', 'data-fkey': 'q-text', rows: 3 }, true);
      const points = h('input', { class: 'input', type: 'number', min: 0.5, max: 1000, step: 'any', value: q.points ?? 1, 'data-fkey': 'q-points' });
      points.addEventListener('input', () => { q.points = points.value === '' ? 1 : Number(points.value); markDirty(); });
      const qid = h('input', { class: 'input mono', type: 'text', value: q.id, maxlength: 100, spellcheck: 'false', 'data-fkey': 'q-id' });
      qid.addEventListener('input', () => { q.id = qid.value.trim(); markDirty(); });

      let answers;
      if (q.type === 'single_choice' || q.type === 'multiple_select') answers = optionsEditor(q, i);
      else if (q.type === 'true_false') {
        const name = uid('tf');
        answers = h('div', { class: 'field' }, h('span', { class: 'field-label' }, 'Correct answer'),
          h('div', { class: 'row' }, [true, false].map((v) => {
            const r = h('input', { type: 'radio', name, checked: q.correctAnswer === v, 'data-fkey': `tf-${v}` });
            r.addEventListener('change', () => { q.correctAnswer = v; refreshAfterEdit(i); });
            return h('label', { class: 'check' }, r, v ? 'True' : 'False');
          })));
      } else answers = acceptedEditor(q, i);

      const editor = card({
        title: `Question ${i + 1}`,
        actions: [h('div', { class: 'editor-toolbar' },
          btn('', { size: 'sm', ic: 'up', title: 'Move up', disabled: i === 0, onClick: () => move(i, -1) }),
          btn('', { size: 'sm', ic: 'down', title: 'Move down', disabled: i === n - 1, onClick: () => move(i, 1) }),
          btn('', { size: 'sm', ic: 'copy', title: 'Duplicate question', onClick: () => duplicate(i) }),
          btn('', { size: 'sm', ic: 'trash', title: 'Delete question', kind: 'danger', disabled: n === 1, onClick: () => remove(i) }))],
        body: h('div', { class: 'stack' },
          issuesSlot(`questions[${i}]`),
          h('div', { class: 'field-row' }, field('Question type', typeSel), field('Points', points)),
          field('Question', qText),
          answers,
          field('Hint (optional)', textInput(() => q.hint, (v) => { q.hint = v; refreshAfterEdit(i); }, { maxlength: 5000, placeholder: 'A nudge in the right direction', rows: 2, 'data-fkey': 'q-hint' }, true),
            d.quiz.settings.showHints ? null : 'Hints are turned off in this quiz’s settings.'),
          field('Explanation (optional)', textInput(() => q.explanation, (v) => { q.explanation = v; refreshAfterEdit(i); }, { maxlength: 5000, placeholder: 'Why the answer is correct', rows: 3, 'data-fkey': 'q-expl' }, true)),
          field('Question ID', qid, 'Must be unique within the quiz. Changing it resets saved progress for this question.')),
      });
      previewEl = h('div');
      renderPreview();
      return h('div', { class: 'editor-grid' }, editor, card({ title: 'Live preview', body: previewEl }));
    }

    function refreshAfterEdit(i) {
      markDirty();
      renderPreview();
      const li = sideEl && sideEl.querySelector(`.q-item[data-index="${i}"] .q-snippet`);
      const q = d.quiz.questions[i];
      if (li) li.replaceChildren(q.question ? q.question : h('span', { class: 'faint' }, 'Untitled question'));
    }

    function optionsEditor(q, i) {
      const multi = q.type === 'multiple_select';
      const wrap = h('div', { class: 'option-editor' });
      const name = uid('ca');
      q.options.forEach((o, j) => {
        const correct = q.correctAnswers.includes(o.id);
        const mark = h('input', { type: multi ? 'checkbox' : 'radio', name, checked: correct, 'aria-label': `Option ${String.fromCharCode(65 + j)} is correct`, 'data-fkey': `ca-${j}` });
        mark.addEventListener('change', () => {
          if (multi) q.correctAnswers = mark.checked ? [...new Set([...q.correctAnswers, o.id])] : q.correctAnswers.filter((x) => x !== o.id);
          else q.correctAnswers = [o.id];
          markDirty();
          renderMain();
        });
        const text = h('input', { class: 'input', type: 'text', value: o.text, maxlength: 1000, placeholder: `Option ${String.fromCharCode(65 + j)}`, 'aria-label': `Option ${String.fromCharCode(65 + j)} text`, 'data-fkey': `opt-text-${j}` });
        text.addEventListener('input', () => { o.text = text.value; refreshAfterEdit(i); });
        text.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (j === q.options.length - 1 && q.options.length < 26) addOption(q); else { const nx = wrap.querySelector(`[data-fkey="opt-text-${j + 1}"]`); if (nx) nx.focus(); } } });
        wrap.append(h('div', { class: 'option-row' },
          h('label', { class: 'correct-toggle', title: 'Mark as correct' }, mark, h('span', { class: 'hide-mobile' }, 'Correct')),
          h('span', { class: 'option-letter' }, String.fromCharCode(65 + j)),
          text,
          h('span', { class: 'row-actions' },
            btn('', { size: 'sm', kind: 'ghost', ic: 'up', title: 'Move option up', disabled: j === 0, onClick: () => { [q.options[j - 1], q.options[j]] = [q.options[j], q.options[j - 1]]; markDirty(); renderMain(); } }),
            btn('', { size: 'sm', kind: 'ghost', ic: 'down', title: 'Move option down', disabled: j === q.options.length - 1, onClick: () => { [q.options[j + 1], q.options[j]] = [q.options[j], q.options[j + 1]]; markDirty(); renderMain(); } }),
            btn('', { size: 'sm', kind: 'ghost', ic: 'x', title: 'Remove option', disabled: q.options.length <= 2, onClick: () => { q.options.splice(j, 1); q.correctAnswers = q.correctAnswers.filter((x) => x !== o.id); markDirty(); renderMain(); } }))));
      });
      return h('div', { class: 'field' },
        h('span', { class: 'field-label' }, multi ? 'Answer options — tick every correct answer' : 'Answer options — choose the correct answer'),
        wrap,
        h('div', null, btn('Add option', { size: 'sm', ic: 'plus', disabled: q.options.length >= 26, onClick: () => addOption(q) })));
    }
    function addOption(q) {
      q.options.push({ id: nextOptId(q.options), text: '' });
      markDirty();
      renderMain();
      const last = mainEl.querySelector(`[data-fkey="opt-text-${q.options.length - 1}"]`);
      if (last) last.focus();
    }

    function acceptedEditor(q, i) {
      const wrap = h('div', { class: 'option-editor' });
      q.acceptedAnswers.forEach((a, j) => {
        const inp = h('input', { class: 'input', type: 'text', value: a, maxlength: 500, placeholder: j === 0 ? 'Accepted answer' : 'Another accepted answer', 'aria-label': `Accepted answer ${j + 1}`, 'data-fkey': `acc-${j}` });
        inp.addEventListener('input', () => { q.acceptedAnswers[j] = inp.value; refreshAfterEdit(i); });
        wrap.append(h('div', { class: 'accepted-row' }, inp,
          btn('', { size: 'sm', kind: 'ghost', ic: 'x', title: 'Remove accepted answer', disabled: q.acceptedAnswers.length <= 1, onClick: () => { q.acceptedAnswers.splice(j, 1); markDirty(); renderMain(); } })));
      });
      return h('div', { class: 'field' },
        h('span', { class: 'field-label' }, 'Accepted answers'),
        h('span', { class: 'field-help' }, 'Any of these counts as correct. Extra spaces are ignored.'),
        wrap,
        h('div', { class: 'row' },
          btn('Add accepted answer', { size: 'sm', ic: 'plus', onClick: () => { q.acceptedAnswers.push(''); markDirty(); renderMain(); const el = mainEl.querySelector(`[data-fkey="acc-${q.acceptedAnswers.length - 1}"]`); if (el) el.focus(); } }),
          switchInput({ checked: !!q.caseSensitive, onChange: (v) => { q.caseSensitive = v; refreshAfterEdit(i); }, label: 'Case-sensitive' })));
    }

    function renderPreview() {
      if (!previewEl || typeof d.sel !== 'number') return;
      const q = d.quiz.questions[d.sel];
      if (!q) return;
      if (preview.qid !== q.id) preview = { response: undefined, checked: false, qid: q.id };
      const st = Schema.effectiveSettings(d.quiz.settings, {});
      const result = preview.checked ? Grader.grade(q, preview.response, st) : null;
      const labelId = 'pv-text';
      previewEl.replaceChildren(h('div', { class: 'preview-frame' },
        h('div', { class: 'preview-label' }, h('span', null, `Question ${d.sel + 1} · ${Schema.TYPES[q.type]}`), q.points && q.points !== 1 ? badge(plural(q.points, 'point'), 'outline') : null),
        h('p', { class: 'q-text', id: labelId, style: 'font-size:18px' }, q.question || h('span', { class: 'faint' }, 'Your question will appear here.')),
        h('p', { class: 'q-instructions' }, Schema.TYPE_HELP[q.type]),
        AnswerArea.render(q, {
          response: preview.response, locked: false, showResult: !!result, revealCorrect: true, status: result && result.status, labelId,
          onChange: (v, soft) => { preview.response = v; preview.checked = false; if (!soft) renderPreview(); else { const fbEl = previewEl.querySelector('.feedback'); if (fbEl) fbEl.remove(); } },
        }),
        st.showHints && q.hint && q.hint.trim() ? h('div', { class: 'hint-box' }, h('div', { class: 'hint-text' }, icon('bulb'), h('span', null, h('strong', null, 'Hint: '), q.hint))) : null,
        result ? AnswerArea.feedback(q, result, { ...st, showCorrectAnswer: true, showExplanation: true }) : null,
        h('div', { class: 'row mt-2' },
          btn('Check answer', { size: 'sm', ic: 'check', disabled: !Grader.isAnswered(q, preview.response), onClick: () => { preview.checked = true; renderPreview(); } }),
          btn('Reset', { size: 'sm', kind: 'ghost', onClick: () => { preview = { response: undefined, checked: false, qid: q.id }; renderPreview(); } }))),
      h('p', { class: 'muted small mt-1' }, 'Rendered by the same engine learners use. Use “Save & test” to try the whole quiz with its settings.'));
    }

    /* ---- save / export ---- */
    function showErrors(res) {
      const goTo = (path) => {
        const m = /^questions\[(\d+)\]/.exec(path);
        select(m ? Number(m[1]) : path.startsWith('settings') ? 'settings' : 'details');
      };
      const dlg = Dialog.show({
        title: `Fix ${plural(res.errors.length, 'problem')} first`,
        body: h('div', { class: 'stack' },
          h('p', null, 'The quiz can’t be saved or exported until these are fixed:'),
          h('ul', { class: 'issue-list is-errors' }, res.errors.slice(0, 40).map((e) => h('li', null,
            h('button', { class: 'issue-link', type: 'button', onclick: () => { dlg.close(); goTo(e.path); } }, h('span', { class: 'issue-path' }, e.path), ' ', e.msg))))),
        footer: [btn('OK', { kind: 'primary', onClick: () => dlg.close() })],
      });
    }
    function uniqueId(base, exclude) {
      let id = base, k = 2;
      while (Store.getQuiz(id) && id !== exclude) id = `${base}-${k++}`;
      return id;
    }
    async function save(andTest) {
      const quiz = buildQuiz();
      if (!d.quiz.id && !d.sourceId) quiz.id = uniqueId(quiz.id, null);
      const res = Schema.validate(quiz);
      issues = res;
      renderSide();
      renderIssuesInline();
      if (res.errors.length) { showErrors(res); return; }
      const existing = Store.getQuiz(quiz.id);
      if (existing && quiz.id !== d.sourceId) {
        const choice = await Dialog.choose({
          title: 'Quiz ID already in use',
          message: `“${existing.quiz.title}” in your library already uses the ID “${quiz.id}”.`,
          choices: [{ label: 'Replace that quiz', value: 'replace', kind: 'danger' }, { label: 'Save with a new ID', value: 'new', kind: 'primary' }],
        });
        if (!choice) return;
        if (choice === 'new') quiz.id = uniqueId(quiz.id, null);
        else Store.clearProgress(quiz.id);
      }
      const final = Schema.validate(quiz).quiz;
      if (!Store.putQuiz(final, { source: 'studio' })) return;
      if (d.sourceId && d.sourceId !== final.id) Store.deleteQuiz(d.sourceId);
      const fresh = fromQuiz(final, final.id);
      fresh.sel = d.sel;
      d = fresh;
      Store.clearDraft();
      runValidation();
      Toast.show(res.warnings.length ? `Saved “${truncate(final.title, 50)}” with ${plural(res.warnings.length, 'warning')}.` : `Saved “${truncate(final.title, 50)}” to your library.`, 'success');
      if (andTest) { Router.go(`#/quiz/${encodeURIComponent(final.id)}`); return; }
      if (location.hash !== `#/studio/edit/${encodeURIComponent(final.id)}`) Router.go(`#/studio/edit/${encodeURIComponent(final.id)}`, true);
      else render();
    }
    function exportJSON() {
      const quiz = buildQuiz();
      const res = Schema.validate(quiz);
      issues = res;
      renderSide();
      renderIssuesInline();
      if (res.errors.length) { showErrors(res); return; }
      downloadJSON(`${quiz.id}.json`, quiz);
      Toast.show(`Exported ${quiz.id}.json`, 'success');
    }

    return { mount, isDirty: () => !!(d && d.dirty) };
  })();

  /* ------------------------------------------------------------------------
     Router
     ------------------------------------------------------------------------ */
  const Router = (() => {
    let current = null;
    let replacing = false;
    const routes = [
      [/^\/?(dashboard)?$/, 'dashboard', (m) => viewDashboard(m), 'Dashboard'],
      [/^\/library$/, 'library', (m) => viewLibrary(m), 'My Quizzes'],
      [/^\/studio$/, 'studio', (m) => Studio.mount(m, null), 'Create Quiz'],
      [/^\/studio\/edit\/(.+)$/, 'studio', (m, id) => Studio.mount(m, id), 'Edit Quiz'],
      [/^\/quiz\/(.+)$/, 'library', (m, id) => viewIntro(m, id), 'Quiz'],
      [/^\/play\/(.+)$/, 'library', (m, id) => Player.mount(m, id), 'Taking quiz'],
      [/^\/results\/(.+)$/, 'library', (m, id) => viewResults(m, id), 'Results'],
      [/^\/analytics$/, 'analytics', (m) => viewAnalytics(m), 'Analytics'],
      [/^\/settings$/, 'settings', (m) => viewSettings(m), 'Settings'],
      [/^\/docs$/, 'docs', (m) => viewDocs(m), 'Docs'],
    ];
    function render() {
      const main = document.getElementById('main');
      Dialog.closeAll();
      if (current && current.unmount) {
        try { current.unmount(); } catch (e) { console.error(e); }
      }
      current = null;
      main.replaceChildren();
      const path = location.hash.replace(/^#/, '') || '/dashboard';
      let navKey = null, title = 'Not found';
      let matched = false;
      for (const [re, key, fn, t] of routes) {
        const m = re.exec(path);
        if (!m) continue;
        matched = true;
        navKey = key;
        title = t;
        let arg = m[1];
        try { arg = arg !== undefined ? decodeURIComponent(arg) : arg; } catch (e) { /* keep raw */ }
        try {
          current = fn(main, arg) || null;
        } catch (e) {
          console.error(e);
          main.replaceChildren();
          notFound(main, 'Something went wrong', `This page couldn’t be displayed: ${e.message}`);
        }
        break;
      }
      if (!matched) notFound(main, 'Page not found', 'That address doesn’t match any page in Astrolabe.');
      document.querySelectorAll('[data-nav]').forEach((a) => {
        const on = a.dataset.nav === navKey;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      document.title = `${title} · Astrolabe`;
      if (!replacing) window.scrollTo(0, 0);
      replacing = false;
    }
    function go(hash, replace = false) {
      if (location.hash === hash) { render(); return; }
      if (replace) { replacing = true; location.replace(hash); } else location.hash = hash;
    }
    function refresh() {
      const y = window.scrollY;
      replacing = true;
      render();
      window.scrollTo(0, y);
    }
    return { render, go, refresh };
  })();

  /* ------------------------------------------------------------------------
     Global drag-and-drop import
     ------------------------------------------------------------------------ */
  function setupDropImport() {
    const overlay = document.getElementById('drop-overlay');
    let depth = 0;
    const hasFiles = (e) => e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files');
    window.addEventListener('dragenter', (e) => {
      if (!hasFiles(e) || Dialog.isOpen()) return;
      depth++;
      overlay.hidden = false;
    });
    window.addEventListener('dragleave', (e) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) overlay.hidden = true;
    });
    window.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
    window.addEventListener('drop', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      overlay.hidden = true;
      if (Dialog.isOpen()) return;
      const files = [...e.dataTransfer.files];
      if (files.length) Importer.open({ files });
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  function boot() {
    document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = ICONS[el.dataset.icon] || ''; });
    Theme.apply(Store.getPrefs().theme);
    setupDropImport();
    window.addEventListener('hashchange', () => Router.render());
    window.addEventListener('storage', (e) => {
      if (e.key && e.key.startsWith('astrolabe:')) Toast.show('Astrolabe data changed in another tab. Reload to see the latest.', 'info', 6000);
    });
    Router.render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

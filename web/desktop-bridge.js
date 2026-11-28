// Swapsmith desktop (Tauri): gives the page the same window.swapsmithDesktop the Electron version has,
// calling the Rust commands in src-tauri/src/main.rs. Only these calls, and only inside the game folders you pick.
(() => {
  const T = window.__TAURI__;
  if (!T || !T.core) return;
  // errors come back as {error, code}; turn them into thrown errors the page can show
  const call = async (cmd, args) => {
    try {
      return await T.core.invoke(cmd, args || {});
    } catch (r) {
      const e = new Error((r && r.error) || String(r));
      if (r && r.code) e.code = r.code;
      if (r && r.kind) e.kind = r.kind;
      throw e;
    }
  };
  // binary files (macro .dat files, zips) cross as base64
  const toB64 = u8 => {
    let s = '';
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const fromB64 = t => {
    const s = atob(t),
      u8 = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i);
    return u8;
  };
  const pack = d =>
    typeof d === 'string' ? { text: d } : { b64: toB64(d instanceof Uint8Array ? d : new Uint8Array(d)) };
  window.swapsmithDesktop = {
    version: '1.0.0-tauri',
    useServer: name => call('ss_server', { name: String(name || '') }),
    folders: () => call('ss_folders'),
    setFolder: (kind, p) => call('ss_set_folder', { kind, p: p || null }),
    pickFolder: kind => call('ss_pick_folder', { kind }),
    list: (place, rel) => call('ss_list', { place, rel: rel || '' }),
    readText: (place, rel) => call('ss_read', { place, rel: rel || '', text: true }),
    readBytes: async (place, rel) => fromB64(await call('ss_read', { place, rel: rel || '', text: false })),
    write: (place, rel, data, opts) =>
      call('ss_write', { place, rel: rel || '', data: pack(data), needDir: !!(opts && opts.needDir) }),
    show: (place, rel) => call('ss_show', { place, rel: rel || '' }),
    retire: (place, rel) => call('ss_retire', { place, rel: rel || '' }),
    saveAs: (filename, data) => call('ss_save_as', { filename, data: pack(data) })
  };
  // web links open in your normal browser
  document.addEventListener(
    'click',
    e => {
      const a = e.target && e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      const h = a.getAttribute('href') || '';
      if (/^https?:\/\//i.test(h)) {
        e.preventDefault();
        call('ss_open_url', { url: h }).catch(() => {});
      }
    },
    true
  );
})();

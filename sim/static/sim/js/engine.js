/*
 * 詐欺シミュ プロトタイプ：仮想環境のエンジン
 * 仮想スマホと仮想パソコンを1つのページの中に作り、シナリオのデータ（js/scenarios/*.js）のとおりに動かす。
 * 検索や荷物照会は端末内で処理する。ID・パスワード・カード番号の欄は、ブラウザの自動入力のように最初から入っている（入力した文字は送らない）。
 */
(function () {
  'use strict';
  const S = (window.SagiSim = window.SagiSim || {});
  S.scenarios = S.scenarios || {};
  S.order = S.order || [];
  S.register = (sc) => { S.scenarios[sc.id] = sc; S.order.push(sc.id); };
  /* アプリのアイコンの絵。カレンダーのように、シナリオの日付で変わるものは関数にしておく */
  S.glyphOf = (vm, a) => (typeof a.glyph === 'function' ? a.glyph(vm) : a.glyph || '');
  /* そよかぜ市の天気。パソコンのタスクバーとスマホの天気アプリで同じものを使う（シナリオの日付と時刻で決める）
     気温は朝5時がいちばん低く、昼の14時がいちばん高い。at(h)：その時の気温 */
  S.weatherNow = (vm) => {
    const sc = vm.sc || {}; const m = /(\d+)月/.exec(sc.date || ''); const dec = !!m && +m[1] === 12;
    const hour = parseInt(sc.clock || '9:41', 10) || 0; const isNight = (h) => h >= 17 || h < 7;
    const hi = dec ? 11 : 17; const lo = dec ? 3 : 8;
    const at = (h) => { const x = (h - 5 + 24) % 24; const f = x <= 9 ? Math.sin((x / 9) * Math.PI / 2) : 1 - Math.sin(((x - 9) / 15) * Math.PI / 2); return Math.round(lo + (hi - lo) * f); };
    return { dec, hour, night: isNight(hour), isNight, hi, lo, at, temp: at(hour), sky: dec ? 'くもり' : '晴れ' };
  };
  /* 写真の置き場所。Django のページでは、読み込む前に window.SagiSim.IMG に static のアドレスを入れる */
  S.IMG = S.IMG || 'img/';

  const PHONE = { w: 360, h: 740 };
  /* パソコンの画面：最大化したブラウザの窓（高さ684）の下に、タスクバー（高さ48）。解説の静止画は、窓だけを描く */
  const PC = { w: 1000, h: 732 }, WIN_H = 684;
  const GAP = 40, LABEL = 32;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  S.esc = esc;
  /* 電話の相手と自由に話すときの上限（サーバーの sim/ai.py と同じ値） */
  S.TALK_MAX_TURNS = 8; S.TALK_MAX_INPUT = 60;
  /* 体験する人（6本とも同じ人。スマホやアプリの持ち主の名前） */
  S.OWNER = { name: '北村 恵子', face: '恵', color: '#e0a03a' };
  const STORY_W = 240; /* ひとりごとの枠を左に置くときの幅 */

  /* URLの「登録ドメイン」（持ち主を表す部分）。ふつうは最後の2つ（rimotte.com）。
     .co.jp や .lg.jp のように2つで1つの終わり方のときは、最後の3つ（hashire-unyu.co.jp） */
  const SUFFIX2 = ['co.jp', 'ne.jp', 'or.jp', 'go.jp', 'ac.jp', 'ed.jp', 'lg.jp', 'gr.jp', 'ad.jp'];
  S.registrable = (host) => { const p = host.split('.'); return p.slice(SUFFIX2.includes(p.slice(-2).join('.')) ? -3 : -2).join('.'); };
  const splitUrl = (url) => { const m = /^https?:\/\/([^/]+)(.*)$/.exec(url || ''); return m ? { host: m[1], path: m[2] } : { host: '', path: '' }; };
  /* アドレスバーには、本物のブラウザと同じく、%E5… のように符号にした日本語を、元の文字に戻して出す（/ ? & = などの記号はそのまま） */
  const shownPath = (p) => { try { return decodeURI(p); } catch (e) { return p; } };

  /* 警告音（音を出すと選んだときだけ）。ボタンを押したときに作る */
  let audio = null;
  S.unlockAudio = () => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { audio = null; } };
  const beep = () => {
    if (!audio) return;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'square'; o.frequency.value = 880; g.gain.value = 0.04;
    o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.25);
  };

  /* 画面のHTML（関数のときは状態を見て作る） */
  const screenHTML = (scr, vm) => (typeof scr.html === 'function' ? scr.html(vm) : scr.html);

  /* ===== アイコン（線の絵。絵文字は使わない） ===== */
  const svg = (d, o = {}) => `<svg class="ic" viewBox="0 0 24 24" width="${o.s || 18}" height="${o.s || 18}" aria-hidden="true" ${o.fill ? 'fill="currentColor" stroke="none"' : `fill="none" stroke="currentColor" stroke-width="${o.w || 1.8}" stroke-linecap="round" stroke-linejoin="round"`}>${d}</svg>`;
  S.svg = svg;
  S.ico = {
    back: svg('<path d="M15 5l-7 7 7 7"/>'), fwd: svg('<path d="M9 5l7 7-7 7"/>'),
    reload: svg('<path d="M19 12a7 7 0 1 1-2-4.9"/><path d="M19 4.5v3.5h-3.5"/>'),
    tune: svg('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>', { s: 16 }),
    star: svg('<path d="M12 4.5l2.3 4.7 5.2.8-3.8 3.6.9 5.1L12 16.3l-4.6 2.4.9-5.1L4.5 10l5.2-.8z"/>', { s: 16, w: 1.6 }),
    x: svg('<path d="M7.5 7.5l9 9M16.5 7.5l-9 9"/>', { s: 14 }), plus: svg('<path d="M12 6v12M6 12h12"/>', { s: 16 }),
    min: svg('<path d="M7 12h10"/>', { s: 14, w: 1.2 }), max: svg('<rect x="7" y="7" width="10" height="10"/>', { s: 14, w: 1.2 }), restore: svg('<path d="M9.5 7.5V7a1 1 0 0 1 1-1h6.5a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-.5"/><rect x="6" y="9.5" width="8.5" height="8.5" rx="1"/>', { s: 14, w: 1.2 }), close: svg('<path d="M7 7l10 10M17 7L7 17"/>', { s: 14, w: 1.2 }),
    search: svg('<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5l4 4"/>'),
    user: svg('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1.3-3.3 4-4.5 7-4.5s5.7 1.2 7 4.5"/>'),
    heart: svg('<path d="M12 19s-6.5-4.1-6.5-9.2A3.7 3.7 0 0 1 12 7.6a3.7 3.7 0 0 1 6.5 2.2C18.5 14.9 12 19 12 19z"/>'),
    bag: svg('<path d="M6 8.5h12l-1 11H7z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>'),
    share: svg('<path d="M12 4v10M8.5 7.5L12 4l3.5 3.5"/><path d="M8 10.5H6.5v9h11v-9H16"/>', { s: 22 }),
    book: svg('<path d="M12 7c-1.5-1.3-4-2-7-2v12c3 0 5.5.7 7 2 1.5-1.3 4-2 7-2V5c-3 0-5.5.7-7 2zM12 7v12"/>', { s: 22 }),
    tabs: svg('<rect x="5" y="5" width="11" height="11" rx="2.5"/><path d="M9 19h7.5a2.5 2.5 0 0 0 2.5-2.5V9"/>', { s: 22 }),
    check: svg('<path d="M5.5 12.5l4 4L18.5 7.5"/>'),
    warn: svg('<path d="M12 4L3 19.5h18z"/><path d="M12 10v4.5M12 17v.4"/>', { w: 2 }),
    speaker: svg('<path d="M4.5 9.5h3.5l4.5-4v13l-4.5-4H4.5z"/><path d="M16 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10"/>'),
    chevron: svg('<path d="M9.5 6l6 6-6 6"/>'),
    info: svg('<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8v.3"/>'),
    menu: svg('<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>'),
    mic: svg('<rect x="9.5" y="4" width="5" height="10" rx="2.5"/><path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3"/>'),
    send: svg('<path d="M12 18.5V6M6.5 11.5L12 6l5.5 5.5"/>', { s: 20, w: 2.4 }),
    lock: svg('<rect x="6" y="10.5" width="12" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
    flash: svg('<path d="M9 3.5h6v4l-2 3v9.5h-2V10.5l-2-3z"/>', { s: 20 }),
    camera: svg('<path d="M4.5 8.5h3l1.5-2h6l1.5 2h3v10h-15z"/><circle cx="12" cy="13" r="3.2"/>', { s: 20 }),
    signal: '<svg class="ic" viewBox="0 0 18 12" width="17" height="11" aria-hidden="true" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg>',
    wifi: '<svg class="ic" viewBox="0 0 16 12" width="15" height="11" aria-hidden="true" fill="currentColor"><path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.3-1.4A10.1 10.1 0 0 0 8 .3 10.1 10.1 0 0 0 .7 3.3L2 4.7a8.1 8.1 0 0 1 6-2.4zm0 3.6c1.4 0 2.6.5 3.6 1.4l1.3-1.4A7 7 0 0 0 8 3.9a7 7 0 0 0-4.9 2l1.3 1.4C5.4 6.4 6.6 5.9 8 5.9zm0 5.8l2.1-2.2a3 3 0 0 0-4.2 0z"/></svg>',
    plane: '<svg class="ic" viewBox="0 0 24 24" width="15" height="15" aria-label="機内モード" role="img" fill="currentColor"><path d="M21 15.6v-1.9l-7.7-4.8V4.3a1.3 1.3 0 0 0-2.6 0V8.9L3 13.7v1.9l7.7-2.4v5l-2 1.5v1.4l3.3-1 3.3 1v-1.4l-2-1.5v-5z"/></svg>',
    battery: '<svg class="ic" viewBox="0 0 27 12" width="25" height="11" aria-hidden="true"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="16" height="8" rx="1.8" fill="currentColor"/><path d="M24 4v4c.8-.3 1.5-1 1.5-2S24.8 4.3 24 4z" fill="currentColor" opacity=".45"/></svg>',
  };
  const I = S.ico;

  /* 状態バー（時刻・電波・Wi-Fi・電池） */
  /* f：設定のスイッチ（機内モード on_plane のときは飛行機の印。Wi-Fi を切ったとき off_wifi は、機内モードでなければ「5G」） */
  const sbarHTML = (sc, bar, f = {}) => {
    const st = typeof bar === 'object' ? ` style="background:${bar.bg};color:${bar.fg}"` : '';
    /* ロック画面では、時刻は大きく出すので、左上は通信会社の名前（架空の「そよかぜモバイル」） */
    const left = bar === 'lock' ? '<span class="t carrier">SOYOKAZE</span>' : `<span class="t">${esc(sc.clock || '9:41')}</span>`;
    const ind = (f.on_plane ? I.plane + (f.off_wifi ? '' : I.wifi) : I.signal + (f.off_wifi ? '<span class="g5">5G</span>' : I.wifi)) + I.battery;
    return `<div class="sbar"${st}>${left}<span class="ind">${ind}</span></div>`;
  };
  const barClass = (bar) => (typeof bar === 'string' ? `bar-${bar}` : 'bar-custom');

  /* パソコンのブラウザの枠（タブ・アドレスバー・ブックマーク） */
  const favHTML = (o) => o.fav || `<span class="fav" style="background:${o.favColor || '#80868b'}">${esc(o.favCh || (o.title || o.label || '?').replace(/^[【\[]/, '').trim().charAt(0))}</span>`;
  function bookmarksHTML(sc, inert) {
    const bms = (sc.pc && sc.pc.bookmarks) || [];
    if (!bms.length) return '';
    return `<div class="bm">${bms.map((b, i) => {
      const f = favHTML({ fav: b.fav, favColor: b.color, favCh: b.ch, label: b.label });
      return inert ? `<span class="bmi">${f}${esc(b.label)}</span>` : `<button type="button" class="bmi" data-vm="bm" data-i="${i}">${f}${esc(b.label)}</button>`;
    }).join('')}</div>`;
  }
  /* tabs：開いているタブ（[{ scr, on }]）。書かなければ、いま見ているページのタブ1つ */
  function pcChromeHTML(sc, scr, html, live, tabs) {
    const u = splitUrl(scr.url);
    const b = (attrs, inner, cls) => (live ? `<button type="button" class="${cls}" ${attrs}>${inner}</button>` : `<span class="${cls}">${inner}</span>`);
    const omni = `<span class="tune">${I.tune}</span><span class="host">${esc(u.host)}</span><span class="path">${esc(shownPath(u.path))}</span><span class="star">${I.star}</span>`;
    const tabHTML = (t, i) => {
      const name = esc((t.scr && t.scr.title) || '新しいタブ');
      const head = live && !t.on ? `<button type="button" class="b-tsel" data-vm="tab" data-i="${i}" title="${name}">${favHTML(t.scr || {})}<span class="tt">${name}</span></button>`
        : `${favHTML(t.scr || {})}<span class="tt">${name}</span>`;
      /* tabTip：ヒントで、このタブ自体を光らせる */
      const tip = live && t.scr && t.scr.tabTip ? ` data-tip="${esc(t.scr.tabTip)}"` : t.n ? ` data-n="${t.n}"` : '';
      return `<div class="b-tab${t.on ? ' on' : ''}${tip ? (t.bad && !live ? ' clue' : ' clue good') : ''}"${tip}>${head}${b(`data-vm="close-tab" data-i="${i}" aria-label="タブを閉じる：${name}"`, I.x, 'x')}</div>`;
    };
    return `<div class="b-tabs">
        ${(tabs || [{ scr, on: true }]).map(tabHTML).join('')}
        ${b('data-vm="newtab" aria-label="新しいタブ"', I.plus, 'newtab')}
        <span class="win">${b('data-vm="pc-min" aria-label="最小化" title="最小化"', I.min, 'mn')}<span title="元に戻す（縮小）">${I.restore}</span>${b('data-vm="close-win" aria-label="ブラウザを閉じる" title="閉じる"', I.close, 'cl')}</span></div>
      <div class="b-bar">${b('data-back aria-label="戻る"', I.back, 'nav')}${b('data-vm="forward" aria-label="進む"', I.fwd, 'nav')}${b('data-vm="reload" aria-label="再読み込み"', I.reload, 'nav')}
        ${live ? `<button type="button" class="b-omni" data-vm="url" aria-label="アドレスを確かめる">${omni}</button>` : `<div class="b-omni">${omni}</div>`}
        ${b('data-vm="find" aria-label="ページ内検索"', I.search, 'nav')}</div>
      ${bookmarksHTML(sc, !live)}
      <div class="b-body">${html}</div>`;
  }

  /* ===== パソコンのデスクトップとタスクバー =====
     見本：Microsoft のサポート「Windows でタスク バーをカスタマイズする」（2026年12月6日に見た）。
     左にウィジェット（天気）、真ん中にスタート・検索・タスク ビュー・アプリ、右にシステム トレイ（隠れているアイコン・ネットワーク・音量・バッテリー・時刻と日付・通知）、
     右の端に「デスクトップを表示する」。開いているアプリはアイコンの下に短い線、いま使っているアプリは長い色の線。
     ロゴは架空のもの（スタートは4つの緑の角丸、ブラウザは青い地球）。押せるのは、ブラウザ（開く・最小化・元に戻す）と「デスクトップを表示する」だけ */
  const tg = (d, s = 22, vb = 24) => `<svg viewBox="0 0 ${vb} ${vb}" width="${s}" height="${s}" aria-hidden="true">${d}</svg>`;
  const ln = (d) => `<g fill="none" stroke="#1b1b1b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
  const GLOBE = '<circle cx="12" cy="12" r="9.5" fill="#1a73e8"/><path d="M12 2.5a9.5 9.5 0 0 1 9.2 7.2c-3.6-1.5-6.4-.4-8.4 1.6-2.3 2.3-5.2 3.4-9.9 1.7A9.5 9.5 0 0 1 12 2.5z" fill="#34a6f0"/><path d="M2.5 12h19M12 2.5c2.7 2.6 4 5.8 4 9.5s-1.3 6.9-4 9.5M12 2.5C9.3 5.1 8 8.3 8 12s1.3 6.9 4 9.5" fill="none" stroke="#fff" stroke-width="1.1" opacity=".85"/>';
  const TB = {
    sun: tg('<circle cx="12" cy="12" r="4.6" fill="#ffb900"/><path d="M12 2.8v2.3M12 18.9v2.3M2.8 12h2.3M18.9 12h2.3M5.5 5.5l1.6 1.6M16.9 16.9l1.6 1.6M5.5 18.5l1.6-1.6M16.9 7.1l1.6-1.6" stroke="#ffb900" stroke-width="1.8" stroke-linecap="round"/>', 26),
    cloud: tg('<path d="M7 18.5h10.2a4.2 4.2 0 0 0 .4-8.4 5.8 5.8 0 0 0-11 1.6A3.4 3.4 0 0 0 7 18.5z" fill="#c9d1dc" stroke="#9aa7b8" stroke-width="1"/>', 26),
    moon: tg('<path d="M14.8 3.6a8.6 8.6 0 1 0 5.6 13.1 7 7 0 0 1-5.6-13.1z" fill="#f4cf5d"/><circle cx="19" cy="5.5" r=".9" fill="#f4cf5d"/><circle cx="21" cy="9.5" r=".6" fill="#f4cf5d"/>', 26),
    start: tg('<rect x="3" y="3" width="8.4" height="8.4" rx="2" fill="#2bb3a3"/><rect x="12.6" y="3" width="8.4" height="8.4" rx="2" fill="#24a596"/><rect x="3" y="12.6" width="8.4" height="8.4" rx="2" fill="#1f978a"/><rect x="12.6" y="12.6" width="8.4" height="8.4" rx="2" fill="#1a897e"/>'),
    search: tg(ln('<circle cx="10.5" cy="10.5" r="5.5"/><path d="M14.6 14.6L19.5 19.5"/>'), 16),
    tview: tg('<rect x="8.5" y="4" width="11.5" height="11.5" rx="2" fill="#c8c8c8"/><rect x="4" y="8.5" width="11.5" height="11.5" rx="2" fill="#3b3b3b"/>'),
    folder: tg('<path d="M2.5 6.5A1.5 1.5 0 0 1 4 5h5.2l2 2H20a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18z" fill="#e8a915"/><path d="M2.5 10a1.5 1.5 0 0 1 1.5-1.5h16a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18z" fill="#ffcf48"/>'),
    browser: tg(GLOBE),
    up: tg(ln('<path d="M7.5 14l4.5-4.5 4.5 4.5"/>'), 16),
    wifi: tg(ln('<path d="M3.5 9.6a12 12 0 0 1 17 0M6.4 12.6a7.8 7.8 0 0 1 11.2 0M9.3 15.6a3.6 3.6 0 0 1 5.4 0"/>') + '<circle cx="12" cy="18.7" r="1.2" fill="#1b1b1b"/>', 18),
    vol: tg(ln('<path d="M4 9.5h3l4.5-3.7v12.4L7 14.5H4z"/><path d="M15 9.3a4 4 0 0 1 0 5.4M17.6 6.9a7.4 7.4 0 0 1 0 10.2"/>'), 18),
    mute: tg(ln('<path d="M4 9.5h3l4.5-3.7v12.4L7 14.5H4z"/><path d="M15.5 9.8l4.4 4.4M19.9 9.8l-4.4 4.4"/>'), 18),
    bat: tg(ln('<rect x="2.5" y="7.5" width="17" height="9" rx="2"/><path d="M21.5 10.5v3"/>') + '<rect x="4.5" y="9.5" width="10.5" height="5" rx="1" fill="#1b1b1b"/>', 18),
    bell: tg(ln('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20.3a2.1 2.1 0 0 0 4 0"/>'), 16),
    bin: tg('<path d="M12 15h24l-2.3 25.6a2.6 2.6 0 0 1-2.6 2.4H16.9a2.6 2.6 0 0 1-2.6-2.4z" fill="#e3ebf4" stroke="#8ea3b8"/><rect x="9" y="10" width="30" height="5.2" rx="2" fill="#f2f6fa" stroke="#8ea3b8"/><path d="M20 20v17M24 20v17M28 20v17" stroke="#9fb2c6" stroke-width="1.5"/>', 44, 48),
    link: tg('<g transform="translate(4 4) scale(1.67)">' + GLOBE + '</g><rect x="4" y="30" width="14" height="14" rx="2" fill="#fff" stroke="#9aa5b1"/><path d="M8 40l6-6M9.5 34h4.5v4.5" fill="none" stroke="#1a73e8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>', 44, 48),
  };
  /* 日付は年のない「11月18日 水曜日」から作る（6本とも2026年の曜日と合う） */
  const ymd = (date) => { const m = /(\d+)月(\d+)日/.exec(date || ''); return m ? `2026/${m[1].padStart(2, '0')}/${m[2].padStart(2, '0')}` : ''; };
  function taskbarHTML(vm) {
    const st = vm.state.pc, sc = vm.sc, clock = sc.clock || '9:41';
    const open = !st.closed, active = open && !st.min;
    const wx = S.weatherNow(vm);
    const label = open ? (active ? 'ブラウザ（最小化する）' : 'ブラウザ（表示する）') : 'ブラウザ（開く）';
    return `<div class="pc-task" aria-label="タスク バー">
      <span class="tb-wid">${wx.dec ? TB.cloud : wx.night ? TB.moon : TB.sun}<span><b>${wx.temp}°C</b><small>${wx.sky}</small></span></span>
      <span class="tb-mid"><span class="tb-i" title="スタート">${TB.start}</span><span class="tb-search" title="検索">${TB.search}<span>検索</span></span>
        <span class="tb-i" title="タスク ビュー">${TB.tview}</span><span class="tb-i" title="エクスプローラー">${TB.folder}</span>
        <button type="button" class="tb-i tb-app${open ? ' run' : ''}${active ? ' on' : ''}" data-vm="pc-task" title="ブラウザ" aria-label="${label}">${TB.browser}</button></span>
      <span class="tb-tray"><span class="tb-t" title="隠れているインジケーターを表示します">${TB.up}</span><span class="tb-t tb-qs">${TB.wifi}${vm.opts.sound ? TB.vol : TB.mute}${TB.bat}</span>
        <span class="tb-t tb-clock"><span>${esc(clock)}</span><span>${ymd(sc.date)}</span></span><span class="tb-t">${TB.bell}</span></span>
      ${open ? '<button type="button" class="tb-desk" data-vm="pc-desk" title="デスクトップを表示する" aria-label="デスクトップを表示する"></button>' : '<span class="tb-desk"></span>'}
    </div>`;
  }
  /* デスクトップのアイコン（1回押すと選ぶ。ブラウザは2回続けて押すと開く） */
  const desktopHTML = () => `<div class="pc-desk-icons">
      <button type="button" class="dk-i" data-vm="desk-sel">${TB.bin}<span>ごみ箱</span></button>
      <button type="button" class="dk-i" data-vm="desk-sel" data-dbl="browser">${TB.link}<span>ブラウザ</span></button></div>`;

  /* ===== 静止画として描く（解説の画面で、見抜くポイントの印を重ねて見せる） ===== */
  S.renderStatic = (sc, id, opt = {}) => {
    const scr = sc.screens[id];
    const dummy = { flags: Object.assign({}, opt.flags || {}), sc };
    const html = screenHTML(scr, dummy);
    if (scr.dev === 'phone') {
      const bar = scr.bar || 'light';
      return `<div class="mini" data-w="${PHONE.w}" data-h="${PHONE.h}" data-max="0.82"><div class="mini-in reveal static" inert>
        <div class="phone ${barClass(bar)}">${sbarHTML(sc, bar, dummy.flags)}<div class="pscreen">${html}</div><div class="home-ind"></div></div></div></div>`;
    }
    /* staticTabs：解説の静止画で、ほかに開いていたタブも並べて見せる（画面の名前の並び） */
    /* staticTabN：そのタブに付ける印の番号（緑）。{ n, bad: true } は見抜くポイントの印（赤） */
    const tabs = scr.staticTabs && scr.staticTabs.map((t) => { if (t === id) return { scr, on: true }; const v = (scr.staticTabN || {})[t]; return { scr: sc.screens[t], n: v && v.n ? v.n : v, bad: !!(v && v.bad) }; });
    const body = scr.fullscreen ? `<div class="pc-fs">${html}</div>` : pcChromeHTML(sc, scr, html, false, tabs);
    return `<div class="mini" data-w="${PC.w}" data-h="${WIN_H}" data-max="0.7"><div class="mini-in reveal static" inert><div class="pc-frame">${body}</div></div></div>`;
  };
  /* 静止画を、置いた場所の幅に合わせて縮める */
  S.fitMinis = (root) => {
    root.querySelectorAll('.mini').forEach((m) => {
      const w = +m.dataset.w, h = +m.dataset.h, max = +(m.dataset.max || 0.62);
      const avail = m.parentElement.clientWidth || w;
      const s = Math.min(max, avail / w);
      m.style.width = w * s + 'px'; m.style.height = h * s + 'px';
      m.firstElementChild.style.transform = `scale(${s})`;
      /* 長いページは、いちばん下の印が見えるところまで送る（実在のサイトに合わせると縦に長くなるため） */
      m.querySelectorAll('.mb-page, .b-body').forEach((box) => {
        const clues = box.querySelectorAll('.clue');
        if (!clues.length || box.scrollHeight <= box.clientHeight) return;
        const top = box.getBoundingClientRect().top;
        const low = Math.max(...[...clues].map((c) => (c.getBoundingClientRect().bottom - top) / s + box.scrollTop));
        box.scrollTop = Math.max(0, low + 24 - box.clientHeight);
      });
    });
  };

  /* パソコンのブラウザ：タブごとに履歴を持つ。stack・forward は、いま見ているタブのもの */
  function pcState(start) {
    const pc = { tabs: [{ stack: [start], forward: [] }], cur: 0, fullscreen: false, closed: false, min: false };
    ['stack', 'forward'].forEach((k) => Object.defineProperty(pc, k, {
      get() { return this.tabs[this.cur][k]; }, set(v) { this.tabs[this.cur][k] = v; }, enumerable: true,
    }));
    return pc;
  }

  /* ===== 仮想環境 ===== */
  class VM {
    constructor(root, sc, opts = {}) {
      this.root = root; this.sc = sc; this.opts = opts;
      this.flags = {};
      this.webAccounts = { pc: new Set(), phone: new Set() };
      this.savedRecipe = false;
      this.state = {
        active: sc.first || 'phone',
        phone: { stack: ['lock'], notes: [] },
        pc: pcState(sc.pc.start),
        unseen: { phone: false, pc: false },
        log: [], ended: null, pcZoom: false,
      };
      this.timers = []; this.dead = false;
      this.build();
      if (sc.story) this.think(sc.story.first, true);
      this.renderPhone(); this.renderPC(); this.updateDock();
      this.fit();
      this.enter('pc');
      this.onResize = () => this.fit();
      this.onKey = (e) => this.key(e);
      /* 本物の全画面を、Escキーの長押しなど、ブラウザの操作で終えたとき */
      this.onFs = () => { if (!document.fullscreenElement && this.state.pc.fullscreen && !this.dead) this.exitFullscreen(); };
      document.addEventListener('fullscreenchange', this.onFs);
      window.addEventListener('resize', this.onResize);
      window.addEventListener('keydown', this.onKey);
      window.addEventListener('keyup', this.onKey);
      (sc.events || []).forEach((ev) => this.later(ev.at, () => ev.run(this)));
    }
    destroy() {
      this.dead = true; this.timers.forEach(clearTimeout); this.alarm(false); this.realFs(false);
      document.removeEventListener('fullscreenchange', this.onFs);
      window.removeEventListener('resize', this.onResize);
      window.removeEventListener('keydown', this.onKey);
      window.removeEventListener('keyup', this.onKey);
    }
    later(ms, fn) { const id = setTimeout(() => { if (!this.dead) fn(); }, ms); this.timers.push(id); return id; }

    build() {
      const sc = this.sc;
      this.root.innerHTML = `
      <div class="vm" role="application" aria-label="仮想環境：${esc(sc.no)} ${esc(sc.title)}">
        <div class="vm-band">
          <b class="vm-title">${esc(sc.no)} ${esc(sc.title)}</b>
          <span class="vm-mission">ミッション：${esc(sc.mission)}</span>
          <button type="button" class="vm-btn" data-vm="hint">ヒント</button>
          <button type="button" class="vm-btn quit" data-vm="quit">やめる</button>
        </div>
        <div class="vm-stage">
          ${sc.story ? `<aside class="vm-story" aria-label="${esc(S.OWNER.name)}のひとりごと"><div class="st-head"><span class="st-av" style="background:${S.OWNER.color}" aria-hidden="true">${esc(S.OWNER.face)}</span>
            <span class="st-who"><b>${esc(S.OWNER.name)}</b><small>${esc(sc.date || '')}　${esc(sc.clock || '')}</small></span>
            <p class="st-now" aria-live="polite"></p>
            <button type="button" class="st-more" data-vm="story" aria-expanded="false" hidden>これまで</button></div><ol class="st-lines"></ol></aside>` : ''}
          <div class="vm-holder"><div class="vm-fit">
            <div class="vm-dev vm-pc" data-dev="pc"><div class="pc-frame"></div><div class="vm-label">パソコン</div></div>
            <div class="vm-dev vm-phone" data-dev="phone"><div class="phone"></div><div class="vm-label">スマホ</div></div>
          </div></div>
          <button type="button" class="vm-zoom" data-vm="zoom" hidden>拡大する</button>
        </div>
        <div class="vm-dock" role="tablist" aria-label="デバイスの切り替え">
          <button type="button" role="tab" data-vm="switch" data-to="phone">スマホ<i class="dot" aria-hidden="true"></i></button>
          <button type="button" role="tab" data-vm="switch" data-to="pc">パソコン<i class="dot" aria-hidden="true"></i></button>
        </div>
        <div class="vm-toast" hidden aria-live="polite"></div>
        <div class="vm-sheet" hidden></div>
      </div>`;
      this.el = this.root.firstElementChild;
      this.el.addEventListener('submit', (e) => {
        if (e.target.matches('[data-talk]')) { e.preventDefault(); this.talkSend(e.target); } else S.web.submit(this, e);
      });
      this.el.addEventListener('click', (e) => this.click(e));
      this.el.addEventListener('dblclick', (e) => { if (e.target.closest('[data-dbl="browser"]')) { if (this.state.pc.closed) this.reopen(); else this.minimize(false); } });
      this.el.addEventListener('pointerdown', (e) => this.holdStart(e));
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => this.el.addEventListener(t, (e) => this.holdEnd(e)));
    }
    devEl(dev) { return this.el.querySelector(dev === 'phone' ? '.vm-phone .phone' : '.vm-pc .pc-frame'); }
    screen(id, dev = 'pc') {
      return id.startsWith('web/') ? S.web.view(this, id, dev) : this.sc.screens[id];
    }
    top(dev) { const s = this.state[dev].stack; return s[s.length - 1]; }

    /* ----- 描く ----- */
    renderPhone() {
      const el = this.devEl('phone'); const id = this.top('phone');
      let inner, bar = 'light';
      if (id === 'lock') { inner = this.lockHTML(); bar = 'lock'; }
      else if (id === 'home') { inner = this.homeHTML(); bar = 'home'; }
      else if (id.startsWith('app:')) { const r = this.appHTML(id.slice(4)); inner = r.html; bar = r.bar || 'light'; }
      else { const scr = this.screen(id, 'phone'); inner = screenHTML(scr, this); bar = scr.bar || 'light'; }
      el.className = `phone ${barClass(bar)}${this.flags.on_plane && this.flags.off_wifi ? ' offline' : ''}`;
      el.innerHTML = `${sbarHTML(this.sc, bar, this.flags)}<div class="pscreen">${inner}</div>
        <div class="home-ind" data-vm="home" role="button" tabindex="0" aria-label="ホーム画面に戻る" ${typeof bar === 'object' ? `style="background:${bar.bg2 || '#fff'}"` : ''}></div>`;
      const scr = this.sc.screens[id];
      if (scr && scr.talk) this.mountTalk(id, el);
      if (S.phoneRendered) S.phoneRendered(this, el); /* 描いたあとにすること（通話の画面なら、通話時間を進める。apps.js） */
    }
    /* 自由に話せる場面の名前（talk: true なら画面の名前。関数なら、話の進み方に合わせた名前。なければ話せない） */
    talkKey(id) {
      const scr = this.sc.screens[id]; const t = scr && scr.talk;
      return typeof t === 'function' ? t(this) : t === true ? id : t || null;
    }

    /* ===== 電話の相手と自由に話す =====
       Django 版で AI（Ollama の gemma4:12b）が使えるときだけ、通話やチャットの画面に入力欄を出す（opts.talk）。
       画面の [data-talk-box] の中の [data-talk-log] に会話を足し、[data-talk-choices] の前に入力欄を置く（電話の画面は .call・.call-log・.call-choices）。
       AI が作るのは相手のセリフだけ。話の進み方と結末は、今までどおりボタンで決める。
       話した中身は記録に入れない（記録には「自由に話した（○回）」だけを残す）。 */
    talkOn() { const t = this.opts.talk; return !!(t && t.ready && !this.state.ended); }
    mountTalk(id, el) {
      const t = this.opts.talk;
      if (t && !t.ready && t.check && !this.state.ended) {
        /* 体験を始めたときに AI が使えなかったら、電話の場面に来たときにもう一度確かめる */
        t.check().then((ok) => { if (ok && !this.dead && this.top('phone') === id && !this.devEl('phone').querySelector('[data-talk]')) this.mountTalk(id, this.devEl('phone')); });
        return;
      }
      const key = this.talkKey(id);
      if (!this.talkOn() || !key) return;
      const box = el.querySelector('[data-talk-box]') || el.querySelector('.call');
      const choices = box && box.querySelector('[data-talk-choices], .call-choices');
      if (!choices || box.querySelector('[data-talk]')) return;
      const log = box.querySelector('[data-talk-log], .call-log');
      log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite'); log.setAttribute('aria-label', box.dataset.talkLabel || '通話の内容');
      const hist = ((this.talkLog ||= {})[key] ||= []);
      if (hist.length) log.querySelectorAll('.seq').forEach((p) => p.classList.add('show'));
      hist.forEach((m) => this.talkBubble(log, m.role, m.text));
      const form = document.createElement('form');
      const chat = !!box.dataset.talkBox;
      form.className = `call-talk after-seq${chat ? ' chat-talk' : ''}`; form.dataset.talk = key; form.dataset.screen = id; form.noValidate = true;
      form.innerHTML = `<label class="ct-vh" for="talk-${key}">${chat ? 'メッセージを送る' : '相手に話す'}</label>
        <div class="ct-row"><input id="talk-${key}" name="t" type="text" maxlength="${S.TALK_MAX_INPUT}" autocomplete="off" enterkeyhint="send" placeholder="${chat ? 'メッセージを入力' : '話す内容を入力'}">
        <button type="submit" aria-label="送る">${I.send}</button></div><p class="ct-note" aria-live="polite"></p>`;
      choices.before(form);
      this.talkLeft(form, hist);
      log.scrollTop = log.scrollHeight;
    }
    talkBubble(log, role, text) {
      const p = document.createElement('p'); const box = log.closest('[data-talk-box]');
      p.className = (role === 'user' ? (box && box.dataset.talkOut) || 'cl-out' : (box && box.dataset.talkIn) || 'cl-in') + ' talk';
      p.textContent = text; log.appendChild(p); log.scrollTop = log.scrollHeight;
      return p;
    }
    /* ===== 主人公のひとりごと（体験の画面の左。横に余りがないときは上の帯）=====
       シナリオの story.first（始めの一言）と story.on（その画面を開いたときの一言）、シナリオから呼ぶ vm.think(文)。
       いつ・どこで・何をしたいかと、そのときの気持ちだけを書く。仮想の端末の画面の中には出さない（R6）。 */
    think(text, quiet) {
      if (!text || this.state.ended) return;
      const lines = (this.state.thoughts ||= []); if (lines.includes(text)) return;
      lines.push(text);
      const box = this.el && this.el.querySelector('.vm-story'); if (!box) return;
      const ol = box.querySelector('.st-lines');
      ol.querySelectorAll('.now').forEach((li) => li.classList.remove('now', 'new'));
      const li = document.createElement('li'); li.className = quiet ? 'now' : 'now new'; li.textContent = text; ol.appendChild(li);
      ol.scrollTop = ol.scrollHeight;
      /* 上の帯のときは、いちばん新しい一言だけを出す（読み上げもここから） */
      const now = box.querySelector('.st-now'); now.replaceChildren(Object.assign(document.createElement('span'), { textContent: text }));
      now.classList.remove('new'); if (!quiet) { void now.offsetWidth; now.classList.add('new'); }
      this.storyMore();
    }
    /* 「これまで」は、一言が2つ以上あるときか、帯に入りきらず切れているときに出す */
    storyMore() {
      const box = this.el.querySelector('.vm-story'); if (!box) return;
      const span = box.querySelector('.st-now span');
      const cut = !!span && this.el.classList.contains('story-top') && (span.scrollHeight > span.clientHeight + 1 || span.scrollWidth > span.clientWidth + 1);
      box.querySelector('.st-more').hidden = (this.state.thoughts || []).length < 2 && !cut;
    }
    storyToggle(open) {
      const box = this.el.querySelector('.vm-story'); if (!box) return;
      if (open === undefined) open = !box.classList.contains('open');
      box.classList.toggle('open', open);
      const btn = box.querySelector('.st-more'); btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? '閉じる' : 'これまで';
      const ol = box.querySelector('.st-lines'); ol.scrollTop = ol.scrollHeight;
    }
    /* 話せる回数（S.TALK_MAX_TURNS）は画面に出さない。使い切ったら入力欄を片づけ、あとはボタンで進める */
    talkLeft(form, hist) {
      if (hist.filter((m) => m.role === 'user').length < S.TALK_MAX_TURNS) return true;
      form.remove();
      return false;
    }
    async talkSend(form) {
      const input = form.querySelector('input'); const btn = form.querySelector('button');
      const text = input.value.replace(/\s+/g, ' ').trim().slice(0, S.TALK_MAX_INPUT);
      if (!text || form.classList.contains('busy') || !this.talkOn()) return;
      const id = form.dataset.talk; const hist = this.talkLog[id]; const screen = form.dataset.screen;
      const box = form.closest('[data-talk-box], .call'); const log = box.querySelector('[data-talk-log], .call-log');
      hist.push({ role: 'user', text }); const mine = this.talkBubble(log, 'user', text);
      input.value = ''; btn.disabled = true; form.classList.add('busy');
      const typing = this.talkBubble(log, 'assistant', '');
      typing.classList.add('typing');
      typing.innerHTML = `<span class="ct-vh">${box.dataset.talkBox ? '相手が入力しています…' : '相手が話しています…'}</span><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>`;
      /* talkVars：画面で選んだこと（年代など）。サーバーは決まった値だけを受け付ける */
      const scr = this.sc.screens[screen]; const vars = scr && scr.talkVars ? scr.talkVars(this) : undefined;
      let res = null;
      try { res = await this.opts.talk.send({ scenario: this.sc.id, scene: id, history: hist, vars }); } catch (e) { res = null; }
      if (this.dead) return;
      typing.remove(); btn.disabled = false; form.classList.remove('busy');
      if (!res || !res.reply) {
        /* 届かなかった文は取り消して、入力欄に戻す（回数にも数えない） */
        hist.pop(); mine.remove(); if (!input.value) input.value = text;
        form.querySelector('.ct-note').textContent = (res && res.error) || '相手の返事を受け取れませんでした。もう一度送るか、下のボタンから選んでください。';
        return;
      }
      const reply = res.reply;
      this.talkRecord(id, scr && scr.talkLabel);
      hist.push({ role: 'assistant', text: reply }); this.talkBubble(log, 'assistant', reply);
      if (this.talkLeft(form, hist)) { if (document.activeElement === document.body) input.focus({ preventScroll: true }); return; }
      /* 使い切ったときは、相手の決まった一言で会話を区切る（画面の talkEnd） */
      const end = scr && (typeof scr.talkEnd === 'function' ? scr.talkEnd(this) : scr.talkEnd);
      if (end) { hist.push({ role: 'assistant', text: end }); this.talkBubble(log, 'assistant', end); }
    }
    /* 記録には中身を入れず、場面ごとの回数だけを残す */
    talkRecord(id, label = '電話の相手と自由に話した') {
      let e = this.state.log.find((l) => l.kind === 'talk' && l.scene === id);
      if (!e) { e = { kind: 'talk', scene: id, dev: 'phone', n: 0 }; this.state.log.push(e); }
      e.n += 1; e.label = `${label}（${e.n}回）`;
    }
    lockHTML() {
      const notes = this.state.phone.notes;
      const torch = !!this.state.phone.torch;
      /* iPhone のロック画面：南京錠・日付・大きな時刻。通知は画面の下に積む。左下は懐中電灯、右下はカメラ。上にスワイプして開く */
      return `<div class="lock-top"><span class="lock-pad">${I.lock}</span><div class="lock-date">${esc(this.sc.date || '')}</div><div class="lock-time">${esc(this.sc.clock || '9:41')}</div></div>
        <div class="lock-notes">${notes.map((n, i) => this.notiHTML(n, i)).join('')}</div>
        <div class="lock-bottom"><button type="button" class="lk${torch ? ' on' : ''}" data-vm="torch" aria-label="懐中電灯" aria-pressed="${torch}">${I.flash}</button><button type="button" class="lk" data-vm="lock-cam" aria-label="カメラ">${I.camera}</button></div>
        <button type="button" class="lock-open" data-vm="unlock">上にスワイプして開く</button>`;
    }
    appOf(id) { return this.sc.phone.apps.find((x) => x.id === id) || {}; }
    notiHTML(n, i) {
      const a = this.appOf(n.app);
      return `<button type="button" class="noti" data-vm="note" data-i="${i}"><span class="ni" style="background:${a.bg || '#8e8e93'}">${S.glyphOf(this, a)}</span>
        <span class="nb"><span class="nh"><b>${esc(n.head || n.title || a.name || '')}</b><span class="nt">${esc(n.when || '今')}</span></span><span class="nx">${n.bodyHTML || esc(n.body || '')}</span></span></button>`;
    }
    homeHTML() {
      const apps = this.sc.phone.apps;
      const unread = (id) => this.state.phone.notes.filter((n) => n.app === id && !n.read).length + (id === 'tomo' && S.tomoUnread ? S.tomoUnread(this) : 0);
      const icon = (a) => { const u = unread(a.id);
        return `<button type="button" class="hicon" data-vm="app" data-app="${a.id}"><i style="background:${a.bg}">${S.glyphOf(this, a)}</i><span>${esc(a.name)}</span>${u ? `<b class="badge-n">${u}</b>` : ''}</button>`; };
      /* when：入れたあとだけホーム画面に出るアプリ */
      return `<div class="home-grid">${apps.filter((a) => !a.dock && (!a.when || a.when(this))).map(icon).join('')}</div>
        <button type="button" class="home-search" data-go="phone:app:spotlight">${I.search}<span>検索</span></button>
        <div class="home-dock">${apps.filter((a) => a.dock).map(icon).join('')}</div>`;
    }
    /* ホーム画面のアプリ（common.js の S.appScreens）。'app:settings/update' のように、/ の後ろがアプリの中のページ */
    appHTML(path) {
      const [app, ...rest] = path.split('/');
      const f = S.appScreens && S.appScreens[app];
      if (!f) return { html: this.placeholderHTML(app) };
      const out = f(this, rest.join('/'));
      return typeof out === 'string' ? { html: out } : out;
    }
    placeholderHTML(appId) {
      const a = this.appOf(appId);
      return `<div class="ios-nav"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><b>${esc(a.name || 'アプリ')}</b><span></span></div>
        <div class="placeholder">表示できる内容はありません</div>`;
    }
    renderPC() {
      const fr = this.devEl('pc'); const st = this.state.pc;
      /* ブラウザを閉じたとき・最小化したときは、デスクトップとタスクバー（タスクバーのブラウザか、デスクトップのアイコンで開き直す） */
      if (st.closed || st.min) {
        fr.innerHTML = desktopHTML() + taskbarHTML(this);
        this.realFs(false);
        if (this.sc.onPC) this.sc.onPC(this);
        return;
      }
      const id = this.top('pc'); const scr = this.screen(id); const html = screenHTML(scr, this);
      if (st.fullscreen) {
        /* ブラウザの全画面の案内は、はじめの数秒だけ出て消える（画面の上の端にマウスを持っていくと、また出る）。
           右下には、小さな字で同じことを書いておく（あわてずに対応できるように。スマホやタブレットでは、そこを長押し） */
        fr.innerHTML = `<div class="pc-fs">${html}<div class="fs-peek"></div>
          <div class="fs-hold" data-hold role="button" tabindex="0">全画面表示を終了するには <kbd>Esc</kbd> キーを長押ししてください<span class="bar"></span></div>
          <div class="fs-tiny" data-hold role="button" tabindex="0">全画面表示の終了：Escキーを長押し</div></div>`;
        this.realFs(true);
        return;
      }
      const tabs = st.tabs.map((t, i) => ({ scr: i === st.cur ? scr : this.screen(t.stack[t.stack.length - 1]), on: i === st.cur }));
      fr.innerHTML = `<div class="pc-win">${pcChromeHTML(this.sc, scr, html, true, tabs)}</div>${taskbarHTML(this)}`;
      this.realFs(false);
      if (this.sc.onPC) this.sc.onPC(this);
    }
    /* 全画面の警告のときは、ブラウザも本物の全画面にする（押したあとだけ。使えないブラウザでは、仮想パソコンの中だけ全画面） */
    realFs(on) {
      const d = document, kb = navigator.keyboard;
      try {
        if (on && this.opts.realFullscreen !== false && d.fullscreenEnabled && !d.fullscreenElement && navigator.userActivation?.isActive !== false) {
          const p = this.el.requestFullscreen({ navigationUI: 'hide' });
          if (p && p.then) p.then(() => { if (kb && kb.lock) kb.lock(['Escape']).catch(() => {}); }).catch(() => {});
        } else if (!on && d.fullscreenElement && d.fullscreenElement === this.el) {
          if (kb && kb.unlock) kb.unlock();
          d.exitFullscreen().catch(() => {});
        }
      } catch (e) { /* 何もしない */ }
    }

    /* ----- 動かす ----- */
    go(dev, id, o = {}) {
      if (this.state.ended && !o.force) return;
      const st = this.state[dev];
      if (!o.replace) st.forward = [];
      if (dev === 'phone' && (this.top('phone') === 'lock')) st.stack = ['home'];
      if (o.replace) st.stack[st.stack.length - 1] = id; else st.stack.push(id);
      if (dev === 'pc') { st.closed = false; st.min = false; st.fullscreen = !!(this.screen(id) && this.screen(id).fullscreen); }
      if (dev === 'phone') this.renderPhone(); else this.renderPC();
      this.enter(dev);
    }
    enter(dev) {
      const id = this.top(dev); const scr = this.sc.screens[id];
      if (scr && scr.onEnter) scr.onEnter(this);
      const on = this.sc.story && this.sc.story.on; if (on && on[id]) this.think(on[id]);
      if (id.startsWith('web/') && this.sc.onWeb) this.sc.onWeb(this, id, dev);  /* 仮想Webのページを開いたとき（シナリオが「調べた」を数える） */
      /* アプリの中のページで、確かめたことになるもの（シナリオの appChecks に書いたものだけ） */
      if (!id.startsWith('app:')) return;
      const chk = this.sc.appChecks && this.sc.appChecks[id.slice(4)];
      if (chk) this.log('check', chk, dev);
      const [app, ...rest] = id.slice(4).split('/');
      if (S.appEnter && S.appEnter[app]) S.appEnter[app](this, rest.join('/'));
    }
    /* 押したものに合わせて、いまのページを描き直す（スクロールの位置はそのまま） */
    rerender(dev) {
      /* スクロールする枠は、1画面に複数あることもある（外側の .pscreen が先に見つかるので、全部の位置を順に覚えておく） */
      const SEL = '.b-body, .mb-page, .ap-body, .px-scroll, .tt-scroll, .tm-chat, [data-talk-log], .pscreen';
      const keep = [...this.devEl(dev).querySelectorAll(SEL)].map((e) => e.scrollTop);
      if (dev === 'pc') this.renderPC(); else this.renderPhone();
      this.devEl(dev).querySelectorAll(SEL).forEach((e, i) => { if (keep[i]) e.scrollTop = keep[i]; });
    }
    back(dev) {
      const st = this.state[dev];
      if (st.stack.length < 2 || (dev === 'phone' && this.top(dev) === 'home')) return;
      /* 戻れないようにしてあるページ（詐欺のサイトの、履歴を書きかえるしかけ） */
      const scr = this.screen(this.top(dev), dev); if (scr && scr.onBack && scr.onBack(this, dev) === false) return;
      (st.forward ||= []).push(st.stack.pop());
      this.redraw(dev);
    }
    redraw(dev) {
      if (dev === 'pc') { this.state.pc.fullscreen = false; this.renderPC(); return; }
      this.renderPhone();
      /* 戻ってきたトーク・メッセージ・通話は、本物のアプリと同じく、いちばん新しい文が見える位置で開く */
      this.devEl('phone').querySelectorAll('.chat, [data-talk-log], .call-log').forEach((c) => { c.scrollTop = c.scrollHeight; });
    }
    /* 下の線（ホームインジケータ）：ロック画面なら開く。ロック画面から開いたカメラなら、ロック画面に戻る */
    home() {
      const st = this.state.phone;
      if (st.stack[0] === 'lock' && st.stack.length > 1) { st.stack = ['lock']; st.forward = []; this.renderPhone(); }
      else this.unlock();
    }
    unlock() { this.state.phone.stack = ['home']; this.state.phone.forward = []; this.renderPhone(); }
    switchTo(dev) { this.state.active = dev; this.state.unseen[dev] = false; this.updateDock(); this.fit(); }
    isVisible(dev) { return !this.el.classList.contains('narrow') || this.state.active === dev; }

    act(name, dev, el) {
      const a = this.sc.actions[name];
      if (!a || this.state.ended) return;
      if (a.label) this.log(a.kind || 'decide', a.label, dev);
      if (a.run) a.run(this, dev, el);
    }
    log(kind, label, dev) {
      if (kind === 'check' && this.state.log.some((l) => l.kind === 'check' && l.label === label)) return;
      const last = this.state.log[this.state.log.length - 1];
      if (last && last.kind === kind && last.label === label) return;  // 戻ってもう一度押したときに、同じ行が続けて並ばないように
      this.state.log.push({ kind, label, dev });
    }

    /* 通知：スマホのロック画面・バナーと、切り替えボタンの赤い印 */
    notify(n) {
      const note = Object.assign({ when: '今', read: false }, n);
      this.state.phone.notes.unshift(note);
      const ph = this.devEl('phone');
      if (this.top('phone') === 'lock') this.renderPhone();
      else if (this.top('phone') === 'home') this.renderPhone();
      else {
        const old = ph.querySelector('.p-banner'); if (old) old.remove();
        const b = document.createElement('div'); b.className = 'p-banner';
        b.innerHTML = this.notiHTML(note, 0); ph.appendChild(b);
        this.later(5000, () => b.remove());
      }
      ph.classList.remove('buzz'); void ph.offsetWidth; ph.classList.add('buzz');
      if (!this.isVisible('phone')) { this.state.unseen.phone = true; this.updateDock(); }
    }
    openNote(i) {
      const n = this.state.phone.notes[i]; if (!n) return;
      n.read = true;
      if (n.act) { this.unlockIfLocked(); this.act(n.act, 'phone'); return; }
      if (n.go) { this.state.phone.stack = ['home']; this.go('phone', n.go); }
      else if (n.app) { this.unlockIfLocked(); this.openApp(n.app); }
    }
    unlockIfLocked() { if (this.top('phone') === 'lock') { this.state.phone.stack = ['home']; this.renderPhone(); } }
    pcAttention() { if (!this.isVisible('pc')) { this.state.unseen.pc = true; this.updateDock(); } }

    /* 「調べる」で出す説明のカード */
    info(dev, title, html) {
      const el = this.devEl(dev);
      const old = el.querySelector('.vm-info'); if (old) old.remove();
      const box = document.createElement('div'); box.className = 'vm-info'; box.setAttribute('role', 'dialog');
      box.innerHTML = `<h4>${esc(title)}</h4><div>${html}</div><button type="button" class="close" data-vm="info-close">閉じる</button>`;
      el.appendChild(box);
    }
    showUrl(dev) {
      const scr = this.screen(this.top(dev), dev); if (!scr || !scr.url) return;
      const u = splitUrl(scr.url);
      this.log('check', 'アドレスバーのURLを確かめた', dev);
      /* ブラウザのサイト情報の吹き出しと同じ：アドレスの全体を出し、登録ドメインだけを濃くする（説明は書かない） */
      const reg = S.registrable(u.host); const sub = u.host.slice(0, u.host.length - reg.length);
      const lock = /^https:/.test(scr.url);
      this.info(dev, u.host, `<span class="url-full"><span class="dim">${lock ? 'https://' : 'http://'}${esc(sub)}</span><b>${esc(reg)}</b><span class="dim">${esc(shownPath(u.path))}</span></span>
        <span class="site-sec">${lock ? '接続は保護されています' : '保護されていない通信'}</span>`);
    }

    /* チャット・通話：文を1つずつ出し、最後に選択肢を出す */
    seq(dev, gap = 1100, first = 400) {
      const box = this.devEl(dev);
      const items = [...box.querySelectorAll('.seq')];
      const after = [...box.querySelectorAll('.after-seq')];
      after.forEach((a) => a.classList.add('wait'));
      /* チャットは、いちばん新しい文が見えるように下まで送る */
      const toEnd = () => box.querySelectorAll('.chat, [data-talk-log], .call-log').forEach((c) => { c.scrollTop = c.scrollHeight; });
      toEnd();
      let t = first;
      items.forEach((it) => { this.later(t, () => { it.classList.add('show'); toEnd(); }); t += gap; });
      this.later(Math.max(first, t - gap + 600), () => { after.forEach((a) => a.classList.remove('wait')); toEnd(); });
    }

    /* 全画面の警告：Escキーの長押し（画面の上の黒い帯の長押しでもよい） */
    key(e) {
      if (e.type === 'keydown' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        const dev = e.target.closest?.('[data-dev]')?.dataset.dev || this.state.active;
        if (this.devEl(dev).querySelector('.mb-page,.b-body') && !this.state.ended) {
          e.preventDefault(); S.web.findInPage(this,dev);
        }
        return;
      }
      if (e.key === 'Escape' && e.type === 'keydown' && this.el.querySelector('.vm-sheet .ask')) { this.closeAsk(); return; }
      if (e.key === 'Escape' && e.type === 'keydown' && this.el.querySelector('.vm-story.open')) { this.storyToggle(false); this.el.querySelector('.st-more').focus(); return; }
      if (e.key !== 'Escape' || !this.state.pc.fullscreen) return;
      if (e.type === 'keydown' && !e.repeat) this.startHold();
      if (e.type === 'keyup') this.cancelHold();
    }
    holdStart(e) {
      if (e.target.closest('[data-hold]')) { e.preventDefault(); this.startHold(); }
      /* ロック画面を上にスワイプして開く。ホーム画面を下にスワイプして検索を開く（通知やボタンの上から始めて動かさなければ、押したことにする） */
      const top = this.top('phone');
      this.swipeY = (e.target.closest('.vm-phone .pscreen') && (top === 'lock' || top === 'home') && !e.target.closest('.noti,.lk')) ? e.clientY : null;
    }
    holdEnd(e) {
      this.cancelHold();
      if (this.swipeY != null && e && e.type === 'pointerup') {
        const dy = e.clientY - this.swipeY; const top = this.top('phone');
        if (top === 'lock' && dy < -40) { this.swipeY = null; this.unlock(); }
        else if (top === 'home' && dy > 40 && !this.state.ended) { this.swipeY = null; this.go('phone', 'app:spotlight'); }
      }
      if (e && e.type !== 'pointerleave') this.swipeY = null;
    }
    startHold() {
      if (this.holdTimer || !this.state.pc.fullscreen) return;
      const t = this.el.querySelector('.fs-hold'); if (t) t.classList.add('holding');
      this.holdTimer = this.later(1000, () => { this.holdTimer = null; this.exitFullscreen(); });
    }
    cancelHold() {
      if (!this.holdTimer) return;
      clearTimeout(this.holdTimer); this.holdTimer = null;
      const t = this.el.querySelector('.fs-hold'); if (t) t.classList.remove('holding');
    }
    exitFullscreen() {
      if (!this.state.pc.fullscreen) return;
      this.state.pc.fullscreen = false; this.cancelHold(); this.renderPC();
      const h = this.sc.onExitFullscreen; if (h) h(this);
    }
    /* タブを閉じる（i：何番目のタブか。書かなければ、いま見ているタブ）。閉じたら true */
    closeTab(i = this.state.pc.cur) {
      const st = this.state.pc; const t = st.tabs[i]; if (!t) return false;
      const h = this.sc.onCloseTab; if (h && h(this, t.stack[t.stack.length - 1], i) === false) return false;
      if (st.tabs.length === 1) { st.closed = true; this.renderPC(); return true; }
      st.tabs.splice(i, 1);
      if (i < st.cur || st.cur >= st.tabs.length) st.cur -= 1;
      st.fullscreen = false; this.renderPC();
      return true;
    }
    /* 新しいタブを開く（background：開くだけで、切り替えない） */
    openTab(id, o = {}) {
      const st = this.state.pc;
      if (st.closed) { st.closed = false; st.tabs = [{ stack: [id], forward: [] }]; st.cur = 0; }
      else { st.tabs.push({ stack: [id], forward: [] }); if (!o.background) st.cur = st.tabs.length - 1; }
      if (!o.background) st.min = false;
      st.fullscreen = !o.background && !!(this.screen(id) && this.screen(id).fullscreen);
      this.renderPC(); if (!o.background) this.enter('pc');
      this.pcAttention();
    }
    switchTab(i) {
      const st = this.state.pc; if (!st.tabs[i] || i === st.cur) return;
      st.cur = i; st.fullscreen = false; this.renderPC();
      if (this.sc.onSwitchTab) this.sc.onSwitchTab(this, this.top('pc'), i);
    }
    /* ウィンドウの × ：右のタブから順に閉じる（閉じられないタブがあれば、そこで止まる） */
    closeWindow() {
      const h = this.sc.onCloseWindow; if (h && h(this) === false) return;
      for (let i = this.state.pc.tabs.length - 1; i >= 0 && !this.state.pc.closed && !this.state.ended; i--) if (!this.closeTab(i)) return;
    }
    /* 最小化（窓はタスクバーにしまわれ、デスクトップが見える）と、元に戻す */
    minimize(on) { const st = this.state.pc; if (st.closed || st.fullscreen) return; st.min = on; this.renderPC(); }
    /* 閉じたブラウザを開き直す（新しい窓。前のタブは開かない） */
    reopen() {
      if (this.state.ended) return;
      const st = this.state.pc; st.closed = false; st.min = false; st.tabs = [{ stack: [this.sc.pc.start], forward: [] }]; st.cur = 0; st.fullscreen = false; this.renderPC();
    }

    /* 警告音 */
    alarm(on) {
      if (on && this.opts.sound && audio && !this.alarmTimer) { beep(); this.alarmTimer = setInterval(beep, 650); }
      if (!on && this.alarmTimer) { clearInterval(this.alarmTimer); this.alarmTimer = null; }
    }

    hint() {
      const scopes = ['phone', 'pc'].filter((d) => this.isVisible(d)).map((d) => this.devEl(d));
      const all = scopes.flatMap((s) => [...s.querySelectorAll('.clue')]).filter((c) => c.offsetParent !== null);
      this.log('hint', 'ヒントを見た');
      if (!all.length) { this.toast('この画面には、見るとよい所はありません。もう1台のほうも見てください。'); return; }
      const pick = all.find((c) => !c.dataset.hinted) || all[0];
      pick.dataset.hinted = '1';
      pick.classList.add('hint'); pick.scrollIntoView({ block: 'nearest' });
      this.later(4200, () => pick.classList.remove('hint'));
      if (pick.dataset.tip) this.hintTip(pick);
    }
    /* ヒントの文は、光らせた場所のすぐ下（下に入らなければ上）に吹き出しで出す。画面の下の帯（トースト）だと、どこの話か分かりにくいため */
    hintTip(pick) {
      const dev = pick.closest('.phone, .pc-frame'); if (!dev) { this.toast(pick.dataset.tip); return; }
      dev.querySelectorAll('.hint-tip').forEach((x) => x.remove());
      const s = dev.getBoundingClientRect().width / dev.offsetWidth || 1;
      const d = dev.getBoundingClientRect(); const r = pick.getBoundingClientRect();
      const tip = document.createElement('div'); tip.className = 'hint-tip'; tip.setAttribute('role', 'status'); tip.textContent = pick.dataset.tip;
      dev.appendChild(tip);
      /* 位置は枠の内側（線の太さを引く）を基準にする */
      const W = dev.clientWidth, H = dev.clientHeight, w = Math.min(280, W - 24);
      const x0 = d.left + dev.clientLeft * s, y0 = d.top + dev.clientTop * s;
      tip.style.width = w + 'px';
      const cx = ((r.left + r.right) / 2 - x0) / s;
      const left = Math.max(12, Math.min(W - w - 12, cx - w / 2));
      const below = (r.bottom - y0) / s + 12; const h = tip.offsetHeight;
      const up = below + h > H - 12;
      tip.style.left = left + 'px';
      tip.style.top = (up ? Math.max(8, (r.top - y0) / s - h - 12) : below) + 'px';
      tip.classList.toggle('up', up);
      tip.style.setProperty('--ax', Math.max(14, Math.min(w - 14, cx - left)) + 'px');
      this.later(5200, () => tip.remove());
    }
    toast(msg) {
      const t = this.el.querySelector('.vm-toast'); t.textContent = msg; t.hidden = false;
      clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => { t.hidden = true; }, 3600);
    }

    /* 体験の終わり */
    end(id) {
      if (this.state.ended) return;
      const e = this.sc.endings[id] || this.sc.endings.quit;
      this.state.ended = id;
      if (e.onEnd) e.onEnd(this);
      if (e.type !== 'ng') this.alarm(false);
      const result = { scenario: this.sc.id, ending: id, log: this.state.log.slice() };
      if (this.opts.onEnd) this.opts.onEnd(result);
      this.later(id === 'quit' ? 0 : (e.delay != null ? e.delay : 1800), () => this.sheet(e));
    }
    sheet(e) {
      this.alarm(false);
      const s = this.el.querySelector('.vm-sheet');
      s.innerHTML = `<div class="vm-sheet-card ${e.type}" role="dialog" aria-modal="true"><div class="pre">体験はここまで</div>
        <h3>${esc(e.title)}</h3><p>${e.short || ''}</p><button type="button" class="vm-primary" data-vm="result">結果を見る</button></div>`;
      s.hidden = false; s.querySelector('button').focus();
    }

    /* 「やめる」は、押しまちがいで体験が終わらないように、一度だけ確かめる */
    askQuit() {
      if (this.state.ended) return;
      const s = this.el.querySelector('.vm-sheet');
      s.innerHTML = `<div class="vm-sheet-card ask" role="alertdialog" aria-modal="true" aria-labelledby="vm-ask-h"><h3 id="vm-ask-h">体験をやめますか？</h3>
        <p>やめると、この体験は最初からになります。</p><div class="vm-ask-btns"><button type="button" class="vm-primary" data-vm="quit-no">続ける</button><button type="button" class="vm-plain" data-vm="quit-yes">やめる</button></div></div>`;
      s.hidden = false; s.querySelector('[data-vm="quit-no"]').focus();
    }
    closeAsk() {
      const s = this.el.querySelector('.vm-sheet');
      if (this.state.ended || !s.querySelector('.ask')) return;
      s.hidden = true; s.innerHTML = '';
      this.el.querySelector('[data-vm="quit"]')?.focus();
    }

    /* ----- 押されたもの ----- */
    click(e) {
      const open = this.el.querySelector('.vm-story.open'); if (open && !open.contains(e.target)) this.storyToggle(false);
      const t = e.target.closest('[data-vm],[data-act],[data-go],[data-back],[data-shoe],[data-web],[data-doc],[data-web-action]');
      if (!t || !this.el.contains(t)) return;
      const devBox = t.closest('[data-dev]'); const dev = devBox ? devBox.dataset.dev : this.state.active;
      if (t.dataset.shoe && this.sc.id === 'fake-shop' && this.top(dev) === 'shop' && !this.state.ended) {
        const key=t.dataset.shoe, value=t.dataset.value;
        if(key==='color'){this.flags.shoeColor=value;this.flags.shoePhoto=value;}
        if(key==='size')this.flags.shoeSize=value;
        if(key==='photo')this.flags.shoePhoto=value;
        const scroll=this.devEl(dev).querySelector('.b-body').scrollTop;
        this.renderPC();
        this.devEl(dev).querySelector('.b-body').scrollTop=scroll;
        this.devEl(dev).querySelector('[data-shoe="'+key+'"][data-value="'+value+'"]')?.focus({preventScroll:true});
        return;
      }
      if (t.matches('[data-web],[data-doc],[data-web-action]')) {
        if (!this.state.ended) S.web.click(this,t,dev);
        return;
      }
      if (t.hasAttribute('data-back')) { this.back(dev); return; }
      if (t.dataset.act) { this.act(t.dataset.act, dev, t); return; }
      if (t.dataset.go) {
        const m = /^(pc|phone):(.+)$/.exec(t.dataset.go); const [d, id] = m ? [m[1], m[2]] : [dev, t.dataset.go];
        if (!this.state.ended) this.go(d, id, { replace: t.hasAttribute('data-replace') }); return;
      }
      const v = t.dataset.vm;
      if (v === 'hint') this.hint();
      else if (v === 'story') this.storyToggle();
      else if (v === 'quit') this.askQuit();
      else if (v === 'quit-yes') this.end('quit');
      else if (v === 'quit-no') this.closeAsk();
      else if (v === 'switch') this.switchTo(t.dataset.to);
      else if (v === 'zoom') { this.state.pcZoom = !this.state.pcZoom; this.fit(); }
      else if (v === 'find') S.web.findInPage(this, dev);
      else if (v === 'reload') this.redraw(dev);
      else if (v === 'forward' && this.state[dev].forward?.length) {
        this.state[dev].stack.push(this.state[dev].forward.pop()); this.redraw(dev);
      }
      else if (v === 'home') this.home();
      /* 画面の中の切りかえ（設定のスイッチ、並び順、タブなど）。vm.flags に覚えて描き直す */
      else if (v === 'toggle' && !this.state.ended) { const f = t.dataset.flag; this.flags[f] = !this.flags[f]; if (t.dataset.toast) this.toast(t.dataset.toast); this.rerender(dev); }
      else if (v === 'set' && !this.state.ended) { this.flags[t.dataset.flag] = t.dataset.value; if (t.dataset.unset) this.flags[t.dataset.unset] = false; this.rerender(dev); }
      else if (v === 'toast') this.toast(t.dataset.msg || '');
      else if (v === 'key' && !this.state.ended) { const k = this.flags.telTyped || ''; if (k.length < 13) this.flags.telTyped = k + t.dataset.k; this.rerender(dev); }
      else if (v === 'key-del' && !this.state.ended) { this.flags.telTyped = (this.flags.telTyped || '').slice(0, -1); this.rerender(dev); }
      else if (v === 'dial' && !this.state.ended) S.dial(this, t.dataset.num || this.flags.telTyped || '');
      /* 描き直さずに、その場で画面を変える部品（通話の画面のボタンなど。S.ui に関数を書く） */
      else if (v === 'ui' && !this.state.ended && S.ui && S.ui[t.dataset.fn]) S.ui[t.dataset.fn](this, t, dev);
      else if (v === 'unlock') this.unlock();
      else if (v === 'torch') { this.state.phone.torch = !this.state.phone.torch; this.renderPhone(); }
      /* ロック画面のカメラ：ロックを解かずに開く。戻るとロック画面 */
      else if (v === 'lock-cam' && !this.state.ended) { this.state.phone.stack = ['lock', 'app:camera']; this.state.phone.forward = []; this.renderPhone(); }
      else if (v === 'note') this.openNote(+t.dataset.i);
      else if (v === 'app') this.openApp(t.dataset.app);
      else if (v === 'bm') this.openBookmark(+t.dataset.i);
      else if (v === 'url') this.showUrl(dev);
      else if (v === 'info-close') { const b = t.closest('.vm-info'); if (b) b.remove(); }
      else if (v === 'close-tab') this.closeTab(t.dataset.i != null ? +t.dataset.i : undefined);
      else if (v === 'tab') this.switchTab(+t.dataset.i);
      else if (v === 'newtab') { if (!this.state.ended) this.openTab('web/home/search/'); }
      else if (v === 'close-win') { if (!this.state.ended) this.closeWindow(); }
      else if (v === 'pc-min') { if (!this.state.ended) this.minimize(true); }
      else if (v === 'pc-task') { if (!this.state.ended) { if (this.state.pc.closed) this.reopen(); else this.minimize(!this.state.pc.min); } }
      else if (v === 'pc-desk') { if (!this.state.ended && !this.state.pc.closed) this.minimize(!this.state.pc.min); }
      else if (v === 'desk-sel') { this.devEl('pc').querySelectorAll('.dk-i.sel').forEach((x) => x.classList.remove('sel')); t.classList.add('sel'); }
      else if (v === 'result' && this.opts.onResult) this.opts.onResult(this.state.ended);
    }
    openApp(id) {
      const a = this.sc.phone.apps.find((x) => x.id === id); if (!a) return;
      this.state.phone.notes.forEach((n) => { if (n.app === id) n.read = true; });
      if (a.act) this.act(a.act, 'phone');
      else if (a.go) this.go('phone', typeof a.go === 'function' ? a.go(this) : a.go);
      else if (id === 'browser') this.go('phone','web/home/search/');
      else if (id === 'hashire' || id === 'bank') this.go('phone','web/account/' + (id === 'bank' ? 'bank' : 'ship') + '/');
      else this.go('phone', 'app:' + id);
    }
    openBookmark(i) {
      const b = this.sc.pc.bookmarks[i]; if (!b) return;
      if (b.act) this.act(b.act, 'pc');
      else if (b.go) this.go('pc', b.go);
      else if (b.label === 'サガシモ') this.go('pc','web/home/search/');
      else S.web.openDoc(this,'pc',{'ことこと献立帖':'teriyaki','ヒツジネット銀行':'balance','ポチッと通販':'shoes','ハシレ運輸':'delivery'}[b.label]);
    }

    updateDock() {
      this.el.querySelectorAll('.vm-dock button').forEach((b) => {
        const d = b.dataset.to; b.classList.toggle('on', d === this.state.active);
        b.setAttribute('aria-selected', d === this.state.active ? 'true' : 'false');
        b.classList.toggle('unseen', !!this.state.unseen[d] && d !== this.state.active);
      });
      this.el.querySelectorAll('.vm-dev').forEach((d) => d.classList.toggle('on', d.dataset.dev === this.state.active));
    }

    /* 画面の大きさに合わせて縮める（パソコン・タブレットは2台を並べ、スマホは1台ずつ） */
    fit() {
      const stage = this.el.querySelector('.vm-stage');
      const wide = window.innerWidth >= 900;
      this.el.classList.toggle('narrow', !wide);
      this.updateDock();
      let W = stage.clientWidth - 24, H = stage.clientHeight - 22;
      let w, h;
      if (wide) { w = PC.w + GAP + PHONE.w; h = Math.max(PC.h, PHONE.h) + LABEL; }
      else if (this.state.active === 'phone') { w = PHONE.w; h = PHONE.h + LABEL; }
      else { w = PC.w; h = PC.h + LABEL; }
      /* ひとりごとの枠：端末を縮めずに左に置ける余りがあれば左に、なければ端末の上の帯にする */
      const story = this.el.querySelector('.vm-story');
      if (story) {
        const side = wide && W - w * Math.min(1, W / w, H / h) >= STORY_W + 16;
        this.el.classList.toggle('story-side', side); this.el.classList.toggle('story-top', !side);
        if (side) W -= STORY_W + 16; else H -= story.offsetHeight + 8;
      }
      let s = Math.min(1, W / w, H / h);
      const zoomBtn = this.el.querySelector('.vm-zoom');
      const pcNarrow = !wide && this.state.active === 'pc';
      zoomBtn.hidden = !pcNarrow;
      zoomBtn.style.top = story && !this.el.classList.contains('story-side') ? (story.offsetTop + story.offsetHeight + 4) + 'px' : '';
      if (pcNarrow && this.state.pcZoom) s = Math.min(1, Math.max(s, H / h));
      zoomBtn.textContent = this.state.pcZoom ? '画面に合わせる' : '拡大する';
      const fit = this.el.querySelector('.vm-fit'); const holder = this.el.querySelector('.vm-holder');
      fit.style.width = w + 'px';
      fit.style.transform = `scale(${s})`;
      holder.style.width = Math.ceil(w * s) + 'px'; holder.style.height = Math.ceil(h * s) + 'px';
      if (story) { story.style.width = this.el.classList.contains('story-top') ? (wide ? Math.min(W, Math.ceil(w * s)) : W) + 'px' : ''; this.storyMore(); }
    }
  }
  S.VM = VM;
})();

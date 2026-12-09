/* 3本のシナリオで共通に使う部品：スマホのアプリ、架空ブランドのロゴ、家族とのチャット、相談窓口 */
(function () {
  'use strict';
  const S = (window.SagiSim = window.SagiSim || {});
  const I = S.ico;

  /* ===== 架空ブランドのロゴ ===== */
  S.logo = {
    /* ハシレ運輸：緑の地のところでは fill=白・stroke=緑、白い地のところでは fill=緑・stroke=白 */
    hashire: (fill = '#fff', stroke = '#0a7d4f', size = 26) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" rx="7" fill="${fill}"/><rect x="12" y="9" width="12" height="12" rx="2" fill="#ffcc00"/><path d="M4 11h7M6 15h5M4 19h7" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    hitsuji: (size = 28, bg = '#fff') =>
      `<svg width="${size}" height="${size}" viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" rx="7" fill="${bg}"/><circle cx="11" cy="14" r="5" fill="#cfe9f7"/><circle cx="17" cy="12" r="5" fill="#cfe9f7"/><circle cx="19" cy="17" r="5" fill="#cfe9f7"/><circle cx="12" cy="18" r="5" fill="#cfe9f7"/><circle cx="21" cy="21" r="3" fill="#1b6fa3"/></svg>`,
    hoshizora: (size = 28) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" rx="7" fill="#1b2a5c"/><path d="M15 6.5l2.4 5 5.4.7-4 3.7 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.7 5.4-.7z" fill="#f4d35e"/></svg>`,

  };

  /* ===== ホーム画面のアプリ =====
     ふつうのスマホと同じように、使わないアプリも並べる（押すと「表示できる内容はありません」） */
  const g = (d, fill = '#fff', vb = 30) => `<svg viewBox="0 0 ${vb} ${vb}" width="34" height="34" aria-hidden="true">${d.replace(/FILL/g, fill)}</svg>`;
  /* カレンダーのアイコン：本物と同じように、その日の曜日と日付を出す（シナリオの date：「11月18日 水曜日」） */
  const calGlyph = (vm) => {
    const m = /(\d+)月(\d+)日/.exec((vm && vm.sc && vm.sc.date) || '') || [0, 11, 18];
    const w = '日月火水木金土'.charAt(new Date(2026, m[1] - 1, m[2]).getDay());
    return `<span class="cal"><small>${w}曜日</small><b>${+m[2]}</b></span>`;
  };
  const APPS = [
    { id: 'hashire', name: 'ハシレ運輸', bg: '#0a7d4f', glyph: S.logo.hashire('#fff', '#0a7d4f', 34) },
    { id: 'bank', name: 'ヒツジ銀行', bg: '#dff0fa', glyph: S.logo.hitsuji(34, '#dff0fa') },
    { id: 'card', name: 'ホシゾラ', bg: '#1b2a5c', glyph: S.logo.hoshizora(34) },
    { id: 'calendar', name: 'カレンダー', bg: '#fff', glyph: calGlyph },
    { id: 'clock', name: '時計', bg: '#111', glyph: g('<circle cx="15" cy="15" r="11" fill="#fff"/><path d="M15 8v7l4.5 3" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/>') },
    { id: 'weather', name: '天気', bg: 'linear-gradient(180deg,#3b8de0,#6db3f2)', glyph: g('<circle cx="12" cy="12" r="5" fill="#ffd54a"/><path d="M10 22h11a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.5 1.5A3.3 3.3 0 0 0 10 22z" fill="#fff"/>') },
    { id: 'camera', name: 'カメラ', bg: 'linear-gradient(180deg,#d9d9de,#a7a7ad)', glyph: g('<rect x="5" y="9" width="20" height="14" rx="3" fill="#2b2b2e"/><circle cx="15" cy="16" r="4.2" fill="#6b6b70" stroke="#fff" stroke-width="1.4"/><rect x="11" y="6.5" width="8" height="3" rx="1" fill="#2b2b2e"/>') },
    { id: 'settings', name: '設定', bg: 'linear-gradient(180deg,#a3a3a9,#7d7d83)', glyph: g('<path d="M15 9.2a5.8 5.8 0 1 0 0 11.6 5.8 5.8 0 0 0 0-11.6zm0 3a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z" fill="#fff"/><path d="M13.6 4h2.8l.5 2.8 2.4 1 2.3-1.6 2 2-1.6 2.3 1 2.4 2.8.5v2.8l-2.8.5-1 2.4 1.6 2.3-2 2-2.3-1.6-2.4 1-.5 2.8h-2.8l-.5-2.8-2.4-1-2.3 1.6-2-2 1.6-2.3-1-2.4-2.8-.5v-2.8l2.8-.5 1-2.4-1.6-2.3 2-2 2.3 1.6 2.4-1z" fill="none" stroke="#fff" stroke-width="1.6"/>') },
    { id: 'tel', name: '電話', bg: 'linear-gradient(180deg,#5fe07a,#2fbf4f)', dock: true, glyph: g('<path d="M10.2 6.5h3l1.3 4.4-2 1.7a13 13 0 0 0 5 5l1.7-2 4.4 1.3v3c0 1.2-1 2.1-2.2 2.1C13.7 22 8 16.3 8 8.7c0-1.2 1-2.2 2.2-2.2z" fill="#fff"/>') },
    { id: 'browser', name: 'ブラウザ', bg: '#fff', dock: true, glyph: g('<circle cx="15" cy="15" r="11.5" fill="none" stroke="#1a73e8" stroke-width="1.6"/><path d="M15 4.5v2M15 23.5v2M4.5 15h2M23.5 15h2" stroke="#1a73e8" stroke-width="1.4"/><path d="M20.5 9.5l-3.6 7.4-7.4 3.6 3.6-7.4z" fill="#e8453c"/><path d="M12.9 12.9l4 4-7.4 3.6z" fill="#1a73e8"/>') },
    { id: 'sms', name: 'メッセージ', bg: 'linear-gradient(180deg,#5fe07a,#2fbf4f)', dock: true, glyph: g('<path d="M15 6.5c-5.5 0-10 3.5-10 7.9 0 2.5 1.4 4.7 3.7 6.1L8 24l4-2.1c1 .2 2 .3 3 .3 5.5 0 10-3.5 10-7.8S20.5 6.5 15 6.5z" fill="#fff"/>') },
    { id: 'tomo', name: 'トモトモ', bg: '#ff8a3d', dock: true, glyph: g('<path d="M12 7c-4.4 0-8 2.8-8 6.3 0 2 1.2 3.8 3.1 4.9L6.5 21l3.2-1.6c.7.2 1.5.2 2.3.2 4.4 0 8-2.8 8-6.3S16.4 7 12 7z" fill="#fff"/><circle cx="21.5" cy="17.5" r="5" fill="#fff" opacity=".85"/>') },
  ];
  /* シナリオごとに、アプリを押したときの動きを足す：{ hashire: { act: 'open-hs-app' }, ... }。メッセージのアプリに並べるSMSは sc.smsThreads に書く */
  S.apps = (over) => APPS.map((a) => Object.assign({}, a, over[a.id] || {}));

  /* ===== iOS のような画面の上の部分（戻る・題名） ===== */
  S.iosNav = (title, opt = {}) => `<div class="ios-nav ${opt.cls || ''}"><button type="button" class="back" data-back aria-label="戻る">${I.back}${opt.backLabel ? `<span>${S.esc(opt.backLabel)}</span>` : ''}</button><b>${title}</b><span>${opt.right || ''}</span></div>`;

  /* ===== スマホのブラウザ（アドレスバーは下。ドメインだけを表示し、押すとURL全体が出る） ===== */
  S.mBrowser = ({ host, body, close, clue }) => `<div class="mb-page">${body}</div>
    <div class="mb-bar"><button type="button" class="mb-url ${clue ? 'clue' : ''}" data-vm="url" ${clue || ''}><span class="aa">ぁあ</span><span class="host">${S.esc(host)}</span><span class="re">${I.reload}</span></button>
      ${close ? `<button type="button" class="mb-x" data-act="${close}" aria-label="ページを閉じる">${I.x}</button>` : ''}</div>
    <div class="mb-tool"><button type="button" data-back aria-label="戻る">${I.back}</button><button type="button" data-vm="forward" aria-label="進む">${I.fwd}</button><button type="button" data-vm="find" aria-label="ページ内検索">${I.search}</button><button type="button" data-web="web/home/search/" aria-label="検索ホーム">${I.tabs}</button></div>`;

  /* ===== チャットアプリ「トモトモ」（どのシナリオでも同じ） =====
     見た目は、国内でいちばん使われているチャットアプリの公式ガイドの画面（2026年12月6日に見た）に合わせた：
     トーク一覧は、左上に黒い丸の「トーク▾」（押すと並べ替え）と「友だち」、検索欄、フォルダーのチップ（すべて・友だち・グループ・公式アカウント）、
     行ごとに丸いアイコン・名前（グループは人数）・最後のメッセージ・時刻・緑の未読の数。下にタブ（ホーム・トーク・通話）。
     トークの中は、青みがかった灰色の地、相手は白い吹き出しと丸い顔、自分は緑の吹き出しで左に「既読」と時刻、下に入力欄。
     家族への相談は、家族のグループか、お母さん・ゆうきとのトークから送れる */
  const tsvg = (d, s = 22) => S.svg(d, { s, w: 1.8 });
  const TI = {
    search: tsvg('<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>'),
    tel: tsvg('<path d="M7.5 4.5h3l1.3 4-2 1.6a11 11 0 0 0 4.6 4.6l1.6-2 4 1.3v3c0 1.1-.9 2-2 2C10.6 19 5 13.4 5 6.5c0-1.1.9-2 2-2z"/>'),
    menu: tsvg('<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>'),
    home: tsvg('<path d="M4.5 11L12 4.8l7.5 6.2v8.5h-5v-5h-5v5h-5z"/>', 24),
    talk: tsvg('<path d="M12 5c-4.7 0-8.5 3-8.5 6.7 0 2.1 1.2 4 3.1 5.2L6 20l3.4-1.8c.8.2 1.7.3 2.6.3 4.7 0 8.5-3 8.5-6.8S16.7 5 12 5z"/>', 24),
    call: tsvg('<path d="M7.5 4.5h3l1.3 4-2 1.6a11 11 0 0 0 4.6 4.6l1.6-2 4 1.3v3c0 1.1-.9 2-2 2C10.6 19 5 13.4 5 6.5c0-1.1.9-2 2-2z"/>', 24),
    pin: tsvg('<path d="M9.5 4h5l-.8 5 2.8 3h-9l2.8-3zM12 12v7"/>', 14),
    mute: tsvg('<path d="M5 9.5h3l4-3.5v12l-4-3.5H5z"/><path d="M15.5 9.5l4 5M19.5 9.5l-4 5"/>', 14),
    ann: tsvg('<path d="M4 10v4h3l7 4.5v-13L7 10z"/><path d="M17.5 9.5a3.6 3.6 0 0 1 0 5"/>', 18),
    down: tsvg('<path d="M7 10l5 5 5-5"/>', 18),
    chev: tsvg('<path d="M10 7l5 5-5 5"/>', 16),
    star: S.svg('<path d="M12 4.5l2.3 4.7 5.2.8-3.8 3.6.9 5.1L12 16.3l-4.6 2.4.9-5.1L4.5 10l5.2-.8z"/>', { s: 13, fill: true }),
    ok: '<svg class="tt-ok" viewBox="0 0 16 16" width="14" height="14" aria-label="公式アカウント" role="img"><path d="M8 1.2l5.6 2.2v4c0 3.5-2.4 6.2-5.6 7.4C4.8 13.6 2.4 10.9 2.4 7.4v-4z" fill="#06c755"/><path d="M5.3 8l1.9 1.9 3.6-3.8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  /* 友だち・グループ・公式アカウント。log：['day', 日付] ['in', 文, 時刻, 送った人] ['out', 文, 時刻] ['card', 見出し, 本文, 時刻] */
  const TT = {
    mom: { name: 'お母さん', kind: 'friend', face: 'お', color: '#c76f8e', num: '09043851162', fav: true, status: '寒くなってきたね。あたたかくしてね',
      log: [['day', '11/16(月)'], ['in', 'みかん、たくさん届いたから送るね', '18:02'], ['out', 'ありがとう！楽しみにしてる', '18:10'], ['in', '明日には着くと思うよ', '18:12']] },
    yuki: { name: 'ゆうき', kind: 'friend', face: 'ゆ', color: '#5a8f6f', num: '08029476630', status: '',
      log: [['day', '11/15(日)'], ['in', 'この前の旅行の写真、アルバムに入れておいたよ', '21:40'], ['out', 'ありがとう！あとで見るね', '21:52']] },
    satomi: { name: 'さとみ', kind: 'friend', face: 'さ', color: '#d08a2e', unread: 1, status: 'パン作りにはまっています',
      log: [['day', '11/16(月)'], ['in', '来週のランチ、駅前のパン屋さんのカフェはどう？', '12:31']] },
    chonai: { name: 'そよかぜ三丁目町内会', n: 24, kind: 'group', face: 'そ', color: '#e0a03a', mute: true, unread: 2,
      log: [['day', '11/14(土)'], ['in', '12月の清掃活動は、6日（日）の9時からです。軍手とごみ袋は町内会で用意します', '10:05', '会長 たなか'], ['in', '回覧板も今週中に回します。よろしくお願いします', '10:06', '会長 たなか']] },
    tomo: { name: 'トモトモ', kind: 'official', face: 'ト', color: '#ff8a3d', unread: 1,
      log: [['day', '11/12(木)'], ['card', 'アカウントを守りましょう', 'トモトモの運営から、パスワードや認証番号を聞くことはありません。だれかに聞かれても、教えないでください。アプリにパスコードを付けると、ほかの人に開かれにくくなります。', '10:00']] },
    bank: { name: 'ヒツジネット銀行', kind: 'official', face: 'ヒ', color: '#dff0fa', logo: S.logo.hitsuji(46, '#dff0fa'), logoSm: S.logo.hitsuji(32, '#dff0fa'),
      log: [['day', '11/10(火)'], ['card', '不審なSMS・メールにご注意ください', '当行から、SMSやメールで、暗証番号やワンタイムパスワードの入力をお願いすることはありません。お取引の確認は、公式アプリでどうぞ。', '12:00']] },
  };
  /* トークの中の未読の数（ホーム画面のアイコンの数字に足す。通知をオフにしたトークは数えない。開いたら減る） */
  S.tomoUnread = (vm) => Object.keys(TT).reduce((n, k) => n + (TT[k].unread && !TT[k].mute && !vm.flags['tmRead_' + k] ? TT[k].unread : 0), 0);
  const FAM = { name: '家族', n: 3, kind: 'group', face: '家', color: '#5a8f6f', pin: true, fav: true, log: [['day', '11/17(火)'], ['out', 'ありがとう！楽しみ', '20:31']] };
  S.tomoIcons = TI;
  const tav = (c, cls = '') => `<span class="tt-av ${cls}" style="background:${c.color}">${c.logo || S.esc(c.face)}</span>`;
  /* シナリオの日付（「11月18日 水曜日」）。前の日のトークは「昨日」と出す */
  const tday = (vm) => { const m = /(\d+)月(\d+)日/.exec((vm.sc && vm.sc.date) || ''); return m ? [+m[1], +m[2]] : [11, 18]; };
  const tclock = (vm) => (vm.sc && vm.sc.clock) || '9:41';
  const lastOf = (log) => { const day = log.filter((e) => e[0] === 'day').pop()[1].slice(0, 5); const e = log[log.length - 1]; return { day, time: e[e[0] === 'card' ? 3 : 2], text: e[1] }; };
  const stamp = (md, hm) => { const [m, d] = md.split('/').map(Number); const [h, mi] = hm.split(':').map(Number); return ((m * 100 + d) * 100 + h) * 100 + mi; };
  const tomoIn = (who, text, time, seq, opt = {}) => `<div class="tm-row ${seq ? 'seq' : ''}"><span class="tm-face" style="background:${opt.color || (who === 'お母さん' ? '#c76f8e' : '#5a8f6f')}">${opt.logo || S.esc(who.charAt(0))}</span><div>${opt.noName ? '' : `<small>${S.esc(who)}</small>`}<div class="tm-line"><p class="tm-b in">${S.esc(text)}</p><time>${time}</time></div></div></div>`;
  const tomoOut = (text, time, read = '既読 2') => `<div class="tm-line out"><span class="tm-read">${read}<br>${time}</span><p class="tm-b out">${S.esc(text)}</p></div>`;
  const tomoBar = (inner) => `<div class="tm-compose"><span class="tm-tools">${tsvg('<path d="M12 5v14M5 12h14"/>')}${tsvg('<rect x="3.5" y="7" width="17" height="12" rx="2.5"/><circle cx="12" cy="13" r="3.2"/><path d="M8.5 7l1.5-2.5h4L15.5 7"/>')}${tsvg('<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M5 17l4.5-4.5 3 3 2.5-2.5L19.5 17"/>')}</span>${inner}</div>`;
  /* トークの中の1行（1対1のトークでは、相手の名前を出さない） */
  const logHTML = (c, log) => log.map((e) => {
    if (e[0] === 'day') return `<div class="tm-day">${S.esc(e[1])}</div>`;
    if (e[0] === 'out') return tomoOut(e[1], e[2], c.kind === 'group' ? `既読 ${c.n - 1}` : '既読');
    if (e[0] === 'card') return `<div class="tm-row"><span class="tm-face" style="background:${c.color}">${c.logoSm || S.esc(c.face)}</span><div><div class="tm-line"><div class="tt-card"><b>${S.esc(e[1])}</b><p>${S.esc(e[2])}</p></div><time>${e[3]}</time></div></div></div>`;
    return tomoIn(e[3] || c.name, e[1], e[2], false, { color: c.color, noName: c.kind !== 'group' });
  }).join('');
  const tHead = (title, icons = '') => `<div class="tm-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><b>${title}</b><span class="tm-ic">${icons}</span></div>`;
  const tTabs = (cur) => `<nav class="tt-tabs">${[['tomo-home', 'ホーム', TI.home], ['tomo-list', 'トーク', TI.talk], ['tomo-calls', '通話', TI.call]].map(([id, l, ic]) => `<button type="button" class="${cur === id ? 'on' : ''}" data-go="${id}" data-replace${cur === id ? ' aria-current="page"' : ''}>${ic}<span>${l}</span></button>`).join('')}</nav>`;

  /* rows：シナリオが足すトーク（⑥の招待制のグループ）。(vm) => [{ name, n, kind, face, color, go, last, time, unread, stamp }] */
  /* ready：相談の文（ask）に書いてあることが、もう起きたか。まだのときは、トークの下の欄を空にし、電話でも相談の話をしない */
  S.consultReady = (vm) => { const t = vm.sc.screens && vm.sc.screens.tomo; return !(t && t.ready) || !!t.ready(vm); };
  S.tomoScreens = ({ ask, replies, rows, ready }) => {
    const done = (vm, k) => (vm.flags.tmDone || {})[k];
    /* 1対1で相談したときは、家族の返事をその人の言葉として返す */
    const mine = (c) => replies.map((r) => ({ who: c.name, text: r.text }));
    const sendBtn = `<button type="button" class="tm-send" data-act="consult"><span>${S.esc(ask)}</span><b aria-label="送信">${tsvg('<path d="M4 12l16-7.5-5.5 16-3-6.5z"/><path d="M11.5 14l3-3.5"/>', 18)}送信</b></button>`;
    const talks = (vm) => {
      const [m, d] = tday(vm); const now = (md) => md === `${m}/${d - 1}` ? '昨日' : md;
      const today = `${m}/${d}`; const clk = tclock(vm);
      const fam = done(vm, 'fam')
        ? Object.assign({}, FAM, { id: 'fam', go: 'tomo-done', last: replies[replies.length - 1].text, time: clk, stamp: stamp(today, clk) })
        : Object.assign({}, FAM, { id: 'fam', go: 'tomo', last: 'ありがとう！楽しみ', time: now('11/17'), stamp: stamp('11/17', '20:31') });
      const ppl = Object.keys(TT).map((k) => {
        const c = TT[k]; const l = lastOf(c.log); const dn = done(vm, k);
        return Object.assign({}, c, { id: k, go: dn ? 'tomo-done-' + k : 'tomo-c-' + k, last: dn ? replies[replies.length - 1].text : l.text,
          time: dn ? clk : now(l.day), stamp: dn ? stamp(today, clk) : stamp(l.day, l.time), unread: c.unread && !vm.flags['tmRead_' + k] ? c.unread : 0 });
      });
      return (rows ? rows(vm) : []).map((r) => Object.assign({ stamp: stamp(today, clk) }, r)).concat([fam], ppl);
    };
    const row = (r) => `<button type="button" class="tt-row" data-go="${r.go}">${tav(r)}<span class="tt-m"><b><span>${S.esc(r.name)}</span>${r.n ? `<em>(${r.n})</em>` : ''}${r.kind === 'official' ? TI.ok : ''}${r.mute ? `<i class="tt-mute" aria-label="通知オフ">${TI.mute}</i>` : ''}</b><small>${S.esc(r.last)}</small></span>
      <span class="tt-r"><time>${r.time}</time>${r.unread ? `<i class="tt-badge" aria-label="未読${r.unread}件">${r.unread}</i>` : r.pin ? `<i class="tt-pin" aria-label="ピン留め">${TI.pin}</i>` : ''}</span></button>`;
    /* 友だちの一覧（ホームのタブと、トークの「友だち」） */
    const friendRow = (r) => `<button type="button" class="tt-row fr" data-go="${r.kind === 'friend' ? 'tomo-p-' + r.id : r.go}">${tav(r)}<span class="tt-m"><b><span>${S.esc(r.name)}</span>${r.n ? `<em>(${r.n})</em>` : ''}${r.kind === 'official' ? TI.ok : ''}</b>${r.status ? `<small>${S.esc(r.status)}</small>` : ''}</span></button>`;
    const friendsHTML = (vm) => {
      const all = talks(vm); const sec = (t, l) => (l.length ? `<h4 class="tt-sec">${t} <small>${l.length}</small></h4>${l.map(friendRow).join('')}` : '');
      return sec('お気に入り', all.filter((r) => r.fav)) + sec('グループ', all.filter((r) => r.kind === 'group')) + sec('友だち', all.filter((r) => r.kind === 'friend')) + sec('公式アカウント', all.filter((r) => r.kind === 'official'));
    };
    const listHTML = (vm) => {
      const f = vm.flags; const view = f.tmView === 'friends' ? 'friends' : 'talk'; const sort = f.tmSort || 'time'; const folder = f.tmFolder || 'all';
      let list = talks(vm).filter((r) => folder === 'all' || r.kind === folder);
      const key = (r) => [sort === 'unread' ? (r.unread ? 1 : 0) : sort === 'fav' ? (r.fav ? 1 : 0) : (r.pin ? 1 : 0), r.stamp];
      list = list.sort((a, b) => { const x = key(a), y = key(b); return y[0] - x[0] || y[1] - x[1]; });
      const pills = `<span class="tt-pills"><button type="button" class="${view === 'talk' ? 'on' : ''}" ${view === 'talk' ? `data-vm="toggle" data-flag="tmSortOpen" aria-expanded="${!!f.tmSortOpen}"` : 'data-vm="set" data-flag="tmView" data-value="talk"'}>トーク${view === 'talk' ? '<i>▾</i>' : ''}</button><button type="button" class="${view === 'friends' ? 'on' : ''}" data-vm="set" data-flag="tmView" data-value="friends" data-unset="tmSortOpen">友だち</button></span>`;
      const menu = view === 'talk' && f.tmSortOpen ? `<div class="tt-sort" role="menu"><small>トークを並べ替える</small>${[['time', '受信時間'], ['unread', '未読メッセージ'], ['fav', 'お気に入り']].map(([v, l]) => `<button type="button" role="menuitemradio" aria-checked="${sort === v}" data-vm="set" data-flag="tmSort" data-value="${v}" data-unset="tmSortOpen"><i>${sort === v ? '✓' : ''}</i>${l}</button>`).join('')}</div>` : '';
      const chips = `<div class="tt-chips">${[['all', 'すべて'], ['friend', '友だち'], ['group', 'グループ'], ['official', '公式アカウント']].map(([v, l]) => `<button type="button" class="${folder === v ? 'on' : ''}" aria-pressed="${folder === v}" data-vm="set" data-flag="tmFolder" data-value="${v}">${l}</button>`).join('')}</div>`;
      const body = view === 'friends' ? friendsHTML(vm) : chips + (list.length ? list.map(row).join('') : '<p class="tt-none">トークはありません</p>');
      return `<div class="tt"><div class="tt-hd">${pills}<span class="tt-ic"><button type="button" data-vm="find" aria-label="検索">${TI.search}</button></span></div>${menu}
        <div class="tt-scroll"><button type="button" class="tt-sbar" data-vm="find">${TI.search}<span>検索</span></button>${body}</div>${tTabs('tomo-list')}</div>`;
    };
    const homeHTML = (vm) => `<div class="tt"><div class="tt-hd"><span></span><span class="tt-ic"><button type="button" data-vm="find" aria-label="検索">${TI.search}</button></span></div>
      <div class="tt-scroll"><div class="tt-me"><span><b>山田 恵子</b><small>おうちごはん、毎日たのしく</small></span>${tav({ face: '恵', color: '#e0a03a' }, 'xl')}</div>
      <button type="button" class="tt-sbar" data-vm="find">${TI.search}<span>検索</span></button><h3 class="tt-h3">友だちリスト</h3>${friendsHTML(vm)}</div>${tTabs('tomo-home')}</div>`;
    /* 通話の履歴：押すと、その人に電話する */
    const CALLS = [['mom', '音声通話（発信）・12分', '11/16'], ['yuki', '不在着信', '11/8'], ['mom', '音声通話（着信）・5分', '11/3']];
    const callsHTML = (vm) => `<div class="tt"><div class="tt-hd"><b class="tt-title">通話</b><span></span></div>
      <div class="tt-scroll"><h4 class="tt-sec">履歴</h4>${CALLS.map(([k, t, d]) => { const c = TT[k]; return `<button type="button" class="tt-row" data-vm="dial" data-num="${c.num}" aria-label="${c.name}に電話">${tav(c)}<span class="tt-m"><b><span>${c.name}</span></b><small class="${/不在/.test(t) ? 'miss' : ''}">${t}</small></span><span class="tt-r"><time>${d}</time><i class="tt-callic">${TI.tel}</i></span></button>`; }).join('')}</div>${tTabs('tomo-calls')}</div>`;
    /* 1対1・町内会・公式アカウントのトーク。done：相談を送ったあと */
    const chatHTML = (vm, k, dn) => {
      const c = TT[k]; const seq = dn && !vm.flags['tmShown_' + k];
      const icons = `<button type="button" data-vm="find" aria-label="トーク内を検索">${TI.search}</button>${c.num ? `<button type="button" data-vm="dial" data-num="${c.num}" aria-label="${c.name}に電話">${TI.tel}</button>` : ''}${c.kind === 'friend' ? `<button type="button" data-go="tomo-p-${k}" aria-label="プロフィール">${TI.menu}</button>` : ''}`;
      const add = dn ? `<div class="tm-day">今日</div>${tomoOut(ask, tclock(vm), '既読')}${mine(c).map((r) => tomoIn(r.who, r.text, tclock(vm), seq, { color: c.color, noName: true })).join('')}` : '';
      return `<div class="tt-room">${tHead(S.esc(c.name) + (c.n ? ` (${c.n})` : ''), icons)}<div class="tm-chat chat">${logHTML(c, c.log)}${add}</div>${tomoBar(c.num && !dn && S.consultReady(vm) ? sendBtn : '<span class="tm-input">Aa</span>')}</div>`;
    };
    const profHTML = (vm, k) => { const c = TT[k];
      return `<div class="tt-prof" style="--c:${c.color}"><div class="tt-ph"><button type="button" data-back aria-label="閉じる">${I.x}</button></div>
        <div class="tt-pc">${tav(c, 'xxl')}<b>${S.esc(c.name)}</b>${c.status ? `<small>${S.esc(c.status)}</small>` : ''}</div>
        <div class="tt-pb"><button type="button" data-go="${done(vm, k) ? 'tomo-done-' + k : 'tomo-c-' + k}">${TI.talk}<span>トーク</span></button>${c.num ? `<button type="button" data-vm="dial" data-num="${c.num}">${TI.call}<span>音声通話</span></button>` : ''}</div></div>`; };

    const famHead = tHead('家族 (3)', `<button type="button" data-vm="find" aria-label="トーク内を検索">${TI.search}</button><button type="button" data-vm="dial" data-num="09043851162" aria-label="お母さんに電話">${TI.tel}</button><button type="button" data-go="phone:app:tel/contacts" aria-label="メンバー">${TI.menu}</button>`);
    const famLog = `<div class="tm-day">11/17(火)</div>${tomoIn('ゆうき', '今度の日曜、みんなでごはん行こうね', '20:14')}${tomoIn('お母さん', 'いいね、駅前のお店を予約しておくね', '20:20')}${tomoOut('ありがとう！楽しみ', '20:31')}`;
    const W = { bg: '#fff', fg: '#111' }; const B = { bg: '#8fa8d4', fg: '#111' };
    const out = {
      'tomo-list': { dev: 'phone', bar: W, html: listHTML },
      'tomo-home': { dev: 'phone', bar: W, html: homeHTML },
      'tomo-calls': { dev: 'phone', bar: W, html: callsHTML },
      tomo: {
        dev: 'phone', bar: B, consult: { ask, replies }, ready,
        html: (vm) => `${famHead}<div class="tm-chat chat">${famLog}</div>${tomoBar(S.consultReady(vm) ? sendBtn : '<span class="tm-input">Aa</span>')}`,
      },
      'tomo-done': {
        dev: 'phone', bar: B,
        html: (vm) => `${famHead}<div class="tm-chat chat">${famLog}<div class="tm-day">今日</div>${tomoOut(ask, tclock(vm))}
          ${replies.map((r) => tomoIn(r.who, r.text, tclock(vm), !vm.flags.tmShown_fam)).join('')}</div>${tomoBar('<span class="tm-input">Aa</span>')}`,
        onEnter: (vm) => { vm.seq('phone', 1000); vm.flags.tmShown_fam = true; },
      },
    };
    Object.keys(TT).forEach((k) => {
      out['tomo-c-' + k] = { dev: 'phone', bar: B, html: (vm) => chatHTML(vm, k, false), onEnter: (vm) => { vm.flags['tmRead_' + k] = true; } };
      if (TT[k].num) out['tomo-done-' + k] = { dev: 'phone', bar: B, html: (vm) => chatHTML(vm, k, true), onEnter: (vm) => { vm.seq('phone', 1000); vm.flags['tmShown_' + k] = true; } };
      if (TT[k].kind === 'friend') out['tomo-p-' + k] = { dev: 'phone', bar: { bg: TT[k].color, fg: '#fff' }, html: (vm) => profHTML(vm, k) };
    });
    return out;
  };
  /* 相談は、家族のグループか、お母さん・ゆうきとのトークから送る（送ったトークで、返事が来る） */
  S.consultAction = { kind: 'check', label: '家族に相談した', run: (vm) => {
    const m = /^tomo-c-(\w+)$/.exec(vm.top('phone') || ''); const k = m ? m[1] : 'fam';
    vm.flags.tmDone = Object.assign({}, vm.flags.tmDone, { [k]: true });
    vm.go('phone', k === 'fam' ? 'tomo-done' : 'tomo-done-' + k, { replace: true });
  } };

  /* 解説と相談先で使う、本物の相談窓口（2026年11月19日に公式の情報で確かめた） */
  S.contacts = [
    { name: '警察相談専用電話', tel: '#9110', note: '緊急ではない警察への相談。受付時間は都道府県によって違う（平日 8:30〜17:15 が目安）。事件・事故で緊急のときは 110番' },
    { name: '消費者ホットライン', tel: '188', note: '近くの消費生活センターなどにつながる。ネット通販のトラブルや、お金を払ってしまったときの相談' },
    { name: 'IPA 情報セキュリティ安心相談窓口', tel: '03-5978-7509', note: '偽の警告画面（サポート詐欺）やウイルスの相談。平日 10:00〜17:00（土日祝日・年末年始を除く）' },
  ];
})();

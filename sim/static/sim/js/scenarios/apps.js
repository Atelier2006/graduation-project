/* スマホのホーム画面の、どのシナリオにもあるアプリの中身（カレンダー・時計・天気・カメラ・写真・設定・カード・メッセージ・電話）
   シナリオでアプリの動きを決めていないときに開く。'app:settings/update' のように、/ の後ろはアプリの中のページ。
   電話からは、相談窓口（188・#9110）や家族に、本当にかけられる（かけると「確かめた」記録が残る） */
(function () {
  'use strict';
  const S = window.SagiSim;
  const I = S.ico; const esc = S.esc;
  const g = (d, s = 22, w = 1.7) => S.svg(d, { s, w });

  /* ===== シナリオの日付（'11月18日 水曜日'）から、年・月・日 ===== */
  const today = (vm) => { const m = /(\d+)月(\d+)日/.exec(vm.sc.date || '') || [0, 11, 18]; return { y: 2026, m: +m[1], d: +m[2] }; };
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  const wd = (y, m, d) => WD[new Date(y, m - 1, d).getDay()];

  /* ===== 家族・相談窓口の電話番号 ===== */
  const FAMILY = {
    '09043851162': { name: 'お母さん', face: 'm', show: '090-4385-1162' },
    '08029476630': { name: 'ゆうき', face: 'y', show: '080-2947-6630' },
  };
  const IPA = '0359787509';
  const HOTLINE = {
    /* 188 は、つながる先の市の消費生活センターの受付時間（平日 9:00〜16:00。市のページと同じ）だけ、人が出る */
    188: { name: '消費者ホットライン', show: '188', hours: [9, 16], first: ['消費者ホットラインです。お住まいの地域の、消費生活センターにおつなぎします。', 'そよかぜ市消費生活センターです。どうされましたか？'],
      closed: ['消費者ホットラインです。', 'お住まいの地域の消費生活センターは、本日の受付を終了しました。', '受付時間は、平日の午前9時から午後4時までです。おそれいりますが、受付時間内に、おかけ直しください。'] },
    /* #9110 は、相談係の時間（平日 8:30〜17:15）の外は、当直の人が出る */
    '#9110': { name: '警察相談専用電話', show: '#9110', day: [8.5, 17.25], first: ['警察相談専用電話です。最寄りの警察の相談窓口におつなぎします。', 'そよかぜ警察署 相談係です。どうされましたか？'],
      night: ['警察相談専用電話です。最寄りの警察の相談窓口におつなぎします。', 'そよかぜ警察署です。ただいま相談の受付時間外のため、当直の者がうかがいます。どうされましたか？'] },
    /* IPA の相談窓口の受付は、平日の 10:00〜17:00（土日・祝日・年末年始を除く）。時間外にかけると、案内が流れて切れる */
    [IPA]: { name: 'IPA 情報セキュリティ安心相談窓口', show: '03-5978-7509', hours: [10, 17],
      first: ['お電話ありがとうございます。情報セキュリティ安心相談窓口です。', 'どのようなご相談でしょうか？'],
      closed: ['お電話ありがとうございます。情報セキュリティ安心相談窓口です。', 'ただいまの時間は、受付時間外です。', '受付時間は、土曜・日曜・祝日と年末年始を除く、平日の午前10時から午後5時までです。'] },
  };
  /* 窓口が開いている時間か（シナリオの日付と時刻で決める） */
  const isOpen = (vm, n) => { const h = HOTLINE[n] && HOTLINE[n].hours; return !h || inHours(vm, h); };
  /* はじめの言葉（#9110 は、時間外なら当直） */
  const firstOf = (vm, n) => (HOTLINE[n].night && !inHours(vm, HOTLINE[n].day) ? HOTLINE[n].night : HOTLINE[n].first);
  const inHours = (vm, h) => {
    const t = today(vm); const w = new Date(t.y, t.m - 1, t.d).getDay();
    const off = (t.m === 11 && (t.d === 3 || t.d === 23)) || (t.m === 12 && t.d >= 29) || (t.m === 1 && t.d <= 3);
    const [hh, mm] = String(vm.sc.clock || '9:41').split(':').map(Number);
    return w > 0 && w < 6 && !off && hh + mm / 60 >= h[0] && hh < h[1];
  };
  const digits = (n) => String(n || '').normalize('NFKC').replace(/[^\d#*+]/g, '');

  /* 履歴に、かけた電話を足す（新しいものが先頭。時刻は、画面の上の時計と同じ） */
  S.addRecent = (vm, n) => {
    vm.flags.recSeq = (vm.flags.recSeq || 0) + 1;
    (vm.flags.recents ||= []).unshift({ id: 'u' + vm.flags.recSeq, n, kind: 'out', at: vm.sc.clock || '9:41' });
  };
  /* 電話をかける（キーパッド・履歴・連絡先・チャットの電話のボタンから） */
  /* 機内モードのときは、電話をかけられない */
  S.planeBlocked = (vm) => { if (!vm.flags.on_plane) return false; vm.info('phone', '機内モード', '電話をかけるには、機内モードをオフにしてください。'); return true; };
  S.dial = (vm, raw) => {
    const n = digits(raw); if (!n) return;
    if (S.planeBlocked(vm)) return;
    vm.flags.telTyped = '';
    /* 新しくかける電話：前にかけたときの通話時間・ボタンの状態・出した文を消しておく */
    vm.flags.calls = Object.assign({}, vm.flags.calls, { [n]: {} });
    if (vm.flags.callSeen) delete vm.flags.callSeen['app:tel/call/' + encodeURIComponent(n)];
    /* シナリオの中の番号（詐欺の番号など）は、シナリオが決める（履歴にも、シナリオの call が足す） */
    if (vm.sc.onDial && vm.sc.onDial(vm, n) === true) return;
    S.addRecent(vm, n);
    /* 相談することが、まだ起きていないとき（S.consultReady）は、ふつうの電話なので記録しない */
    const ready = S.consultReady(vm) || !!heldCall(vm);
    if (HOTLINE[n]) { if (isOpen(vm, n) && ready) vm.log('check', `${HOTLINE[n].name}（${HOTLINE[n].show}）に電話で相談した`, 'phone'); }
    else if (FAMILY[n] && ready) { vm.log('check', '家族に相談した', 'phone'); }
    vm.go('phone', 'app:tel/call/' + encodeURIComponent(n));
  };

  /* ===== 共通の部品 ===== */
  const nav = (title, opt = {}) => S.iosNav(esc(title), opt);
  const row = (label, opt = {}) => {
    const inner = `${opt.icon ? `<i class="ap-ri" style="background:${opt.color || '#8e8e93'}">${opt.icon}</i>` : ''}<span class="ap-rl">${label}${opt.sub ? `<small>${opt.sub}</small>` : ''}</span>${opt.value != null ? `<span class="ap-rv">${opt.value}</span>` : ''}`;
    if (opt.flag) return `<button type="button" class="ap-row" ${opt.fn ? `data-vm="ui" data-fn="${opt.fn}"` : 'data-vm="toggle"'} data-flag="${opt.flag}" role="switch" aria-checked="${opt.on}">${inner}<span class="ap-sw ${opt.on ? 'on' : ''}"><i></i></span></button>`;
    if (opt.go) return `<button type="button" class="ap-row" data-go="phone:app:${opt.go}">${inner}<span class="ap-chev">${I.chevron}</span></button>`;
    if (opt.attrs) return `<button type="button" class="ap-row" ${opt.attrs}>${inner}</button>`;
    return `<div class="ap-row">${inner}</div>`;
  };
  const group = (rows, head, foot) => `${head ? `<h4 class="ap-gh">${head}</h4>` : ''}<div class="ap-group">${rows.join('')}</div>${foot ? `<p class="ap-gf">${foot}</p>` : ''}`;
  /* 設定のスイッチ。はじめがオンのものは off_○○、はじめがオフのものは on_○○ に、切りかえたことを覚える */
  const flagOf = (key, dflt) => (dflt === false ? 'on_' : 'off_') + key;
  const on = (vm, key, dflt) => (dflt === false ? !!vm.flags[flagOf(key, dflt)] : !vm.flags[flagOf(key, dflt)]);
  const sw = (vm, key, label, opt = {}) => row(label, Object.assign({}, opt, { flag: flagOf(key, opt.dflt), on: on(vm, key, opt.dflt) }));
  const tabbar = (items, cur) => `<nav class="ap-tabs">${items.map(([id, label, icon, go]) => `<button type="button" class="${id === cur ? 'on' : ''}" data-go="${go}" data-replace ${id === cur ? 'aria-current="page"' : ''}>${icon}<span>${label}</span></button>`).join('')}</nav>`;

  /* ===== カレンダー ===== */
  const EVENTS = {
    11: { 3: [['文化の日', '祝日']], 10: [['ポチッと通販 お届け', '午前中']], 11: [['燃えないごみ', '']], 20: [['歯医者（定期検診）', '10:30']], 22: [['家族でごはん（駅前のお店）', '18:00']], 23: [['勤労感謝の日', '祝日']], 25: [['燃えないごみ', '']], 30: [['電気料金の引き落とし', '']] },
    12: { 9: [['燃えないごみ', '']], 10: [['歯医者', '10:30']], 18: [['職場の忘年会', '19:00']], 23: [['燃えないごみ', '']], 25: [['ゆうき 誕生日', '']], 29: [['年末年始の休み（〜1/4）', '']] },
  };
  const calendar = (vm) => {
    const t = today(vm); const sel = +(vm.flags.calDay || t.d);
    const first = new Date(t.y, t.m - 1, 1).getDay(); const days = new Date(t.y, t.m, 0).getDate();
    const ev = EVENTS[t.m] || {};
    const cells = Array(first).fill('<span></span>').concat(Array.from({ length: days }, (_, i) => {
      const d = i + 1; const cls = [d === t.d ? 'today' : '', d === sel ? 'sel' : '', (first + i) % 7 === 0 ? 'sun' : (first + i) % 7 === 6 ? 'sat' : ''].join(' ');
      return `<button type="button" class="${cls}" data-vm="set" data-flag="calDay" data-value="${d}" aria-label="${t.m}月${d}日${ev[d] ? '（予定あり）' : ''}">${d}${ev[d] ? '<i></i>' : ''}</button>`;
    }));
    const list = ev[sel] || [];
    return { bar: { bg: '#fff', fg: '#111' }, html: `<div class="ap ap-cal">${nav(`${t.y}年`, { backLabel: '' })}<div class="ap-body">
      <h3 class="ap-cal-m">${t.m}月</h3><div class="ap-cal-w">${WD.map((w) => `<span>${w}</span>`).join('')}</div><div class="ap-cal-g">${cells.join('')}</div>
      <div class="ap-cal-day"><b>${t.m}月${sel}日（${wd(t.y, t.m, sel)}）${sel === t.d ? '・今日' : ''}</b>
        ${list.length ? list.map(([n, tm]) => `<div class="ap-ev"><i></i><span>${esc(n)}</span><small>${esc(tm || '終日')}</small></div>`).join('') : '<p class="ap-none">予定はありません</p>'}</div></div></div>` };
  };

  /* ===== 時計 ===== */
  const clock = (vm, page) => {
    const p = page || 'world';
    const tabs = tabbar([['world', '世界時計', g('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 2.5 14.5 0 17M12 3.5c-2.5 2.5-2.5 14.5 0 17"/>'), 'phone:app:clock/world'],
      ['alarm', 'アラーム', g('<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 1.5M5 5l2.5-2M19 5l-2.5-2"/>'), 'phone:app:clock/alarm'],
      ['sw', 'ストップウォッチ', g('<circle cx="12" cy="13.5" r="7"/><path d="M12 10v3.5M10 3.5h4M12 3.5v3"/>'), 'phone:app:clock/sw'],
      ['timer', 'タイマー', g('<path d="M7 3.5h10M7 20.5h10M8 3.5c0 5 8 5 8 8.5s-8 3.5-8 8.5M16 3.5c0 5-8 5-8 8.5s8 3.5 8 8.5"/>'), 'phone:app:clock/timer']], p);
    const now = vm.sc.clock || '9:41';
    const [h, m] = now.split(':').map(Number);
    const at = (off) => { const x = (h + off + 24) % 24; return `${x}:${String(m).padStart(2, '0')}`; };
    let body;
    if (p === 'alarm') {
      body = `<h2 class="ap-big">アラーム</h2>${[['a1', '6:30', '平日', true], ['a2', '8:00', '土 日', false], ['a3', '13:00', 'お昼の薬', false]].map(([k, tm, lb, d]) =>
        sw(vm, k, `<b class="ap-alarm">${tm}</b>`, { sub: lb, dflt: d })).join('')}`;
    } else if (p === 'sw') {
      const run = !!vm.flags.swRun;
      body = `<div class="ap-sw-t">${run ? '00:03.27' : '00:00.00'}</div><div class="ap-sw-b"><button type="button" data-vm="set" data-flag="swRun" data-value="">リセット</button><button type="button" class="${run ? 'stop' : 'go'}" data-vm="toggle" data-flag="swRun">${run ? '停止' : '開始'}</button></div>`;
    } else if (p === 'timer') {
      const run = !!vm.flags.timerRun;
      body = `<div class="ap-sw-t">${run ? '0:09:58' : '0:10:00'}</div><p class="ap-none">${run ? '終了時：レーダー' : '時間を選んで、開始を押してください'}</p><div class="ap-sw-b"><button type="button" data-vm="set" data-flag="timerRun" data-value="">キャンセル</button><button type="button" class="${run ? 'stop' : 'go'}" data-vm="toggle" data-flag="timerRun">${run ? '一時停止' : '開始'}</button></div>`;
    } else {
      body = `<h2 class="ap-big">世界時計</h2>${[['今日', 0, '東京'], ['今日', -9, 'ロンドン'], ['今日', -14, 'ニューヨーク'], ['今日', 2, 'シドニー']].map(([d, off, c]) =>
        `<div class="ap-row ap-wc"><span class="ap-rl"><small>${off === 0 ? d : (h + off < 0 ? '昨日' : h + off >= 24 ? '明日' : d)}、${off >= 0 ? '+' : ''}${off}時間</small>${c}</span><b>${at(off)}</b></div>`).join('')}`;
    }
    return { bar: 'dark', html: `<div class="ap ap-dark ap-clock"><div class="ios-nav ap-dnav"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><b></b><span></span></div><div class="ap-body">${body}</div>${tabs}</div>` };
  };

  /* ===== 天気（そよかぜ市） ===== */
  const weather = (vm) => {
    const t = today(vm); const wx = S.weatherNow(vm); const dec = wx.dec; const night = wx.night;
    const now = [wx.temp, wx.sky, wx.hi, wx.lo];
    const sun = g('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>', 20);
    const cloud = g('<path d="M7 18h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.5 1.5A3.3 3.3 0 0 0 7 18z"/>', 20);
    const rain = g('<path d="M7 15h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.5 1.5A3.3 3.3 0 0 0 7 15zM9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/>', 20);
    const moon = g('<path d="M15.5 4.5a7.5 7.5 0 1 0 4 12.6 6 6 0 0 1-4-12.6z"/>', 20);
    /* 1時間ごと：夜の時間は月（くもりの日は雲）、気温は時刻どおりに上がり下がりする */
    const hourly = Array.from({ length: 6 }, (_, i) => { const h = (wx.hour + i) % 24; return [i ? `${h}時` : '今', dec ? cloud : wx.isNight(h) ? moon : sun, wx.at(h)]; });
    /* 7日間：今日の行は、上の最高・最低と同じ */
    const days = Array.from({ length: 7 }, (_, i) => { const dt = new Date(t.y, t.m - 1, t.d + i); return [i ? WD[dt.getDay()] : '今日', [dec ? cloud : sun, sun, cloud, rain, cloud, sun, sun][(i + (dec && i ? 2 : 0)) % 7], i ? now[3] + (i % 3) - 1 : now[3], i ? now[2] + (i % 2) - (i === 3 ? 3 : 0) : now[2]]; });
    const say = dec ? (night ? 'くもりのまま、朝にかけて冷え込みます。' : 'くもりの一日です。夕方から冷え込みます。') : (night ? '晴れて、朝にかけて冷え込みます。' : 'このあとも、おだやかな晴れが続きます。');
    return { bar: { bg: night ? (dec ? '#1f2633' : '#0b1a3a') : dec ? '#5b6b82' : '#3b7dd8', fg: '#fff' }, html: `<div class="ap ap-wx${dec ? ' dec' : ''}${night ? ' night' : ''}"><div class="ios-nav ap-dnav"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><b></b><span></span></div><div class="ap-body">
      <div class="ap-wx-now"><small>現在地</small><h2>そよかぜ市</h2><b>${now[0]}°</b><span>${now[1]}</span><span>最高 ${now[2]}°　最低 ${now[3]}°</span></div>
      <div class="ap-wx-card"><p>${say}最大風速は 3m/s です。</p><div class="ap-wx-h">${hourly.map(([h, ic, tp]) => `<span><small>${h}</small>${ic}<b>${tp}°</b></span>`).join('')}</div></div>
      <div class="ap-wx-card"><h4>7日間の天気予報</h4>${days.map(([d, ic, lo, hi]) => `<div class="ap-wx-d"><span>${d}</span>${ic}<small>${lo}°</small><i><em style="left:${(lo - 0) * 5}%;right:${100 - hi * 5}%"></em></i><small>${hi}°</small></div>`).join('')}</div>
      <div class="ap-wx-card ap-wx-two"><div><h4>降水確率</h4><b>${dec ? 30 : 0}%</b></div><div><h4>警報・注意報</h4><b class="sm">発表なし</b></div></div></div></div>` };
  };

  /* ===== カメラと写真 ===== */
  const PHOTOS = [['teriyaki.jpg', '鶏の照り焼き'], ['desk.jpg', '仕事の机'], ['parcel.jpg', '届いた荷物'], ['sneaker-shelf.jpg', 'お店のスニーカー']];
  const camera = (vm, page) => {
    if (page === 'roll' || page.startsWith('photo')) {
      const i = +(page.split('/')[1] || -1);
      const shots = vm.flags.shots || 0;
      const list = Array.from({ length: shots }, () => ['desk.jpg', 'いま撮った写真']).concat(PHOTOS);
      if (i >= 0 && list[i]) return { bar: 'dark', html: `<div class="ap ap-dark">${S.iosNav(esc(list[i][1]), { cls: 'ap-dnav' })}<div class="ap-body ap-photo"><img src="${S.IMG}${list[i][0]}" alt="${esc(list[i][1])}"></div></div>` };
      return { bar: { bg: '#fff', fg: '#111' }, html: `<div class="ap">${nav('写真')}<div class="ap-body"><h2 class="ap-big">ライブラリ</h2><p class="ap-none">${list.length}枚の写真</p>
        <div class="ap-roll">${list.map(([f, alt], k) => `<button type="button" data-go="phone:app:camera/photo/${k}" aria-label="${esc(alt)}"><img src="${S.IMG}${f}" alt=""></button>`).join('')}</div></div></div>` };
    }
    const shot = page === 'shot';
    return { bar: 'dark', html: `<div class="ap ap-cam"><div class="ap-cam-top"><button type="button" data-back aria-label="カメラを閉じる">${I.x}</button><span>${g('<path d="M9 3.5h6v4l-2 3v9.5h-2V10.5l-2-3z"/>', 18)}</span></div>
      <div class="ap-cam-view ${shot ? 'flash' : ''}"><img src="${S.IMG}desk.jpg" alt="カメラに写っている机の上"><i class="grid"></i></div>
      <div class="ap-cam-modes"><span>動画</span><b>写真</b><span>ポートレート</span></div>
      <div class="ap-cam-bar"><button type="button" class="roll" data-go="phone:app:camera/roll" aria-label="写真を見る"><img src="${S.IMG}${(vm.flags.shots ? 'desk.jpg' : PHOTOS[0][0])}" alt=""></button>
        <button type="button" class="shutter" aria-label="シャッター" data-go="phone:app:camera/shot" data-replace></button><span class="flip">${I.reload}</span></div></div>` };
  };

  /* ===== 設定 ===== */
  const ICON = {
    plane: g('<path d="M12 3.5c.8 0 1.3.7 1.3 1.5v5l7 4v2l-7-2v4l2 1.5v1.5L12 20l-3.3 1v-1.5l2-1.5v-4l-7 2v-2l7-4V5c0-.8.5-1.5 1.3-1.5z"/>', 18, 1.4),
    wifi: g('<path d="M4 9.5a11.5 11.5 0 0 1 16 0M7 12.8a7 7 0 0 1 10 0M10 16a2.6 2.6 0 0 1 4 0"/>', 18, 2),
    bt: g('<path d="M7.5 7.5l9 9-4.5 4V3.5l4.5 4-9 9"/>', 18, 1.8),
    bell: g('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5zM10 20h4"/>', 18, 1.8),
    gear: g('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>', 18, 1.8),
    hand: g('<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 10V5a1.5 1.5 0 0 1 3 0v5M14 10V6.5a1.5 1.5 0 0 1 3 0V14c0 3.5-2.2 6.5-5.5 6.5S6.5 18.5 5 15.5L4 13.5a1.5 1.5 0 0 1 2.6-1.4L8 14"/>', 18, 1.6),
    key: g('<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5L19 4M16 7l2 2M14 9l1.5 1.5"/>', 18, 1.8),
    msg: g('<path d="M12 5c-4.7 0-8.5 3-8.5 6.7 0 2.1 1.2 4 3.1 5.2L6 20l3.4-1.8c.8.2 1.7.3 2.6.3 4.7 0 8.5-3 8.5-6.8S16.7 5 12 5z"/>', 18, 1.6),
    tel: g('<path d="M7.5 4.5h3l1.3 4-2 1.6a11 11 0 0 0 4.6 4.6l1.6-2 4 1.3v3c0 1.1-.9 2-2 2C10.6 19 5 13.4 5 6.5c0-1.1.9-2 2-2z"/>', 18, 1.6),
    globe: g('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 2.5 14.5 0 17M12 3.5c-2.5 2.5-2.5 14.5 0 17"/>', 18, 1.6),
    cell: g('<path d="M5 18v-3M9.5 18v-6M14 18V9M18.5 18V6"/>', 18, 2.2),
    upd: g('<path d="M19 12a7 7 0 1 1-2-4.9"/><path d="M19 4.5v3.5h-3.5"/>', 18, 1.8),
  };
  const PW = [['hashire-unyu.co.jp', 'k.kitamura0815@kumomail.jp', true], ['pochitto.co.jp', 'k.kitamura0815@kumomail.jp', true], ['kumomail.jp', 'k.kitamura0815', true], ['hitsuji-bank.co.jp', 'kitamura-keiko', false], ['kotokoto-kondate.com', 'k.kitamura0815@kumomail.jp', false]];
  /* 設定の検索で探せる項目：[名前, どこにあるか, 開くページ] */
  const SET_INDEX = [
    ['機内モード', '', ''], ['Wi-Fi', '', 'wifi'], ['Bluetooth', '', ''], ['モバイル通信', '', ''], ['通知', '', 'notify'], ['通知のプレビューを表示', '通知', 'notify'], ['画面共有中の通知', '通知', 'notify'],
    ['一般', '', 'general'], ['情報', '一般', 'about'], ['ソフトウェア・アップデート', '一般', 'update'], ['自動アップデート', '一般 > ソフトウェア・アップデート', 'update'], ['日付と時刻', '一般', 'general'], ['言語と地域', '一般', 'general'], ['VPNとデバイス管理', '一般', 'general'],
    ['プライバシーとセキュリティ', '', 'privacy'], ['位置情報サービス', 'プライバシーとセキュリティ', 'privacy'], ['Appからのトラッキング要求を許可', 'プライバシーとセキュリティ', 'privacy'], ['写真', 'プライバシーとセキュリティ', 'privacy'], ['カメラ', 'プライバシーとセキュリティ', 'privacy'], ['マイク', 'プライバシーとセキュリティ', 'privacy'], ['安全チェック', 'プライバシーとセキュリティ', 'privacy'],
    ['パスワード', '', 'passwords'],
    ['メッセージ', '', 'messages'], ['不明な差出人をフィルタ', 'メッセージ', 'messages'], ['リンクのプレビュー', 'メッセージ', 'messages'], ['迷惑メッセージの報告', 'メッセージ', 'messages'],
    ['電話', '', 'phone'], ['不明な発信者', '電話', 'phone'], ['迷惑電話', '電話', 'phone'], ['着信拒否した連絡先', '電話', 'blocked'],
    ['ブラウザ', '', 'browser'], ['詐欺Webサイトの警告', 'ブラウザ', 'browser'], ['ポップアップブロック', 'ブラウザ', 'browser'], ['履歴とWebサイトデータを消去', 'ブラウザ', 'browser'],
  ];
  const settings = (vm, page) => {
    const wrap = (title, body, back, right) => ({ bar: { bg: '#f2f2f7', fg: '#111' }, html: `<div class="ap ap-set">${nav(title, { backLabel: back || '', right })}<div class="ap-body">${body}</div></div>` });
    switch (page) {
      case 'wifi': return wrap('Wi-Fi', group([sw(vm, 'wifi', 'Wi-Fi'), on(vm, 'wifi') ? row('kitamura-home', { sub: 'セキュリティ保護されたネットワーク', value: I.check }) : ''])
        + (on(vm, 'wifi') ? group([row('SOYOKAZE-FREE-WiFi', { sub: 'セキュリティ保護されていないネットワーク' }), row('aterm-5G-3f8a', { value: I.lock })], 'その他のネットワーク') : ''), '設定');
      case 'notify': return wrap('通知', group([row('通知のプレビューを表示', { value: '常に' }), row('画面共有中の通知', { value: 'オフ' })]) + group([['メッセージ', 'バナー、サウンド、バッジ'], ['電話', 'バナー、サウンド'], ['ヒツジ銀行', 'バナー、サウンド、バッジ'], ['ホシゾラ', 'バナー、サウンド、バッジ'], ['ハシレ運輸', 'バナー'], ['トモトモ', 'バナー、サウンド、バッジ']].map(([a, d]) => row(a, { sub: d, value: '' })), '通知のスタイル'), '設定');
      case 'general': return wrap('一般', group([row('情報', { go: 'settings/about' }), row('ソフトウェア・アップデート', { go: 'settings/update' })]) + group([row('日付と時刻', { value: '自動' }), row('言語と地域', { value: '日本語' })]) + group([row('VPNとデバイス管理', { value: 'なし' })]), '設定');
      case 'about': return wrap('情報', group([['名前', '恵子のスマホ'], ['ソフトウェアのバージョン', '26.1'], ['機種名', 'スマートフォン 15'], ['容量', '128 GB'], ['使用可能', '61.4 GB']].map(([a, b]) => row(a, { value: b }))), '一般');
      case 'update': return wrap('ソフトウェア・アップデート', `<div class="ap-upd">${ICON.upd}<b>ソフトウェア 26.1</b><p>お使いのソフトウェアは最新です。</p><small>最終確認：今日 ${esc(vm.sc.clock || '9:41')}</small></div>`
        + group([sw(vm, 'autoupd', '自動アップデート', { sub: '夜間に、充電中で Wi-Fi に接続しているときにインストールします' })]), '一般');
      case 'privacy': return wrap('プライバシーとセキュリティ', group([row('位置情報サービス', { value: 'オン' }), sw(vm, 'track', 'Appからのトラッキング要求を許可', { dflt: false })]) + group([row('写真', { value: '3個のApp' }), row('カメラ', { value: '2個のApp' }), row('マイク', { value: '1個のApp' })], 'Appへのアクセス') + group([row('安全チェック', { sub: 'ほかの人に共有している情報を確認します' }), row('パスワード', { go: 'settings/passwords' })], 'セキュリティ'), '設定');
      case 'passwords': {
        const reuse = PW.filter((x) => x[2]).length;
        return wrap('パスワード', `<div class="ap-alert">${I.warn}<span><b>セキュリティに関する勧告 1件</b>同じパスワードが ${reuse}個のWebサイトで使われています。1つのサイトで漏れると、ほかのサイトにも不正にログインされるおそれがあります。</span></div>`
          + group(PW.map(([site, id, re]) => row(esc(site), { sub: esc(id), value: re ? `<em class="ap-tag">使い回し</em>` : '' })), '保存したパスワード'), 'プライバシー');
      }
      case 'messages': return wrap('メッセージ', group([sw(vm, 'filter', '不明な差出人をフィルタ', { dflt: false })], '', '連絡先にない人から届いたメッセージを、別のリストに分けます。リンクはタップするまで開きません。')
        + group([sw(vm, 'preview', 'リンクのプレビュー', { dflt: false }), row('迷惑メッセージの報告', { value: 'オン' })]), '設定');
      /* iPhone の「設定」→「アプリ」→「電話」（Apple のユーザガイド「通話をスクリーニングする/着信拒否する」の項目と説明） */
      case 'phone': {
        const scr = vm.flags.telScreen || 'off';
        const opt = (k, label) => `<button type="button" class="ap-row" role="radio" aria-checked="${scr === k}" data-vm="set" data-flag="telScreen" data-value="${k}"><span class="ap-rl">${label}</span><span class="ap-rv ap-check">${scr === k ? '✓' : ''}</span></button>`;
        const foot = { off: '連絡先に保存されていない番号から電話がかかってきたときに、着信音が鳴ります。', ask: '連絡先に保存されていない番号からの電話には、着信音を鳴らす前に自動で応答し、相手に名前と電話の理由をたずねます。相手が答えると着信音が鳴り、内容が表示されるので、出るかどうかを決められます。', silence: '連絡先に保存されていない番号からの電話は、消音にされて留守番電話に送られ、履歴に表示されます。' }[scr];
        return wrap('電話', group([opt('off', 'しない'), opt('ask', '通話の理由を尋ねる'), opt('silence', '消音')], '不明な発信者をスクリーニング', foot)
          + group([sw(vm, 'unknownCalls', '不明な発信者', { dflt: false }), sw(vm, 'spamCalls', '迷惑電話')], '発信者不明の通話や迷惑電話をフィルタリング', '迷惑電話：通信事業者が迷惑電話や詐欺の可能性があると識別した電話は、消音にされて留守番電話に送られ、迷惑電話のリストに移ります。')
          + group([row('着信拒否した連絡先', { value: `${Object.keys(vm.flags.telBlocked || {}).length}件`, go: 'settings/blocked' })]), '設定');
      }
      /* 着信拒否した連絡先：「編集」→ 赤い丸 →「着信拒否設定を解除」で外す（Apple のユーザガイドの手順） */
      case 'blocked': {
        const list = Object.keys(vm.flags.telBlocked || {}); const ed = !!vm.flags.blkEdit && list.length > 0; const pick = vm.flags.blkPick;
        const who = (n) => esc(nameOf(n) || fmt(n));
        const rows = list.map((n) => `<div class="ap-row ap-blk">${ed ? `<button type="button" class="ap-minus" data-vm="set" data-flag="blkPick" data-value="${esc(n)}" aria-label="${who(n)}の着信拒否設定を解除する"></button>` : ''}<span class="ap-rl">${who(n)}${nameOf(n) ? `<small>${esc(fmt(n))}</small>` : ''}</span>${ed && pick === n ? `<button type="button" class="ap-unblk" data-vm="ui" data-fn="telUnblock" data-num="${esc(n)}">着信拒否設定を解除</button>` : ''}</div>`);
        return wrap('着信拒否した連絡先', (list.length ? group(rows) : '<p class="ap-empty">着信拒否した連絡先はありません</p>')
          + '<p class="ap-gf">着信拒否設定リストに登録した人からの電話、メッセージ、FaceTimeは着信しません。</p>', '電話',
        list.length ? `<button type="button" data-vm="toggle" data-flag="blkEdit">${ed ? '完了' : '編集'}</button>` : '');
      }
      case 'browser': return wrap('ブラウザ', group([sw(vm, 'fraud', '詐欺Webサイトの警告', { sub: 'だますためのサイトとして知られているページを開く前に、警告を表示します' }), sw(vm, 'popup', 'ポップアップブロック')], 'セキュリティ')
        + group([row('履歴とWebサイトデータを消去', { attrs: `data-vm="toast" data-msg="履歴とWebサイトデータを消去しました"` })]), '設定');
      /* いちばん上：大きな「設定」の下に検索欄。入れると、下の一覧の代わりに、合う項目（どこにあるかつき）を出す */
      default: return wrap('設定', `<label class="ap-set-search">${I.search}<input type="search" placeholder="検索" aria-label="設定を検索" autocomplete="off" enterkeyhint="search" spellcheck="false"></label>
        <div class="ap-set-res" hidden><template>${SET_INDEX.map(([t, path, go]) => `<button type="button" class="ap-row ap-set-hit" data-go="phone:app:settings/${go}" data-q="${esc(spotKey(t))}"><span class="ap-rl">${esc(t)}${path ? `<small>${esc(path)}</small>` : ''}</span><span class="ap-chev">${I.chevron}</span></button>`).join('')}</template><div class="ap-group ap-set-list" hidden></div><p class="ap-set-none" hidden>結果なし</p></div>
        <div class="ap-set-main"><div class="ap-me"><span>北</span><b>北村 恵子<small>アカウント、バックアップ、購入の管理</small></b></div>`
        + group([sw(vm, 'plane', '機内モード', { icon: ICON.plane, color: '#ff9500', dflt: false, fn: 'plane' }), row('Wi-Fi', { icon: ICON.wifi, color: '#007aff', go: 'settings/wifi', value: on(vm, 'wifi') ? 'kitamura-home' : 'オフ' }), sw(vm, 'bt', 'Bluetooth', { icon: ICON.bt, color: '#007aff' }), row('モバイル通信', { icon: ICON.cell, color: '#34c759', value: '' })])
        + group([row('通知', { icon: ICON.bell, color: '#ff3b30', go: 'settings/notify' }), row('一般', { icon: ICON.gear, color: '#8e8e93', go: 'settings/general' }), row('プライバシーとセキュリティ', { icon: ICON.hand, color: '#007aff', go: 'settings/privacy' }), row('パスワード', { icon: ICON.key, color: '#8e8e93', go: 'settings/passwords' })])
        + group([row('メッセージ', { icon: ICON.msg, color: '#34c759', go: 'settings/messages' }), row('電話', { icon: ICON.tel, color: '#34c759', go: 'settings/phone' }), row('ブラウザ', { icon: ICON.globe, color: '#007aff', go: 'settings/browser' })]) + '</div>', '');
    }
  };

  /* ===== ホシゾラカード ===== */
  const CARD_TX = [['11/14', 'スーパーまるやす', 3240], ['11/12', 'ことこと献立帖 プレミアム', 330], ['11/08', 'ドラッグひかり', 1580], ['11/01', 'そよかぜモバイル（携帯電話料金）', 4620]];
  const card = (vm, page) => {
    const lock = !!vm.flags.cardLock;
    if (page === 'detail') return { bar: { bg: '#fff', fg: '#111' }, html: `<div class="ap">${nav('ご利用明細', { backLabel: 'ホーム' })}<div class="ap-body">${group(CARD_TX.map(([d, n, y]) => row(esc(n), { sub: `${d}　1回払い`, value: `${y.toLocaleString()}円` })), '11月のご利用（12月27日 お支払い）', '身に覚えのないご利用があるときは、カードの裏の電話番号（ホシゾラカード 紛失・盗難デスク）にご連絡ください。')}</div></div>` };
    const total = CARD_TX.reduce((n, x) => n + x[2], 0);
    return { bar: { bg: '#1b2a5c', fg: '#fff' }, html: `<div class="ap ap-card"><div class="ap-card-top"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span>${S.logo.hoshizora(22)}ホシゾラカード</span><span></span></div><div class="ap-body">
      <div class="ap-cc ${lock ? 'lock' : ''}"><span>HOSHIZORA CARD</span><b>**** **** **** 1932</b><small>KEIKO KITAMURA　08/29</small>${lock ? '<em>利用停止中</em>' : ''}</div>
      <div class="ap-card-sum"><small>12月27日 お支払い予定額</small><b>${total.toLocaleString()}<span>円</span></b><small>ご利用可能額　${lock ? '0' : '290,000'}円</small></div>
      ${group([row('ご利用明細', { go: 'card/detail' }), sw(vm, 'cardnote', 'ご利用通知（アプリ・メール）', { sub: 'カードが使われるたびに、すぐにお知らせします' })])}
      ${group([row('カードの利用を一時停止する', { flag: 'cardLock', on: lock, sub: lock ? '新しいご利用を止めています。再開はいつでもできます' : 'カードが見当たらないときや、身に覚えのないご利用があるときに' })], 'セキュリティ')}
      ${group([row('紛失・盗難デスク', { sub: 'カードの裏面の番号におかけください（24時間）' })], 'お問い合わせ')}</div></div>` };
  };

  /* ===== ヒツジ銀行のアプリの中のページ（ホームはシナリオの画面。ここは、そこから開く各メニュー） ===== */
  const BANK = {
    atm: () => ['スマホATM', '<p class="ap-p">提携ATMの画面で「スマホATM」を選び、表示された二次元コードをこのアプリで読み取ると、カードなしで入出金できます。</p>' + group([row('ご利用できるATM', { value: 'コンビニ・駅のATM' }), row('手数料', { value: '月3回まで無料' })])],
    debit: (vm) => ['デビットカード', '<div class="ap-cc" style="background:linear-gradient(135deg,#1b6fa3,#5fb0e0)"><span>HITSUJI DEBIT</span><b>**** **** **** 6021</b><small>KEIKO KITAMURA</small></div>' + group([row('11/14 スーパーまるやす', { value: '2,180円' }), row('11/02 書店ことのは', { value: '1,650円' })], '最近のご利用') + group([row('デビットカードの利用を止める', { flag: 'debitLock', on: !!vm.flags.debitLock })], 'セキュリティ')],
    fx: () => ['外貨預金', '<p class="ap-p">外貨預金の口座はまだありません。</p>' + group([row('米ドル', { value: '1ドル＝151.20円' }), row('ユーロ', { value: '1ユーロ＝163.85円' })], '本日の為替レート（参考）', '外貨預金は預金保険の対象外です。為替が変わると、円に戻したときに元本を下回ることがあります。')],
    fund: () => ['投資信託', '<p class="ap-p">保有している投資信託はありません。</p>' + group([row('はじめての方へ', { sub: '投資信託は元本が保証されていない商品です。値下がりすることもあります' })], '', '当行の担当者が、SNSやメッセージアプリで投資のお誘いをすることはありません。')],
    loan: () => ['カードローン', '<p class="ap-p">ご利用には、お申し込みと審査が必要です。</p>' + group([row('金利', { value: '年 1.9%〜14.5%' }), row('ご利用限度額', { value: '10万円〜800万円' })], '', '「審査なしで貸せる」「先に保証料を振り込んで」という連絡は、当行をかたる詐欺です。')],
    pay: () => ['支払う', '<div class="ap-code"><span>店員さんにこの画面を見せてください</span><i></i><b>ヒツジPay</b></div>'],
    perk: () => ['特典', group([row('他行あて振込手数料', { value: '月5回まで無料（残り5回）' }), row('ATM手数料', { value: '月3回まで無料（残り3回）' }), row('ステージ', { value: 'スタンダード' })], '今月の特典')],
    all: (vm) => ['すべてのメニュー', group([row('振込・振替', { sub: 'ホームの「振込」から' }), row('スマホATM', { go: 'bank/atm' }), row('デビットカード', { go: 'bank/debit' }), row('外貨預金', { go: 'bank/fx' }), row('投資信託', { go: 'bank/fund' }), row('カードローン', { go: 'bank/loan' }), row('特典', { go: 'bank/perk' })])
      + group([row('カード・口座の利用停止', { flag: 'bankLock', on: !!vm.flags.bankLock, sub: 'キャッシュカードやアプリの不正利用が心配なときに' })], 'セキュリティ')],
  };
  const bank = (vm, page) => {
    const [title, html] = (BANK[page] || BANK.all)(vm);
    return { bar: { bg: '#fff', fg: '#111' }, html: `<div class="ap">${S.iosNav(esc(title), { backLabel: '' })}<div class="ap-body">${html}</div></div>` };
  };

  /* ===== 銀行のアプリのホーム（②と⑥で同じもの）：ネット銀行の公式アプリ（口座番号と、残高を隠す目のボタン・大きな残高・
     アイコンの並び・明細とお知らせのカード・真ん中が丸い下のタブ）。opts の値は、vm を受け取る関数でもよい ===== */
  const bi = (d) => S.svg(d, { s: 24, w: 1.6 });
  const B = {
    send: bi('<path d="M4 12h12M12 8l4 4-4 4"/><rect x="16.5" y="5" width="4" height="14" rx="1"/>'),
    atm: bi('<rect x="6" y="3.5" width="12" height="17" rx="2"/><path d="M9 7.5h6M9 17h6"/><circle cx="12" cy="12" r="2"/>'),
    card: bi('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M6.5 14.5h4"/>'),
    term: bi('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8 3.5v3M16 3.5v3M9 14h6"/>'),
    list: bi('<path d="M7 4.5h10a1 1 0 0 1 1 1v14l-2.5-1.5L13 19.5l-2.5-1.5L8 19.5l-2-1.5v-12.5a1 1 0 0 1 1-1z"/><path d="M9 9h6M9 12.5h6"/>'),
    fx: bi('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 2.5 14.5 0 17M12 3.5c-2.5 2.5-2.5 14.5 0 17"/>'),
    chart: bi('<path d="M4 19.5h16M6.5 16l4-5 3 3 4.5-6"/>'),
    loan: bi('<circle cx="12" cy="12" r="8.5"/><path d="M9 8l3 4 3-4M12 12v5M9.5 13h5M9.5 15.5h5"/>'),
    home: bi('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 10v9.5h12V10"/>'),
    all: bi('<rect x="4.5" y="4.5" width="6" height="6" rx="1"/><rect x="13.5" y="4.5" width="6" height="6" rx="1"/><rect x="4.5" y="13.5" width="6" height="6" rx="1"/><rect x="13.5" y="13.5" width="6" height="6" rx="1"/>'),
    user: bi('<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5"/>'),
    gift: bi('<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-1.5-4-6-4-5-1.5S12 9 12 9zM12 9c1.5-4 6-4 5-1.5S12 9 12 9z"/>'),
  };
  const yen = (n) => Math.abs(n).toLocaleString('ja-JP');
  S.bankHome = (opts) => (vm) => {
    const v = (x) => (typeof x === 'function' ? x(vm) : x);
    const hide = vm.flags.bankHide; const L = S.logo;
    const eye = hide ? '<path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.9 3.5M6.6 6.6C4 8.3 2.5 12 2.5 12S6 18.5 12 18.5c1.7 0 3.2-.5 4.5-1.2"/>' : '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>';
    return `<div class="hb"><div class="hb-top"><span class="acc">${L.hitsuji(22, '#dff0fa')}本店 普通 7631052</span><button type="button" class="eye" data-vm="toggle" data-flag="bankHide" aria-label="${hide ? '残高を表示する' : '残高を隠す'}">${S.svg(eye, { s: 20 })}</button></div>
      <div class="hb-body"><div class="hb-bal"><small>円普通預金</small><b>${hide ? '＊＊＊＊＊' : yen(v(opts.balance))}<span>円</span></b><button type="button" data-web="web/account/bank/">各種残高 ${I.fwd}</button></div>
        <div class="hb-grid"><button type="button" data-act="${opts.transfer}">${B.send}振込</button><button type="button" data-go="phone:app:bank/atm">${B.atm}スマホATM</button><button type="button" data-go="phone:app:bank/debit">${B.card}デビット</button><button type="button" data-doc="deposit">${B.term}円定期預金</button>
          <button type="button" data-web="web/account/bank/">${B.list}入出金明細</button><button type="button" data-go="phone:app:bank/fx">${B.fx}外貨預金</button><button type="button" data-go="phone:app:bank/fund">${B.chart}投資信託</button><button type="button" data-go="phone:app:bank/loan">${B.loan}カードローン</button></div>
        <button type="button" class="hb-more" data-go="phone:app:bank/all">もっと見る${I.chevron}</button>
        <div class="hb-card"><div class="hd"><b>取引明細</b><button type="button" data-web="web/account/bank/">もっと見る</button></div>
          <ul class="hb-tx">${v(opts.tx).map(([d, nm, n]) => `<li><span>${d}</span><span>${esc(nm)}</span><b${n > 0 ? ' class="in"' : ''}>${hide ? '＊＊＊＊' : (n > 0 ? '+' : '-') + yen(n)}円</b></li>`).join('')}</ul></div>
        <div class="hb-card hb-news"><div class="hd"><b>お知らせ</b></div><ul>${opts.news.map(([doc, tag, text]) => `<li><button type="button" data-doc="${doc}"><span class="tg${tag === '重要' ? '' : ' g'}">${tag}</span>${esc(text)}</button></li>`).join('')}</ul></div></div>
      <nav class="hb-tab"><span class="on">${B.home}ホーム</span><button type="button" data-go="phone:app:bank/all">${B.all}すべて</button><button type="button" class="pay" data-go="phone:app:bank/pay"><i>${L.hitsuji(30, '#1b6fa3')}</i>支払う</button><button type="button" data-go="phone:app:bank/perk">${B.gift}特典</button><button type="button" data-web="web/account/bank/">${B.user}アカウント</button></nav></div>`;
  };

  /* ===== メッセージ（iOS のメッセージ：左上に「編集」、右上にフィルタ、行に時刻と「>」、下に検索欄と新規作成）
     シナリオの SMS（sc.smsThreads）も、ここの一覧に並ぶ。設定で「不明な差出人をフィルタ」をオンにすると、
     連絡先にない人からのメッセージは「不明な差出人」に分かれる（Apple の iPhone ユーザガイドと同じ動き） ===== */
  const THREADS = {
    mom: { from: 'お母さん', when: '昨日', msgs: [['in', 'こんど送ったみかん、とどいた？'], ['out', 'とどいたよ！甘くておいしかった'], ['in', 'よかった。日曜日は18時に駅前ね']] },
    card: { from: 'ホシゾラカード', when: '11/16', msgs: [['in', '【ホシゾラカード】11月27日のお支払い金額が確定しました。くわしくは、ホシゾラカードの公式アプリでご確認ください。※このメッセージにURLは記載しておりません。']] },
    code: { from: '0120-36-1185', when: '11/10', unknown: true, msgs: [['in', 'ポチッと通販の確認コードは 482193 です。このコードを、ほかの人に教えないでください。']] },
    yuki: { from: 'ゆうき', when: '11/2', msgs: [['in', '来月の誕生日、ケーキはいちごのがいいな'], ['out', 'わかった。予約しておくね']] },
  };
  const BOXES = { all: 'メッセージ', unknown: '不明な差出人', spam: '迷惑メッセージ', deleted: '最近削除した項目' };
  const smsList = (vm) => {
    const f = vm.flags;
    const mine = (vm.sc.smsThreads || []).filter((t) => !t.show || t.show(vm)).map((t) => ({ key: t.id, from: t.from, when: t.when, text: t.text, unknown: t.unknown, go: t.go, delAct: t.delAct, spam: t.spam && t.spam(vm) }));
    return mine.concat(Object.entries(THREADS).map(([k, t]) => ({ key: k, from: t.from, when: t.when, text: t.msgs[t.msgs.length - 1][1], unknown: t.unknown, go: 'app:sms/' + k })))
      .map((t) => Object.assign(t, { deleted: !!f['smsDel_' + t.key] }));
  };
  const smsRow = (t, edit) => `<div class="ap-thread-w">${edit ? `<button type="button" class="ap-del" ${t.delAct ? `data-act="${t.delAct}"` : `data-vm="set" data-flag="smsDel_${t.key}" data-value="1"`} aria-label="${esc(t.from)}を削除">${g('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>', 22, 2)}</button>` : ''}
      <button type="button" class="ap-thread" data-go="phone:${t.go}"><i class="${t.unknown ? 'num' : ''}">${t.unknown ? g('<circle cx="12" cy="9" r="3.6"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5"/>', 24, 0) : esc(t.from.charAt(0))}</i>
      <span><b>${esc(t.from)}<small>${t.when} ${I.chevron}</small></b>${esc(t.text)}</span></button></div>`;
  const sms = (vm, page) => {
    const th = THREADS[page];
    if (th) return { bar: { bg: '#f9f9f9', fg: '#111' }, html: `<div class="ap">${nav(esc(th.from), { backLabel: '' })}<div class="ap-body ap-sms">${th.msgs.map(([w, t]) => `<p class="ap-bub ${w}">${esc(t)}</p>`).join('')}</div>
      <div class="msg-input"><span class="plus">${I.plus}</span><span class="field">テキストメッセージ・SMS ${I.mic}</span></div></div>` };
    if (page === 'new') {
      return { bar: { bg: '#f9f9f9', fg: '#111' }, html: `<div class="ap">${nav('新規メッセージ', { backLabel: '' })}<div class="ap-body"><div class="ap-to">宛先：<span>名前または電話番号</span></div>
        ${group([row('お母さん', { go: 'sms/mom', sub: '携帯 090-4385-1162' }), row('ゆうき', { go: 'sms/yuki', sub: '携帯 080-2947-6630' })], '連絡先')}</div></div>` };
    }
    const f = vm.flags; const filter = on(vm, 'filter', false); const box = BOXES[f.smsBox] ? f.smsBox : 'all';
    const list = smsList(vm).filter((t) => {
      if (box === 'deleted') return t.deleted;
      if (t.deleted) return false;
      if (box === 'spam') return t.spam;
      if (t.spam) return false;
      if (!filter) return box === 'all';
      return box === 'unknown' ? t.unknown : !t.unknown;
    });
    const unknownN = filter ? smsList(vm).filter((t) => t.unknown && !t.deleted && !t.spam).length : 0;
    const menu = f.smsMenu ? `<div class="ap-menu" role="menu">${Object.entries(BOXES).filter(([k]) => k !== 'unknown' || filter).map(([k, label]) => `<button type="button" role="menuitemradio" aria-checked="${k === box}" data-vm="set" data-flag="smsBox" data-value="${k}" data-unset="smsMenu">${k === box ? '✓' : ''}<span>${label}${k === 'unknown' && unknownN ? `<small>${unknownN}</small>` : ''}</span></button>`).join('')}
        <button type="button" class="sep" data-go="phone:app:settings/messages">フィルタリングを管理</button></div>` : '';
    const empty = { all: 'メッセージはありません', unknown: '不明な差出人からのメッセージはありません', spam: '迷惑メッセージはありません', deleted: '最近削除した項目はありません' }[box];
    return { bar: { bg: '#fff', fg: '#111' }, html: `<div class="ap ap-msgs">
      <div class="ap-msgs-top"><button type="button" data-vm="toggle" data-flag="smsEdit">${f.smsEdit ? '完了' : '編集'}</button><button type="button" class="flt" data-vm="toggle" data-flag="smsMenu" aria-label="フィルタ" aria-expanded="${!!f.smsMenu}">${g('<path d="M5 7.5h14M7.5 12h9M10 16.5h4"/>', 20, 2)}</button>${menu}</div>
      <div class="ap-body"><h2 class="ap-big">${BOXES[box]}</h2>
        ${filter && box === 'all' && unknownN ? `<button type="button" class="ap-filter-note" data-vm="set" data-flag="smsBox" data-value="unknown">${g('<circle cx="12" cy="9" r="3.6"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5"/>', 18)}<span>不明な差出人<small>連絡先にない人からの ${unknownN} 件</small></span>${I.chevron}</button>` : ''}
        ${list.length ? list.map((t) => smsRow(t, f.smsEdit && box !== 'deleted')).join('') : `<p class="ap-empty">${empty}</p>`}</div>
      <div class="ap-msgs-bot"><button type="button" class="srch" data-vm="find">${I.search}<span>検索</span>${I.mic}</button><button type="button" class="new" data-go="phone:app:sms/new" aria-label="新規メッセージ">${g('<path d="M5 19l1-4L16.5 4.5a2 2 0 0 1 3 3L9 18z"/><path d="M14.5 6.5l3 3"/>', 22, 1.8)}</button></div></div>` };
  };

  /* ===== 電話 ===== */
  S.telTabs = (vm, cur) => tabbar([
    ['fav', 'よく使う項目', g('<path d="M12 4.5l2.3 4.7 5.2.8-3.8 3.6.9 5.1L12 16.3l-4.6 2.4.9-5.1L4.5 10l5.2-.8z"/>'), 'phone:app:tel/fav'],
    ['recents', '履歴', g('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'), 'phone:app:tel/recents'],
    ['contacts', '連絡先', g('<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5"/>'), 'phone:app:tel/contacts'],
    ['keypad', 'キーパッド', g('<circle cx="7" cy="6" r="1.3"/><circle cx="12" cy="6" r="1.3"/><circle cx="17" cy="6" r="1.3"/><circle cx="7" cy="11" r="1.3"/><circle cx="12" cy="11" r="1.3"/><circle cx="17" cy="11" r="1.3"/><circle cx="7" cy="16" r="1.3"/><circle cx="12" cy="16" r="1.3"/><circle cx="17" cy="16" r="1.3"/><circle cx="12" cy="20.5" r="1.3"/>'), vm.sc.screens.dialer ? 'phone:dialer' : 'phone:app:tel/keypad'],
    ['vm', '留守番電話', g('<circle cx="7" cy="13" r="3.5"/><circle cx="17" cy="13" r="3.5"/><path d="M7 16.5h10"/>'), 'phone:app:tel/vm'],
  ], cur);
  const fmt = (n) => (FAMILY[n] ? FAMILY[n].show : HOTLINE[n] ? HOTLINE[n].show : /^0[5789]0\d{8}$/.test(n) ? n.replace(/^(\d{3})(\d{4})(\d{4})$/, '$1-$2-$3') : /^0120\d{6}$/.test(n) ? n.replace(/^(\d{4})(\d{2,3})(\d{3,4})$/, '$1-$2-$3') : /^0[36]\d{8}$/.test(n) ? n.replace(/^(\d{2})(\d{4})(\d{4})$/, '$1-$2-$3') : n);
  const nameOf = (n) => (FAMILY[n] ? FAMILY[n].name : HOTLINE[n] ? HOTLINE[n].name : '');
  const KEYS = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
  const handset = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M7.2 3.5h2.6l1.3 4.1-1.9 1.5a11.5 11.5 0 0 0 5.7 5.7l1.5-1.9 4.1 1.3v2.6c0 1.2-1 2.1-2.1 2.1C10.7 18.9 5.1 13.3 5.1 5.6c0-1.2.9-2.1 2.1-2.1z" fill="#fff"/></svg>';
  S.handset = handset;
  /* ===== 電話：履歴・連絡先・よく使う項目・番号の画面（iPhone の電話アプリの「クラシック」の形）
     Apple のユーザガイド（通話履歴を表示する/削除する・電話アプリから連絡先を使用する・通話をスクリーニングする/着信拒否する）と、
     着信拒否の手順を画面つきで説明している記事（どちらも 2026年12月6日に見た）に合わせた。
     履歴：右上のフィルタ（通話・不在着信。設定でオンにすると、不明な発信者・迷惑電話も）、左上の「編集」で選んで削除。
       行は、発信なら左に小さな印、名前（不在着信は赤）と番号の種類、日時（今日は時刻、昨日、1週間以内は曜日、それより前は日付）、右に (i)。
     (i) を押すと番号の画面：その番号との通話の履歴・番号・よく使う項目に追加・着信拒否（確認のシートが出る。設定の「着信拒否した連絡先」に並ぶ） */
  const SPAM = '05064273195';
  /* 前からある履歴。ago：シナリオの日付の何日前か */
  const PAST = [
    { id: 'p1', n: '09043851162', ago: 1, at: '18:42', kind: 'in', len: '12分' },
    { id: 'p2', n: SPAM, ago: 2, at: '11:26', kind: 'miss', spam: true },
    { id: 'p3', n: '08029476630', ago: 3, at: '20:05', kind: 'out', len: '4分' },
    { id: 'p4', n: '0120361185', ago: 8, at: '13:10', kind: 'miss' },
  ];
  const KIND = { out: '発信', in: '着信', miss: '不在着信' };
  const REC_BOX = { all: '通話', miss: '不在着信', unknown: '不明な発信者', spam: '迷惑電話' };
  const known = (n) => !!(FAMILY[n] || HOTLINE[n]);
  const labelOf = (n) => (FAMILY[n] ? '携帯電話' : HOTLINE[n] ? '主番号' : '不明');
  const callsOf = (vm) => (vm.flags.recents || []).map((e) => Object.assign({ ago: 0 }, e)).concat(PAST).filter((e) => !(vm.flags.recDel || {})[e.id]);
  /* その通話が入るリスト（設定の「不明な発信者」「迷惑電話」がオンなら、それぞれのリストに分ける） */
  const boxOf = (vm, e) => (e.spam && on(vm, 'spamCalls') ? 'spam' : e.kind !== 'out' && !known(e.n) && on(vm, 'unknownCalls', false) ? 'unknown' : 'all');
  /* 続けて同じ相手と同じ種類の通話は、1行にまとめて「(2)」のように数を出す */
  const bunch = (list) => list.reduce((a, e) => { const l = a[a.length - 1]; if (l && l.n === e.n && l.kind === e.kind && l.ago === e.ago) l.ids.push(e.id); else a.push(Object.assign({}, e, { ids: [e.id] })); return a; }, []);
  const dayOf = (vm, ago) => { const t = today(vm); return new Date(t.y, t.m - 1, t.d - ago); };
  const whenOf = (vm, e) => {
    if (!e.ago) return e.at;
    if (e.ago === 1) return '昨日';
    const d = dayOf(vm, e.ago);
    return e.ago < 7 ? WD[d.getDay()] + '曜日' : `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
  };
  const favsOf = (vm) => vm.flags.favs || Object.keys(FAMILY);
  /* 連絡先の並び（読みがなの行。かなの行のあとに A〜Z）と、右の索引 */
  const CONTACTS = [['あ', '09043851162'], ['か', '#9110'], ['さ', '188'], ['や', '08029476630'], ['I', IPA]];
  const INDEX = [...'あかさたなはまやらわABCDEFGHIJKLMNOPQRSTUVWXYZ#'];
  const TG = {
    out: g('<path d="M6.8 5h2.4l1.1 3.4-1.6 1.3a9.5 9.5 0 0 0 4.6 4.6l1.3-1.6 3.4 1.1v2.4c0 1-.8 1.8-1.8 1.8C10.4 18 5 12.6 5 6.8 5 5.8 5.8 5 6.8 5z"/><path d="M14 4h5v5M19 4l-5.5 5.5"/>', 15, 1.7),
    info: '<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><circle cx="12" cy="12" r="9.3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="7.9" r="1.25" fill="currentColor"/><path d="M12 11v6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    flt: g('<path d="M5 7.5h14M7.5 12h9M10 16.5h4"/>', 20, 2),
    msg: g('<path d="M12 5c-4.7 0-8.5 3-8.5 6.7 0 2.1 1.2 4 3.1 5.2L6 20l3.4-1.8c.8.2 1.7.3 2.6.3 4.7 0 8.5-3 8.5-6.8S16.7 5 12 5z"/>'),
    tel: g('<path d="M7.5 4.5h3l1.3 4-2 1.6a11 11 0 0 0 4.6 4.6l1.6-2 4 1.3v3c0 1.1-.9 2-2 2C10.6 19 5 13.4 5 6.5c0-1.1.9-2 2-2z"/>'),
    video: g('<rect x="3" y="7" width="12.5" height="10" rx="2.6"/><path d="M15.5 10.8l5.5-3.3v9l-5.5-3.3z"/>'),
    mail: g('<rect x="3.5" y="6" width="17" height="12.5" rx="2.2"/><path d="M4 7l8 6.2L20 7"/>'),
    sm: '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7.2 3.5h2.6l1.3 4.1-1.9 1.5a11.5 11.5 0 0 0 5.7 5.7l1.5-1.9 4.1 1.3v2.6c0 1.2-1 2.1-2.1 2.1C10.7 18.9 5.1 13.3 5.1 5.6c0-1.2.9-2.1 2.1-2.1z" fill="currentColor"/></svg>',
    person: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="4" fill="currentColor"/><path d="M4.5 20.5c1.3-4 4.3-5.8 7.5-5.8s6.2 1.8 7.5 5.8z" fill="currentColor"/></svg>',
  };
  /* 丸い顔：家族はチャットアプリと同じ色の顔、連絡先にある窓口は名前の1文字目、知らない番号は人の形 */
  const avatar = (n, cls = '') => (FAMILY[n] ? `<span class="tm-face f-${FAMILY[n].face} ${cls}">${esc(FAMILY[n].name.charAt(0))}</span>` : `<span class="ap-av ${cls}">${HOTLINE[n] ? esc(HOTLINE[n].name.charAt(0)) : TG.person}</span>`);
  /* 番号の画面の「戻る」に出す名前と、下のタブ（来たところに合わせる） */
  const FROM = { 'app:tel/recents': ['recents', '履歴'], 'app:tel/contacts': ['contacts', '連絡先'], 'app:tel/fav': ['fav', 'よく使う項目'] };
  const fromTab = (vm) => { const st = (vm.state && vm.state.phone && vm.state.phone.stack) || []; return FROM[st[st.length - 2]] || ['contacts', '連絡先']; };
  const infoBtn = (n, name) => `<button type="button" class="ap-info" data-go="phone:app:tel/c/${encodeURIComponent(n)}" aria-label="${esc(name)}の情報">${TG.info}</button>`;
  /* 履歴の1行。編集中は、左の丸で選ぶ */
  const recRow = (vm, e, edit, picked) => {
    const name = nameOf(e.n) || fmt(e.n);
    const inner = `<span class="ap-rl"><b>${esc(name)}${e.ids.length > 1 ? ` (${e.ids.length})` : ''}</b><small>${e.spam ? '迷惑電話の可能性' : labelOf(e.n)}</small></span><span class="ap-rv">${esc(whenOf(vm, e))}</span>`;
    const cls = `ap-row ap-rec${e.kind === 'miss' ? ' miss' : ''}`;
    if (edit) return `<button type="button" class="${cls}" data-vm="ui" data-fn="telPick" data-ids="${e.ids.join(' ')}" aria-pressed="${!!picked}"><span class="ap-sel${picked ? ' on' : ''}">${picked ? TG.check : ''}</span>${inner}</button>`;
    return `<div class="${cls}"><button type="button" class="ap-rec-main" data-vm="dial" data-num="${esc(e.n)}" aria-label="${esc(name)}に電話をかける"><span class="ap-out">${e.kind === 'out' ? TG.out : ''}</span>${inner}</button>${infoBtn(e.n, name)}</div>`;
  };
  const tel = (vm, page) => {
    const [p, arg] = [page.split('/')[0] || 'keypad', decodeURIComponent(page.split('/').slice(1).join('/'))];
    if (p === 'call') return callHTML(vm, arg);
    const f = vm.flags;
    let body; let top = ''; let foot = ''; let over = ''; let tab = p; let cls = '';
    if (p === 'keypad') {
      const t = f.telTyped || '';
      body = `<div class="dial"><div class="dial-num" aria-live="polite">${esc(fmt(t))}</div><div class="dial-help">${nameOf(t) ? `<span>${esc(nameOf(t))}</span>` : ''}</div>
        <div class="dial-pad">${KEYS.map(([d, l]) => `<button type="button" data-vm="key" data-k="${d}" aria-label="${d}"><b>${d}</b><small>${l}</small></button>`).join('')}</div>
        <div class="dial-row"><span></span><button type="button" class="dial-call" data-vm="dial" aria-label="発信">${handset}</button>${t ? `<button type="button" class="dial-del" data-vm="key-del" aria-label="1文字消す">${g('<path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>', 26, 1.6)}</button>` : '<span></span>'}</div></div>`;
      return { bar: { bg: '#fff', fg: '#111' }, html: `<div class="ap ap-tel">${body}${S.telTabs(vm, 'keypad')}</div>` };
    }
    if (p === 'recents') {
      const uOn = on(vm, 'unknownCalls', false); const sOn = on(vm, 'spamCalls');
      const boxes = Object.keys(REC_BOX).filter((k) => (k !== 'unknown' || uOn) && (k !== 'spam' || sOn));
      const box = boxes.includes(f.recBox) ? f.recBox : 'all';
      const calls = callsOf(vm);
      const list = bunch(calls.filter((e) => (box === 'miss' ? boxOf(vm, e) === 'all' && e.kind === 'miss' : boxOf(vm, e) === box)));
      const count = (k) => bunch(calls.filter((e) => boxOf(vm, e) === k)).length;
      const edit = !!f.recEdit; const sel = f.recSel || {}; const picked = list.filter((e) => sel[e.ids.join(' ')]).length;
      const menu = f.recMenu ? `<div class="ap-menu" role="menu">${boxes.map((k) => `<button type="button" role="menuitemradio" aria-checked="${k === box}" data-vm="set" data-flag="recBox" data-value="${k}" data-unset="recMenu">${k === box ? '✓' : ''}<span>${REC_BOX[k]}${(k === 'unknown' || k === 'spam') && count(k) ? `<small>${count(k)}</small>` : ''}</span></button>`).join('')}
        <button type="button" class="sep" data-go="phone:app:settings/phone">フィルタリングを管理</button></div>` : '';
      top = `<div class="ap-msgs-top"><button type="button" data-vm="ui" data-fn="telEdit">${edit ? '完了' : '編集'}</button><button type="button" class="flt" data-vm="toggle" data-flag="recMenu" aria-label="フィルタ" aria-expanded="${!!f.recMenu}">${TG.flt}</button>${menu}</div>`;
      const empty = { all: '履歴はありません', miss: '不在着信はありません', unknown: '不明な発信者からの通話はありません', spam: '迷惑電話はありません' }[box];
      body = `<h2 class="ap-big">${box === 'all' ? '履歴' : REC_BOX[box]}</h2>${list.length ? list.map((e) => recRow(vm, e, edit, sel[e.ids.join(' ')])).join('') : `<p class="ap-empty">${empty}</p>`}`;
      if (edit) foot = `<div class="ap-tel-edit"><button type="button" data-vm="ui" data-fn="telDel"${picked ? '' : ' disabled'}>削除${picked ? `（${picked}件）` : ''}</button></div>`;
    } else if (p === 'c') {
      /* 番号の画面（連絡先にある人と窓口は連絡先のカード、知らない番号は番号だけの画面） */
      const n = arg; const fam = FAMILY[n]; const name = nameOf(n); [tab] = fromTab(vm); cls = ' ap-tel-ct';
      /* 「メッセージ」は、家族ならチャットアプリのその人とのトーク（相談を送ったあとなら、返事のあるトーク）。ほかの番号には送れない */
      let msg = '';
      if (fam) { const tk = fam.face === 'm' ? 'mom' : 'yuki'; msg = `data-go="phone:${vm.sc.screens['tomo-c-' + tk] ? ((f.tmDone || {})[tk] ? 'tomo-done-' : 'tomo-c-') + tk : 'app:sms/' + tk}"`; }
      const act = (label, icon, attrs) => `<button type="button" ${attrs || 'disabled'}>${icon}<span>${label}</span></button>`;
      const days = callsOf(vm).filter((e) => e.n === n).reduce((a, e) => { const d = a.find((x) => x.ago === e.ago); if (d) d.list.push(e); else a.push({ ago: e.ago, list: [e] }); return a; }, []);
      const blocked = !!(f.telBlocked || {})[n];
      top = S.iosNav('', { backLabel: fromTab(vm)[1] });
      body = `<div class="ap-ct">${avatar(n, 'big')}<h2>${esc(name || fmt(n))}</h2>${n === SPAM ? '<p class="ap-ct-note">迷惑電話の可能性</p>' : ''}
        <div class="ap-ct-acts">${act('メッセージ', TG.msg, msg)}${act('発信', TG.tel, `data-vm="dial" data-num="${esc(n)}"`)}${act('ビデオ', TG.video)}${act('メール', TG.mail)}</div>
        ${days.length ? `<div class="ap-group ap-ct-log">${days.map((d) => `<div class="ap-ct-day"><b>${d.ago ? esc(whenOf(vm, d)) : '今日'}</b>${d.list.map((e) => `<p><span>${esc(e.at)}</span><span>${KIND[e.kind]}</span><span>${e.len || ''}</span></p>`).join('')}</div>`).join('')}</div>` : ''}
        ${known(n) ? group([`<button type="button" class="ap-row ap-ct-num" data-vm="dial" data-num="${esc(n)}"><span class="ap-rl"><small>${labelOf(n)}</small><span>${esc(fmt(n))}</span></span></button>`]) : ''}
        ${known(n) && !favsOf(vm).includes(n) ? group([`<button type="button" class="ap-row ap-blue" data-vm="ui" data-fn="telFav" data-num="${esc(n)}">よく使う項目に追加</button>`]) : ''}
        ${group([blocked ? `<button type="button" class="ap-row ap-blue" data-vm="ui" data-fn="telUnblock" data-num="${esc(n)}">この発信者の着信拒否設定を解除</button>`
          : `<button type="button" class="ap-row ap-red" data-vm="set" data-flag="blockAsk" data-value="${esc(n)}">${known(n) ? '連絡先を着信拒否' : 'この発信者を着信拒否'}</button>`])}</div>`;
      if (f.blockAsk === n) over = `<div class="ap-sheet-bg"><div class="ap-sheet" role="alertdialog" aria-label="着信拒否"><div class="ap-sheet-box"><p>着信拒否設定リストに登録した人からの電話、メッセージ、FaceTimeは着信しません。</p>
        <button type="button" class="red" data-vm="ui" data-fn="telBlock" data-num="${esc(n)}">連絡先を着信拒否</button></div><button type="button" class="cancel" data-vm="set" data-flag="blockAsk" data-value="">キャンセル</button></div></div>`;
    } else if (p === 'contacts') {
      const secs = CONTACTS.reduce((a, [k, n]) => { const s = a.find((x) => x.k === k); if (s) s.list.push(n); else a.push({ k, list: [n] }); return a; }, []);
      body = `<h2 class="ap-big">連絡先</h2><button type="button" class="ap-search" data-vm="find">${I.search}<span>検索</span>${I.mic}</button>
        <div class="ap-me ct"><span>北</span><b>北村 恵子<small>マイカード　090-6218-4407</small></b></div>
        ${secs.map((s) => `<h4 class="ap-sec" data-sec="${s.k}">${s.k}</h4>${s.list.map((n) => `<button type="button" class="ap-row ap-crow" data-go="phone:app:tel/c/${encodeURIComponent(n)}"><span>${esc(nameOf(n))}</span></button>`).join('')}`).join('')}
        <p class="ap-count">${CONTACTS.length}件の連絡先</p>`;
      over = `<div class="ap-idx" role="navigation" aria-label="索引">${INDEX.map((k) => `<button type="button" data-vm="ui" data-fn="telIdx" data-k="${k}">${k}</button>`).join('')}</div>`;
    } else if (p === 'fav') {
      const edit = !!f.favEdit; const favs = favsOf(vm);
      top = `<div class="ap-msgs-top"><button type="button" data-vm="toggle" data-flag="favEdit">${edit ? '完了' : '編集'}</button><span></span></div>`;
      body = `<h2 class="ap-big">よく使う項目</h2>${favs.length ? favs.map((n) => {
        const name = nameOf(n); const inner = `${avatar(n)}<span class="ap-rl"><b>${esc(name)}</b><small>${TG.sm}${labelOf(n)}</small></span>`;
        return edit ? `<div class="ap-row ap-rec ap-fav"><button type="button" class="ap-minus" data-vm="ui" data-fn="telFavDel" data-num="${esc(n)}" aria-label="${esc(name)}をよく使う項目から削除"></button><span class="ap-rec-main">${inner}</span></div>`
          : `<div class="ap-row ap-rec ap-fav"><button type="button" class="ap-rec-main" data-vm="dial" data-num="${esc(n)}" aria-label="${esc(name)}に電話をかける">${inner}</button>${infoBtn(n, name)}</div>`;
      }).join('') : '<p class="ap-empty">よく使う項目はありません</p>'}`;
    } else {
      body = `<h2 class="ap-big">留守番電話</h2><p class="ap-none">新しい留守番電話のメッセージはありません。</p>`;
    }
    return { bar: { bg: p === 'c' ? '#f2f2f7' : '#fff', fg: '#111' }, html: `<div class="ap ap-tel${cls}">${top}<div class="ap-body">${body}</div>${foot}${S.telTabs(vm, tab)}${over}</div>` };
  };
  /* ===== 通話中の画面：iPhone の通話の画面の形（名前と通話時間、6つの丸いボタン。「その他」に参加者を追加・連絡先カード・通話録音）
     シナリオの電話（③④）も、電話アプリからかけた電話（家族・相談窓口）も、S.callScreen で作る。話した内容は、字幕のように文字で出す。
     ボタンは描き直さずに切りかえる（描き直すと、順に出している文が消えてしまうため）。
     o = { n: 相手の番号（数字だけ）, id: 画面の名前, name: 出す名前, lines: [['in'|'out', 文, { n, tip }（見抜くポイント）]],
           choices: 自分が話すことのボタン（HTML）, end: 終了のボタンの属性（なければ前の画面に戻る）, rec: 録音を始めたときの相手の返事,
           at: 解説の小さな画面に出す通話時間（秒）, ring: つながらない番号 } */
  const CK = {
    spk: g('<path d="M4.5 9.5h3.2L12 5.5v13l-4.3-4H4.5z"/><path d="M15.3 9.2a4 4 0 0 1 0 5.6M17.8 6.7a7.6 7.6 0 0 1 0 10.6"/>', 30, 1.7),
    ft: g('<rect x="3" y="7" width="12.5" height="10" rx="2.6"/><path d="M15.5 10.8l5.5-3.3v9l-5.5-3.3z"/>', 30, 1.7),
    mute: g('<rect x="9" y="3.5" width="6" height="10.5" rx="3"/><path d="M6 11.2a6 6 0 0 0 12 0M12 17.2v3.3M4.5 4l15 16"/>', 30, 1.7),
    more: `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">${[6, 12, 18].map((x) => `<circle cx="${x}" cy="12" r="1.9" fill="currentColor"/>`).join('')}</svg>`,
    kp: `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">${[[6, 4.5], [12, 4.5], [18, 4.5], [6, 9.5], [12, 9.5], [18, 9.5], [6, 14.5], [12, 14.5], [18, 14.5], [12, 19.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="currentColor"/>`).join('')}</svg>`,
    add: g('<circle cx="10" cy="9" r="3.5"/><path d="M3.5 19.5c1-3.4 3.6-5 6.5-5s5.5 1.6 6.5 5M18.5 8v6M15.5 11h6"/>', 20, 1.8),
    card: g('<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.3"/><path d="M5.8 16.2c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14 10h4M14 13.5h3"/>', 20, 1.6),
    rec: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="5.5" fill="#ff3b30"/></svg>',
    person: '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><circle cx="12" cy="9" r="4" fill="currentColor"/><path d="M4.5 20.5c1.3-4 4.3-5.8 7.5-5.8s6.2 1.8 7.5 5.8z" fill="currentColor"/></svg>',
  };
  const CONNECT = 1500; /* かけてから相手が出るまで（そのあいだは「発信中…」） */
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const callOf = (vm, n) => ((vm.flags.calls ||= {})[n] ||= {});
  const callSt = (vm, n, o = {}) => {
    if (o.ring) return '発信中…';
    const c = callOf(vm, n);
    if (!c.t0) return o.at != null ? mmss(o.at) : '';
    const ms = Date.now() - c.t0;
    return ms < 0 ? '発信中…' : mmss(Math.floor(ms / 1000));
  };
  /* 保留にしている電話（参加者を追加でかけたとき）。その電話の画面が、まだ戻れるところにあるときだけ */
  const heldCall = (vm) => { const h = vm.flags.held; return h && vm.state && vm.state.phone.stack.includes(h.id) ? h : null; };
  S.callScreen = (vm, o) => {
    const n = o.n; const c = callOf(vm, n); const held = heldCall(vm);
    const seen = !!(vm.flags.callSeen && vm.flags.callSeen[o.id]);
    const line = ([w, t, clue]) => `<p class="cl-${w}${seen ? '' : ' seq'}${clue ? ' clue' : ''}"${clue ? ` data-n="${clue.n}" data-tip="${esc(clue.tip)}"` : ''}>${esc(t)}</p>`;
    const flip = (k, label, icon) => `<button type="button" class="ck${c[k] ? ' on' : ''}" data-vm="ui" data-fn="callFlip" data-k="${k}" aria-pressed="${!!c[k]}"><i>${icon}</i><span>${label}</span></button>`;
    const pane = (p, label, icon, more = '') => `<button type="button" class="ck" data-vm="ui" data-fn="callPane" data-pane="${p}" aria-expanded="false"${more}><i>${icon}</i><span>${label}</span></button>`;
    const end = `<button type="button" class="ck end" ${o.end || 'data-vm="ui" data-fn="callEnd"'}><i>${handset}</i><span>終了</span></button>`;
    /* 連絡先カード：家族と相談窓口は連絡先にある。ほかの番号は、名前のない番号だけのカード */
    const f = FAMILY[n]; const h = HOTLINE[n];
    const face = f ? `<span class="tm-face f-${f.face}">${esc(f.name.charAt(0))}</span>` : `<span class="call-av">${CK.person}</span>`;
    const card = `<div class="call-sheet card" role="dialog" aria-label="連絡先カード"><div class="cs-top"><span></span><b></b><button type="button" data-vm="ui" data-fn="callPane" data-pane="">完了</button></div>
      <div class="cs-id">${face}<h3>${esc(nameOf(n) || fmt(n))}</h3></div>
      <div class="cs-group"><div class="cs-row"><small>${known(n) ? labelOf(n) : '電話'}</small><span>${esc(f ? f.show : h ? h.show : fmt(n))}</span></div>
        <div class="cs-row"><small>通話</small><span>今日 ${esc(vm.sc.clock || '')}　発信</span></div></div></div>`;
    const who = Object.entries(FAMILY).map(([k, x]) => [k, x.name, '携帯電話']).concat(Object.entries(HOTLINE).map(([k, x]) => [k, x.name, x.show])).filter(([k]) => k !== n);
    const add = `<div class="call-sheet add" role="dialog" aria-label="参加者を追加"><div class="cs-top"><button type="button" data-vm="ui" data-fn="callPane" data-pane="">キャンセル</button><b>参加者を追加</b><span></span></div>
      <div class="cs-group">${who.map(([k, name, sub]) => `<button type="button" class="cs-row" data-vm="ui" data-fn="callAdd" data-num="${esc(k)}"><span>${esc(name)}</span><small>${esc(sub)}</small></button>`).join('')}</div></div>`;
    const keys = KEYS.map(([d, l]) => `<button type="button" data-vm="ui" data-fn="dtmf" data-k="${d}" aria-label="${d}"><b>${d}</b><small>${l}</small></button>`).join('');
    return `<div class="call${c.rec ? ' rec' : ''}" data-call="${esc(n)}"${o.ring ? ' data-ring="1"' : ''}${o.auto ? ' data-auto="1"' : ''} data-pane="">
      ${held ? `<div class="call-held"><b>${esc(nameOf(held.n) || fmt(held.n))}</b><span>保留中</span></div>` : ''}
      <div class="call-recbar"><i></i><span>録音中</span><span data-rec-t>00:00</span><button type="button" data-vm="ui" data-fn="callRec" aria-label="録音を停止"><b></b></button></div>
      <div class="call-head"><div class="num">${esc(o.name || nameOf(n) || fmt(n))}</div><div class="dtmf" data-dtmf aria-live="polite"></div><div class="st" data-call-st>${callSt(vm, n, o)}</div></div>
      <div class="call-log">${o.lines.map(line).join('')}${((c.extra || {})[o.id] || []).join('')}</div>
      ${o.rec ? `<template class="call-rec-lines">${o.rec.map(([w, t]) => `<p class="cl-${w}">${esc(t)}</p>`).join('')}</template>` : ''}
      <div class="call-choices after-seq">${o.choices || ''}</div>
      <div class="call-ctl">${flip('spk', 'スピーカー', CK.spk)}<button type="button" class="ck" disabled><i>${CK.ft}</i><span>FaceTime</span></button>${flip('mute', '消音', CK.mute)}
        ${pane('more', 'その他', CK.more, ' aria-haspopup="menu"')}${end}${pane('kp', 'キーパッド', CK.kp)}</div>
      <div class="call-kp"><div class="call-pad">${keys}</div><div class="call-kp-row"><span></span>${end}<button type="button" class="hide" data-vm="ui" data-fn="callPane" data-pane="">非表示</button></div></div>
      <button type="button" class="call-scrim" data-vm="ui" data-fn="callPane" data-pane="" aria-label="メニューを閉じる"></button>
      <div class="call-more" role="menu" aria-label="その他">
        ${held ? '' : `<button type="button" role="menuitem" data-vm="ui" data-fn="callPane" data-pane="add"><i class="a">${CK.add}</i><span>参加者を追加</span></button>`}
        <button type="button" role="menuitem" data-vm="ui" data-fn="callPane" data-pane="card"><i class="c">${CK.card}</i><span>連絡先カード</span></button>
        <button type="button" role="menuitem" data-vm="ui" data-fn="callRec"><i class="r">${CK.rec}</i><span><b data-rec-label>${c.rec ? '録音を停止' : '通話録音'}</b><small>文字起こしと要約</small></span></button></div>
      ${card}${held ? '' : add}</div>`;
  };
  /* 通話時間を1秒ごとに進める（通話の画面が出ているあいだだけ。終わったら「通話終了」） */
  /* 通話時間と録音の時間を、いまの時刻に合わせて書きかえる（通話を始める前は、描いたときのまま） */
  const paintCall = (vm, el) => {
    const st = el.querySelector('[data-call-st]'); const c = callOf(vm, el.dataset.call);
    if (st && !el.dataset.ring && c.t0) st.textContent = callSt(vm, el.dataset.call);
    const rt = el.querySelector('[data-rec-t]'); if (rt && c.rec) rt.textContent = mmss(Math.floor((Date.now() - c.rec) / 1000));
  };
  const callTick = (vm) => {
    if (vm.callTicking) return; vm.callTicking = true;
    const step = () => {
      const el = vm.devEl('phone').querySelector('.call[data-call]');
      if (!el) { vm.callTicking = false; return; }
      if (vm.state.ended) { const st = el.querySelector('[data-call-st]'); if (st && !el.dataset.ring) st.textContent = '通話終了'; vm.callTicking = false; return; }
      paintCall(vm, el);
      vm.later(500, step);
    };
    step();
  };
  S.phoneRendered = (vm, el) => { if (el.querySelector('.call[data-call]')) callTick(vm); spotMount(el); };
  /* 通話の画面を開いたとき（onEnter から）。dial：自分でかけた（「発信中…」のあと、相手が出てから話が始まる）
     jump：通話時間がここまで進んでいる（例：遠隔操作の修理を待つあいだに20分たった） */
  S.callStart = (vm, n, o = {}) => {
    const now = Date.now(); const c = callOf(vm, n); const id = vm.top('phone');
    if (o.dial) Object.assign(c, { t0: now + CONNECT, spk: false, mute: false, rec: 0 });
    if (!c.t0) c.t0 = now;
    if (o.jump && now - c.t0 < o.jump * 1000) { const d = c.t0 - (now - o.jump * 1000); c.t0 -= d; if (c.rec) c.rec -= d; }
    const el = vm.devEl('phone').querySelector('.call[data-call]');
    if (el) paintCall(vm, el);
    if (el && (el.dataset.ring || el.dataset.auto)) {
      /* 使われていない番号・受付時間外の窓口：案内が流れたあと、電話が切れて前の画面に戻る */
      const done = CONNECT + 300 + 1300 * el.querySelectorAll('.call-log .seq').length + 900;
      vm.later(done, () => { const s2 = el.querySelector('[data-call-st]'); if (el.isConnected && s2) s2.textContent = '通話終了'; });
      vm.later(done + 1400, () => { if (el.isConnected && vm.top('phone') === id) hangUp(vm); });
    }
    if (el) el.querySelectorAll('[data-fn="callFlip"]').forEach((b) => { b.classList.toggle('on', !!c[b.dataset.k]); b.setAttribute('aria-pressed', String(!!c[b.dataset.k])); });
    (vm.flags.callSeen ||= {})[id] = true;
    vm.seq('phone', o.gap || 1300, o.dial ? CONNECT + 300 : 400);
    callTick(vm);
  };
  /* 通話の画面のボタン（engine の data-vm="ui"） */
  const callBox = (el) => el.closest('.call');
  S.ui = Object.assign(S.ui || {}, {
    /* スピーカー・消音：押すたびに切りかわる（白くなっているときがオン） */
    callFlip: (vm, el) => {
      const c = callOf(vm, callBox(el).dataset.call); const k = el.dataset.k; c[k] = !c[k];
      el.classList.toggle('on', c[k]); el.setAttribute('aria-pressed', String(c[k]));
    },
    /* その他のメニュー・キーパッド・連絡先カード・参加者を追加を開く（同じものをもう一度押すと閉じる） */
    callPane: (vm, el) => {
      const box = callBox(el); const p = el.dataset.pane || '';
      box.dataset.pane = box.dataset.pane === p ? '' : p;
      box.querySelectorAll('.call-ctl [data-pane]').forEach((b) => b.setAttribute('aria-expanded', String(box.dataset.pane === b.dataset.pane)));
    },
    /* 通話中のキーパッド：押した数字を、名前の代わりに出す */
    dtmf: (vm, el) => {
      const box = callBox(el); const d = box.querySelector('[data-dtmf]');
      d.textContent = (d.textContent + el.dataset.k).slice(-16); box.classList.add('has-dtmf');
    },
    /* 通話録音：始めると、相手にも「録音されます」と流れる。詐欺の電話では、相手が録音をいやがる（o.rec） */
    callRec: (vm, el) => {
      const box = callBox(el); const c = callOf(vm, box.dataset.call); const id = vm.top('phone');
      box.dataset.pane = '';
      const label = (on) => { const b = box.querySelector('[data-rec-label]'); if (b) b.textContent = on ? '録音を停止' : '通話録音'; };
      if (c.rec) { c.rec = 0; box.classList.remove('rec'); label(false); return; }
      c.rec = Date.now(); box.classList.add('rec'); label(true);
      const rt = box.querySelector('[data-rec-t]'); if (rt) rt.textContent = '00:00';
      vm.log('check', '通話を録音した', 'phone');
      const said = (c.recSaid ||= {}); const tpl = box.querySelector('.call-rec-lines');
      const add = ['<p class="cl-sys">この通話は録音されます</p>'].concat(tpl && !said[id] ? [...tpl.content.children].map((p) => p.outerHTML) : []);
      said[id] = true;
      const log = box.querySelector('.call-log');
      const put = (i) => {
        if (i >= add.length || !box.isConnected) return;
        log.insertAdjacentHTML('beforeend', add[i]); log.scrollTop = log.scrollHeight;
        ((c.extra ||= {})[id] ||= []).push(add[i]); /* 描き直しても（保留から戻っても）残す */
        vm.later(1300, () => put(i + 1));
      };
      /* 相手がまだ話しているあいだは、話し終わるのを待つ */
      const ready = () => { if (!box.isConnected) return; if (log.querySelector('.seq:not(.show)')) vm.later(500, ready); else put(0); };
      ready();
    },
    /* 参加者を追加：いまの電話を保留にして、家族や相談窓口にかける。そちらを切ると、保留にした電話に戻る */
    callAdd: (vm, el) => {
      const box = callBox(el); box.dataset.pane = '';
      vm.flags.held = { n: box.dataset.call, id: vm.top('phone') };
      (vm.flags.callSeen ||= {})[vm.top('phone')] = true;
      S.dial(vm, el.dataset.num);
    },
    /* 電話アプリからかけた電話を切る（保留にしていた電話があれば、そちらに戻る） */
    callEnd: (vm) => hangUp(vm),
    /* 電話の履歴：「編集」で選んで削除する */
    plane: (vm) => { const f = vm.flags; f.on_plane = !f.on_plane; if (f.on_plane) { f.planeWifiOff = !!f.off_wifi; f.off_wifi = true; } else f.off_wifi = !!f.planeWifiOff; vm.rerender('phone'); },
    telEdit: (vm) => { vm.flags.recEdit = !vm.flags.recEdit; vm.flags.recSel = {}; vm.flags.recMenu = false; vm.rerender('phone'); },
    telPick: (vm, el) => { const s = (vm.flags.recSel ||= {}); const k = el.dataset.ids; s[k] = !s[k]; vm.rerender('phone'); },
    telDel: (vm) => {
      const del = (vm.flags.recDel ||= {}); const sel = vm.flags.recSel || {};
      Object.keys(sel).filter((k) => sel[k]).forEach((k) => k.split(' ').forEach((id) => { del[id] = true; }));
      vm.flags.recSel = {}; vm.flags.recEdit = false; vm.rerender('phone');
    },
    /* 着信拒否（確認のシートの「連絡先を着信拒否」）と、その解除（番号の画面・設定の「着信拒否した連絡先」から） */
    telBlock: (vm, el) => {
      const n = el.dataset.num; (vm.flags.telBlocked ||= {})[n] = true; vm.flags.blockAsk = '';
      vm.log('decide', `${nameOf(n) || fmt(n)} を着信拒否した`, 'phone'); vm.rerender('phone');
    },
    telUnblock: (vm, el) => {
      const b = vm.flags.telBlocked || {}; delete b[el.dataset.num]; vm.flags.blkPick = '';
      if (!Object.keys(b).length) vm.flags.blkEdit = false;
      vm.rerender('phone');
    },
    /* よく使う項目に足す（番号の画面から）・外す（よく使う項目の「編集」から） */
    telFav: (vm, el) => { vm.flags.favs = favsOf(vm).concat(el.dataset.num); vm.toast('よく使う項目に追加しました'); vm.rerender('phone'); },
    telFavDel: (vm, el) => { vm.flags.favs = favsOf(vm).filter((n) => n !== el.dataset.num); vm.rerender('phone'); },
    /* 連絡先の右の索引：押した行の見出しまで送る（その行に連絡先がなければ、次にある見出しまで） */
    telIdx: (vm, el) => {
      const body = el.closest('.ap-tel') && el.closest('.ap-tel').querySelector('.ap-body'); if (!body) return;
      const h = INDEX.slice(INDEX.indexOf(el.dataset.k)).map((k) => body.querySelector(`[data-sec="${k}"]`)).find(Boolean);
      body.scrollTop = h ? h.offsetTop - 2 : body.scrollHeight;
    },
  });
  /* 電話を切って前の画面に戻る（保留にしていた電話があれば、そちらに戻る） */
  function hangUp(vm) {
    const st = vm.state.phone.stack; const h = vm.flags.held;
    if (h && st[st.length - 2] === h.id) vm.flags.held = null;
    vm.back('phone');
  }
  function callHTML(vm, n) {
    const id = 'app:tel/call/' + encodeURIComponent(n);
    /* 相談するときに話すこと。ほかの電話を保留にして相談するときは、シナリオの consultHold（その電話で言われていること） */
    const base = (vm.sc.screens.tomo && vm.sc.screens.tomo.consult) || { ask: '変なメッセージが届いたんだけど、どうしたらいい？', replies: [{ text: 'あわてないで。だれかに相談してから決めよう' }] };
    const held = heldCall(vm); const hold = held && vm.sc.consultHold;
    const c = (hold && (typeof hold === 'function' ? hold(vm, held.id) : hold)) || base;
    const early = !held && !S.consultReady(vm);
    let lines;
    const custom = vm.sc.callLines && vm.sc.callLines[n];
    if (custom) {
      lines = custom;
    } else if (HOTLINE[n] && !isOpen(vm, n)) {
      return { bar: 'dark', html: S.callScreen(vm, { n, id, auto: true, lines: HOTLINE[n].closed.map((t) => ['in', t]) }) };
    } else if (HOTLINE[n] && early) {
      lines = firstOf(vm, n).map((t) => ['in', t]).concat([['out', 'あ、すみません。番号をまちがえました'], ['in', 'さようでございますか。失礼いたします。']]);
    } else if (HOTLINE[n]) {
      /* 窓口の人の話：シナリオの hotline（保留にした詐欺の電話があるときは hotline.hold）。窓口には、ていねいな言葉で話す */
      const hl = vm.sc.hotline || {}; const h = (held && hl.hold) || hl;
      const reply = h.reply || ['お話を聞くと、詐欺の可能性が高いと思います。', 'あわてて相手の言うとおりにせず、お金を払ったり、名前や電話番号を伝えたりしないでください。', 'もしお金を払ったり、情報を伝えてしまったりしたら、すぐにまたお電話ください。'];
      lines = firstOf(vm, n).map((t) => ['in', t]).concat([['out', 'あの、' + (h.ask || c.ask)]], reply.map((t) => ['in', t]));
    } else if (FAMILY[n] && early) {
      lines = [['in', 'もしもし、どうしたの？'], ['out', 'ううん、なんでもない。ちょっと声が聞きたくなって'], ['in', 'そう？元気ならよかった。またね']];
    } else if (FAMILY[n]) {
      lines = [['in', 'もしもし、どうしたの？'], ['out', c.ask]].concat(c.replies.map((r) => ['in', r.text]));
    } else {
      return { bar: 'dark', html: S.callScreen(vm, { n, id, ring: true, lines: [['in', 'おかけになった電話番号は、現在使われておりません。番号をお確かめになって、もう一度おかけ直しください。']] }) };
    }
    return { bar: 'dark', html: S.callScreen(vm, { n, id, lines, rec: vm.sc.callRec && vm.sc.callRec[n] }) };
  }

  /* ===== 検索（Spotlight）：ホーム画面の「検索」から開く。入れた言葉で、アプリ・連絡先・設定をその場でしぼりこむ
     （入れた言葉は、どこにも保存も送信もしない。描き直すと消える） ===== */
  const SPOT_SET = [['Wi-Fi', 'wifi'], ['ソフトウェア・アップデート', 'update'], ['着信拒否した連絡先', 'blocked'], ['パスワード', 'passwords'], ['プライバシーとセキュリティ', 'privacy']];
  /* 比べやすい形にする：全角を半角に、カタカナをひらがなに、大文字を小文字に、記号と空白をとる */
  const spotKey = (s) => String(s).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[-‐・\s]/g, '');
  const spotlight = (vm) => {
    const apps = vm.sc.phone.apps.filter((a) => !a.when || a.when(vm));
    const ico = (a) => `<i style="background:${a.bg}">${S.glyphOf(vm, a)}</i>`;
    const setApp = apps.find((a) => a.id === 'settings') || {};
    const row = (attrs, icon, name, kind, key) => `<button type="button" class="ap-spot-row" ${attrs} data-q="${esc(spotKey(key))}">${icon}<span>${esc(name)}</span><small>${kind}</small></button>`;
    const rows = [
      ...apps.map((a) => row(`data-vm="app" data-app="${a.id}"`, ico(a), a.name, 'App', a.name)),
      ...CONTACTS.map(([, n]) => row(`data-go="phone:app:tel/c/${encodeURIComponent(n)}"`, avatar(n, 'sm'), nameOf(n), '連絡先', nameOf(n) + (HOTLINE[n] ? HOTLINE[n].show : ''))),
      ...SPOT_SET.map(([t, page]) => row(`data-go="phone:app:settings/${page}"`, ico(setApp), t, '設定', t)),
    ];
    return { bar: 'home', html: `<div class="ap-spot">
      <div class="ap-spot-top"><label class="ap-spot-field">${I.search}<input type="search" placeholder="検索" aria-label="検索" autocomplete="off" enterkeyhint="search" spellcheck="false"></label><button type="button" class="ap-spot-cancel" data-back>キャンセル</button></div>
      <div class="ap-spot-sug"><h4>Siriからの提案</h4><div class="ap-spot-apps">${apps.filter((a) => !a.dock).slice(0, 4).map((a) => `<button type="button" class="hicon" data-vm="app" data-app="${a.id}">${ico(a)}<span>${esc(a.name)}</span></button>`).join('')}</div></div>
      <div class="ap-spot-res"><template>${rows.join('')}</template><div class="ap-spot-list" hidden></div><p class="ap-spot-none" hidden>結果なし</p></div></div>` };
  };
  /* 入れるたびに、名前に言葉が入っているものだけを出す。Enter で一番上を開く（検索の画面と、設定の検索で使う）
     o.box：結果の枠（中の template に全部の行）　o.list：合う行を写す所　o.idle：言葉がないときだけ出すもの
     o.hideBox：言葉がないときは結果の枠ごと隠す　o.focus：開いたらすぐ入れられるようにする */
  const liveFilter = (el, o) => {
    const inp = el.querySelector(o.input); if (!inp) return;
    const none = el.querySelector(o.none); const tpl = el.querySelector(`${o.box} template`); const list = el.querySelector(o.list);
    inp.addEventListener('input', () => {
      const q = spotKey(inp.value);
      const hits = q ? [...tpl.content.querySelectorAll('[data-q]')].filter((b) => b.dataset.q.includes(q)) : [];
      list.replaceChildren(...hits.map((b) => b.cloneNode(true))); list.hidden = !hits.length;
      el.querySelectorAll(o.idle).forEach((x) => { x.hidden = !!q; });
      el.querySelector(o.box).hidden = !q && !!o.hideBox;
      none.hidden = !q || hits.length > 0;
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault(); const first = list.querySelector('[data-q]'); if (first) first.click();
    });
    /* パソコンの側で入力しているときは、そちらのまま */
    const a = document.activeElement;
    if (o.focus && (!a || a === document.body || el.contains(a) || !a.matches('input,textarea,[contenteditable]'))) inp.focus({ preventScroll: true });
  };
  const spotMount = (el) => {
    if (el.querySelector('.ap-spot')) liveFilter(el, { input: '.ap-spot input', box: '.ap-spot-res', list: '.ap-spot-list', idle: '.ap-spot-sug', none: '.ap-spot-none', focus: true });
    if (el.querySelector('.ap-set-search')) liveFilter(el, { input: '.ap-set-search input', box: '.ap-set-res', list: '.ap-set-list', idle: '.ap-set-main', none: '.ap-set-none', hideBox: true });
  };

  S.appScreens = { calendar, clock, weather, camera, settings, card, sms, tel, bank, spotlight };
  /* アプリのページを開いたときに1回だけ行うこと（写真を撮る、通話の文を順に出す） */
  S.appEnter = {
    camera: (vm, page) => { if (page === 'shot') vm.flags.shots = (vm.flags.shots || 0) + 1; },
    tel: (vm, page) => {
      if (page.startsWith('call/')) { S.callStart(vm, decodeURIComponent(page.slice(5)), { dial: true }); return; }
      /* 開き直したときは、フィルタのメニューと着信拒否の確認を閉じ、編集をやめておく */
      const f = vm.flags;
      if (f.recMenu || f.blockAsk || f.recEdit || f.favEdit) { Object.assign(f, { recMenu: false, blockAsk: '', recEdit: false, recSel: {}, favEdit: false }); vm.rerender('phone'); }
    },
    /* 「着信拒否した連絡先」から出たら、編集をやめる */
    settings: (vm, page) => { vm.flags.smsMenu = false; vm.flags.recMenu = false; if (page !== 'blocked') { vm.flags.blkEdit = false; vm.flags.blkPick = ''; } },
    sms: (vm) => { if (vm.flags.smsMenu) { vm.flags.smsMenu = false; vm.rerender('phone'); } },
  };
})();

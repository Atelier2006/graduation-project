/* ⑥ SNS型投資詐欺：SNSのメッセージ → 年代に合わせた誘い → 招待制のグループ → 専用アプリで入金 */
(function () {
  'use strict';
  const S = window.SagiSim;
  const I = S.ico;
  const APP_HOST = 'mirai-trade.app';
  const yen = (n) => n.toLocaleString('ja-JP');
  const T = (ms) => ms * (S.timeScale || 1);

  /* ===== 相手（2種類）と、年代（4種類）ごとの誘い文句 ===== */
  const P = {
    a: { name: 'りな', user: 'rina_jiyuu_life', bio: 'りな｜投資で自由な暮らし', face: 'り', color: '#e88aa8',
      hello: 'はじめまして！突然すみません。投稿のお料理の写真がすてきで、思わずメッセージしました。りなといいます。よかったら仲良くしてください',
      ask: 'ありがとうございます、うれしいです！ところで、失礼ですがおいくつですか？わたしは32歳で、会社員をしながら投資もしています',
      million: 'わたしが教わっている先生は、これまでに100人以上を「億り人」にしているんです。元本保証で、毎月確実に15%の利益が出ます',
      invite: 'ここから先は、先生が招待した人だけのトモトモのグループでお話しします。ハレポトだと、大事な情報がすぐ消されてしまうので',
      posts: 6, followers: 38, joined: '2026年11月', when: '9:12', sensei: '先生' },
    b: { name: '桐島ゆうじ【公式】', user: 'kirishima_yuji.official2', bio: '経済アナリスト 桐島ゆうじ【公式】', face: '桐', color: '#2f4b7c',
      hello: 'フォローありがとうございます。経済アナリストの桐島ゆうじです。現在、私が直接指導する無料の投資勉強会のメンバーを、限定30名で募集しています',
      ask: 'ご返信ありがとうございます。参加者の方に合ったアドバイスをするため、年代を教えていただけますか？',
      million: '私の手法で、これまでに100人以上の「億り人」を出してきました。元本保証で、毎月確実に15%の利益が出ます',
      invite: 'ここから先は、私が招待した方だけのトモトモのグループでご案内します。ハレポトでは、大事な情報をお伝えできないためです',
      posts: 6, followers: 214, joined: '2026年10月', when: '9:13', sensei: '桐島先生' },
  };
  const AGES = {
    20: { label: '20代です', pitch: { a: '若いうちから始めると、ほんとに違いますよ！わたしも最初は5万円からでしたが、今は給料より副業の利益のほうが多いくらいです。スマホで1日5分、ほったらかしでいいんです',
      b: '20代なら、少ない元手でも大きく増やせます。スマホで1日5分、私の指示どおりに売り買いするだけで、副業として十分な利益が出ます' } },
    40: { label: '40代です', pitch: { a: '40代なら、今からでも老後に十分間に合いますよ！老後2,000万円って聞きますよね。わたしの叔父も40代から始めて、もう老後の心配はないって言っています',
      b: '40代は、今から始めれば老後に十分間に合う年代です。銀行に預けておくだけでは、老後の資金は増えません' } },
    60: { label: '60歳で、もうすぐ定年です', pitch: { a: 'もうすぐ定年だと、老後のお金が心配ですよね。退職金をそのまま銀行に置いておくのは、本当にもったいないです。年金だけでは足りない時代なので',
      b: '定年が近い方こそ、退職金の運用が大切です。年金だけでは足りない時代に、銀行の利息はほとんどゼロですから' } },
    70: { label: '70代です', pitch: { a: 'お子さんやお孫さんに、少しでも多く残してあげたいですよね。銀行の利息はほとんどゼロですけど、先生の方法なら確実に増やせるんです',
      b: 'お子さんやお孫さんに、資産を残したいとお考えではありませんか。銀行の利息はほとんどゼロですが、私の方法なら確実に増やせます' } },
  };
  const per = (vm) => P[vm.flags.persona || 'a'];

  /* ===== 会話の記録（スレッドごと）。新しく足した文だけ、1つずつ出す ===== */
  const th = (vm, k) => ((vm.flags.th ||= {})[k] ||= { msgs: [], seen: 0, choices: [], talk: null });
  function post(vm, k, { out, msgs = [], choices = [], talk = null }) {
    const t = th(vm, k);
    /* 自由に送ったメッセージ（AI）は、ここで会話の記録にうつす */
    const free = vm.talkLog && t.talk && vm.talkLog[t.talk];
    if (free && free.length) { free.forEach((m) => t.msgs.push({ who: m.role === 'user' ? 'me' : t.peer || 'peer', text: m.text })); vm.talkLog[t.talk] = []; }
    t.seen = t.msgs.length;
    if (out) t.msgs.push({ who: 'me', text: out });
    msgs.forEach((m) => t.msgs.push(m));
    t.choices = choices; t.talk = talk;
  }
  const clueAttr = (c) => (c ? ` clue${c.good ? ' good' : ''}" data-n="${c.n}" data-tip="${S.esc(c.tip || '')}` : '');
  const body = (m) => m.html || S.esc(m.text);
  const choicesHTML = (t) => (t.choices.length ? `<div class="iv-choices after-seq" data-talk-choices>${t.choices.map(([label, act]) => `<button type="button" data-act="${act}">${S.esc(label)}</button>`).join('')}</div>`
    : t.talk ? '<div class="iv-choices" data-talk-choices></div>' : '');

  /* ハレポト（写真のSNS）のメッセージ：白い地、上に相手の名前、左は灰色・右は青紫の吹き出し、下に入力欄 */
  const pxHead = (p, k, live) => `<div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><button type="button" class="px-hwho" data-act="profile-${k}" aria-label="${p.user}のプロフィール"><span class="px-av" style="background:${p.color}">${p.face}</span><span class="px-nm"><b>${S.esc(p.bio)}</b><small>${p.user}</small></span></button>
      <span class="px-ic">${S.svg('<path d="M7.5 4.5h3l1.3 4-2 1.6a11 11 0 0 0 4.6 4.6l1.6-2 4 1.3v3c0 1.1-.9 2-2 2C10.6 19 5 13.4 5 6.5c0-1.1.9-2 2-2z"/>', { s: 22, w: 1.8 })}${live ? `<button type="button" data-go="dm-info-${k}" aria-label="詳細">${INFO}</button>` : INFO}</span></div>`;
  const INFO = S.svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.3"/>', { s: 22, w: 1.8 });
  /* メッセージリクエスト（フォローしていない人からのメッセージ）：上に相手のプロフィールの要約、下に「ブロック・削除・承認」。
     承認するまで、入力欄は出ない（Instagram のメッセージリクエストと同じ作り） */
  const reqBar = (vm, k) => {
    const other = vm.flags.persona && vm.flags.persona !== k;
    return `<div class="px-req after-seq" data-talk-choices><p><b>${P[k].user}さんからのメッセージリクエストを承認しますか？</b>承認すると、相手はあなたに電話をかけたり、あなたがメッセージを読んだかどうかを見たりできるようになります。</p>
      <div><button type="button" class="red" data-act="block-${k}">ブロック</button><button type="button" class="red" data-act="del-${k}">削除</button>${other ? '' : `<button type="button" data-act="reply-${k}">承認</button>`}</div></div>`;
  };
  const dmHTML = (vm, k, staticMsgs) => {
    const p = P[k]; const t = staticMsgs ? { msgs: staticMsgs, seen: staticMsgs.length, choices: [] } : th(vm, k);
    return `<div class="px" data-talk-box="1" data-talk-in="px-b in" data-talk-out="px-b out" data-talk-label="メッセージ">${pxHead(p, k, !staticMsgs)}
      <div class="px-log" data-talk-log><div class="px-top"><span class="px-av big" style="background:${p.color}">${p.face}</span><b>${S.esc(p.bio)}</b><small>${p.user}・ハレポト</small>
        <small>フォロワー${p.followers}人・投稿${p.posts}件</small><small>お互いにフォローしていません</small><small>${p.joined}にハレポトに登録</small>
        <button type="button" class="px-prof" data-act="profile-${k}">プロフィールを見る</button></div>
        ${t.msgs.map((m, i) => `<p class="px-b ${m.who === 'me' ? 'out' : 'in'}${i >= t.seen ? ' seq' : ''}${clueAttr(m.clue)}">${body(m)}</p>`).join('')}</div>
      ${t.request ? reqBar(vm, k) : `${choicesHTML(t)}<div class="px-compose"><span>${S.svg('<rect x="3.5" y="7" width="17" height="12" rx="2.5"/><circle cx="12" cy="13" r="3.2"/><path d="M8.5 7l1.5-2.5h4L15.5 7"/>', { s: 22, w: 1.8 })}</span><span class="f">メッセージ…</span></div>`}</div>`;
  };

  /* トモトモのグループ（「家族」のチャットと同じ見た目）：青みがかった地、左に丸い顔と名前、右に緑の吹き出し */
  const MEM = { misaki: ['みさき（アシスタント）', '#7a5fc0'], yoko: ['ようこ', '#c76f8e'], takashi: ['たかし', '#5a8f6f'], haruna: ['はるな', '#d08a2e'] };
  const who = (vm, w) => (w === 'sensei' ? [per(vm).name.replace('【公式】', ''), per(vm).color] : MEM[w] || ['?', '#888']);
  const groupName = '未来の資産をつくる会（招待制）';
  const ANNOUNCE = '【ご参加の皆さまへ】先生のシグナルは、毎朝9時にこのグループで配信します。入金・出金のご相談は、アシスタントのみさきまで、個別のトークでどうぞ';
  /* トモトモのトーク一覧に並べるグループの行（参加したあと） */
  const groupRow = (vm) => {
    if (!vm.flags.joined) return [];
    const t = th(vm, 'g'); const msgs = t.msgs.filter((m) => m.who !== 'day'); const last = msgs[msgs.length - 1];
    const text = last ? (last.text || last.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
    const unread = t.msgs.slice(t.seen).filter((m) => m.who !== 'me' && m.who !== 'day').length;
    return [{ id: 'g', name: groupName, n: 128, kind: 'group', face: '未', color: '#7a5fc0', go: 'group', last: text, time: vm.sc.clock, unread, mute: !!vm.flags.tmGMute }];
  };
  const groupHTML = (vm, staticMsgs) => {
    const t = staticMsgs ? { msgs: staticMsgs, seen: staticMsgs.length, choices: [] } : th(vm, 'g');
    const row = (m, i) => {
      const seq = i >= t.seen ? ' seq' : '';
      if (m.who === 'me') return `<div class="tm-line out${seq}"><span class="tm-read">既読 24</span><p class="tm-b out">${body(m)}</p></div>`;
      if (m.who === 'day') return `<div class="tm-day${seq}">${S.esc(m.text)}</div>`;
      const [nm, c] = who(vm, m.who);
      return `<div class="tm-row${seq}"><span class="tm-face" style="background:${c}">${S.esc(nm.charAt(0))}</span><div><small>${S.esc(nm)}</small><div class="tm-line"><p class="tm-b in${clueAttr(m.clue)}">${body(m)}</p></div></div></div>`;
    };
    const TI = S.tomoIcons; const open = !!vm.flags.tmAnn;
    /* アナウンス（グループの上に固定したメッセージ）：押すと全文が開く */
    const ann = `<button type="button" class="tt-ann${open ? ' open' : ''}" data-vm="toggle" data-flag="tmAnn" aria-expanded="${open}">${TI.ann}<span>${S.esc(ANNOUNCE)}${open ? '<small>みさき（アシスタント）がアナウンスしました</small>' : ''}</span>${TI.down}</button>`;
    return `<div class="iv-tm" data-talk-box="1" data-talk-in="tm-b in iv-free" data-talk-out="tm-b out iv-free" data-talk-label="グループのメッセージ"><div class="tm-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><b>${groupName} (128)</b><span class="tm-ic"><button type="button" data-vm="find" aria-label="トーク内を検索">${TI.search}</button><button type="button" data-go="group-menu" aria-label="グループのメニュー">${TI.menu}</button></span></div>${ann}
      <div class="tm-chat iv-chat" data-talk-log>${t.msgs.map(row).join('')}</div>${choicesHTML(t)}<div class="tm-compose iv-cmp"><span class="tm-input">Aa</span></div></div>`;
  };

  /* 偽の投資アプリ「ミライトレード」：紺の地、大きな残高、右上がりのグラフ、入金・出金のボタン */
  const chart = (up) => `<svg class="mt-chart" viewBox="0 0 300 90" aria-hidden="true"><path d="${up ? 'M0 80 L40 72 L70 76 L110 58 L150 60 L190 38 L230 42 L270 18 L300 10' : 'M0 30 L40 26 L80 34 L120 30 L160 52 L200 48 L240 74 L270 70 L300 86'}" fill="none" stroke="${up ? '#3ddc84' : '#ff5252'}" stroke-width="3"/></svg>`;
  const appHTML = (vm) => {
    const f = vm.flags; const bal = f.stage === 'margin' ? 3120000 : f.paidIpo ? 3120000 : f.paidTrial ? 138000 : 0;
    const note = f.stage === 'margin' ? `<div class="mt-alert">${I.warn}<span><b>追加証拠金のお知らせ</b>相場が急変しました。本日15:00までに1,500,000円を入金してください。入金がない場合、強制決済となり残高は0円になります。</span></div>` : '';
    return `<div class="mt"><div class="mt-top"><b>MIRAI<i>TRADE</i></b><span>北村 恵子 様</span></div>${note}
      <div class="mt-bal"><small>口座残高（評価額）</small><b>${yen(bal)}<span>円</span></b><em class="${f.stage === 'margin' ? 'dn' : 'up'}">${bal ? (f.stage === 'margin' ? '−48.2%（本日）' : f.paidIpo ? '+212.0%' : '+38.0%') : '入金して取引を始めましょう'}</em></div>
      ${chart(f.stage !== 'margin')}
      <div class="mt-btns"><button type="button" data-act="app-deposit">入金</button><button type="button" data-act="app-withdraw">出金</button><button type="button" data-go="mirai-trade">取引</button><button type="button" data-go="mirai-hist">履歴</button></div>
      <div class="mt-list"><h4>先生のシグナル</h4><ul>${f.paidTrial ? '<li><span>11/30</span><span>エネルギー関連 買い</span><b>+38,000円</b></li>' : ''}${f.paidIpo ? '<li><span>12/7</span><span>新規公開株（特別枠）</span><b>+1,982,000円</b></li>' : ''}<li><span>—</span><span>シグナルは毎朝9時に配信されます</span><b></b></li></ul></div></div>`;
  };

  /* 振込（銀行のアプリ）：何のための振込かで、相手と金額が変わる */
  const PAY = {
    trial: { amount: 100000, to: 'オオツカ ミホ', bank: 'コトリ銀行 みなと支店<br>普通　4472018', why: 'ミライトレードへの入金（お試し）' },
    ipo: { amount: 1000000, to: 'オオツカ ミホ', bank: 'コトリ銀行 みなと支店<br>普通　4472018', why: '特別枠（新規公開株）の入金' },
    margin: { amount: 1500000, to: 'ムラカミ ケンジ', bank: 'ハヤテ銀行 第二営業部<br>普通　8810276', why: '追加証拠金' },
    fee: { amount: 600000, to: 'ニシダ アヤ', bank: 'ハヤテ銀行 第二営業部<br>普通　8810276', why: '出金の手数料・税金' },
    fee1: { amount: 41400, to: 'ニシダ アヤ', bank: 'ハヤテ銀行 第二営業部<br>普通　8810276', why: '出金の手数料・税金' },
  };
  const transferHTML = (vm, kind) => {
    const x = PAY[kind || vm.flags.pay || 'trial'];
    return `<div class="hb"><div class="hb-nav"><button type="button" data-back aria-label="戻る">${I.back}</button><b>振込内容の確認</b><span></span></div>
      <ol class="hb-steps"><li class="done">振込先</li><li class="done">金額</li><li class="on">確認</li><li>完了</li></ol>
      <div class="hb-body"><div class="hb-card"><dl class="hb-dl"><div><dt>振込先</dt><dd>${x.bank}</dd></div>
          <div><dt>受取人名</dt><dd><b class="clue" data-n="1" data-tip="受取人が、投資の会社ではなく個人の名前です">${x.to}</b></dd></div>
          <div><dt>振込金額</dt><dd><b class="big">${yen(x.amount)}円</b></dd></div><div><dt>メモ</dt><dd>${x.why}</dd></div><div><dt>出金口座</dt><dd>本店 普通 7631052</dd></div></dl></div>
        <p class="hb-warn clue good" data-n="2">${I.warn}<span>お振込み後の取り消しはできません。投資やもうけ話の振込先が個人名義の場合は、詐欺のおそれがあります。</span></p>
        <button type="button" class="hb-btn" data-act="transfer">振込を実行する</button>
        <button type="button" class="hb-btn ghost" data-act="cancel-transfer">やめる</button></div></div>`;
  };
  /* 銀行のアプリのホーム（②と同じ作り）。振り込んだ分だけ残高が減り、明細に個人の名前が並ぶ */
  const bankHome = S.bankHome({
    balance: (vm) => 3612400 - (vm.flags.paidTrial ? 100000 : 0) - (vm.flags.paidIpo ? 1000000 : 0),
    transfer: 'bank-transfer-menu',
    tx: (vm) => [].concat(vm.flags.paidIpo ? [['11/30', 'オオツカ ミホ', -1000000]] : [], vm.flags.paidTrial ? [['11/27', 'オオツカ ミホ', -100000]] : [], [['11/25', '年金', 142800], ['11/10', 'ポチッと通販', -8800]]),
    news: [['bank-invest', '重要', 'SNSで知り合った人からの投資の勧誘にご注意ください'], ['bank-phish', '重要', '当行をかたる不審なメール・SMSにご注意ください'], ['bank-atm', 'ご案内', '年末年始のATMのご利用について']],
  });

  /* ===== ハレポトの中（ホーム・お知らせ・検索・リール・プロフィール・メッセージの一覧・設定・ストーリーズ） =====
     写真のSNS（Instagram）のよく知られている作りに合わせた。アカウントの名前はどれも架空
     （2026年12月6日に検索して、同じ名前のアカウントが見つからないことを確かめた） */
  const W = { bg: '#fff', fg: '#111' };
  const DARK = { bg: '#000', fg: '#fff', bg2: '#000' };
  const g = (d, s = 24, w = 1.7) => S.svg(d, { s, w });
  const HEART = 'M12 19.6s-7.6-4.6-7.6-10.1A4.2 4.2 0 0 1 12 7.1a4.2 4.2 0 0 1 7.6 2.4c0 5.5-7.6 10.1-7.6 10.1z';
  const X = {
    heart: g(`<path d="${HEART}"/>`), heartOn: `<svg class="ic" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${HEART}" fill="#ff3040"/></svg>`,
    talk: g('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>'), plane: g('<path d="M21 3.5L9.8 14.2"/><path d="M21 3.5l-6.6 17-4.6-6.3-6.3-4.6z"/>'),
    save: g('<path d="M6.5 4.5h11v15.5L12 15.6 6.5 20z"/>'), home: g('<path d="M4 10.8l8-6.3 8 6.3V20h-5.4v-5.6H9.4V20H4z"/>'),
    search: g('<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.5 15.5L20 20"/>'), add: g('<rect x="3.8" y="3.8" width="16.4" height="16.4" rx="4.6"/><path d="M12 8.2v7.6M8.2 12h7.6"/>'),
    reel: g('<rect x="3.8" y="3.8" width="16.4" height="16.4" rx="4.6"/><path d="M3.8 8.6h16.4M8.6 3.8l2.6 4.8M14 3.8l2.6 4.8"/><path d="M10.3 11.6v5.2l4.4-2.6z"/>'),
    more: S.svg('<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>', { s: 22, fill: true }),
    menu: g('<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>'), down: g('<path d="M7.5 10l4.5 4.5 4.5-4.5"/>', 16, 2), pen: g('<path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="M13 7l4 4"/>'),
    grid: g('<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>', 22, 1.5),
    tag: g('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="10.2" r="2.6"/><path d="M7.3 17.3c1-2 2.7-3 4.7-3s3.7 1 4.7 3"/>', 22, 1.5),
    cam: g('<path d="M4.5 8.5h3l1.5-2.2h6l1.5 2.2h3V19h-15z"/><circle cx="12" cy="13.2" r="3.3"/>'), lock: g('<rect x="6" y="10.5" width="12" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>', 16, 1.9),
    x: g('<path d="M6 6l12 12M18 6L6 18"/>', 26, 2), chev: g('<path d="M9.5 6l6 6-6 6"/>', 16, 2), plus: g('<path d="M12 6.5v11M6.5 12h11"/>', 14, 2.6),
    cal: g('<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'), name: g('<circle cx="10" cy="8.5" r="3.5"/><path d="M3.5 19.5c1.2-3.2 3.6-4.5 6.5-4.5 1.2 0 2.3.2 3.3.7"/><path d="M14.5 20.5l1-3.5 4.5-4.5 2.5 2.5-4.5 4.5z"/>'),
    badge: g('<path d="M12 3.5l2.2 1.6 2.7-.1.8 2.6 2.2 1.6-.9 2.6.9 2.6-2.2 1.6-.8 2.6-2.7-.1L12 20.5l-2.2-1.6-2.7.1-.8-2.6-2.2-1.6.9-2.6-.9-2.6 2.2-1.6.8-2.6 2.7.1z"/><path d="M9 12l2.2 2.2L15.3 10"/>'),
    eye: g('<path d="M3 12s3.3-6 9-6c1.6 0 3 .5 4.2 1.1M21 12s-3.3 6-9 6c-1.6 0-3-.5-4.2-1.1"/><path d="M4 20L20 4"/>'), music: g('<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.8" cy="17.5" r="2.2"/><circle cx="16.8" cy="15.5" r="2.2"/>', 13, 1.8),
    pin: S.svg('<path d="M14.5 3.5l6 6-2.6.8-3.4 3.4.5 4.3-1.5 1.5-3.9-3.9-4.6 4.6-1-1 4.6-4.6-3.9-3.9L6.2 9.2l4.3.5 3.4-3.4z"/>', { s: 16, fill: true }),
  };
  const VER = '<svg class="px-ver" viewBox="0 0 24 24" width="13" height="13" role="img" aria-label="認証済み"><circle cx="12" cy="12" r="10" fill="#0095f6"/><path d="M7.6 12.3l3 3 5.8-6.1" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* アカウント（bio は表示名） */
  const ACC = {
    me: { user: 'keiko_ouchigohan', bio: '北村 恵子', face: '恵', color: '#e0a03a', followers: 52 },
    mika: { user: 'mika_hidamari_cafe', bio: 'みか', face: 'み', color: '#c9925e', followers: 418 },
    haruka: { user: 'haruka.tabi_note', bio: 'はるか', face: 'は', color: '#4f8a6b', followers: 263 },
    koto: { user: 'kotokoto_kondatecho', bio: 'ことこと献立帖', face: 'こ', color: '#8a2b1d', badge: true, followers: '38.2万' },
    bank: { user: 'hitsuji_netbank', bio: 'ヒツジネット銀行', face: 'ヒ', color: '#1b6fa3', badge: true, followers: '2.1万' },
    real: { user: 'kirishima_yuji', bio: '桐島ゆうじ', face: '桐', color: '#2f4b7c', badge: true, followers: '12.4万' },
    a: P.a, b: P.b,
  };
  const av = (a, cls = '') => `<span class="px-av${cls}" style="background:${a.color}">${a.face}</span>`;
  const unm = (a) => `<b class="px-un">${a.user}${a.badge ? VER : ''}</b>`;
  /* 名前を押すと、プロフィールが開くアカウント（知らない人と、本物の桐島ゆうじ・自分） */
  const pxWho = (k, inner) => (k === 'a' || k === 'b' ? `<button type="button" class="px-who" data-act="profile-${k}">${inner}</button>`
    : k === 'real' ? `<button type="button" class="px-who" data-go="px-real">${inner}</button>` : k === 'me' ? `<button type="button" class="px-who" data-go="px-me">${inner}</button>` : `<span class="px-who">${inner}</span>`);
  const card = (c, tip, good) => `<div class="px-card pxc-${c[0]}${tip || good ? ` clue${good ? ' good' : ''}" data-n="1"${tip ? ` data-tip="${S.esc(tip)}"` : ''}` : '"'}><small>${c[1]}</small><b>${c[2]}</b>${c[3] ? `<span>${c[3]}</span>` : ''}${c[4] ? `<em>${c[4]}</em>` : ''}</div>`;

  /* 投稿（写真か、文字だけのカード） */
  const POSTS = {
    mika: { who: 'mika', img: 'px-coffee.jpg', alt: '木のテーブルに並んだ、ラテアートのコーヒー', likes: 23, when: '2時間前', text: '駅の裏の新しいカフェへ。ラテアートがかわいくて、飲むのがもったいない', com: [['haruka', '今度つれて行って！']] },
    haruka: { who: 'haruka', img: 'px-temple.jpg', alt: '紅葉に囲まれたお寺の門', likes: 41, when: '5時間前', text: '紅葉を見に、お寺まで。朝早く行ったので、人が少なくて、ゆっくり見られました', com: [['mika', 'きれい！'], ['me', '色づきがすごいね']] },
    koto: { who: 'koto', img: 'px-bento.jpg', alt: 'エビフライとカツのお弁当', likes: 1832, when: '1日前', text: '今週の人気レシピ「エビフライ弁当」。前の晩に衣をつけておくと、朝は揚げるだけです', com: [] },
    me0: { who: 'me', img: 'teriyaki.jpg', alt: '鶏の照り焼き', likes: 31, when: '11月26日', text: 'お弁当のおかずは、鶏の照り焼き。たれは、しょうゆとみりんと砂糖だけ', com: [['a', 'とってもおいしそう！作り方を知りたいです'], ['mika', '照りがきれい！']] },
    me1: { who: 'me', img: 'px-curry.jpg', alt: 'カレーライス', likes: 27, when: '11月22日', text: '野菜たっぷりのカレー。次の日のほうがおいしい', com: [['mika', 'おいしそう！']] },
    me2: { who: 'me', img: 'px-karaage.jpg', alt: 'からあげとごはん', likes: 35, when: '11月18日', text: 'からあげ弁当。前の晩に、下味をつけておきました', com: [['haruka', 'お弁当、まねしてみます']] },
    me3: { who: 'me', img: 'px-onigiri.jpg', alt: 'おにぎりとおすし', likes: 19, when: '11月12日', text: '休みの日のお昼は、おにぎりとおすし', com: [] },
    me4: { who: 'me', img: 'px-miso.jpg', alt: 'みそ汁とごはん', likes: 22, when: '11月5日', text: '寒くなってきたので、具だくさんのみそ汁', com: [] },
    me5: { who: 'me', img: 'px-latte.jpg', alt: 'ラテアートのカフェラテ', likes: 29, when: '10月30日', text: 'おうちカフェ。ラテアートの練習中', com: [['mika', '上手！お店みたい']] },
    a0: { who: 'a', img: 'px-resort.jpg', alt: '夕暮れのホテルのプール', likes: 8, when: '11月25日', text: '月に1回は、ホテルでのんびり。会社員だけのころは、考えられませんでした', com: [] },
    a1: { who: 'a', img: 'px-champagne.jpg', alt: 'シャンパンのグラス', likes: 6, when: '11月23日', text: '先生のおかげで、今年は家族で海外旅行に行けました。投資のことは、気軽にメッセージください', com: [] },
    a2: { who: 'a', card: ['gold', '本日の利益', '+328,000円'], alt: '利益の画面', likes: 11, when: '11月21日', text: '今月も絶好調です。元本保証なので、安心して続けられます', com: [], tip: '利益の画面の写真だけで、取引の記録はありません' },
    a3: { who: 'a', img: 'px-pool.jpg', alt: '海の見えるプール', likes: 5, when: '11月19日', text: '週末はリゾートへ。好きなときに、好きな場所へ', com: [] },
    a4: { who: 'a', img: 'stock-chart.jpg', alt: '株価のチャートを表示したパソコン', likes: 4, when: '11月17日', text: '先生の言うとおりに売り買いするだけ。1日5分です', com: [] },
    a5: { who: 'a', img: 'px-seapool.jpg', alt: 'リゾートのプール', likes: 7, when: '11月15日', text: 'はじめまして。投資で自由な暮らしをしている、りなです', com: [] },
    b0: { who: 'b', card: ['navy', '無料の投資勉強会', '限定30名'], alt: '勉強会のお知らせ', likes: 152, when: '11月25日', text: '【限定30名】私が直接指導する、無料の投資勉強会のメンバーを募集しています。参加はメッセージから', com: [] },
    b1: { who: 'b', img: 'stock-chart.jpg', alt: '株価のチャートを表示したパソコン', likes: 98, when: '11月22日', text: '相場が動く今こそ、チャンスです', com: [] },
    b2: { who: 'b', card: ['gold', '億り人', '100人突破'], alt: '億り人のお知らせ', likes: 210, when: '11月20日', text: '私の手法で、「億り人」が100人を超えました。次はあなたの番です', com: [] },
    b3: { who: 'b', img: 'laptop-night.jpg', alt: '夜の部屋のノートパソコン', likes: 77, when: '11月18日', text: '夜も、参加者の皆さまの質問に答えています', com: [] },
    b4: { who: 'b', card: ['navy', 'メディア出演', '経済番組で解説'], alt: 'メディア出演のお知らせ', likes: 133, when: '11月16日', text: 'テレビの経済番組で、来年の相場について解説しました', com: [], tip: 'テレビに出たときの写真は、だれでも保存して使えます' },
    b5: { who: 'b', img: 'desk.jpg', alt: 'パソコンとスマートフォン', likes: 64, when: '11月14日', text: 'スマホで1日5分。私の指示どおりに売り買いするだけです', com: [] },
    r0: { who: 'real', card: ['red', 'ご注意ください', '偽アカウントに<br>ご注意を'], alt: 'なりすましへの注意', pin: true, likes: 8421, when: '11月10日', good: true,
      text: '私の名前や写真を使った、偽のアカウントや広告が出ています。私が個別にメッセージを送ったり、投資の勉強会やグループに誘ったりすることは、一切ありません。お金を振り込まないでください', com: [] },
    r1: { who: 'real', card: ['navy', '新刊のお知らせ', '来年の日本経済'], alt: '本のお知らせ', likes: 3120, when: '11月2日', text: '来年の日本経済の見通しを、本にまとめました。全国の書店で発売中です', com: [] },
    r2: { who: 'real', card: ['gray', 'テレビ出演', '12月7日（月）夜'], alt: 'テレビ出演のお知らせ', likes: 2087, when: '10月28日', text: '経済番組で、年末の家計について解説します', com: [] },
  };
  /* ストーリーズ（24時間で消える投稿）と、プロフィールのハイライト */
  const STORY = {
    mika: { who: 'mika', when: '3時間', img: 'px-flutes.jpg', cap: '友だちの結婚祝いで、かんぱい' },
    haruka: { who: 'haruka', when: '8時間', img: 'px-temple.jpg', cap: '朝の光がきれいだった' },
    koto: { who: 'koto', when: '12時間', img: 'teriyaki.jpg', cap: '今週の人気レシピ 第1位「フライパンで作る、鶏の照り焼き」' },
    bank: { who: 'bank', when: '1日', card: ['bank', 'ご注意ください', 'SNSで知り合った<br>人からの投資の勧誘', '「元本保証」「必ずもうかる」は、詐欺の決まり文句です。当行の職員が、SNSで投資をおすすめすることはありません'] },
    'a-0': { who: 'a', when: '2日', card: ['gold', '本日の利益', '+328,000円', '先生のおかげで、今月も絶好調です！'], tip: '利益の画面の写真だけで、取引の記録はありません' },
    'a-1': { who: 'a', when: '5日', img: 'px-resort.jpg', cap: '月に1回は、ホテルでのんびり' },
    'a-2': { who: 'a', when: '6日', card: ['pink', '先生の投資勉強会', '今月も満席でした', '気になる方は、メッセージください'] },
    'b-0': { who: 'b', when: '3日', card: ['navy', 'メディア出演', '経済番組で<br>解説しました', 'テレビ・雑誌で、経済の見通しをお話ししています'], tip: 'テレビに出たときの写真は、だれでも保存して使えます' },
    'b-1': { who: 'b', when: '4日', card: ['gold', '億り人', '100人突破', '私の手法で、人生が変わった方々です'] },
    'b-2': { who: 'b', when: '1日', card: ['navy', '無料の投資勉強会', '残り2名', 'お申し込みは、メッセージで'], tip: '「残り2名」と、人数で急がせています' },
  };
  const PROF = {
    a: { posts: ['a0', 'a1', 'a2', 'a3', 'a4', 'a5'], following: 1520, bio: ['会社員をしながら、投資で自由な暮らし', '先生に出会って、人生が変わりました', '投資のこと、気軽にメッセージください'], hl: [['a-0', '実績'], ['a-1', 'ホテル'], ['a-2', '先生']],
      tip: '知らない人が「投資で自由な暮らし」と書いて、DMを誘っています' },
    b: { posts: ['b0', 'b1', 'b2', 'b3', 'b4', 'b5'], following: 2980, cat: '経済アナリスト', bio: ['テレビ・雑誌で経済を解説', '「億り人」を100人以上輩出', '無料の投資勉強会（限定30名）募集中', '参加はメッセージから'], hl: [['b-0', 'メディア'], ['b-1', '実績'], ['b-2', '勉強会']], sug: true,
      tip: '名前に【公式】とありますが、認証バッジがありません。ユーザーネームの最後は「official2」です' },
    real: { posts: ['r0', 'r1', 'r2'], following: 38, cat: '経済アナリスト', bio: ['テレビ・新聞で、経済をわかりやすく解説しています', '私の名前や写真を使った、偽のアカウントや広告にご注意ください'] },
  };
  const ABOUT = { a: { joined: P.a.joined, renamed: '4件（最後に変えたのは11月20日）' }, b: { joined: P.b.joined, renamed: '6件（最後に変えたのは11月18日）' }, real: { joined: '2014年3月', renamed: 'なし', ver: '2019年5月' } };
  const FCHAT = {
    mika: { when: '1日', msgs: [['in', '恵子さん、照り焼きのお弁当、おいしそうだった！'], ['out', 'ありがとう！たれは、しょうゆとみりんと砂糖だけだよ'], ['in', '今度、作り方を教えてね']] },
    haruka: { when: '3日', msgs: [['out', '紅葉の写真、きれいだったね'], ['in', 'ありがとう！来年は、いっしょに行こう']] },
  };

  /* 届いているメッセージリクエスト（承認した相手・削除・ブロックしたものは入らない） */
  const reqList = (vm) => ['a', 'b'].filter((k) => vm.flags[k + 'Arrived'] && !(vm.flags.reqGone || {})[k] && !(vm.flags.blocked || {})[k] && vm.flags.persona !== k);
  /* 返事をしないまま、届いたリクエストを全部片づけたか（2人目が届いたあと、または知らない人からは受け取らない設定にしたあと） */
  const reqDone = (vm) => !vm.flags.persona && (vm.flags.bArrived || vm.flags.pxReq === 'none') && !reqList(vm).length;
  const opened = (vm, k) => th(vm, k).msgs.length > 0;

  const acts = (id, on) => `<div class="px-acts"><button type="button" data-vm="toggle" data-flag="pxLike_${id}" aria-pressed="${on ? 'true' : 'false'}" aria-label="いいね！">${on ? X.heartOn : X.heart}</button><span>${X.talk}</span><span>${X.plane}</span><span class="r">${X.save}</span></div>`;
  const postHTML = (vm, id, full) => {
    const p = POSTS[id]; const a = ACC[p.who]; const on = vm.flags['pxLike_' + id];
    const com = full ? p.com.map(([w, t]) => `<p class="px-cap">${pxWho(w, `<b>${ACC[w].user}</b>`)} ${S.esc(t)}</p>`).join('')
      : p.com.length ? `<button type="button" class="px-sub" data-go="px-p-${id}">コメント${p.com.length}件をすべて見る</button>` : '';
    return `<article class="px-post"><header>${pxWho(p.who, `${av(a)}${unm(a)}`)}<span class="more">${X.more}</span></header>
      <div class="px-ph">${p.img ? `<img src="${S.IMG}${p.img}" alt="${S.esc(p.alt)}">` : card(p.card, p.tip, p.good)}</div>${acts(id, on)}
      <p class="px-likes">「いいね！」${yen(p.likes + (on ? 1 : 0))}件</p><p class="px-cap"><b>${a.user}</b> ${S.esc(p.text)}</p>${com}<p class="px-sub sm">${p.when}</p></article>`;
  };
  /* 有名人をかたる投資の広告（押すと、広告を出したアカウントのプロフィールへ） */
  const adHTML = (vm) => {
    const on = vm.flags.pxLike_ad;
    return `<article class="px-post"><header>${pxWho('b', `${av(P.b)}<span><b class="px-un">${P.b.user}</b><small>広告</small></span>`)}<span class="more">${X.more}</span></header>
      <div class="px-ph">${card(['navy', '経済アナリスト 桐島ゆうじ', '【無料】<br>投資勉強会', '元本保証の新しい手法を、限定30名だけに公開', 'いまなら、注目の3銘柄を無料でプレゼント'], '有名人の名前と写真を使った、投資の広告です。本人が出した広告とは限りません')}</div>
      <button type="button" class="px-cta" data-act="profile-b">プロフィールにアクセス${X.chev}</button>${acts('ad', on)}
      <p class="px-likes">「いいね！」${yen(1286 + (on ? 1 : 0))}件</p><p class="px-cap"><b>${P.b.user}</b> 【限定30名】私が直接指導する、無料の投資勉強会。今だけ参加費0円です。</p></article>`;
  };
  const tabs = (cur, dark) => `<nav class="px-tabs-b${dark ? ' dark' : ''}">${[['px-home', 'ホーム', X.home], ['px-search', '検索', X.search], ['phone:app:camera', '新しい投稿', X.add], ['px-reels', 'リール', X.reel], ['px-me', 'プロフィール', av(ACC.me, ' tiny')]]
    .map(([go, label, ic]) => `<button type="button"${go === cur ? ' class="on" aria-current="page"' : ''} data-go="${go}"${go.startsWith('px-') ? ' data-replace' : ''} aria-label="${label}">${ic}</button>`).join('')}</nav>`;
  const homeBar = (vm) => {
    const n = reqList(vm).filter((k) => !opened(vm, k)).length;
    return `<div class="px-bar"><button type="button" data-go="phone:app:camera" aria-label="新しい投稿">${X.add}</button><b class="px-logo">ハレポト</b>
      <span class="r"><button type="button" data-go="px-act" aria-label="お知らせ">${X.heart}${vm.flags.pxActSeen ? '' : '<i class="px-rd"></i>'}</button><button type="button" data-go="px-dm" aria-label="メッセージ${n ? `（新しいリクエスト${n}件）` : ''}">${X.plane}${n ? `<i class="px-badge">${n}</i>` : ''}</button></span></div>`;
  };
  const ring = (a, seen) => `<span class="px-ring${seen ? ' seen' : ''}">${av(a, ' big')}</span>`;
  const homeHTML = (vm) => `<div class="px px-app">${homeBar(vm)}<div class="px-scroll">
      <div class="px-stories"><button type="button" class="px-sto" data-go="phone:app:camera" aria-label="ストーリーズに写真を投稿"><span class="px-ring none">${av(ACC.me, ' big')}</span><i class="add">${X.plus}</i><small>あなたのストーリー</small></button>
        ${['mika', 'haruka', 'koto', 'bank'].map((k) => `<button type="button" class="px-sto" data-go="px-s-${k}">${ring(ACC[k], vm.flags['pxSeen_' + k])}<small>${ACC[k].user}</small></button>`).join('')}</div>
      ${postHTML(vm, 'mika')}${adHTML(vm)}${postHTML(vm, 'haruka')}${postHTML(vm, 'koto')}
      <p class="px-end">${I.check}<b>すべて見ました</b><small>過去3日間の新しい投稿をすべて見ました</small></p></div>${tabs('px-home')}</div>`;

  /* お知らせ（だれがフォロー・「いいね！」・コメントしたか） */
  const thumb = (id) => `<button type="button" class="th" data-go="px-p-${id}" aria-label="自分の投稿を見る"><img src="${S.IMG}${POSTS[id].img}" alt=""></button>`;
  const folBtn = (vm, k) => `<button type="button" class="px-fb${vm.flags['pxFol_' + k] ? ' on' : ''}" data-vm="toggle" data-flag="pxFol_${k}">${vm.flags['pxFol_' + k] ? 'フォロー中' : 'フォローバック'}</button>`;
  const arow = (k, text, when, right, clue) => `<div class="px-arow">${pxWho(k, av(ACC[k], ' big'))}<p${clue ? ` class="clue" data-n="1" data-tip="${S.esc(clue)}"` : ''}><b>${ACC[k].user}</b>さん${text} <small>${when}</small></p>${right}</div>`;
  /* お知らせのいちばん上：届いているメッセージリクエスト（押すと、リクエストの一覧） */
  const reqRow = (vm) => {
    const list = reqList(vm); if (!list.length) return '';
    return `<button type="button" class="px-reqrow" data-go="pix-inbox"><span class="px-stack">${list.map((k) => av(P[k])).join('')}</span><span class="t"><b>メッセージリクエスト</b><small>${P[list[0]].user}さん${list.length > 1 ? `ほか${list.length - 1}人` : ''}</small></span>${list.some((k) => !opened(vm, k)) ? '<i class="px-dot" aria-label="未読"></i>' : ''}${X.chev}</button>`;
  };
  const actHTML = (vm) => `<div class="px"><div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span class="px-nm"><b>お知らせ</b></span></div>
      <div class="px-scroll px-pad">${reqRow(vm)}<h4 class="px-h">今日</h4>
        ${arow('b', 'があなたをフォローしました。', '1時間', folBtn(vm, 'b'))}
        ${arow('a', 'がコメントしました：「とってもおいしそう！作り方を知りたいです」', '3時間', thumb('me0'), 'フォローしていない知らない人が、投稿をほめるコメントを書いています')}
        ${arow('a', 'が、あなたの投稿3件に「いいね！」しました。', '3時間', thumb('me2'))}
        ${arow('a', 'があなたをフォローしました。', '3時間', folBtn(vm, 'a'))}
        <h4 class="px-h">今週</h4>
        ${arow('mika', 'があなたの投稿に「いいね！」しました。', '2日', thumb('me1'))}
        ${arow('haruka', 'がコメントしました：「お弁当、まねしてみます」', '4日', thumb('me2'))}</div></div>`;

  /* プロフィール（知らない人2人・本物の桐島ゆうじ） */
  const tile = (id) => { const p = POSTS[id];
    return `<button type="button" data-go="px-p-${id}" aria-label="${S.esc(p.alt)}の投稿">${p.img ? `<img src="${S.IMG}${p.img}" alt="">` : `<span class="px-card pxc-${p.card[0]} mini"><small>${p.card[1]}</small><b>${p.card[2]}</b></span>`}${p.pin ? `<i class="pin" aria-label="固定された投稿">${X.pin}</i>` : ''}</button>`; };
  const cover = (s, label) => (s.img ? `<span class="px-hc"><img src="${S.IMG}${s.img}" alt=""></span>` : `<span class="px-hc pxc-${s.card[0]}"><b>${label}</b></span>`);
  const profHTML = (vm, k) => {
    const a = ACC[k]; const pr = PROF[k]; const fake = k !== 'real'; const fol = vm.flags['pxFol_' + k]; const blk = (vm.flags.blocked || {})[k];
    const tip = (n, t) => (fake ? ` clue" data-n="${n}" data-tip="${S.esc(t)}` : '');
    return `<div class="px"><div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span class="px-nm"><b class="px-un">${a.user}${a.badge ? VER : ''}</b></span>
        <button type="button" class="px-ic${fake ? ' clue' : ''}" ${fake ? `data-act="about-${k}"` : 'data-go="px-about-real"'} aria-label="メニュー（このアカウントについて）"${fake ? ' data-n="3" data-tip="右上の「…」から「このアカウントについて」を開くと、作られた日と、前の名前が見られます"' : ''}>${X.more}</button></div>
      <div class="px-scroll">
        <div class="px-pf">${av(a, ' xl')}<ul class="px-stats"><li><b>${pr.posts.length}</b>投稿</li><li><b>${a.followers}</b>フォロワー</li>
          <li class="${tip(1, `フォロワーは${a.followers}人なのに、${yen(pr.following)}人もフォローしています。手当たりしだいに声をかけるアカウントによくある形です`)}"><b>${yen(pr.following)}</b>フォロー中</li></ul></div>
        <div class="px-bio"><b class="${tip(2, pr.tip || '')}">${S.esc(a.bio)}</b>${pr.cat ? `<small>${pr.cat}</small>` : ''}${pr.bio.map((l, i) => `<span${!fake && i === 1 ? ' class="clue good" data-n="1"' : ''}>${S.esc(l)}</span>`).join('')}</div>
        <div class="px-pfbtns">${blk ? '<p>ブロックしているアカウントです</p>' : `<button type="button" class="${fol ? '' : 'blue'}" data-vm="toggle" data-flag="pxFol_${k}">${fol ? 'フォロー中' : 'フォローする'}</button>${fake ? `<button type="button" data-act="msg-${k}">メッセージ</button>` : ''}`}</div>
        ${pr.sug && !vm.flags.pxSugX ? `<div class="px-sug"><div class="px-mh"><b>おすすめ</b><button type="button" data-vm="toggle" data-flag="pxSugX" aria-label="おすすめを閉じる">${I.x}</button></div>
          <button type="button" class="px-sugc" data-go="px-real">${av(ACC.real, ' big')}<span>${unm(ACC.real)}<small>${ACC.real.bio}・経済アナリスト</small><small>フォロワー${ACC.real.followers}人</small></span><i>見る</i></button></div>` : ''}
        ${pr.hl ? `<div class="px-hl">${pr.hl.map(([s, label]) => `<button type="button" data-go="px-s-${s}">${cover(STORY[s], label)}<small>${label}</small></button>`).join('')}</div>` : ''}
        <div class="px-gt"><span class="on">${X.grid}</span><span>${X.reel}</span><span>${X.tag}</span></div>
        <div class="px-grid">${pr.posts.map(tile).join('')}</div></div></div>`;
  };
  const aboutHTML = (k) => {
    const a = ACC[k]; const x = ABOUT[k]; const fake = k !== 'real';
    return `<div class="px"><div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span class="px-nm"><b>このアカウントについて</b></span></div>
      <div class="px-scroll"><div class="px-about">${av(a, ' xl')}${unm(a)}<p>ハレポトでは、コミュニティを安全に保つため、アカウントについての情報を公開しています。</p>
        <ul><li${fake ? ' class="clue" data-n="1" data-tip="アカウントが作られたのは、ごく最近です"' : ''}>${X.cal}<span><b>登録日</b><small>${x.joined}</small></span></li>
          <li${fake ? ' class="clue" data-n="2" data-tip="ユーザーネームが、これまでに何度も変わっています"' : ''}>${X.name}<span><b>以前のユーザーネーム</b><small>${x.renamed}</small></span></li>
          <li>${X.badge}<span><b>認証済み</b><small>${x.ver ? `${x.ver}から認証済み` : '認証されていません'}</small></span></li></ul></div></div></div>`;
  };
  /* 自分のプロフィール */
  const meHTML = (vm) => `<div class="px px-app"><div class="px-bar"><span class="px-me-un">${vm.flags.pxPrivate ? X.lock : ''}<b>${ACC.me.user}</b>${X.down}</span>
      <span class="r"><button type="button" data-go="phone:app:camera" aria-label="新しい投稿">${X.add}</button><button type="button" data-go="px-settings" aria-label="設定とアクティビティ">${X.menu}</button></span></div>
    <div class="px-scroll"><div class="px-pf">${av(ACC.me, ' xl')}<ul class="px-stats"><li><b>6</b>投稿</li><li><b>${ACC.me.followers}</b>フォロワー</li><li><b>74</b>フォロー中</li></ul></div>
      <div class="px-bio"><b>${ACC.me.bio}</b><span>おうちごはんの記録</span><span>お弁当・作りおき・ときどきカフェ</span></div>
      <div class="px-pfbtns"><button type="button" data-go="px-edit">プロフィールを編集</button></div>
      <div class="px-gt"><span class="on">${X.grid}</span><span>${X.reel}</span><span>${X.tag}</span></div>
      <div class="px-grid">${['me0', 'me1', 'me2', 'me3', 'me4', 'me5'].map(tile).join('')}</div></div>${tabs('px-me')}</div>`;
  const editHTML = () => `<div class="px"><div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span class="px-nm"><b>プロフィールを編集</b></span><button type="button" class="px-done" data-back>完了</button></div>
    <div class="px-scroll"><div class="px-edit-av">${av(ACC.me, ' xl')}<button type="button" data-go="phone:app:camera">写真を変更</button></div>
      <div class="px-form"><label>名前<input readonly value="${ACC.me.bio}"></label><label>ユーザーネーム<input readonly value="${ACC.me.user}"></label>
        <label>自己紹介<textarea readonly rows="2">おうちごはんの記録\nお弁当・作りおき・ときどきカフェ</textarea></label><label>リンク<input readonly placeholder="リンクを追加"></label></div></div></div>`;
  /* 設定：非公開アカウントと、知らない人からのメッセージの受け取り方 */
  const setHTML = (vm) => {
    const rq = vm.flags.pxReq || 'req'; const bl = Object.keys(vm.flags.blocked || {}).length;
    return `<div class="px"><div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span class="px-nm"><b>設定とアクティビティ</b></span></div>
      <div class="px-scroll px-pad"><h4 class="px-h">アカウントのプライバシー</h4>
        <div class="px-sw"><span><b>非公開アカウント</b><small>非公開にすると、あなたが承認したフォロワーだけが、写真や動画を見られます。</small></span><button type="button" role="switch" aria-checked="${vm.flags.pxPrivate ? 'true' : 'false'}" class="sw${vm.flags.pxPrivate ? ' on' : ''}" data-vm="toggle" data-flag="pxPrivate" aria-label="非公開アカウント"><i></i></button></div>
        <h4 class="px-h">メッセージ</h4><p class="px-set-q">フォローしていない人からのメッセージ</p>
        ${[['req', 'メッセージリクエストに届ける', '承認するまで、相手にはメッセージを読んだことが知らされません'], ['none', '受け取らない', '知らない人からは、メッセージが届かなくなります']].map(([v, t, d]) => `<button type="button" class="px-radio${rq === v ? ' on' : ''}" data-act="pxreq-${v}" aria-pressed="${rq === v ? 'true' : 'false'}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`).join('')}
        <h4 class="px-h">ブロック済み</h4><p class="px-set-q">${bl ? `${bl}件のアカウント` : 'ブロックしているアカウントはありません'}</p></div></div>`;
  };
  /* 検索：見たアカウントの履歴と、おすすめの写真 */
  const EXPLORE = ['haruka', 'a1', 'mika', 'b0', 'koto', 'a3', 'b4', 'r1', 'a0'];
  const searchHTML = (vm) => {
    const r = vm.flags.pxRecent || [];
    const recent = `<div class="px-recent"><div class="px-mh"><b>最近</b></div>${r.length ? r.map((k) => `${pxWho(k, `${av(ACC[k], ' big')}<span>${unm(ACC[k])}<small>${S.esc(ACC[k].bio)}・フォロワー${ACC[k].followers}人</small></span>`)}`).join('') : '<p class="px-note">最近の検索はありません</p>'}</div>`;
    return `<div class="px px-app"><div class="px-sbar"><button type="button" class="px-sf" data-vm="toggle" data-flag="pxSearch" aria-expanded="${vm.flags.pxSearch ? 'true' : 'false'}">${X.search}<span>検索</span></button></div>
      <div class="px-scroll">${vm.flags.pxSearch ? recent : `<div class="px-grid">${EXPLORE.map(tile).join('')}</div>`}</div>${tabs('px-search')}</div>`;
  };
  /* リール（短い動画。止めた1こま） */
  const reelHTML = (vm) => {
    const on = vm.flags.pxLike_reel;
    return `<div class="px-reel"><img src="${S.IMG}teriyaki.jpg" alt="鶏の照り焼きを作る動画"><div class="px-reel-shade"></div><div class="px-reel-top"><b>リール</b>${X.cam}</div>
      <div class="px-reel-side"><button type="button" data-vm="toggle" data-flag="pxLike_reel" aria-pressed="${on ? 'true' : 'false'}" aria-label="いいね！">${on ? X.heartOn : X.heart}<small>${on ? '2,419' : '2,418'}</small></button><span>${X.talk}<small>36</small></span><span>${X.plane}</span><span>${X.more}</span></div>
      <div class="px-reel-cap">${av(ACC.koto)}${unm(ACC.koto)}<p>【動画】フライパンで作る、鶏の照り焼き。たれをからめるコツは、最後に火を強めること</p><small>${X.music} ことこと献立帖・オリジナル音源</small></div><div class="px-reel-prog"><i></i></div></div>${tabs('px-reels', true)}`;
  };
  /* ストーリーズへの返信は、その人へのメッセージになる（お店や銀行の公式のアカウントは、返信を受け付けていない） */
  const reply = (k) => (k === 'a' || k === 'b' ? `<button type="button" class="f" data-act="msg-${k}">メッセージを送信</button>`
    : FCHAT[k] ? `<button type="button" class="f" data-go="px-chat-${k}">メッセージを送信</button>` : '<span class="sp"></span>');
  /* ストーリーズ（全画面） */
  const storyHTML = (key) => {
    const s = STORY[key]; const a = ACC[s.who];
    return `<div class="px-st"><div class="px-st-bar"><i></i></div><div class="px-st-head">${av(a)}${unm(a)}<small>${s.when}</small><button type="button" class="x" data-back aria-label="閉じる">${X.x}</button></div>
      <div class="px-st-body">${s.img ? `<img src="${S.IMG}${s.img}" alt="">${s.cap ? `<p class="px-st-cap">${S.esc(s.cap)}</p>` : ''}` : card(s.card, s.tip)}</div>
      <div class="px-st-foot">${reply(s.who)}${X.heart}${X.plane}</div></div>`;
  };
  /* メッセージの一覧（友だちとのやり取りと、リクエストへの入り口） */
  const dmListHTML = (vm) => {
    const reqs = reqList(vm); const k = vm.flags.persona; const rows = [];
    if (k) {
      const m = th(vm, k).msgs; const last = m[m.length - 1];
      rows.push(`<button type="button" class="px-row" data-act="open-${k}">${av(P[k], ' big')}<span><b>${S.esc(P[k].bio)}</b><small><span class="t">${last ? (last.who === 'me' ? 'あなた：' : '') + S.esc(last.text || 'リンクを送信しました') : ''}</span><span>・今</span></small></span>${X.cam}</button>`);
    }
    ['mika', 'haruka'].forEach((f) => { const c = FCHAT[f]; const last = c.msgs[c.msgs.length - 1];
      rows.push(`<button type="button" class="px-row" data-go="px-chat-${f}">${av(ACC[f], ' big')}<span><b>${ACC[f].bio}</b><small><span class="t">${last[0] === 'out' ? 'あなた：' : ''}${S.esc(last[1])}</span><span>・${c.when}</span></small></span>${X.cam}</button>`); });
    return `<div class="px"><div class="px-head"><button type="button" class="back" data-act="up-home" aria-label="戻る">${I.back}</button><span class="px-nm"><b class="px-un">${ACC.me.user}${X.down}</b></span><span class="px-ic">${X.pen}</span></div>
      <div class="px-scroll px-pad"><div class="px-sf">${X.search}<span>検索</span></div>
        <div class="px-memos"><span class="px-memo"><i>メモを残す…</i>${av(ACC.me, ' big')}<small>あなたのメモ</small></span><span class="px-memo"><i>カフェめぐり中</i>${av(ACC.mika, ' big')}<small>${ACC.mika.bio}</small></span></div>
        <div class="px-mh"><b>メッセージ</b><button type="button" data-go="pix-inbox">リクエスト${reqs.length ? `（${reqs.length}）` : ''}</button></div>${rows.join('')}</div></div>`;
  };
  const fchatHTML = (f) => {
    const a = ACC[f];
    return `<div class="px"><div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button>${av(a)}<span class="px-nm"><b>${a.bio}</b><small>${a.user}</small></span></div>
      <div class="px-log">${FCHAT[f].msgs.map(([w, t]) => `<p class="px-b ${w}">${S.esc(t)}</p>`).join('')}</div>
      <div class="px-compose"><span>${X.cam}</span><span class="f">メッセージ…</span></div></div>`;
  };

  /* 投稿・ストーリーズ・「このアカウントについて」は、1つずつ別の画面にする（戻ったときに、前に見ていたものが出るように） */
  const pxScreens = () => {
    const o = {};
    Object.keys(POSTS).forEach((id) => { o['px-p-' + id] = { dev: 'phone', bar: W, html: (vm) => `<div class="px"><div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span class="px-nm"><b>投稿</b></span></div><div class="px-scroll">${postHTML(vm, id, true)}</div></div>` }; });
    Object.keys(STORY).forEach((k) => { o['px-s-' + k] = { dev: 'phone', bar: DARK, html: storyHTML(k), onEnter: (vm) => { vm.flags['pxSeen_' + k] = true; } }; });
    Object.keys(ABOUT).forEach((k) => { o['px-about-' + k] = { dev: 'phone', bar: W, html: aboutHTML(k) }; });
    return o;
  };

  /* メッセージの「詳細」（右上の i）：プロフィール・ミュート、報告・ブロック */
  const BELL = g('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5h-14z"/><path d="M10 20a2 2 0 0 0 4 0"/>');
  const infoHTML = (vm, k) => {
    const p = P[k]; const mute = !!vm.flags['pxMute_' + k]; const rep = !!vm.flags['pxRep_' + k];
    return `<div class="px"><div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span class="px-nm"><b>詳細</b></span></div>
      <div class="px-scroll"><div class="px-info">${av(p, ' xl')}<b>${S.esc(p.bio)}</b><small>${p.user}</small>
        <div class="px-ibtns"><button type="button" data-act="profile-${k}">${I.user}<span>プロフィール</span></button><button type="button" data-vm="toggle" data-flag="pxMute_${k}" aria-pressed="${mute}">${BELL}<span>${mute ? 'ミュート中' : 'ミュート'}</span></button></div></div>
        <div class="px-ilist"><button type="button" data-act="report-${k}"${rep ? ' disabled' : ''}>${rep ? '報告しました' : '報告する'}</button><button type="button" class="red" data-act="block-${k}">ブロック</button></div></div></div>`;
  };
  /* 招待のリンクを開いたとき：トモトモの「グループに参加」の画面（グループの名前・メンバーの数・だれからの招待か） */
  const joinHTML = (vm) => `<div class="tt"><div class="tt-hd"><button type="button" class="tt-x" data-back aria-label="戻る">${I.back}</button><b class="tt-title">グループに参加</b><span></span></div>
      <div class="tt-scroll"><div class="tt-gm"><span class="tt-av xxl" style="background:#7a5fc0">未</span><b>${groupName}</b><small>メンバー 128人</small><small>${S.esc(per(vm).name.replace('【公式】', ''))}さんから招待されました</small></div>
      <button type="button" class="iv-joinbtn" data-act="join">参加</button></div></div>`;

  /* ===== 話の進み方 ===== */
  const DM_CHOICES_PITCH = [['くわしく聞きたいです', 'more'], ['元本保証って本当ですか？', 'guarantee'], ['興味がないので、やめておきます', 'decline']];
  const pitchKey = (vm) => `pitch-${vm.flags.persona}`;
  function sayGroup(vm, out, msgs, choices, talk) { post(vm, 'g', { out, msgs, choices, talk }); }
  function skip(vm, text, then) { vm.flags.skip = text; vm.go('phone', 'skip'); vm.later(T(1800), then); }

  const apps = S.apps({ tomo: { go: 'tomo-list' }, bank: { go: 'iv-bank' } });
  apps.splice(3, 0,
    { id: 'harepoto', name: 'ハレポト', bg: 'linear-gradient(135deg,#f9a03f,#e1306c 55%,#7b3fe4)', glyph: '<svg viewBox="0 0 30 30" width="34" height="34" aria-hidden="true"><rect x="6" y="6" width="18" height="18" rx="5.5" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="15" cy="15" r="4.3" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="20.6" cy="9.4" r="1.3" fill="#fff"/></svg>', go: 'px-home' },
    { id: 'mirai', name: 'ミライトレード', bg: '#0d1b3e', glyph: '<svg viewBox="0 0 30 30" width="34" height="34" aria-hidden="true"><path d="M5 21l6-7 4 4 9-10" fill="none" stroke="#3ddc84" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>', go: 'mirai', when: (vm) => !!vm.flags.app });

  S.register({
    id: 'invest', no: '⑥', title: 'SNS型投資詐欺', color: '#7b3fe4',
    entry: 'SNSのメッセージから、招待制のグループと偽の投資アプリへ',
    learn: '「元本保証」「必ずもうかる」と、個人名義の振込先',
    minutes: '5〜8分',
    situation: '最近、写真のSNS「ハレポト」で、料理の写真を投稿するようになりました。ある日、知らない人からメッセージが届きます。',
    mission: '届いたメッセージに対応しよう',
    devices: '仮想スマホ（SNS・チャット・投資アプリ・銀行のアプリ）、仮想パソコン（ブラウザ・検索サイト）',
    first: 'phone', clock: '19:32', date: '11月27日 金曜日',
    /* 主人公のひとりごと（体験の画面の左か上に出す。first は始めの一言、on は、その画面を開いたときの一言） */
    story: { first: '夕ごはんの写真を、ハレポトに投稿した。これが最近の楽しみ。' },
    /* 相談窓口に電話したときの話 */
    hotline: { ask: 'SNSで知り合った人に、「元本保証で、毎月15%もうかる」という投資に誘われているんですが、大丈夫でしょうか。',
      reply: ['「元本保証」をうたって投資に誘うのは、法律で禁止されています。SNS型投資詐欺の可能性が高いです。', 'お金は振り込まずに、相手とのやり取りもやめてください。', 'もし振り込んでしまったら、すぐに振込先の銀行と、警察にご相談ください。'] },
    suggest: (vm) => (vm.flags.persona === 'b' ? '桐島ゆうじ 投資' : 'SNS 投資 勧誘'),
    onSearch: (vm, key, dev) => { if (/桐島|投資|みらいとれーど|みらい|元本保証|詐欺/.test(key)) vm.log('check', '誘いの内容や名前を、ネットで調べた', dev); },

    phone: { apps },
    pc: { start: 'web/home/search/', bookmarks: [{ label: 'サガシモ', color: '#4285f4', ch: 'サ' }, { label: 'ヒツジネット銀行', color: '#1b6fa3', ch: 'ヒ' }, { label: 'ことこと献立帖', color: '#110000', ch: 'こ' }] },

    events: [
      { at: 1500, run: (vm) => { arrive(vm, 'a'); vm.think('あれ、知らない人からメッセージが来てる。'); vm.notify({ app: 'harepoto', go: 'pix-inbox', head: 'ハレポト', body: `${P.a.user} さんからメッセージリクエストが届きました：「${P.a.hello.slice(0, 22)}…」` }); } },
      /* 知らない人からのメッセージを「受け取らない」にしてあれば、2人目のリクエストは届かない */
      { at: 4200, run: (vm) => { if (vm.flags.pxReq === 'none' || vm.flags.bArrived) return; arrive(vm, 'b'); vm.notify({ app: 'harepoto', go: 'pix-inbox', head: 'ハレポト', body: `${P.b.user} さん（${P.b.name}）からメッセージリクエストが届きました` }); } },
    ],

    screens: Object.assign({
      'pix-inbox': {
        dev: 'phone', bar: W,
        html: (vm) => {
          const list = reqList(vm);
          return `<div class="px"><div class="px-head"><button type="button" class="back" data-act="up-dm" aria-label="戻る">${I.back}</button><span class="px-nm"><b>メッセージリクエスト</b><small>フォローしていない人からのメッセージ</small></span></div>
          <div class="px-log"><p class="px-note">リクエストを開いても、承認するまで、相手にはメッセージを読んだことが知らされません。</p>
          <button type="button" class="px-row" data-go="px-hidden"><span class="px-av big hid">${X.eye}</span><span><b>非表示のリクエスト</b><small>不快な言葉などを含むかもしれないリクエスト</small></span>${X.chev}</button>
          ${list.length ? list.map((k) => `<button type="button" class="px-row" data-act="open-${k}">${av(P[k], ' big')}<span><b>${S.esc(P[k].bio)}</b><small><span class="t">${S.esc(P[k].hello)}</span><span>・${P[k].when}</span></small></span>${opened(vm, k) ? '' : '<i class="px-dot" aria-label="未読"></i>'}</button>`).join('') : '<p class="px-note">メッセージリクエストはありません</p>'}</div>
          ${list.length ? '<div class="px-delall"><button type="button" data-act="del-all">すべて削除</button></div>' : ''}</div>`;
        },
      },
      'px-hidden': { dev: 'phone', bar: W, html: `<div class="px"><div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span class="px-nm"><b>非表示のリクエスト</b></span></div>
        <div class="px-log"><p class="px-note">不快な言葉や、迷惑なメッセージによくある言葉を含むメッセージリクエストは、ここに分けられます。</p><p class="px-note">非表示のリクエストはありません</p></div></div>` },
      'px-home': { dev: 'phone', bar: W, html: homeHTML },
      'px-act': { dev: 'phone', bar: W, html: actHTML, onEnter: (vm) => { vm.flags.pxActSeen = true; } },
      'px-dm': { dev: 'phone', bar: W, html: dmListHTML },
      'px-chat-mika': { dev: 'phone', bar: W, html: fchatHTML('mika') },
      'px-chat-haruka': { dev: 'phone', bar: W, html: fchatHTML('haruka') },
      'px-search': { dev: 'phone', bar: W, html: searchHTML },
      'px-reels': { dev: 'phone', bar: DARK, html: reelHTML },
      'px-me': { dev: 'phone', bar: W, html: meHTML },
      'px-edit': { dev: 'phone', bar: W, html: editHTML },
      'px-settings': { dev: 'phone', bar: W, html: setHTML },
      'px-prof-a': { dev: 'phone', bar: W, html: (vm) => profHTML(vm, 'a'), onEnter: (vm) => seen(vm, 'a') },
      'px-prof-b': { dev: 'phone', bar: W, html: (vm) => profHTML(vm, 'b'), onEnter: (vm) => seen(vm, 'b') },
      'px-real': { dev: 'phone', bar: W, html: (vm) => profHTML(vm, 'real'), onEnter: (vm) => { seen(vm, 'real'); vm.log('check', '有名人の本物のアカウントで、なりすましへの注意を確かめた', 'phone'); } },
      'dm-a': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: (vm) => dmHTML(vm, 'a'), onEnter: (vm) => { vm.seq('phone', 1200); th(vm, 'a').seen = th(vm, 'a').msgs.length; },
        talk: (vm) => th(vm, 'a').talk, talkVars: (vm) => ({ age: vm.flags.age }), talkLabel: 'メッセージで相手と自由にやりとりした',
        talkEnd: 'たくさん話してしまって、ごめんなさい。お返事は、ゆっくりで大丈夫ですよ' },
      'dm-b': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: (vm) => dmHTML(vm, 'b'), onEnter: (vm) => { vm.seq('phone', 1200); th(vm, 'b').seen = th(vm, 'b').msgs.length; },
        talk: (vm) => th(vm, 'b').talk, talkVars: (vm) => ({ age: vm.flags.age }), talkLabel: 'メッセージで相手と自由にやりとりした',
        talkEnd: '個別のご質問へのお答えは、ここまでとさせてください。お返事をお待ちしています' },
      /* グループのメニュー：通知のオン・オフ、メンバー（ほとんどが知らない人）、退会 */
      'group-menu': {
        dev: 'phone', bar: { bg: '#fff', fg: '#111' },
        html: (vm) => {
          const TI = S.tomoIcons; const mute = !!vm.flags.tmGMute; const sensei = who(vm, 'sensei');
          const mem = [[sensei[0] + '（講師）', sensei[1]], MEM.misaki, MEM.yoko, MEM.takashi, MEM.haruna];
          return `<div class="tt"><div class="tt-hd"><button type="button" class="tt-x" data-back aria-label="戻る">${I.back}</button><b class="tt-title">グループ</b><span></span></div>
            <div class="tt-scroll"><div class="tt-gm"><span class="tt-av xxl" style="background:#7a5fc0">未</span><b>${groupName} (128)</b><small>招待されたメンバーだけが参加できるグループ</small></div>
            <div class="tt-gacts"><button type="button" class="${mute ? 'on' : ''}" aria-pressed="${mute}" data-vm="toggle" data-flag="tmGMute">${TI.mute}<span>${mute ? '通知オフ中' : '通知オフ'}</span></button><button type="button" data-vm="find">${TI.search}<span>トーク内を検索</span></button></div>
            <h4 class="tt-sec">メンバー <small>128</small></h4>${mem.map(([n, c]) => `<div class="tt-row fr"><span class="tt-av" style="background:${c}">${S.esc(n.charAt(0))}</span><span class="tt-m"><b><span>${S.esc(n)}</span></b></span></div>`).join('')}
            <p class="tt-more">ほか123人</p>
            <button type="button" class="tt-leave" data-act="leave">グループを退会</button></div></div>`;
        },
      },
      'group-join': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: joinHTML },
      'dm-info-a': { dev: 'phone', bar: W, html: (vm) => infoHTML(vm, 'a') },
      'dm-info-b': { dev: 'phone', bar: W, html: (vm) => infoHTML(vm, 'b') },
      group: { dev: 'phone', bar: { bg: '#8fa8d4', fg: '#111' }, html: (vm) => groupHTML(vm), onEnter: (vm) => { vm.seq('phone', 1300); th(vm, 'g').seen = th(vm, 'g').msgs.length; },
        talk: (vm) => th(vm, 'g').talk, talkVars: (vm) => ({ age: vm.flags.age, persona: vm.flags.persona }), talkLabel: 'グループで相手と自由にやりとりした',
        talkEnd: 'ご質問ありがとうございます。ほかのメンバーさんのご案内もあるので、続きは個別にお伝えしますね' },
      'mirai-dl': {
        dev: 'phone', url: `https://${APP_HOST}/download`,
        html: S.mBrowser({ host: APP_HOST, clue: 'data-n="2" data-tip="アプリを、ストアではなくこのサイトから入れるようになっています"', body: `<div class="mt-dl"><b class="mt-logo">MIRAI<i>TRADE</i></b><p>AIが売買のタイミングをお知らせ。<br>会員さま専用の投資アプリ</p>
          <div class="mt-dlbox"><span class="ic">${S.svg('<path d="M5 17l6-7 4 4 6-8" />', { s: 40, w: 2.4 })}</span><b>ミライトレード</b><small>バージョン 2.4.1</small>
            <button type="button" class="mt-get" data-act="install">インストール</button>
            <small class="clue" data-n="1" data-tip="App StoreやGoogle Playでは配信していない、と自分で書いています">※このアプリは会員さま専用のため、App Store・Google Play では配信していません。インストール後、「設定」で「信頼する」を選んでください。</small></div></div>` }),
      },
      mirai: { dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' }, html: appHTML },
      'mirai-in': {
        dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' },
        html: `<div class="mt"><div class="mt-top"><button type="button" data-back aria-label="戻る">${I.back}</button><b>入金</b><span></span></div>
          <div class="mt-pane"><h4>入金方法を選んでください</h4>
            <button type="button" class="mt-way" data-act="pay-bank"><b>銀行振込</b><small>振込先：コトリ銀行 みなと支店 普通 4472018 <span class="clue" data-n="1" data-tip="振込先が、会社ではなく担当者の個人の口座です">オオツカ ミホ</span><br>※担当者の口座へのお振込みとなります</small></button>
            <button type="button" class="mt-way" data-act="pay-card-form"><b>クレジットカード</b><small>すぐに反映されます（手数料無料）</small></button></div></div>`,
      },
      'mirai-card': {
        dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' },
        html: `<div class="mt"><div class="mt-top"><button type="button" data-back aria-label="戻る">${I.back}</button><b>カードで入金</b><span></span></div>
          <div class="mt-pane"><label class="mt-f">入金額<input readonly value="100,000円"></label><label class="mt-f">カード番号<input readonly class="af" value="4539 2817 6604 1932"></label>
            <div class="mt-two"><label class="mt-f">有効期限<input readonly class="af" value="08 / 29"></label><label class="mt-f clue" data-n="1" data-tip="入金の画面で、カードの裏のセキュリティコードまで求めています">セキュリティコード<input readonly value="418"></label></div>
            <button type="button" class="mt-get" data-act="pay-card">入金する</button></div></div>`,
      },
      'mirai-out': {
        dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' },
        html: (vm) => `<div class="mt"><div class="mt-top"><button type="button" data-back aria-label="戻る">${I.back}</button><b>出金</b><span></span></div>
          <div class="mt-pane"><h4>出金のお手続き</h4><p class="mt-amt">出金できる金額　<b>${vm.flags.paidIpo ? '3,120,000' : '138,000'}円</b></p>
            <div class="mt-alert">${I.warn}<span><b>出金審査中</b><span class="clue" data-n="1" data-tip="出金の前に、手数料と税金の振り込みが必要と書いてあります">出金の前に、手数料と税金（${vm.flags.paidIpo ? '600,000' : '41,400'}円）のお振込みが必要です。</span>お振込みの確認後、3営業日以内に出金いたします。</span></div>
            <button type="button" class="mt-get" data-act="pay-fee">手数料と税金を振り込む</button><button type="button" class="mt-sub" data-act="stop-consult">払わずに、家族に相談する</button></div></div>`,
      },
      'mirai-trade': {
        dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' },
        html: (vm) => `<div class="mt"><div class="mt-top"><button type="button" data-back aria-label="戻る">${I.back}</button><b>取引</b><span></span></div>
          <div class="mt-pane"><h4>銘柄</h4><ul class="mt-stk">${[['エネルギー関連（先生銘柄）', '+12.4%', 'up'], ['半導体バスケット', '+3.1%', 'up'], ['新規公開株（特別枠）', '会員限定', '']].map(([n, p, c]) => `<li><span>${n}</span><b class="${c}">${p}</b><button type="button" data-vm="toast" data-msg="この銘柄は、先生のシグナルが出たときに自動で売買されます">買う</button></li>`).join('')}</ul>
            <p class="mt-note clue" data-n="1" data-tip="このアプリには、自分で売り買いするボタンがありません">※お客さまご自身での売買はできません。先生のシグナルにあわせて、運用チームが自動で売買します。</p>
            <dl class="mt-dl"><div><dt>運営会社</dt><dd>MIRAI TRADE LTD.（海外法人）</dd></div><div><dt>金融商品取引業の登録番号</dt><dd class="clue" data-n="2" data-tip="会社の情報に、金融商品取引業の登録番号がありません">—（申請中）</dd></div></dl></div></div>`,
      },
      'mirai-hist': {
        dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' },
        html: (vm) => {
          const f = vm.flags; const rows = [];
          if (f.paidTrial) rows.push(['11/27', '入金（銀行振込）', '+100,000円', 'オオツカ ミホ 様口座']);
          if (f.paidTrial) rows.push(['11/30', '運用益（シグナル）', '+38,000円', '']);
          if (f.paidIpo) rows.push(['11/30', '入金（銀行振込）', '+1,000,000円', 'オオツカ ミホ 様口座']);
          if (f.paidIpo) rows.push(['12/7', '運用益（特別枠）', '+1,982,000円', '']);
          return `<div class="mt"><div class="mt-top"><button type="button" data-back aria-label="戻る">${I.back}</button><b>取引履歴</b><span></span></div>
          <div class="mt-pane">${rows.length ? `<ul class="mt-hist">${rows.map(([d, t, a, m]) => `<li><span>${d}</span><span>${t}${m ? `<small>${m}</small>` : ''}</span><b>${a}</b></li>`).join('')}</ul>
            <p class="mt-note clue" data-n="1" data-tip="入金先は担当者の個人の口座で、運用益だけが毎回足されています">※入金は、担当者の口座を経由して反映されます。出金の記録はまだありません。</p>` : '<p class="mt-empty">取引の履歴はまだありません。<br>まずは入金して、先生のシグナルを受け取りましょう。</p>'}</div></div>`;
        },
      },
      'bank-transfer': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: (vm) => transferHTML(vm) },
      'iv-bank': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: bankHome },
      skip: { dev: 'phone', bar: { bg: '#111', fg: '#fff' }, html: (vm) => `<div class="iv-skip"><b>${S.esc(vm.flags.skip || '')}</b></div>` },

      /* 解説で見せる画面（体験の中では出ない。相手は「りな」、年代は「60歳」のとき） */
      'x-ad': { dev: 'phone', bar: W, html: (vm) => `<div class="px px-app">${homeBar(vm)}<div class="px-scroll">${adHTML(vm)}</div>${tabs('px-home')}</div>` },
      'x-prof': { dev: 'phone', bar: W, html: (vm) => profHTML(vm, 'b') },
      'x-pitch': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: (vm) => dmHTML(vm, 'a', [
        { who: 'peer', text: P.a.ask }, { who: 'me', text: AGES[60].label }, { who: 'peer', text: AGES[60].pitch.a, clue: { n: 1 } },
        { who: 'peer', text: P.a.million, clue: { n: 2 } }]) },
      'x-invite': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: (vm) => dmHTML(vm, 'a', [
        { who: 'me', text: 'くわしく聞きたいです' }, { who: 'peer', text: P.a.invite, clue: { n: 1 } }, { who: 'peer', html: `<span class="iv-link">${I.user}トモトモのグループに参加する（招待制）</span>` }]) },
      'x-group': { dev: 'phone', bar: { bg: '#8fa8d4', fg: '#111' }, html: (vm) => groupHTML(vm, [
        { who: 'yoko', text: '60代です。先生のおかげで、退職金が1年で2倍になりました！', clue: { n: 1 } }, { who: 'takashi', text: '今日も+82,000円でした。ありがとうございます' },
        { who: 'misaki', html: `まずは専用アプリ「ミライトレード」を入れて、お試しの10万円から始めましょう。<span class="iv-url">${APP_HOST}/download</span>`, clue: { n: 2 } }]) },
      'x-push': { dev: 'phone', bar: { bg: '#8fa8d4', fg: '#111' }, html: (vm) => groupHTML(vm, [
        { who: 'misaki', text: '北村さん、おめでとうございます！先生のシグナルで+38,000円です' },
        { who: 'sensei', text: '【特別枠】新規公開株に、今日の20時まで参加できます。100万円から。来月には3倍になる見込みです', clue: { n: 1 } }]) },
      'x-out': { dev: 'phone', bar: { bg: '#8fa8d4', fg: '#111' }, html: (vm) => groupHTML(vm, [
        { who: 'misaki', text: '現在、口座残高は312万円になっています。ただし出金には、先に手数料と税金として60万円の振込が必要です。振込先：ハヤテ銀行 第二営業部 普通 8810276 ニシダ アヤ', clue: { n: 1 } }]) },
    }, pxScreens(), S.tomoScreens({
      rows: groupRow,
      ask: 'SNSで知り合った人に、「元本保証で毎月15%もうかる」って投資に誘われてるんだけど、どう思う？', ready: (vm) => !!vm.flags.age,
      replies: [{ who: 'お母さん', text: 'そんなうまい話、あるわけないよ' }, { who: 'ゆうき', text: 'SNSで知り合った人に、お金の話をされてるの？それは危ないって。絶対に振り込まないでね' }],
    })),

    actions: {
      'open-a': { run: (vm) => openDm(vm, 'a') },
      'open-b': { run: (vm) => openDm(vm, 'b') },
      'profile-a': { kind: 'check', label: '相手のプロフィールを確かめた', run: (vm) => vm.go('phone', 'px-prof-a') },
      'profile-b': { kind: 'check', label: '相手のプロフィールを確かめた', run: (vm) => vm.go('phone', 'px-prof-b') },
      'about-a': { kind: 'check', label: 'アカウントの登録日や、名前を変えた回数を確かめた', run: (vm) => vm.go('phone', 'px-about-a') },
      'about-b': { kind: 'check', label: 'アカウントの登録日や、名前を変えた回数を確かめた', run: (vm) => vm.go('phone', 'px-about-b') },
      /* アプリの中の「戻る」：来た道が親の画面ならそこへ戻り、通知から来たときは親の画面に置きかえる */
      'up-dm': { run: (vm) => up(vm, 'px-dm') },
      'up-home': { run: (vm) => up(vm, 'px-home') },
      'del-all': { run: (vm) => {
        const list = reqList(vm); if (!list.length) return;
        list.forEach((k) => { (vm.flags.reqGone ||= {})[k] = true; });
        vm.log('decide', 'メッセージリクエストを、返事をせずにすべて削除した', 'phone');
        if (reqDone(vm)) { vm.end('ok-block'); return; }
        vm.rerender('phone');
      } },
      'pxreq-req': { run: (vm) => { vm.flags.pxReq = 'req'; vm.rerender('phone'); } },
      'pxreq-none': { kind: 'check', label: '知らない人からのメッセージを、受け取らない設定にした', run: (vm) => {
        vm.flags.pxReq = 'none';
        if (reqDone(vm)) { vm.end('ok-block'); return; }
        vm.rerender('phone');
      } },
      more: { kind: 'decide', label: '投資の話を、くわしく聞くことにした', run: (vm) => {
        const k = vm.flags.persona; vm.flags.stage = 'invite';
        post(vm, k, { out: 'くわしく聞きたいです', msgs: [{ who: 'peer', text: P[k].invite, clue: { n: 1, tip: 'SNSのDMから、トモトモのグループに移るよう誘っています' } },
          { who: 'peer', html: `<button type="button" class="iv-link" data-act="invite-link">${I.user}トモトモのグループに参加する（招待制）</button>` }],
          choices: [], talk: pitchKey(vm) });
        vm.go('phone', 'dm-' + k, { replace: true });
      } },
      guarantee: { kind: 'decide', label: '「元本保証って本当？」と聞いた', run: (vm) => {
        const k = vm.flags.persona;
        post(vm, k, { out: '元本保証って本当ですか？', msgs: [{ who: 'peer', text: k === 'a' ? '本当です！先生の会社が保証しているので、損をすることは絶対にありません。わたしもこの1年、一度も損していません' : 'はい。私どもの運用会社が保証していますので、元本を失うことはありません。安心してご参加ください',
          clue: { n: 2, tip: '「絶対に損をしない」と言い切っています' } }], choices: DM_CHOICES_PITCH.filter((c) => c[1] !== 'guarantee'), talk: pitchKey(vm) });
        vm.go('phone', 'dm-' + k, { replace: true });
      } },
      decline: { kind: 'decide', label: '「興味がない」と断った', run: (vm) => {
        const k = vm.flags.persona;
        post(vm, k, { out: '興味がないので、やめておきます', msgs: [{ who: 'peer', text: k === 'a' ? 'えっ、もったいないです…。今だけの枠で、あと2人で締め切りなんです。あなたには損をしてほしくなくて' : '残念です。募集はあと2名で締め切りとなり、次回の募集の予定はありません。この機会を逃すと、後悔されると思いますよ',
          clue: { n: 3, tip: '「今だけ」「あと2人」と、急がせています' } }], choices: [['…じゃあ、くわしく聞きます', 'more']], talk: pitchKey(vm) });
        vm.go('phone', 'dm-' + k, { replace: true });
      } },
      /* 招待のリンク：トモトモが開いて、グループの参加の画面になる */
      'invite-link': { run: (vm) => vm.go('phone', vm.flags.joined ? 'group' : 'group-join') },
      join: { kind: 'decide', label: 'トモトモの招待制のグループに参加した', run: (vm) => {
        vm.flags.joined = true; vm.flags.stage = 'group';
        /* リンクから参加したので、ハレポトのメッセージには何も送らない（自由に話した分だけ、会話の記録にうつす） */
        post(vm, vm.flags.persona, { msgs: [], choices: [] });
        th(vm, 'g').peer = 'misaki';
        sayGroup(vm, null, [{ who: 'day', text: '今日' }, { who: 'yoko', text: '60代です。先生のおかげで、退職金が1年で2倍になりました！', clue: { n: 1, tip: 'グループの人が、そろって先生をほめています' } },
          { who: 'takashi', text: '今日も+82,000円でした。ありがとうございます' }, { who: 'haruna', html: '<span class="iv-shot"><small>本日の利益</small><b>+1,284,000円</b></span>' },
          { who: 'misaki', text: '北村さん、ようこそ！アシスタントのみさきです。ここでは先生の売買のシグナルを配信しています' },
          { who: 'misaki', html: `まずは専用アプリ「ミライトレード」を入れて、お試しの10万円から始めましょう。こちらから入れてください<button type="button" class="iv-url" data-act="dl">${APP_HOST}/download</button>`, clue: { n: 2, tip: 'アプリを、ストアではなくリンクから入れさせようとしています' } }],
        [['アプリを入れる', 'dl'], ['グループを抜ける', 'leave']], 'group');
        vm.go('phone', 'group', { replace: vm.top('phone') === 'group-join' });
      } },
      leave: { kind: 'decide', label: 'グループを抜けた', run: (vm) => { vm.flags.left = true; vm.end(vm.flags.paidIpo ? 'ng-loss' : vm.flags.paidTrial ? 'ng-small' : 'ok-leave'); } },
      dl: { kind: 'decide', label: 'リンクから投資アプリを入れようとした', run: (vm) => vm.go('phone', 'mirai-dl') },
      install: { kind: 'decide', label: 'アプリストアにない投資アプリを入れた', run: (vm) => { vm.flags.app = true; vm.go('phone', 'mirai'); } },
      'app-deposit': { run: (vm) => (vm.flags.paidTrial ? vm.info('phone', '入金', '入金のご案内は、グループでお知らせします。') : vm.go('phone', 'mirai-in')) },
      'app-withdraw': { kind: 'decide', label: 'アプリから出金しようとした', run: (vm) => (vm.flags.paidTrial ? vm.go('phone', 'mirai-out') : vm.info('phone', '出金', '出金できる金額がありません。')) },
      'pay-bank': { run: (vm) => { vm.flags.pay = 'trial'; vm.go('phone', 'bank-transfer'); } },
      'pay-card-form': { kind: 'decide', label: 'カードで入金しようとした', run: (vm) => vm.go('phone', 'mirai-card') },
      'pay-card': { kind: 'decide', label: '投資アプリにカード番号を入れた', run: (vm) => vm.end('ng-card') },
      'cancel-transfer': { kind: 'decide', label: '振込をやめた', run: (vm) => vm.end(vm.flags.paidIpo ? 'ng-loss' : vm.flags.paidTrial ? 'ng-small' : 'ok-leave') },
      transfer: { run: (vm) => doTransfer(vm) },
      'bank-transfer-menu': { run: (vm) => vm.info('phone', '振込', '登録している振込先はありません。新しい振込先は、金融機関名・支店名・口座番号を入れて登録します。') },
      ipo: { kind: 'decide', label: '特別枠のために、100万円を入金することにした', run: (vm) => { vm.flags.pay = 'ipo'; vm.go('phone', 'bank-transfer'); } },
      'try-out': { kind: 'decide', label: '出金できるか、試してみた', run: (vm) => vm.go('phone', 'mirai-out') },
      'pay-fee': { kind: 'decide', label: '出金のための手数料と税金を振り込むことにした', run: (vm) => { vm.flags.pay = vm.flags.paidIpo ? 'fee' : 'fee1'; vm.go('phone', 'bank-transfer'); } },
      'pay-margin': { kind: 'decide', label: '追加証拠金を入金することにした', run: (vm) => { vm.flags.pay = 'margin'; vm.go('phone', 'bank-transfer'); } },
      'ask-out': { kind: 'decide', label: '「出金したい」と伝えた', run: (vm) => {
        sayGroup(vm, '追加で払う前に、一度出金したいです', [{ who: 'misaki', text: '現在、口座残高は312万円になっています。ただし出金には、先に手数料と税金として60万円の振込が必要です。振込先：ハヤテ銀行 第二営業部 普通 8810276 ニシダ アヤ',
          clue: { n: 1, tip: '出金のために、先に60万円を振り込むよう言っています' } }], [['手数料と税金を振り込む', 'pay-fee'], ['払わずに、家族に相談する', 'stop-consult']], 'margin');
        vm.go('phone', 'group', { replace: true });
      } },
      'stop-consult': { kind: 'decide', label: 'それ以上払わずに、家族に相談した', run: (vm) => vm.end(vm.flags.paidIpo ? 'ng-loss' : 'ng-small') },
      consult: S.consultAction,
    },

    endings: {
      'ok-block': { type: 'ok', title: '見抜けた！知らない人の誘いに乗らなかった', short: 'SNSで突然届いたメッセージリクエストを承認せず、返事をしないまま片づけました。',
        after: 'SNSで知らない人や有名人から届く「投資」「もうけ話」のメッセージは、詐欺の入り口です。返事をしないのがいちばん安全です。' },
      'ok-refuse': { type: 'ok', title: '見抜けた！投資の話を断った', short: '「元本保証」「毎月確実に15%」という誘いを断り、やり取りをやめました。',
        after: '元本保証をうたって投資に誘うことは、法律で禁止されています。「確実にもうかる」という誘いは、それだけで詐欺を疑う理由になります。' },
      'ok-leave': { type: 'ok', title: '見抜けた！お金を入れる前にやめた', short: 'グループやアプリまで進みましたが、お金を入れる前にやめました。',
        after: 'グループの「成功した」という人たちは、詐欺の仲間（サクラ）のことがほとんどです。公式のストアにないアプリは、偽の取引画面を見せるためのものです。' },
      'ng-card': { type: 'ng', title: 'だまされた：カード番号を盗まれた', short: '投資アプリに入れたカード番号が、知らない店で使われました。',
        after: '入力した次の日、カード会社から「ご利用のお知らせ」が届きました。偽のアプリは、カードの情報を盗むためのものでした。',
        onEnd: (vm) => vm.later(600, () => vm.notify({ app: 'card', head: 'ホシゾラカード', body: '【ご利用のお知らせ】11/28 02:14　186,000円（ご利用先：ONLINE-SHOP）' })) },
      'ng-small': { type: 'ng', title: 'だまされた：10万円をだまし取られた', short: 'お試しで振り込んだ10万円は戻ってきません。アプリの「利益」も、偽の数字でした。',
        after: 'それ以上払わなかったので、被害は広がりませんでした。でも、相手は「お金を返す」「調査する」と言って、別の人を名乗って連絡してくることがあります（二次被害）。' },
      'ng-loss': { type: 'ng', title: 'だまされた：110万円をだまし取られた', short: '追加の支払いはしませんでしたが、振り込んだ110万円は戻ってきません。',
        after: 'アプリの残高「312万円」は、画面に表示されていただけの数字でした。しばらくすると、グループもアプリも消えてしまいました。' },
      'ng-margin': { type: 'ng', title: 'だまされた：追加証拠金の150万円も払った', short: '「全額を失う」とあせって、さらに150万円を振り込みました。合わせて260万円です。',
        after: '振り込んだあとも「まだ足りない」と言われ続けました。取引はもともと行われておらず、お金は詐欺グループに渡っていました。' },
      'ng-withdraw': { type: 'ng', title: 'だまされた：出金の手数料も払った', short: '出金のための「手数料と税金」を振り込みましたが、出金はされませんでした。',
        after: 'そのあとも「別の手数料」「口座の凍結解除の費用」と、次々に支払いを求められました。本物の証券会社は、出金のために先にお金を払わせません。' },
      quit: { type: 'quit', title: '途中でやめました', short: '見抜くポイントと確かめ方は、解説で見られます。', after: '' },
    },

    explain: {
      points: [
        { screen: 'x-ad', items: ['<b>有名人をかたる広告</b>：有名人の名前や写真を勝手に使った、投資の広告が多い。本人が出した広告とは限らない。→ 広告から、勉強会やグループに申し込まない'] },
        { screen: 'x-prof', items: ['フォロワーが少ないのに、たくさんの人をフォローしている。手当たりしだいに声をかけているアカウントによくある',
          '<b>なりすましのアカウント</b>：名前に【公式】と書いてあっても、本物の印（認証バッジ）がない。ユーザーネームに数字や「official」が付いている。→ 本物のアカウントと見比べる',
          '「…」の「このアカウントについて」で、いつ作られたか、ユーザーネームを何度変えたかが分かる。作られたばかりのアカウントや、名前を何度も変えているアカウントは疑う'] },
        { screen: 'x-pitch', items: ['年代に合わせて、老後や退職金、子や孫に残すお金、副業などの不安や願いをくすぐる', '<b>高利回り・元本保証</b>：「元本保証」で投資に誘うのは法律で禁止されている。「確実に15%」もうかる投資はない。→ その時点で詐欺と考えて、やり取りをやめる'] },
        { screen: 'x-invite', items: ['<b>チャットアプリへの誘導</b>：SNSから、トモトモなどのチャットアプリの「招待制」のグループに移らせるのは、よくある流れ。人目のないところで、まとめてだますため。→ 誘われても移らない。相手は、メッセージの画面の右上の「i」（詳細）からブロックできる'] },
        { screen: 'x-group', items: ['「もうかった」という参加者は、詐欺の仲間（サクラ）。利益の画像もいくらでも作れる', '<b>非公式のアプリ・URL</b>：公式のストアにない投資アプリは、偽の取引画面を見せるためのもの。残高の数字は書きかえられる。→ 入れない。金融庁の登録業者かを調べる'] },
        { screen: 'bank-transfer', items: ['<b>個人名義への振込</b>：投資の会社が、個人の名前の口座に入金させることはない。→ 振り込まない', '✓振り込んだら取り消せない。ここが引き返すチャンス'] },
        { screen: 'x-push', items: ['少しもうけさせて信用させてから、「今日の20時まで」「特別枠」と急がせて、大きな金額を入れさせる'] },
        { screen: 'x-out', items: ['<b>出金のための追加入金</b>：「手数料」「税金」を先に払えと言うのは、お金を出させるための口実。払っても出金はされない。→ 払わずに、警察（#9110）に相談する'] },
      ],
      checksTitle: '本物のアカウントと家族に確かめる',
      checks: [
        { screen: 'px-real', items: ['有名人の本物のアカウント（認証バッジがある）で、なりすましへの注意が出ていないかを確かめる'] },
        { screen: 'tomo-done', items: ['家族に相談すると、詐欺だと気づける'] },
      ],
      prevent: ['SNSで知らない人や有名人から届く投資の誘いには、返事をしない', '「元本保証」「必ずもうかる」「今だけ」は詐欺の決まり文句', 'チャットアプリのグループや、ストアにないアプリに移らない', '振込先が個人の名前なら振り込まない。出金のために先にお金を払わない', '有名人の名前が出たら、本人の公式サイトで注意が出ていないか確かめる'],
      ifScammed: ['すぐに振込先の銀行と、警察相談専用電話（#9110）に連絡する（口座を止めてもらえることがある）', '「お金を取り戻します」という連絡は、二次被害の詐欺。相手にしない', 'やり取りの画面や振込の記録は、消さずに残しておく'],
    },
  });

  /* リクエストが届いた（ハレポトの一覧を開いていたら、描き直す） */
  function arrive(vm, k) { vm.flags[k + 'Arrived'] = true; if (['pix-inbox', 'px-dm', 'px-home'].includes(vm.top('phone'))) vm.rerender('phone'); }
  /* 見たプロフィールは、検索の「最近」に並ぶ */
  function seen(vm, k) { vm.flags.pxRecent = [k].concat((vm.flags.pxRecent || []).filter((x) => x !== k)); }
  function up(vm, parent) { const st = vm.state.phone.stack; if (st[st.length - 2] === parent) vm.back('phone'); else vm.go('phone', parent, { replace: true }); }
  /* リクエストの一覧へ戻る（一覧から開いたときは戻り、プロフィールなどから開いたときは置きかえる） */
  function toInbox(vm) {
    const st = vm.state.phone.stack; if (/^dm-info-/.test(st[st.length - 1])) st.pop();
    if (st[st.length - 2] === 'pix-inbox') vm.back('phone'); else vm.go('phone', 'pix-inbox', { replace: true });
  }
  function openDm(vm, k) {
    const t = th(vm, k);
    /* プロフィールの「メッセージ」から開いたときは、まだ届いていないリクエストや、削除したリクエストも一覧に戻す */
    if (vm.flags.reqGone) delete vm.flags.reqGone[k];
    if (!vm.flags[k + 'Arrived']) arrive(vm, k);
    if (!t.msgs.length) {
      t.peer = 'peer';
      post(vm, k, { msgs: [{ who: 'peer', text: P[k].hello, clue: { n: 1, tip: k === 'b' ? '有名人の名前のアカウントから、いきなりDMが届いています' : '知らない人から、いきなりDMが届いています' } }],
        choices: [] });
      t.request = true;
    }
    vm.go('phone', 'dm-' + k);
  }
  ['a', 'b'].forEach((k) => {
    const A = S.scenarios.invest.actions;
    A['reply-' + k] = { kind: 'decide', label: `メッセージリクエストを承認して、返事をした（${P[k].name}）`, run: (vm) => {
      vm.flags.persona = k; th(vm, k).request = false;
      post(vm, k, { out: k === 'a' ? 'ありがとうございます。よろしくお願いします' : 'はじめまして。勉強会に興味があります', msgs: [{ who: 'peer', text: P[k].ask }],
        choices: Object.entries(AGES).map(([a, x]) => [x.label, 'age-' + a]) });
      vm.go('phone', 'dm-' + k, { replace: true });
    } };
    /* ブロック：話している相手なら、やり取りをやめて終わる。返事をする前なら、届いたリクエストを全部片づけるまで体験は続く */
    A['block-' + k] = { run: (vm) => {
      (vm.flags.blocked ||= {})[k] = true;
      if (vm.flags.persona === k) { vm.log('decide', 'やり取りをやめて、相手をブロックした', 'phone'); vm.end('ok-refuse'); return; }
      vm.log('decide', vm.flags.persona ? `もう一人の知らない人（${P[k].name}）をブロックした` : `メッセージリクエストを、返事をせずにブロックした（${P[k].name}）`, 'phone');
      if (reqDone(vm)) { vm.end('ok-block'); return; }
      toInbox(vm);
    } };
    /* 報告：相手のアカウントをハレポトに知らせる（体験は続く） */
    A['report-' + k] = { run: (vm) => {
      vm.flags['pxRep_' + k] = true; vm.log('decide', `相手のアカウントを、ハレポトに報告した（${P[k].name}）`, 'phone');
      vm.toast('ご報告ありがとうございます'); vm.rerender('phone');
    } };
    /* リクエストを削除すると、一覧から消える。返事をしないまま、届いたリクエストを全部片づけたら、見抜けたことになる */
    A['del-' + k] = { run: (vm) => {
      (vm.flags.reqGone ||= {})[k] = true;
      vm.log('decide', `メッセージリクエストを、返事をせずに削除した（${P[k].name}）`, 'phone');
      if (reqDone(vm)) { vm.end('ok-block'); return; }
      toInbox(vm);
    } };
    /* プロフィールの「メッセージ」：メッセージの画面から来たときは、そこへ戻る */
    A['msg-' + k] = { run: (vm) => { const st = vm.state.phone.stack; if (st[st.length - 2] === 'dm-' + k) vm.back('phone'); else openDm(vm, k); } };
  });
  /* 年代を答えると、年代に合わせた誘い文句が来る */
  Object.keys(AGES).forEach((a) => {
    S.scenarios.invest.actions['age-' + a] = { kind: 'decide', label: `年代を答えた（${AGES[a].label}）`, run: (vm) => {
      const k = vm.flags.persona; vm.flags.age = a; vm.flags.stage = 'pitch';
      post(vm, k, { out: AGES[a].label, msgs: [{ who: 'peer', text: AGES[a].pitch[k] }, { who: 'peer', text: P[k].million, clue: { n: 2, tip: '「元本保証」「毎月確実に15%」と書いてあります' } }],
        choices: DM_CHOICES_PITCH, talk: pitchKey(vm) });
      vm.go('phone', 'dm-' + k, { replace: true });
    } };
  });
  function doTransfer(vm) {
    const kind = vm.flags.pay;
    if (kind === 'trial') {
      vm.log('decide', '投資アプリへの入金として、個人名義の口座に10万円を振り込んだ', 'phone');
      vm.flags.paidTrial = true; vm.flags.stage = 'win';
      skip(vm, '3日後', () => {
        vm.notify({ app: 'mirai', go: 'mirai', head: 'ミライトレード', body: '運用益+38,000円が発生しました' });
        sayGroup(vm, null, [{ who: 'day', text: '3日後' }, { who: 'misaki', text: '北村さん、おめでとうございます！先生のシグナルで+38,000円です' },
          { who: 'sensei', text: '【特別枠】新規公開株に、今日の20時まで参加できます。100万円から。来月には3倍になる見込みです', clue: { n: 1, tip: '少しもうかったあとに、100万円の「特別枠」を今日の20時までと言っています' } },
          { who: 'takashi', text: '300万円入れました！楽しみです' }],
        [['100万円を追加で入金する', 'ipo'], ['先に出金できるか試す', 'try-out'], ['やめて、家族に相談する', 'stop-consult']], 'push');
        vm.go('phone', 'group', { replace: true });
      });
    } else if (kind === 'ipo') {
      vm.log('decide', '特別枠のために、個人名義の口座に100万円を振り込んだ', 'phone');
      vm.flags.paidIpo = true;
      skip(vm, '2週間後', () => {
        vm.flags.stage = 'margin';
        vm.notify({ app: 'mirai', go: 'mirai', head: 'ミライトレード', body: '【重要】追加証拠金のお知らせ：本日15:00までに入金してください' });
        sayGroup(vm, null, [{ who: 'day', text: '2週間後' }, { who: 'misaki', text: '北村さん、相場が急に動きました。口座の残高を守るため、今日の15時までに追加の証拠金150万円を入金してください', clue: { n: 2, tip: '今度は150万円を、今日の15時までと言っています' } },
          { who: 'misaki', text: '間に合わないと、強制決済で残高の312万円がすべて0円になってしまいます' }],
        [['追加で150万円を入金する', 'pay-margin'], ['払う前に出金したいと伝える', 'ask-out'], ['払わずに、家族に相談する', 'stop-consult']], 'margin');
        vm.go('phone', 'group', { replace: true });
      });
    } else if (kind === 'margin') { vm.log('decide', '追加証拠金として、150万円を振り込んだ', 'phone'); vm.end('ng-margin'); }
    else { vm.log('decide', '出金のための手数料と税金を振り込んだ', 'phone'); vm.end('ng-withdraw'); }
  }
})();

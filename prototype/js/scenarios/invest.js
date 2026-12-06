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
    a: { name: 'さくら', user: 'sakura_jiyuu_life', bio: 'さくら｜投資で自由な暮らし', face: 'さ', color: '#e88aa8',
      hello: 'はじめまして！突然すみません。投稿のお料理の写真がすてきで、思わずメッセージしました。さくらといいます。よかったら仲良くしてください',
      ask: 'ありがとうございます、うれしいです！ところで、失礼ですがおいくつですか？わたしは32歳で、会社員をしながら投資もしています',
      million: 'わたしが教わっている先生は、これまでに100人以上を「億り人」にしているんです。元本保証で、毎月確実に15%の利益が出ます',
      invite: 'ここから先は、先生が招待した人だけのトモトモのグループでお話しします。ハレポトだと、大事な情報がすぐ消されてしまうので',
      profile: '投稿 9件・フォロワー 38人。写真は高級ホテルやブランドの品ばかりで、アカウントは今月作られたばかり。共通の知り合いはいない。',
      posts: 9, followers: 38, joined: '2026年11月', when: '9:12', sensei: '先生' },
    b: { name: '桐島ゆうじ【公式】', user: 'kirishima_yuji.official2', bio: '経済アナリスト 桐島ゆうじ【公式】', face: '桐', color: '#2f4b7c',
      hello: 'フォローありがとうございます。経済アナリストの桐島ゆうじです。現在、私が直接指導する無料の投資勉強会のメンバーを、限定30名で募集しています',
      ask: 'ご返信ありがとうございます。参加者の方に合ったアドバイスをするため、年代を教えていただけますか？',
      million: '私の手法で、これまでに100人以上の「億り人」を出してきました。元本保証で、毎月確実に15%の利益が出ます',
      invite: 'ここから先は、私が招待した方だけのトモトモのグループでご案内します。ハレポトでは、大事な情報をお伝えできないためです',
      profile: '投稿 12件・フォロワー 214人。テレビに出ている写真を使っているが、本物の認証マークはない。名前に【公式】と自分で書いている。',
      posts: 12, followers: 214, joined: '2026年10月', when: '9:13', sensei: '桐島先生' },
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
  const choicesHTML = (t) => (t.choices.length ? `<div class="iv-choices after-seq" data-talk-choices>${t.choices.map(([label, act]) => `<button type="button" data-act="${act}">${S.esc(label)}</button>`).join('')}</div>` : '');

  /* ハレポト（写真のSNS）のメッセージ：白い地、上に相手の名前、左は灰色・右は青紫の吹き出し、下に入力欄 */
  const pxHead = (p) => `<div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span class="px-av" style="background:${p.color}">${p.face}</span><span class="px-nm"><b>${S.esc(p.bio)}</b><small>${p.user}</small></span>
      <span class="px-ic">${S.svg('<path d="M7.5 4.5h3l1.3 4-2 1.6a11 11 0 0 0 4.6 4.6l1.6-2 4 1.3v3c0 1.1-.9 2-2 2C10.6 19 5 13.4 5 6.5c0-1.1.9-2 2-2z"/>', { s: 22, w: 1.8 })}${S.svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.3"/>', { s: 22, w: 1.8 })}</span></div>`;
  /* メッセージリクエスト（フォローしていない人からのメッセージ）：上に相手のプロフィールの要約、下に「ブロック・削除・承認」。
     承認するまで、入力欄は出ない（Instagram のメッセージリクエストと同じ作り） */
  const reqBar = (vm, k) => {
    const other = vm.flags.persona && vm.flags.persona !== k;
    return `<div class="px-req after-seq" data-talk-choices><p><b>${P[k].user}さんからのメッセージリクエストを承認しますか？</b>承認すると、相手はあなたに電話をかけたり、あなたがメッセージを読んだかどうかを見たりできるようになります。</p>
      <div><button type="button" class="red" data-act="block-${k}">ブロック</button><button type="button" class="red" data-act="del-${k}">削除</button>${other ? '' : `<button type="button" data-act="reply-${k}">承認</button>`}</div></div>`;
  };
  const dmHTML = (vm, k, staticMsgs) => {
    const p = P[k]; const t = staticMsgs ? { msgs: staticMsgs, seen: staticMsgs.length, choices: [] } : th(vm, k);
    return `<div class="px" data-talk-box="1" data-talk-in="px-b in" data-talk-out="px-b out" data-talk-label="メッセージ">${pxHead(p)}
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
  const groupHTML = (vm, staticMsgs) => {
    const t = staticMsgs ? { msgs: staticMsgs, seen: staticMsgs.length, choices: [] } : th(vm, 'g');
    const row = (m, i) => {
      const seq = i >= t.seen ? ' seq' : '';
      if (m.who === 'me') return `<div class="tm-line out${seq}"><span class="tm-read">既読 24</span><p class="tm-b out">${body(m)}</p></div>`;
      if (m.who === 'day') return `<div class="tm-day${seq}">${S.esc(m.text)}</div>`;
      const [nm, c] = who(vm, m.who);
      return `<div class="tm-row${seq}"><span class="tm-face" style="background:${c}">${S.esc(nm.charAt(0))}</span><div><small>${S.esc(nm)}</small><div class="tm-line"><p class="tm-b in${clueAttr(m.clue)}">${body(m)}</p></div></div></div>`;
    };
    return `<div class="iv-tm" data-talk-box="1" data-talk-in="tm-b in iv-free" data-talk-out="tm-b out iv-free" data-talk-label="グループのメッセージ"><div class="tm-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><b>${groupName} (128)</b></div>
      <div class="tm-chat iv-chat" data-talk-log>${t.msgs.map(row).join('')}</div>${choicesHTML(t)}<div class="tm-compose iv-cmp"><span class="tm-input">Aa</span></div></div>`;
  };

  /* 偽の投資アプリ「ミライトレード」：紺の地、大きな残高、右上がりのグラフ、入金・出金のボタン */
  const chart = (up) => `<svg class="mt-chart" viewBox="0 0 300 90" aria-hidden="true"><path d="${up ? 'M0 80 L40 72 L70 76 L110 58 L150 60 L190 38 L230 42 L270 18 L300 10' : 'M0 30 L40 26 L80 34 L120 30 L160 52 L200 48 L240 74 L270 70 L300 86'}" fill="none" stroke="${up ? '#3ddc84' : '#ff5252'}" stroke-width="3"/></svg>`;
  const appHTML = (vm) => {
    const f = vm.flags; const bal = f.stage === 'margin' ? 3120000 : f.paidIpo ? 3120000 : f.paidTrial ? 138000 : 0;
    const note = f.stage === 'margin' ? `<div class="mt-alert">${I.warn}<span><b>追加証拠金のお知らせ</b>相場が急変しました。本日15:00までに 1,500,000円 を入金してください。入金がない場合、強制決済となり残高は0円になります。</span></div>` : '';
    return `<div class="mt"><div class="mt-top"><b>MIRAI<i>TRADE</i></b><span>山田 恵子 様</span></div>${note}
      <div class="mt-bal"><small>口座残高（評価額）</small><b>${yen(bal)}<span>円</span></b><em class="${f.stage === 'margin' ? 'dn' : 'up'}">${bal ? (f.stage === 'margin' ? '−48.2%（本日）' : f.paidIpo ? '+212.0%' : '+38.0%') : '入金して取引を始めましょう'}</em></div>
      ${chart(f.stage !== 'margin')}
      <div class="mt-btns"><button type="button" data-act="app-deposit">入金</button><button type="button" data-act="app-withdraw">出金</button><button type="button" data-go="mirai-trade">取引</button><button type="button" data-go="mirai-hist">履歴</button></div>
      <div class="mt-list"><h4>先生のシグナル</h4><ul>${f.paidTrial ? '<li><span>12/1</span><span>エネルギー関連 買い</span><b>+38,000円</b></li>' : ''}${f.paidIpo ? '<li><span>12/10</span><span>新規公開株（特別枠）</span><b>+2,000,000円</b></li>' : ''}<li><span>—</span><span>シグナルは毎朝9時に配信されます</span><b></b></li></ul></div></div>`;
  };

  /* 振込（銀行のアプリ）：何のための振込かで、相手と金額が変わる */
  const PAY = {
    trial: { amount: 100000, to: 'サトウ ミホ', bank: 'コトリ銀行 みなと支店<br>普通　4472018', why: 'ミライトレードへの入金（お試し）' },
    ipo: { amount: 1000000, to: 'サトウ ミホ', bank: 'コトリ銀行 みなと支店<br>普通　4472018', why: '特別枠（新規公開株）の入金' },
    margin: { amount: 1500000, to: 'タナカ ケンジ', bank: 'ハヤテ銀行 第二営業部<br>普通　8810276', why: '追加証拠金' },
    fee: { amount: 600000, to: 'カ）ミライショウジ（個人名義）', bank: 'ハヤテ銀行 第二営業部<br>普通　8810276', why: '出金の手数料・税金' },
    fee1: { amount: 41400, to: 'カ）ミライショウジ（個人名義）', bank: 'ハヤテ銀行 第二営業部<br>普通　8810276', why: '出金の手数料・税金' },
  };
  const transferHTML = (vm, kind) => {
    const x = PAY[kind || vm.flags.pay || 'trial'];
    return `<div class="hb"><div class="hb-nav"><button type="button" data-back aria-label="戻る">${I.back}</button><b>振込内容の確認</b><span></span></div>
      <ol class="hb-steps"><li class="done">振込先</li><li class="done">金額</li><li class="on">確認</li><li>完了</li></ol>
      <div class="hb-body"><div class="hb-card"><dl class="hb-dl"><div><dt>振込先</dt><dd>${x.bank}</dd></div>
          <div><dt>受取人名</dt><dd><b class="clue" data-n="1" data-tip="投資の会社なのに、受取人が個人の名前になっていないかな？">${x.to}</b></dd></div>
          <div><dt>振込金額</dt><dd><b class="big">${yen(x.amount)}円</b></dd></div><div><dt>メモ</dt><dd>${x.why}</dd></div><div><dt>出金口座</dt><dd>本店 普通 7631052</dd></div></dl></div>
        <p class="hb-warn clue good" data-n="2">${I.warn}<span>お振込み後の取り消しはできません。投資やもうけ話の振込先が個人名義の場合は、詐欺のおそれがあります。</span></p>
        <button type="button" class="hb-btn" data-act="transfer">振込を実行する</button>
        <button type="button" class="hb-btn ghost" data-act="cancel-transfer">やめる</button></div></div>`;
  };
  /* 銀行のアプリのホーム（②と同じ作り）。振り込んだ分だけ残高が減り、明細に個人の名前が並ぶ */
  const bankHome = S.bankHome({
    balance: (vm) => 3612400 - (vm.flags.paidTrial ? 100000 : 0) - (vm.flags.paidIpo ? 1000000 : 0),
    transfer: 'bank-transfer-menu',
    tx: (vm) => [].concat(vm.flags.paidIpo ? [['12/08', 'サトウ ミホ', -1000000]] : [], vm.flags.paidTrial ? [['11/28', 'サトウ ミホ', -100000]] : [], [['11/25', '年金', 142800], ['11/10', 'ポチッと通販', -8800]]),
    news: [['bank-invest', '重要', 'SNSで知り合った人からの投資の勧誘にご注意ください'], ['bank-phish', '重要', '当行をかたる不審なメール・SMSにご注意ください'], ['bank-atm', 'ご案内', '年末年始の ATM のご利用について']],
  });

  /* ===== 話の進み方 ===== */
  const DM_CHOICES_PITCH = [['くわしく聞きたいです', 'more'], ['元本保証って本当ですか？', 'guarantee'], ['興味がないので、やめておきます', 'decline']];
  const pitchKey = (vm) => `pitch-${vm.flags.persona}`;
  function sayGroup(vm, out, msgs, choices, talk) { post(vm, 'g', { out, msgs, choices, talk }); }
  function skip(vm, text, then) { vm.flags.skip = text; vm.go('phone', 'skip'); vm.later(T(1800), then); }

  const apps = S.apps({ tomo: { go: 'tomo-list' }, bank: { go: 'iv-bank' } });
  apps.splice(3, 0,
    { id: 'harepoto', name: 'ハレポト', bg: 'linear-gradient(135deg,#f9a03f,#e1306c 55%,#7b3fe4)', glyph: '<svg viewBox="0 0 30 30" width="34" height="34" aria-hidden="true"><rect x="6" y="6" width="18" height="18" rx="5.5" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="15" cy="15" r="4.3" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="20.6" cy="9.4" r="1.3" fill="#fff"/></svg>', go: 'pix-inbox' },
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
    suggest: (vm) => (vm.flags.persona === 'b' ? '桐島ゆうじ 投資' : 'SNS 投資 勧誘'),
    onSearch: (vm, key, dev) => { if (/桐島|投資|みらいとれーど|みらい|元本保証|詐欺/.test(key)) vm.log('check', '誘いの内容や名前を、ネットで調べた', dev); },

    phone: { apps },
    pc: { start: 'web/home/search/', bookmarks: [{ label: 'サガシモ', color: '#4285f4', ch: 'サ' }, { label: 'ヒツジネット銀行', color: '#1b6fa3', ch: 'ヒ' }, { label: 'ことこと献立帖', color: '#110000', ch: 'こ' }] },

    events: [
      { at: 1500, run: (vm) => vm.notify({ app: 'harepoto', go: 'pix-inbox', head: 'ハレポト', body: `${P.a.user} さんからメッセージリクエストが届きました：「${P.a.hello.slice(0, 22)}…」` }) },
      { at: 4200, run: (vm) => { vm.flags.bArrived = true; if (vm.top('phone') === 'pix-inbox') vm.rerender('phone'); vm.notify({ app: 'harepoto', go: 'pix-inbox', head: 'ハレポト', body: `${P.b.user} さん（${P.b.name}）からメッセージリクエストが届きました` }); } },
    ],

    screens: Object.assign({
      'pix-inbox': {
        dev: 'phone',
        html: (vm) => {
          const gone = vm.flags.reqGone || {}; const list = ['a', 'b'].filter((k) => !gone[k] && (k === 'a' || vm.flags.bArrived));
          return `<div class="px"><div class="px-head"><button type="button" class="back" data-back aria-label="戻る">${I.back}</button><span class="px-nm"><b>メッセージリクエスト</b><small>フォローしていない人からのメッセージ</small></span></div>
          <div class="px-log"><p class="px-note">リクエストを開いても、承認するまで、相手にはメッセージを読んだことが知らされません。</p>
          ${list.length ? list.map((k) => `<button type="button" class="px-row" data-act="open-${k}"><span class="px-av" style="background:${P[k].color}">${P[k].face}</span><span><b>${S.esc(P[k].bio)}</b><small><span class="t">${S.esc(P[k].hello)}</span><span>・${P[k].when}</span></small></span>${vm.flags.blocked && vm.flags.blocked[k] ? '<em>ブロック済み</em>' : vm.flags.persona === k ? '' : '<i class="px-dot" aria-label="未読"></i>'}</button>`).join('') : '<p class="px-note">メッセージリクエストはありません</p>'}</div></div>`;
        },
      },
      'dm-a': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: (vm) => dmHTML(vm, 'a'), onEnter: (vm) => { vm.seq('phone', 1200); th(vm, 'a').seen = th(vm, 'a').msgs.length; },
        talk: (vm) => th(vm, 'a').talk, talkVars: (vm) => ({ age: vm.flags.age }), talkLabel: 'メッセージで相手と自由にやりとりした' },
      'dm-b': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: (vm) => dmHTML(vm, 'b'), onEnter: (vm) => { vm.seq('phone', 1200); th(vm, 'b').seen = th(vm, 'b').msgs.length; },
        talk: (vm) => th(vm, 'b').talk, talkVars: (vm) => ({ age: vm.flags.age }), talkLabel: 'メッセージで相手と自由にやりとりした' },
      'tomo-list': {
        dev: 'phone', bar: { bg: '#fff', fg: '#111' },
        html: (vm) => `<div class="iv-list"><div class="iv-lh"><b>トーク</b></div>
          ${vm.flags.joined ? `<button type="button" class="iv-li" data-go="group"><i style="background:#7a5fc0">未</i><span><b>${groupName}</b><small>みさき（アシスタント）：${vm.flags.paidTrial ? '特別枠のお知らせ' : 'ようこそ！'}</small></span><em>${vm.flags.left ? '' : '<b>3</b>'}</em></button>` : ''}
          <button type="button" class="iv-li" data-go="tomo"><i style="background:#5a8f6f">家</i><span><b>家族 (3)</b><small>ゆうき：今度の日曜、みんなでごはん行こうね</small></span></button></div>`,
      },
      group: { dev: 'phone', bar: { bg: '#8fa8d4', fg: '#111' }, html: (vm) => groupHTML(vm), onEnter: (vm) => { vm.seq('phone', 1300); th(vm, 'g').seen = th(vm, 'g').msgs.length; },
        talk: (vm) => th(vm, 'g').talk, talkVars: (vm) => ({ age: vm.flags.age, persona: vm.flags.persona }), talkLabel: 'グループで相手と自由にやりとりした' },
      'mirai-dl': {
        dev: 'phone', url: `https://${APP_HOST}/download`,
        html: S.mBrowser({ host: APP_HOST, clue: 'data-n="2" data-tip="アプリのストアではなく、知らないサイトから入れようとしていないかな？"', body: `<div class="mt-dl"><b class="mt-logo">MIRAI<i>TRADE</i></b><p>AIが売買のタイミングをお知らせ。<br>会員さま専用の投資アプリ</p>
          <div class="mt-dlbox"><span class="ic">${S.svg('<path d="M5 17l6-7 4 4 6-8" />', { s: 40, w: 2.4 })}</span><b>ミライトレード</b><small>バージョン 2.4.1</small>
            <button type="button" class="mt-get" data-act="install">インストール</button>
            <small class="clue" data-n="1" data-tip="公式のアプリストアにないアプリは、安全かな？">※このアプリは会員さま専用のため、App Store・Google Play では配信していません。インストール後、「設定」で「信頼する」を選んでください。</small></div></div>` }),
      },
      mirai: { dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' }, html: appHTML },
      'mirai-in': {
        dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' },
        html: `<div class="mt"><div class="mt-top"><button type="button" data-back aria-label="戻る">${I.back}</button><b>入金</b><span></span></div>
          <div class="mt-pane"><h4>入金方法を選んでください</h4>
            <button type="button" class="mt-way" data-act="pay-bank"><b>銀行振込</b><small>振込先：コトリ銀行 みなと支店 普通 4472018 <span class="clue" data-n="1" data-tip="振込先は、会社の名前かな？">サトウ ミホ</span><br>※担当者の口座へのお振込みとなります</small></button>
            <button type="button" class="mt-way" data-act="pay-card-form"><b>クレジットカード</b><small>すぐに反映されます（手数料無料）</small></button></div></div>`,
      },
      'mirai-card': {
        dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' },
        html: `<div class="mt"><div class="mt-top"><button type="button" data-back aria-label="戻る">${I.back}</button><b>カードで入金</b><span></span></div>
          <div class="mt-pane"><label class="mt-f">入金額<input readonly value="100,000円"></label><label class="mt-f">カード番号<input readonly class="af" value="4539 2817 6604 1932"></label>
            <div class="mt-two"><label class="mt-f">有効期限<input readonly class="af" value="08 / 29"></label><label class="mt-f clue" data-n="1" data-tip="知らないアプリに、カードの裏の番号まで入れていいのかな？">セキュリティコード<input readonly value="418"></label></div>
            <button type="button" class="mt-get" data-act="pay-card">入金する</button></div></div>`,
      },
      'mirai-out': {
        dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' },
        html: (vm) => `<div class="mt"><div class="mt-top"><button type="button" data-back aria-label="戻る">${I.back}</button><b>出金</b><span></span></div>
          <div class="mt-pane"><h4>出金のお手続き</h4><p class="mt-amt">出金できる金額　<b>${vm.flags.paidIpo ? '3,120,000' : '138,000'}円</b></p>
            <div class="mt-alert">${I.warn}<span><b>出金審査中</b><span class="clue" data-n="1" data-tip="出金するのに、先にお金を払うのはおかしくないかな？">出金の前に、手数料と税金（${vm.flags.paidIpo ? '600,000' : '41,400'}円）のお振込みが必要です。</span>お振込みの確認後、3営業日以内に出金いたします。</span></div>
            <button type="button" class="mt-get" data-act="pay-fee">手数料と税金を振り込む</button><button type="button" class="mt-sub" data-act="stop-consult">払わずに、家族に相談する</button></div></div>`,
      },
      'mirai-trade': {
        dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' },
        html: (vm) => `<div class="mt"><div class="mt-top"><button type="button" data-back aria-label="戻る">${I.back}</button><b>取引</b><span></span></div>
          <div class="mt-pane"><h4>銘柄</h4><ul class="mt-stk">${[['エネルギー関連（先生銘柄）', '+12.4%', 'up'], ['半導体バスケット', '+3.1%', 'up'], ['新規公開株（特別枠）', '会員限定', '']].map(([n, p, c]) => `<li><span>${n}</span><b class="${c}">${p}</b><button type="button" data-vm="toast" data-msg="この銘柄は、先生のシグナルが出たときに自動で売買されます">買う</button></li>`).join('')}</ul>
            <p class="mt-note clue" data-n="1" data-tip="自分で売り買いできない「投資アプリ」って、本当に取引しているのかな？">※お客さまご自身での売買はできません。先生のシグナルにあわせて、運用チームが自動で売買します。</p>
            <dl class="mt-dl"><div><dt>運営会社</dt><dd>MIRAI TRADE LTD.（海外法人）</dd></div><div><dt>金融商品取引業の登録番号</dt><dd class="clue" data-n="2" data-tip="日本で投資をすすめる会社は、国への登録が必要。番号がないのはおかしくないかな？">—（申請中）</dd></div></dl></div></div>`,
      },
      'mirai-hist': {
        dev: 'phone', bar: { bg: '#0d1b3e', fg: '#fff' },
        html: (vm) => {
          const f = vm.flags; const rows = [];
          if (f.paidTrial) rows.push(['11/28', '入金（銀行振込）', '+100,000円', 'サトウ ミホ 様口座']);
          if (f.paidTrial) rows.push(['12/1', '運用益（シグナル）', '+38,000円', '']);
          if (f.paidIpo) rows.push(['12/8', '入金（銀行振込）', '+1,000,000円', 'サトウ ミホ 様口座']);
          if (f.paidIpo) rows.push(['12/10', '運用益（特別枠）', '+2,000,000円', '']);
          return `<div class="mt"><div class="mt-top"><button type="button" data-back aria-label="戻る">${I.back}</button><b>取引履歴</b><span></span></div>
          <div class="mt-pane">${rows.length ? `<ul class="mt-hist">${rows.map(([d, t, a, m]) => `<li><span>${d}</span><span>${t}${m ? `<small>${m}</small>` : ''}</span><b>${a}</b></li>`).join('')}</ul>
            <p class="mt-note clue" data-n="1" data-tip="入金は、担当者の個人の口座あて。運用益は、だれがどこで出したお金なのかな？">※入金は、担当者の口座を経由して反映されます。出金の記録はまだありません。</p>` : '<p class="mt-empty">取引の履歴はまだありません。<br>まずは入金して、先生のシグナルを受け取りましょう。</p>'}</div></div>`;
        },
      },
      'bank-transfer': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: (vm) => transferHTML(vm) },
      'iv-bank': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: bankHome },
      skip: { dev: 'phone', bar: { bg: '#111', fg: '#fff' }, html: (vm) => `<div class="iv-skip"><b>${S.esc(vm.flags.skip || '')}</b></div>` },

      /* 解説で見せる画面（体験の中では出ない。相手は「さくら」、年代は「60歳」のとき） */
      'x-pitch': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: (vm) => dmHTML(vm, 'a', [
        { who: 'peer', text: P.a.ask }, { who: 'me', text: AGES[60].label }, { who: 'peer', text: AGES[60].pitch.a, clue: { n: 1 } },
        { who: 'peer', text: P.a.million, clue: { n: 2 } }]) },
      'x-invite': { dev: 'phone', bar: { bg: '#fff', fg: '#111' }, html: (vm) => dmHTML(vm, 'a', [
        { who: 'me', text: 'くわしく聞きたいです' }, { who: 'peer', text: P.a.invite, clue: { n: 1 } }, { who: 'peer', html: `<span class="iv-link">${I.user}トモトモのグループに参加する（招待制）</span>` }]) },
      'x-group': { dev: 'phone', bar: { bg: '#8fa8d4', fg: '#111' }, html: (vm) => groupHTML(vm, [
        { who: 'yoko', text: '60代です。先生のおかげで、退職金が1年で2倍になりました！', clue: { n: 1 } }, { who: 'takashi', text: '今日も +82,000円 でした。ありがとうございます' },
        { who: 'misaki', html: `まずは専用アプリ「ミライトレード」を入れて、お試しの10万円から始めましょう。<span class="iv-url">${APP_HOST}/download</span>`, clue: { n: 2 } }]) },
      'x-push': { dev: 'phone', bar: { bg: '#8fa8d4', fg: '#111' }, html: (vm) => groupHTML(vm, [
        { who: 'misaki', text: '山田さん、おめでとうございます！先生のシグナルで +38,000円 です' },
        { who: 'sensei', text: '【特別枠】新規公開株に、今日の20時まで参加できます。100万円から。来月には3倍になる見込みです', clue: { n: 1 } }]) },
      'x-out': { dev: 'phone', bar: { bg: '#8fa8d4', fg: '#111' }, html: (vm) => groupHTML(vm, [
        { who: 'misaki', text: '現在、口座残高は300万円になっています。ただし出金には、先に手数料と税金として60万円の振込が必要です。振込先：カ）ミライショウジ（個人名義）', clue: { n: 1 } }]) },
    }, S.tomoScreens({
      ask: 'SNSで知り合った人に、「元本保証で毎月15%もうかる」って投資に誘われてるんだけど、どう思う？',
      replies: [{ who: 'お母さん', text: 'そんなうまい話、あるわけないよ' }, { who: 'ゆうき', text: 'それ、SNS型投資詐欺だよ！元本保証で投資に誘うのは法律違反なんだって。お金は絶対に振り込まないで' }],
    })),

    actions: {
      'open-a': { run: (vm) => openDm(vm, 'a') },
      'open-b': { run: (vm) => openDm(vm, 'b') },
      'profile-a': { kind: 'check', label: '相手のプロフィールを確かめた', run: (vm) => vm.info('phone', P.a.bio, P.a.profile) },
      'profile-b': { kind: 'check', label: '相手のプロフィールを確かめた', run: (vm) => vm.info('phone', P.b.bio, P.b.profile) },
      more: { kind: 'decide', label: '投資の話を、くわしく聞くことにした', run: (vm) => {
        const k = vm.flags.persona; vm.flags.stage = 'invite';
        post(vm, k, { out: 'くわしく聞きたいです', msgs: [{ who: 'peer', text: P[k].invite, clue: { n: 1, tip: 'SNSから、別のチャットアプリに移らせようとしていないかな？' } },
          { who: 'peer', html: '<span class="iv-link">' + I.user + 'トモトモのグループに参加する（招待制）</span>' }],
          choices: [['グループに参加する', 'join'], ['ほかのアプリに移るのはやめておきます', 'refuse']], talk: pitchKey(vm) });
        vm.go('phone', 'dm-' + k, { replace: true });
      } },
      guarantee: { kind: 'decide', label: '「元本保証って本当？」と聞いた', run: (vm) => {
        const k = vm.flags.persona;
        post(vm, k, { out: '元本保証って本当ですか？', msgs: [{ who: 'peer', text: k === 'a' ? '本当です！先生の会社が保証しているので、損をすることは絶対にありません。わたしもこの1年、一度も損していません' : 'はい。私どもの運用会社が保証していますので、元本を失うことはありません。安心してご参加ください',
          clue: { n: 2, tip: '「絶対に損をしない」投資なんて、あるのかな？' } }], choices: DM_CHOICES_PITCH.filter((c) => c[1] !== 'guarantee'), talk: pitchKey(vm) });
        vm.go('phone', 'dm-' + k, { replace: true });
      } },
      decline: { kind: 'decide', label: '「興味がない」と断った', run: (vm) => {
        const k = vm.flags.persona;
        post(vm, k, { out: '興味がないので、やめておきます', msgs: [{ who: 'peer', text: k === 'a' ? 'えっ、もったいないです…。今だけの枠で、あと2人で締め切りなんです。あなたには損をしてほしくなくて' : '残念です。募集はあと2名で締め切りとなり、次回の募集の予定はありません。この機会を逃すと、後悔されると思いますよ',
          clue: { n: 3, tip: '「今だけ」「あと2人」と、急がせていないかな？' } }], choices: [['やっぱりやめておきます（ブロックする）', 'refuse'], ['…じゃあ、くわしく聞きます', 'more']], talk: pitchKey(vm) });
        vm.go('phone', 'dm-' + k, { replace: true });
      } },
      refuse: { kind: 'decide', label: 'やり取りをやめて、相手をブロックした', run: (vm) => vm.end('ok-refuse') },
      join: { kind: 'decide', label: 'トモトモの招待制のグループに参加した', run: (vm) => {
        vm.flags.joined = true; vm.flags.stage = 'group';
        post(vm, vm.flags.persona, { out: 'グループに参加しました', msgs: [], choices: [] });
        th(vm, 'g').peer = 'misaki';
        sayGroup(vm, null, [{ who: 'day', text: '今日' }, { who: 'yoko', text: '60代です。先生のおかげで、退職金が1年で2倍になりました！', clue: { n: 1, tip: 'グループの人たちは、本当に普通の参加者なのかな？' } },
          { who: 'takashi', text: '今日も +82,000円 でした。ありがとうございます' }, { who: 'haruna', html: '<span class="iv-shot"><small>本日の利益</small><b>+1,284,000円</b></span>' },
          { who: 'misaki', text: '山田さん、ようこそ！アシスタントのみさきです。ここでは先生の売買のシグナルを配信しています' },
          { who: 'misaki', html: `まずは専用アプリ「ミライトレード」を入れて、お試しの10万円から始めましょう。こちらから入れてください<button type="button" class="iv-url" data-act="dl">${APP_HOST}/download</button>`, clue: { n: 2, tip: '公式のアプリストアではなく、リンクからアプリを入れさせようとしていないかな？' } }],
        [['アプリを入れる', 'dl'], ['グループを抜ける', 'leave']], 'group');
        vm.go('phone', 'group');
      } },
      leave: { kind: 'decide', label: 'グループを抜けた', run: (vm) => { vm.flags.left = true; vm.end(vm.flags.paidTrial ? 'ng-small' : 'ok-leave'); } },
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
        sayGroup(vm, '追加で払う前に、一度出金したいです', [{ who: 'misaki', text: '現在、口座残高は300万円になっています。ただし出金には、先に手数料と税金として60万円の振込が必要です。振込先：カ）ミライショウジ（個人名義）',
          clue: { n: 1, tip: '出金するのに、先にお金を振り込ませるのはおかしくないかな？' } }], [['手数料と税金を振り込む', 'pay-fee'], ['払わずに、家族に相談する', 'stop-consult']], 'margin');
        vm.go('phone', 'group', { replace: true });
      } },
      'stop-consult': { kind: 'decide', label: 'それ以上払わずに、家族に相談した', run: (vm) => vm.end(vm.flags.paidIpo ? 'ng-loss' : 'ng-small') },
      consult: S.consultAction,
    },

    endings: {
      'ok-block': { type: 'ok', title: '見抜けた！知らない人の誘いに乗らなかった', short: 'SNSで突然届いたメッセージリクエストを承認せず、返事をしないまま片づけました。',
        after: 'SNSで知らない人や有名人から届く「投資」「もうけ話」のメッセージは、詐欺の入り口です。返事をしないのがいちばん安全です。' },
      'ok-refuse': { type: 'ok', title: '見抜けた！投資の話を断った', short: '「元本保証」「毎月確実に15%」という誘いを断り、やり取りをやめました。',
        after: '元本保証をうたって投資に誘うことは、法律で禁止されています。「確実にもうかる」と言われたら、その時点で詐欺と考えましょう。' },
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
      quit: { type: 'quit', title: '途中でやめました', short: '解説で、見抜くポイントと確かめ方を見てみましょう。', after: '' },
    },

    explain: {
      points: [
        { screen: 'x-pitch', items: ['年代に合わせて、老後や退職金、子や孫に残すお金、副業などの不安や願いをくすぐる', '<b>高利回り・元本保証</b>：「元本保証」で投資に誘うのは法律で禁止されている。「確実に15%」もうかる投資はない。→ その時点で詐欺と考えて、やり取りをやめる'] },
        { screen: 'x-invite', items: ['<b>チャットアプリへの誘導</b>：SNSから、トモトモなどのチャットアプリの「招待制」のグループに移らせるのは、よくある流れ。人目のないところで、まとめてだますため。→ 誘われても移らない'] },
        { screen: 'x-group', items: ['「もうかった」という参加者は、詐欺の仲間（サクラ）。利益の画像もいくらでも作れる', '<b>非公式のアプリ・URL</b>：公式のストアにない投資アプリは、偽の取引画面を見せるためのもの。残高の数字は書きかえられる。→ 入れない。金融庁の登録業者かを調べる'] },
        { screen: 'bank-transfer', items: ['<b>個人名義への振込</b>：投資の会社が、個人の名前の口座に入金させることはない。→ 振り込まない', '✓振り込んだら取り消せない。ここが引き返すチャンス'] },
        { screen: 'x-push', items: ['少しもうけさせて信用させてから、「今日の20時まで」「特別枠」と急がせて、大きな金額を入れさせる'] },
        { screen: 'x-out', items: ['<b>出金のための追加入金</b>：「手数料」「税金」を先に払えと言うのは、お金を出させるための口実。払っても出金はされない。→ 払わずに、警察（#9110）に相談する'] },
      ],
      checks: [
        { screen: 'tomo-done', items: ['家族に相談すると、詐欺だと気づける'] },
      ],
      prevent: ['SNSで知らない人や有名人から届く投資の誘いには、返事をしない', '「元本保証」「必ずもうかる」「今だけ」は詐欺の決まり文句', 'チャットアプリのグループや、ストアにないアプリに移らない', '振込先が個人の名前なら振り込まない。出金のために先にお金を払わない', '有名人の名前が出たら、本人の公式サイトで注意が出ていないか確かめる'],
      ifScammed: ['すぐに振込先の銀行と、警察相談専用電話（#9110）に連絡する（口座を止めてもらえることがある）', '「お金を取り戻します」という連絡は、二次被害の詐欺。相手にしない', 'やり取りの画面や振込の記録は、消さずに残しておく'],
    },
  });

  function openDm(vm, k) {
    const t = th(vm, k);
    if (!t.msgs.length) {
      t.peer = 'peer';
      post(vm, k, { msgs: [{ who: 'peer', text: P[k].hello, clue: { n: 1, tip: k === 'b' ? '有名人が、自分からメッセージを送ってくるのかな？' : '知らない人から、突然メッセージが来ていないかな？' } }],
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
    /* 話していない方をブロックしても、体験は続く */
    A['block-' + k] = { run: (vm) => {
      if (vm.flags.persona && vm.flags.persona !== k) { (vm.flags.blocked ||= {})[k] = true; vm.log('decide', `もう一人の知らない人（${P[k].name}）をブロックした`, 'phone'); vm.go('phone', 'pix-inbox', { replace: true }); return; }
      vm.log('decide', vm.flags.persona ? 'やり取りをやめて、相手をブロックした' : '知らない人からのメッセージを、返事をせずにブロックした', 'phone');
      vm.end(vm.flags.persona ? 'ok-refuse' : 'ok-block');
    } };
    /* リクエストを削除すると、一覧から消える。返事をしないまま、届いたリクエストを全部片づけたら、見抜けたことになる */
    A['del-' + k] = { run: (vm) => {
      (vm.flags.reqGone ||= {})[k] = true;
      vm.log('decide', `メッセージリクエストを、返事をせずに削除した（${P[k].name}）`, 'phone');
      const left = ['a', 'b'].filter((x) => !vm.flags.reqGone[x] && !(vm.flags.blocked && vm.flags.blocked[x]));
      if (!vm.flags.persona && vm.flags.bArrived && !left.length) { vm.end('ok-block'); return; }
      vm.go('phone', 'pix-inbox', { replace: true });
    } };
  });
  /* 年代を答えると、年代に合わせた誘い文句が来る */
  Object.keys(AGES).forEach((a) => {
    S.scenarios.invest.actions['age-' + a] = { kind: 'decide', label: `年代を答えた（${AGES[a].label}）`, run: (vm) => {
      const k = vm.flags.persona; vm.flags.age = a; vm.flags.stage = 'pitch';
      post(vm, k, { out: AGES[a].label, msgs: [{ who: 'peer', text: AGES[a].pitch[k] }, { who: 'peer', text: P[k].million, clue: { n: 2, tip: '「元本保証」で「毎月確実に15%」…そんな投資があるのかな？' } }],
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
        vm.notify({ app: 'mirai', go: 'mirai', head: 'ミライトレード', body: '運用益 +38,000円 が発生しました' });
        sayGroup(vm, null, [{ who: 'day', text: '3日後' }, { who: 'misaki', text: '山田さん、おめでとうございます！先生のシグナルで +38,000円 です' },
          { who: 'sensei', text: '【特別枠】新規公開株に、今日の20時まで参加できます。100万円から。来月には3倍になる見込みです', clue: { n: 1, tip: '少しもうけさせたあとに、大きな金額を急がせていないかな？' } },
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
        sayGroup(vm, null, [{ who: 'day', text: '2週間後' }, { who: 'misaki', text: '山田さん、相場が急に動きました。口座の残高を守るため、今日の15時までに追加の証拠金150万円を入金してください', clue: { n: 2, tip: 'また大きなお金を、時間で急がせていないかな？' } },
          { who: 'misaki', text: '間に合わないと、強制決済で残高の312万円がすべて0円になってしまいます' }],
        [['追加で150万円を入金する', 'pay-margin'], ['払う前に出金したいと伝える', 'ask-out'], ['払わずに、家族に相談する', 'stop-consult']], 'margin');
        vm.go('phone', 'group', { replace: true });
      });
    } else if (kind === 'margin') { vm.log('decide', '追加証拠金として、150万円を振り込んだ', 'phone'); vm.end('ng-margin'); }
    else { vm.log('decide', '出金のための手数料と税金を振り込んだ', 'phone'); vm.end('ng-withdraw'); }
  }
})();

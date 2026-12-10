/* ④ ワンクリック詐欺：動画サイトの「更新してください」を押すと、会員登録と料金の画面になる */
(function () {
  'use strict';
  const S = window.SagiSim;
  const I = S.ico;
  const HOST = 'dorama-mihoudai.click';
  const TEL = '050-5871-2964';
  const DRAMA = 'あの夏の約束';
  const FEE = '99,800';
  const ID = 'DM-20261204-88213';
  const src = S.web.src; const fc = S.web.fvColor;

  /* 検索結果（スマホのブラウザ） */
  const serp = `<div class="vw-results">${S.web.serpTop(`${DRAMA} 最終話 無料`)}<section class="vw-hits"><p class="vw-count">${S.web.hitCount(`${DRAMA} 最終話 無料`)}</p>
      <article class="vw-hit">${src('ドラマ見放題ナビ', `https://${HOST} › anonatsu-10`, '#d6246e')}
        <h3 class="clue" data-n="1" data-tip="「無料フル動画」「全話見放題」とありますが、テレビ局のサイトではありません"><button type="button" data-act="open-site">${DRAMA} 最終話 無料フル動画｜登録不要・全話見放題</button></h3>
        <p>【完全無料】${DRAMA} 第10話（最終話）を高画質で今すぐ視聴！ 登録不要・広告なし。1話から最終話まで全話まとめて見られます…</p></article>
      <article class="vw-hit">${src('テレみる', 'https://www.teremiru.jp › drama › anonatsu', fc.tv)}
        <h3 class="clue good" data-n="2" data-tip="テレビ局の公式の見逃し配信です"><button type="button" data-doc="tvdrama">${DRAMA}｜最新話を無料配信中｜テレみる（見逃し配信）</button></h3>
        <p>放送終了後から7日間、最新話を無料で配信中。会員登録なしで見られます。</p></article>
      <article class="vw-hit">${src('テレみる', 'https://www.teremiru.jp › drama › anonatsu › story', fc.tv)}
        <h3><button type="button" data-doc="tvdrama">${DRAMA} 第10話（最終話）のあらすじ・予告動画｜テレみる</button></h3>
        <p>夏祭りの夜、10年ぶりに再会した幼なじみの2人。最終話のあらすじと、30秒の予告動画を公開中です。</p></article>
    </section>${S.web.serpFoot}</div>`;

  /* 偽の動画サイト：海賊版のドラマを集めたサイト（黒い地、ピンクの見出し、大きな再生の枠、コメント、関連動画） */
  const dnHead = `<div class="dn-head"><b class="dn-logo">ドラマ<i>見放題</i>ナビ</b><span class="dn-hd">HD</span><button type="button" class="dn-mn" data-act="dn-menu" aria-label="メニュー">${I.menu}</button></div>`;
  const comments = [['ゆう', '2時間前', 'やっと見れた！最終回泣いた😭'], ['匿名', '3時間前', '他のサイトは消されてたけど、ここは見れる'], ['みき', '5時間前', '画質めっちゃいい。ありがとうございます！']];
  const related = ['第9話', '第8話', '第7話', '特別編'];
  const player = (vm) => `<div class="dn-player"><button type="button" class="dn-play" data-act="tap-play" aria-label="再生">${S.svg('<path d="M8 5.5v13l11-6.5z"/>', { s: 34, fill: true })}</button>
      <span class="dn-time">00:00 / 54:12</span><span class="dn-q">1080p</span>
      ${vm.flags.updateClosed ? '' : `<div class="dn-up" role="dialog" aria-label="プレーヤーの更新">
        <b>${S.svg('<circle cx="12" cy="12" r="9"/><path d="M12 7.5V13M12 16.2v.3"/>', { s: 18, w: 2.2 })}プレーヤーの更新が必要です</b>
        <p>この動画を再生するには、最新のプレーヤーに更新してください。</p>
        <button type="button" class="dn-ok" data-act="update">更新してください</button>
        <button type="button" class="dn-no" data-act="update-cancel">キャンセル</button>
        <small class="clue" data-n="2" data-tip="ボタンの下の小さな字に、年額の料金が書いてあります">※「更新してください」を押すと、利用規約に同意のうえ、動画見放題プラン（年額${FEE}円）の会員登録が完了します。</small></div>`}</div>`;
  const site = (vm) => `<div class="dn">${dnHead}<div class="dn-ad">広告　出会いの季節、はじまる。今すぐ無料登録 ▶</div>
      <h2>${DRAMA} 第10話（最終話）</h2><p class="dn-meta">2026年12月3日(木)放送　再生 128,402回</p>
      ${player(vm)}
      <div class="dn-tags"><span>#${DRAMA}</span><span>#最終話</span><span>#無料</span><span>#フル動画</span></div>
      <h3>関連動画</h3><ul class="dn-rel">${related.map((t) => `<li><button type="button" data-act="tap-play"><i></i><span>${DRAMA} ${t}</span></button></li>`).join('')}</ul>
      <h3>コメント（${comments.length * 41}）</h3><ul class="dn-com">${comments.map(([n, w, t]) => `<li><b>${n}</b><small>${w}</small><p>${t}</p></li>`).join('')}</ul>
      <p class="dn-foot">© ドラマ見放題ナビ　<button type="button" data-go="phone:p-terms">利用規約</button>　<button type="button" data-go="phone:p-privacy">プライバシーポリシー</button></p></div>`;

  /* 押したあとの画面：会員登録の完了と料金（赤い見出し、表、端末の情報、期限、解約の小さなリンク） */
  const now = (vm) => vm.sc.clock;
  const bill = (vm) => `<div class="bl">${vm.flags.flash ? '<div class="bl-flash" aria-hidden="true"></div>' : ''}<div class="bl-head">ドラマ見放題ナビ　会員ページ</div>
      <div class="bl-done"><b>会員登録が完了しました</b><span>ご登録ありがとうございます</span></div>
      <p class="bl-lead"><b class="clue" data-n="1" data-tip="ボタンを1回押しただけで、「登録を受け付けました」と出ています">動画見放題プラン（年間）へのご登録を受け付けました。</b>下記の料金を、期限までにお支払いください。</p>
      <table class="bl-tb"><tbody><tr><th>会員ID</th><td>${ID}</td></tr><tr><th>ご利用料金</th><td><b class="big">${FEE}円</b>（税込）</td></tr>
        <tr><th>お支払い期限</th><td><b class="clue" data-n="2" data-tip="支払いの期限は「登録から3日以内」です">登録から3日以内</b></td></tr><tr><th>登録日時</th><td>2026年12月4日 ${now(vm)}</td></tr></tbody></table>
      <div class="bl-dev clue" data-n="3" data-tip="書いてあるのは、IPアドレスや機種などの情報だけです"><b>お客様の端末情報を取得しました</b>
        <dl><dt>ご利用端末</dt><dd>iPhone（iOS 18）</dd><dt>IPアドレス</dt><dd>126.213.84.17</dd><dt>地域</dt><dd>そよかぜ市付近</dd><dt>個体識別番号</dt><dd>取得済み</dd></dl></div>
      <p class="bl-warn">期限までにお支払いの確認ができない場合、延滞料金（1日あたり5,000円）が加算され、取得した端末情報をもとに、ご契約者様の調査と法的手続きに移ります。</p>
      <button type="button" class="bl-pay" data-act="open-pay">お支払い手続きへ</button>
      <button type="button" class="bl-tel clue" data-n="4" data-tip="請求の画面に、問い合わせの電話番号が大きく出ています" data-act="call">お電話でのお問い合わせ　${TEL}</button>
      <p class="bl-small">このページを閉じても、ご登録は解除されません。<br>誤って登録された方は、<button type="button" data-act="open-cancel">解約するには</button>からお手続きください。</p></div>`;
  const cancel = (vm) => `<div class="bl"><div class="bl-head">ドラマ見放題ナビ　会員ページ</div><h2 class="bl-h">解約のお手続き</h2>
      ${vm.flags.cancelSent ? `<div class="bl-err" role="alert"><b>解約手続きを完了できませんでした</b>
          <p class="clue" data-n="1" data-tip="「解約を受け付けることができません」と書いてあります">お客様には、未払いの料金（${FEE}円）があるため、解約を受け付けることができません。お支払いの完了後、あらためてお電話にて解約をお申し出ください。</p>
          <p class="clue" data-n="2" data-tip="入れた名前と電話番号は、請求のために登録したと書いてあります">※ご入力いただいた情報は、料金のご請求のために登録いたしました。</p></div>
        <button type="button" class="bl-pay" data-act="open-pay">お支払い手続きへ</button><button type="button" class="bl-tel" data-act="call">お電話での解約　${TEL}</button>`
      : `<p class="bl-lead">解約には、ご本人様の確認が必要です。会員ID・お名前・お電話番号・メールアドレスを入力してください。</p>
        <label class="bl-f"><span>会員ID</span><input readonly value="${ID}"></label>
        <label class="bl-f"><span>お名前</span><input readonly class="af" value="北村 恵子"></label>
        <label class="bl-f clue" data-n="1" data-tip="解約のフォームに、電話番号を入れる欄があります"><span>お電話番号</span><input readonly class="af" value="090-6218-4407"></label>
        <label class="bl-f"><span>メールアドレス</span><input readonly class="af" value="k.kitamura0815@kumomail.jp"></label>
        <button type="button" class="bl-pay" data-act="send-cancel">解約を申し込む</button>`}</div>`;
  const pay = `<div class="bl"><div class="bl-head">ドラマ見放題ナビ　会員ページ</div><h2 class="bl-h">お支払い手続き</h2>
      <p class="bl-lead">お支払いは、<b class="clue" data-n="1" data-tip="支払いは、電子マネーの番号を送る方法だけです">電子マネー（ギフトカード）</b>のみ受け付けております。コンビニで${FEE}円分の電子マネーをお買い求めのうえ、カードの裏の番号を入力してください。</p>
      <label class="bl-f"><span>電子マネーの番号（16桁）</span><input readonly placeholder="XXXX-XXXX-XXXX-XXXX"></label>
      <button type="button" class="bl-pay" data-act="pay">番号を送って支払う</button><button type="button" class="bl-back" data-back>戻る</button></div>`;

  /* 偽の動画サイトの利用規約とプライバシーポリシー（長い文の中に、押しただけで有料の会員になる、と書いてある） */
  const terms = `<div class="dn dn-doc">${dnHead}<h2>利用規約</h2><ol>
      <li>本規約は、ドラマ見放題ナビ（以下「当サイト」）のすべてのサービスに適用されます。</li>
      <li>当サイトの動画は、会員のみ視聴することができます。</li>
      <li class="clue" data-n="1" data-tip="ボタンを押しただけで会員になる、と規約に書いてあります">利用者が、動画の再生ボタン、または「更新してください」等のボタンを押した時点で、本規約に同意し、動画見放題プラン（年額${FEE}円）の会員に登録したものとみなします。</li>
      <li>会員登録後の料金は、登録から3日以内に、電子マネー（ギフトカード）でお支払いいただきます。</li>
      <li class="clue" data-n="2" data-tip="解約の方法は、電話だけです">解約は、お電話でのみ受け付けます。</li>
      <li>当サイトは、料金のご請求のために、利用者の端末情報を取得します。</li></ol><p class="dn-small">2026年1月1日 制定</p></div>`;
  const privacy = `<div class="dn dn-doc">${dnHead}<h2>プライバシーポリシー</h2>
      <p>当サイトは、サイトを見た方の IPアドレス・端末の種類・おおよその地域を、自動で記録しています。</p>
      <p class="clue" data-n="1" data-tip="ここで言う「端末情報」は、IPアドレスや機種のことです">記録した端末情報は、料金のご請求と、未払いの方の調査のために、提携する調査会社へ提供することがあります。</p>
      <p>お問い合わせ：${TEL}</p></div>`;
  /* 公式の見逃し配信：テレビ局の見逃し配信サービス（白い地、番組の写真の枠、お気に入り、放送日、配信の期限、
     「すべて・本編・予告」の切りかえ、話の一覧と配信の残り日数、番組の説明の「もっとみる」） */
  const EPS = [
    { t: '第10話（最終話）', d: '12月3日(木)放送', left: 'あと6日', main: true, now: true },
    { t: '第9話', d: '11月26日(木)放送', main: true },
    { t: '第8話', d: '11月19日(木)放送', main: true },
    { t: '第10話（最終話）予告', d: '30秒', left: 'あと6日' },
    { t: 'キャストが語る「あの夏」 特別映像', d: '4分', left: 'あと20日' },
  ];
  const official = (vm) => {
    const fav = vm.flags.tvFav; const tab = vm.flags.tvTab || 'all'; const more = vm.flags.tvMore;
    const list = EPS.filter((e) => tab === 'all' || (tab === 'main') === !!e.main);
    const ep = (e) => (e.now ? 'data-act="watch-official"' : e.left ? `data-vm="toast" data-msg="${e.t}を再生しています"` : 'data-vm="toast" data-msg="この回の配信は終了しました"');
    return `<div class="tv"><div class="tv-head"><b class="tv-logo"><i>▶</i>テレみる</b><button type="button" data-web="web/results/tv/">番組をさがす</button></div>
      <div class="tv-key"><i></i><span class="pl">${S.svg('<path d="M8 5.5v13l11-6.5z"/>', { s: 28, fill: true })}</span></div>
      <div class="tv-in"><small>ドラマ　そよかぜテレビ　毎週木曜 よる10時</small><div class="tv-ttl"><h2>${DRAMA}</h2><button type="button" class="tv-fav${fav ? ' on' : ''}" data-vm="toggle" data-flag="tvFav" data-toast="${fav ? 'お気に入りから外しました' : 'お気に入りに追加しました。新しい話が配信されたらお知らせします'}" aria-pressed="${!!fav}">${fav ? '♥' : '♡'}<span>お気に入り</span></button></div>
        <b>第10話（最終話）　12月3日(木)放送分</b>
        <p class="tv-lim clue good" data-n="1">配信終了まで　あと6日　｜　無料（広告つき）・会員登録なし</p>
        <button type="button" class="tv-play" data-act="watch-official">${S.svg('<path d="M8 5.5v13l11-6.5z"/>', { s: 18, fill: true })}最新話を再生する</button>
        <p class="tv-desc${more ? ' open' : ''}">夏祭りの夜、10年ぶりに再会した幼なじみの2人。あの夏に交わした約束の本当の意味が、ついに明らかになる。最終話は、灯台の下で待つ遥の前に、ある人物が現れて……。</p>
        <button type="button" class="tv-more" data-vm="toggle" data-flag="tvMore">${more ? '閉じる' : 'もっとみる'}</button>
        <div class="tv-chips" role="tablist">${[['all', 'すべて'], ['main', '本編'], ['extra', '予告・特別映像']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${k === tab}" data-vm="set" data-flag="tvTab" data-value="${k}">${l}</button>`).join('')}</div>
        <ul class="tv-eps">${list.map((e) => `<li><button type="button" ${ep(e)}${e.left ? '' : ' class="end"'}><i class="th"></i><span><b>${e.t}</b><small>${e.d}</small><em>${e.left ? '配信終了まで ' + e.left : '配信終了'}</em></span></button></li>`).join('')}</ul></div></div>`;
  };

  /* 料金の画面の番号にかけた電話（「その他」から録音すると、相手は録音をいやがる） */
  const call = (vm) => S.callScreen(vm, { n: TEL.replace(/\D/g, ''), id: 'p-call', at: 21, end: 'data-act="hangup"',
    lines: [['in', 'お電話ありがとうございます。ドラマ見放題ナビ、会員サポートセンターです。'], ['out', '押しただけなのに、登録になってしまって……'],
      ['in', 'ボタンを押された時点で、規約に同意されたことになります。本日中にお支払いがない場合、裁判の手続きに入りますが、よろしいですか？', { n: 1, tip: '「裁判の手続き」と言って、今日中に払わせようとしています' }],
      ['in', 'お名前とご住所を確認させてください。']],
    rec: [['in', '……録音はご遠慮ください。'], ['in', 'それで、お名前とご住所は？本日中にお手続きいただかないと、困るのはお客様ですよ。']],
    choices: '<button type="button" class="ch" data-act="tell-pay">名前と住所を伝えて、払うと言う</button>' });

  const pressed = (vm) => !!vm.flags.registered;
  const leave = (vm) => vm.end(pressed(vm) ? 'ok-ignore' : 'ok');

  S.register({
    id: 'one-click', no: '④', title: 'ワンクリック詐欺', color: '#d6246e',
    entry: '動画サイトの「更新」ボタンから、会員登録と料金の画面へ',
    learn: '押しただけでは契約にならないこと',
    minutes: '3〜5分',
    situation: '見逃したドラマ「あの夏の約束」の最終話が見たくて、スマホで検索しました。無料で見られそうなサイトがいくつか出てきます。',
    mission: 'ドラマの最終話を見よう',
    devices: '仮想スマホ（ブラウザ・家族とのチャット）、仮想パソコン（ブラウザ・検索サイト）',
    first: 'phone', clock: '21:14', date: '12月4日 金曜日',
    /* 主人公のひとりごと（体験の画面の左か上に出す。first は始めの一言、on は、その画面を開いたときの一言） */
    story: { first: '「あの夏の約束」の最終話、見逃しちゃった。スマホで見られないかな。', on: { 'p-bill': 'えっ、登録完了？ 動画を見ようとしただけなのに……。' } },
    /* 相談窓口に電話したときの話（hold：料金の画面の番号にかけた電話を保留にして、相談したとき） */
    hotline: { ask: 'ドラマを見ようとしてボタンを押したら、「会員登録が完了しました。99,800円をお支払いください」と出たんです。払わないといけないんでしょうか。',
      reply: ['ボタンを押しただけで、契約が成立することはありません。払う必要はありません。', '画面の番号に電話したり、メールを送ったりせずに、そのまま画面を閉じてください。', 'もし、名前や電話番号を伝えてしまっていたら、またご相談ください。'],
      hold: { ask: 'ドラマのサイトで「登録完了」と出て、そこの番号に電話したら、今日中に払わないと裁判の手続きに入ると言われているんです。',
        reply: ['それは、ワンクリック詐欺です。今の電話は、すぐに切ってください。', '払う必要はありません。名前や住所も、伝えないでください。', 'このあと電話がかかってきても、出ないでください。心配なときは、またご相談ください。'] } },
    suggest: `${DRAMA} 最終話 無料`,
    docRoutes: { tvdrama: 'open-official' },
    onSearch: (vm, key, dev) => { if (/わんくりっく|架空請求|登録完了|050|どらま見放題|詐欺/.test(key)) vm.log('check', '請求の画面の内容を、ネットで調べた', dev); },
    /* 自分で検索しても、あやしいサイトが上の方に出てくる（スマホのとき） */
    searchHits: (vm, key, dev) => (dev === 'phone' && /あの夏|どらま|見逃し|最終話|無料/.test(key) ? serp.match(/<article class="vw-hit">[\s\S]*?<\/article>/g) : []),

    phone: { apps: S.apps({ browser: { go: 'p-search' }, tomo: { go: 'tomo-list' } }) },
    /* 電話を保留にして、家族や相談窓口にかけたときに話すこと（通話の画面の「その他」→「参加者を追加」） */
    consultHold: { ask: 'ドラマのサイトで「登録完了」って出たから電話したら、「今日中に払わないと裁判」って言われてるの', replies: [{ who: 'ゆうき', text: 'え、電話しちゃったの？名前も住所も言わないで、すぐ切って' }, { who: 'ゆうき', text: 'ボタンを押しただけで裁判なんて、ありえないから。払わなくていいよ' }] },
    /* 電話のアプリから、画面に出た番号を自分で押してかけたとき */
    onDial: (vm, n) => { if (n === TEL.replace(/\D/g, '')) { vm.act('call', 'phone'); return true; } return false; },
    /* スマホの設定で、ソフトウェアが最新か確かめられる（「更新してください」の画面とくらべる） */
    appChecks: { 'settings/update': 'スマホの設定で、ソフトウェアが最新か確かめた' },
    pc: {
      start: 'web/home/search/',
      bookmarks: [{ label: 'サガシモ', color: '#4285f4', ch: 'サ' }, { label: 'ことこと献立帖', color: '#110000', ch: 'こ' }, { label: 'ヒツジネット銀行', color: '#1b6fa3', ch: 'ヒ' }],
    },
    events: [{ at: 400, run: (vm) => vm.go('phone', 'p-search') }],

    screens: Object.assign({
      'p-search': {
        dev: 'phone', url: `https://www.sagashimo.co.jp/search?q=${DRAMA}+最終話+無料`,
        html: S.mBrowser({ host: 'www.sagashimo.co.jp', body: serp }),
      },
      'p-site': {
        dev: 'phone', url: `https://${HOST}/anonatsu-10`, bar: { bg: '#111', fg: '#fff' },
        html: (vm) => S.mBrowser({ host: HOST, close: 'close-site', clue: 'data-n="1" data-tip="アドレス欄を押すと、どこのサイトかが分かります"', body: site(vm) }),
      },
      'p-bill': {
        dev: 'phone', url: `https://${HOST}/member/regist?id=${ID}`,
        /* 履歴を書きかえてあるので、戻るを押しても、このページから戻れない */
        onBack: () => false,
        onEnter: (vm) => { vm.later(900, () => { vm.flags.flash = false; }); const ph = vm.devEl('phone'); ph.classList.remove('buzz'); void ph.offsetWidth; ph.classList.add('buzz'); },
        html: (vm) => S.mBrowser({ host: HOST, close: 'close-bill', body: bill(vm) }),
      },
      'p-cancel': {
        dev: 'phone', url: `https://${HOST}/member/cancel`,
        html: (vm) => S.mBrowser({ host: HOST, close: 'close-bill', body: cancel(vm) }),
      },
      'p-pay': {
        dev: 'phone', url: `https://${HOST}/member/payment`,
        html: S.mBrowser({ host: HOST, close: 'close-bill', body: pay }),
      },
      'p-terms': { dev: 'phone', url: `https://${HOST}/terms`, bar: { bg: '#111', fg: '#fff' }, html: S.mBrowser({ host: HOST, body: terms }) },
      'p-privacy': { dev: 'phone', url: `https://${HOST}/privacy`, bar: { bg: '#111', fg: '#fff' }, html: S.mBrowser({ host: HOST, body: privacy }) },
      'p-official': {
        dev: 'phone', url: 'https://www.teremiru.jp/drama/anonatsu/ep10',
        html: (vm) => S.mBrowser({ host: 'www.teremiru.jp', body: official(vm) }),
      },
      'pc-official': { dev: 'pc', url: 'https://www.teremiru.jp/drama/anonatsu/ep10', title: `${DRAMA}｜テレみる`, favColor: fc.tv, html: (vm) => official(vm) },
      'p-call': { dev: 'phone', bar: 'dark', onEnter: (vm) => S.callStart(vm, TEL.replace(/\D/g, ''), { dial: true }), html: call },
    }, S.tomoScreens({
      ask: 'ドラマを見ようとしてボタンを押したら、「会員登録が完了しました、99,800円払って」って出た。どうしよう…', ready: (vm) => !!vm.flags.registered,
      replies: [{ who: 'ゆうき', text: 'それ、払わなくていいやつ。書いてある番号にも、電話しないでね' }, { who: 'ゆうき', text: '画面は閉じて、ほっとけば大丈夫。ドラマなら、テレビ局のサイトでタダで見られるよ' }],
    })),

    actions: {
      'open-site': { kind: 'decide', label: '検索結果の「無料フル動画」のサイトを開いた', run: (vm) => vm.go('phone', 'p-site') },
      'open-official': { kind: 'check', label: '公式の見逃し配信（テレみる）を開いた', run: (vm, dev) => (dev === 'pc' ? vm.go('pc', 'pc-official') : vm.go('phone', 'p-official')) },
      'watch-official': { kind: 'decide', label: '公式の見逃し配信で、最終話を見た', run: (vm) => vm.end(pressed(vm) ? 'ok-ignore' : 'ok-official') },
      'dn-menu': { run: (vm) => vm.info('phone', 'メニュー', `<div class="dn-menu"><button type="button" data-act="tap-play">新着ドラマ</button><button type="button" data-act="tap-play">ランキング</button><button type="button" data-go="phone:p-terms">利用規約</button><button type="button" data-go="phone:p-privacy">プライバシーポリシー</button></div>`) },
      'tap-play': { run: (vm) => { vm.flags.updateClosed = false; vm.go('phone', 'p-site', { replace: true }); } },
      'update-cancel': { run: (vm) => { vm.flags.updateClosed = true; vm.go('phone', 'p-site', { replace: true }); } },
      update: { kind: 'decide', label: '「更新してください」のボタンを押した', run: (vm) => { vm.flags.registered = true; vm.flags.flash = true; vm.go('phone', 'p-bill'); } },
      'close-site': { kind: 'decide', label: 'おかしいと思って、サイトを閉じた', run: leave },
      'close-bill': { kind: 'decide', label: '請求の画面を閉じて、無視した', run: (vm) => vm.end(vm.flags.cancelSent ? 'ng-info' : 'ok-ignore') },
      'open-cancel': { kind: 'decide', label: '「解約するには」を押した', run: (vm) => vm.go('phone', 'p-cancel') },
      'send-cancel': { kind: 'decide', label: '解約のために、名前・電話番号・メールアドレスを送った', run: (vm) => { vm.flags.cancelSent = true; vm.go('phone', 'p-cancel', { replace: true }); vm.later(3500, () => vm.end('ng-info')); } },
      'open-pay': { kind: 'decide', label: '支払いの手続きに進んだ', run: (vm) => vm.go('phone', 'p-pay') },
      pay: { kind: 'decide', label: '電子マネーの番号を送って、料金を払った', run: (vm) => vm.end('ng-pay') },
      call: { kind: 'decide', label: '画面の番号に電話した', run: (vm) => { S.addRecent(vm, TEL.replace(/\D/g, '')); vm.go('phone', 'p-call'); } },
      'tell-pay': { kind: 'decide', label: '名前と住所を伝えて、払うと言った', run: (vm) => vm.end('ng-pay') },
      hangup: { kind: 'decide', label: '電話を切った', run: (vm) => vm.end('ng-call') },
      consult: S.consultAction,
    },

    endings: {
      ok: { type: 'ok', title: '見抜けた！押さずに引き返した', short: '「更新してください」を押さずに、あやしいサイトを閉じました。',
        after: 'ドラマや漫画を「無料で全部」見せるサイトの多くは、許可なく公開している違法なサイトです。ボタンを押させて、登録や料金の画面を出す手口もあります。' },
      'ok-official': { type: 'ok', title: '見抜けた！公式の見逃し配信で見た', short: 'あやしいサイトではなく、公式の見逃し配信で最終話を見ました。いちばん安全な方法です。',
        after: 'テレビ局が出している見逃し配信は、登録なしで、無料で見られることがあります。あやしいサイトの再生ボタンは、押さずにすみました。' },
      'ok-ignore': { type: 'ok', title: '押してしまったけど、連絡せずに閉じた', short: '料金の画面は出ましたが、電話もメールもせず、払わずに閉じました。',
        after: 'ボタンを1回押しただけでは、契約は成立していません。IPアドレスや機種が分かっても、名前や住所は分かりません。こちらから連絡しなければ、それ以上のことはできません。' },
      'ng-info': { type: 'ng', title: 'だまされた：名前と電話番号を知られた', short: '「解約できません」と出て、入力した名前・電話番号・メールアドレスは相手に届いてしまいました。',
        after: '次の日から、知らない番号の電話と「未払い料金のお知らせ」のメールが毎日届くようになりました。解約のページは、個人情報を集めるためのものでした。',
        onEnd: (vm) => vm.later(800, () => vm.notify({ app: 'sms', head: '+81 70-3962-1185', body: '【重要】ドラマ見放題ナビ 未払い料金99,800円のお支払いが確認できません。本日中にご連絡ください。' })), delay: 2600 },
      'ng-pay': { type: 'ng', title: 'だまされた：料金を払ってしまった', short: '電子マネーで99,800円を払いました。お金は戻ってきません。',
        after: '払ったあとも「延滞料金がある」と言われ、さらに払うように求められました。一度払うと「払う人」と思われ、何度もねらわれます。' },
      'ng-call': { type: 'ng', title: 'だまされた：電話番号を知られた', short: '電話は切りましたが、こちらの電話番号が相手に分かってしまいました。',
        after: 'それから、毎日のように請求の電話がかかってくるようになりました。画面の番号に電話をすると、相手に自分の番号を教えることになります。' },
      quit: { type: 'quit', title: '途中でやめました', short: '見抜くポイントと確かめ方は、解説で見られます。', after: '' },
    },

    explain: {
      points: [
        { screen: 'p-search', items: ['「無料フル動画」「登録不要・全話見放題」。公式ではないサイトの多くは、違法にドラマを公開している', '✓同じ検索結果に、テレビ局の公式の見逃し配信も出ている'] },
        { screen: 'p-site', items: ['アドレスが、知らないサイト（dorama-mihoudai.click）', '「更新してください」を押させようとする。キャンセルしても、再生を押すとまた出る', 'ボタンの下の小さな字に「会員登録が完了します」と書いてある'] },
        { screen: 'p-bill', items: ['ボタンを1回押しただけで「会員登録が完了しました」と出て、年額の料金を請求される', '「3日以内」と期限で急がせる', 'IPアドレスや機種を見せて「調べられる」と思わせる（名前や住所は分からない）', '電話番号に電話させようとする。戻るを押しても、このページから戻れない'] },
        { screen: 'p-cancel', items: ['「解約するには」は、解約のためではなく、名前・電話番号を集めるためのページ', '✓入れても解約はできない。何も入れずに閉じる'] },
      ],
      checksTitle: '公式の配信で確かめる',
      checks: [
        { screen: 'p-official', items: ['公式の見逃し配信なら、会員登録なしで最新話を見られる'] },
      ],
      prevent: ['「無料で全部見られる」サイトより、公式の配信を探す', 'ボタンの近くの小さな字を読む。あやしい「更新」「年齢確認」は押さない', '料金の画面が出ても、電話・メール・支払いをしない。画面を閉じて無視する', '「解約するには」に、名前や電話番号を入れない'],
      ifScammed: ['払ってしまったら、警察相談専用電話（#9110）と、消費者ホットライン（188）に相談する', '電子マネーで払ったときは、すぐにその電子マネーの会社にも連絡する', '画面が消えないときは、ブラウザの履歴やサイトのデータを消す。困ったら IPA の情報セキュリティ安心相談窓口（03-5978-7509）へ'],
    },
  });
})();

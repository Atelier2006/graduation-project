/* ⑤ ゼロクリック詐欺：漫画のサイトを開いただけで、別のタブに「登録完了」のページが開く。閉じても、また開く */
(function () {
  'use strict';
  const S = window.SagiSim;
  const I = S.ico;
  const SITE = 'mangadokuha-lab.xyz';
  const SCAM = 'mbr-regist.top';
  const TEL = '050-3184-7720';
  const TITLE = '星降る町のレシピ';
  const FEE = '89,000';
  const ID = 'MR-1204-55807';
  const src = S.web.src; const fc = S.web.fvColor;
  const T = (ms) => ms * (S.timeScale || 1);
  const TEL_D = TEL.replace(/\D/g, '');
  /* 請求の画面の番号にかけた電話（「その他」から録音すると、相手は録音をいやがる） */
  const call = (vm) => S.callScreen(vm, { n: TEL_D, id: 'z-call', at: 18, end: 'data-act="hangup"',
    lines: [['in', 'お電話ありがとうございます。会員サポートセンターです。'], ['in', 'お客様の会員番号と、お名前をお願いします。'], ['out', '登録した覚えがないんですが……'],
      ['in', 'サイトを開いた時点で、利用規約に同意されています。未払いの料金がございますので、本日中にお支払いください。', { n: 1, tip: '「サイトを開いた時点で同意」と言っています' }],
      ['in', 'お支払いがない場合は、このお電話番号をもとに、法的な手続きに移らせていただきます。まずは、お名前をお願いします。']],
    rec: [['in', '……録音はおやめください。'], ['in', 'とにかく、本日中にお支払いいただけない場合は、手続きに移らせていただきます。']],
    choices: '<button type="button" class="ch" data-act="tell-pay">名前を伝えて、払うと言う</button>' });

  const serp = `<div class="vw-results">${S.web.serpTop(`${TITLE} 最新刊 無料`)}<section class="vw-hits"><p class="vw-count">${S.web.hitCount(`${TITLE} 最新刊 無料`)}</p>
      <article class="vw-hit">${src('まんが読破ラボ', `https://${SITE} › hoshifuru › 12`, '#ff6f00')}
        <h3 class="clue" data-n="1" data-tip="出たばかりの12巻が「無料で全ページ読める」と書いてあります"><button type="button" data-act="open-site">${TITLE} 12巻 raw 無料で全ページ読める｜まんが読破ラボ</button></h3>
        <p>${TITLE} 最新12巻を無料で読む方法！ zip・rar不要、ブラウザですぐ読めます。1巻〜12巻まで全巻そろってます…</p></article>
      <article class="vw-hit">${src('コミックひろば', 'https://www.comic-hiroba.jp › title › hoshifuru', fc.comic)}
        <h3 class="clue good" data-n="2" data-tip="出版社の公式の漫画サービスです"><button type="button" data-doc="comic">${TITLE}｜1〜2巻無料・最新刊も配信中｜コミックひろば</button></h3>
        <p>【公式】第1巻・第2巻は無料。最新の第12巻は1話60円から読めます。</p></article>
      <article class="vw-hit">${src('コミックひろば', 'https://www.comic-hiroba.jp › news › hoshifuru-12', fc.comic)}
        <h3><button type="button" data-doc="comic">【12月4日配信】${TITLE} 第12巻 配信開始のお知らせ｜コミックひろば</button></h3>
        <p>大人気グルメ・ファンタジーの最新刊が、本日から配信になりました。第1巻・第2巻は、いつでも無料で読めます。</p></article>
    </section>${S.web.serpFoot}</div>`;

  /* 海賊版の漫画サイト：どこを押しても、広告のしかけで別のタブが開く */
  const cover = (h, c1, c2) => `<i class="zc-cv" style="background:linear-gradient(160deg,${c1},${c2})"><b>${TITLE}</b><span>${h}</span></i>`;
  const site = `<div class="zc"><button type="button" class="zc-trap" data-act="tap-site" tabindex="-1" aria-hidden="true"></button>
      <div class="zc-head"><b class="zc-logo">まんが<i>読破</i>ラボ</b><span class="zc-s">${I.search}作品名・作者名で検索</span><nav><span>ランキング</span><span>新着</span><span>ジャンル</span></nav></div>
      <div class="zc-ad">【広告】今だけ全巻無料！ 登録不要ですぐ読める ▶ 今すぐ読む</div>
      <div class="zc-main"><div class="zc-l">${cover('12', '#ffd59e', '#e86a33')}</div>
        <div class="zc-r"><small>ホーム ＞ 少年漫画 ＞ ${TITLE}</small><h2>${TITLE} 12巻 raw 無料</h2>
          <p class="zc-st">★★★★★ 4.9（2,318件）　閲覧 482,190回　更新：12月4日</p>
          <p>大人気グルメ漫画の最新刊を、無料で全ページ公開中！ zip・rar のダウンロードは不要。下のボタンから今すぐ読めます。</p>
          <div class="zc-btns"><button type="button" data-act="tap-site" class="zc-read clue" data-n="2" data-tip="「無料」と書いた、いちばん目立つボタンです">12巻を読む（無料）</button><button type="button" data-act="tap-site" class="zc-dl">全巻まとめて読む</button></div></div></div>
      <h3>この作品の全巻</h3><div class="zc-vols">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'].map((n, i) => `<button type="button" data-act="tap-site">${cover(n, ['#ffd59e', '#c3e6cb', '#bcd7ff', '#f8c8dc'][i % 4], '#555')}<span>${n}巻</span></button>`).join('')}</div>
      <p class="zc-foot">当サイトは著作権を侵害する意図はありません。問題がある場合はお問い合わせください。　© まんが読破ラボ</p></div>`;

  /* 勝手に開く「登録完了」のページ（3種類。閉じるたびに、きつい文面になる） */
  const SCAMS = [
    { id: 'z-scam1', head: '会員登録が完了しました', title: '【登録完了】会員登録ありがとうございます', lead: 'ご登録ありがとうございます。<b>有料会員（年額）</b>の登録が完了しました。' },
    { id: 'z-scam2', head: '【重要】未払い料金のお知らせ', title: '【重要】未払い料金のお知らせ', lead: '<b>ページを閉じても、ご登録は解除されません。</b>お客様の端末で、未払いの料金が確認されています。' },
    { id: 'z-scam3', head: '【最終通告】法的手続きの開始について', title: '【最終通告】法的手続きの開始について', lead: '<b>再三のご案内にもかかわらず、お支払いが確認できません。</b>本日中にご連絡がない場合、法的手続きを開始します。' },
  ];
  const scamPage = (k, n) => `<div class="bl zs"><div class="zs-top">${S.svg('<path d="M12 4L3 19.5h18z"/><path d="M12 10v4.5M12 17v.4"/>', { s: 18, w: 2 })}${k.head}</div>
      <div class="bl-done"><b>${k.head}</b><span>会員ID：${ID}</span></div>
      <p class="bl-lead">${k.lead}<span class="clue" data-n="1" data-tip="何も押していないのに、「登録が完了しました」と出ています">ご利用料金 ${FEE}円を、期限までにお支払いください。</span></p>
      <table class="bl-tb"><tbody><tr><th>ご利用料金</th><td><b class="big">${FEE}円</b>（税込）</td></tr><tr><th>お支払い期限</th><td><b class="clue" data-n="3" data-tip="支払いの期限を、短く区切っています">${n === 2 ? '本日 23:59 まで' : '登録から48時間以内'}</b></td></tr></tbody></table>
      <div class="bl-dev clue" data-n="2" data-tip="書いてあるのは、端末とIPアドレスの情報だけです"><b>お客様の端末情報を記録しました</b><dl><dt>OS</dt><dd>Windows 11</dd><dt>ブラウザ</dt><dd>Chrome</dd><dt>IPアドレス</dt><dd>126.213.84.17</dd><dt>プロバイダ</dt><dd>そよかぜネット</dd></dl></div>
      <p class="bl-warn">期限を過ぎた場合、延滞料金が加算され、記録した端末情報をもとにプロバイダへ契約者情報の開示を求めます。</p>
      <button type="button" class="bl-pay" data-act="open-pay">お支払いはこちら</button>
      <p class="bl-small">お問い合わせ：${TEL}（24時間受付）<br>誤って登録された方は、<button type="button" data-act="open-cancel">退会のお手続き</button>からお申し出ください。</p></div>`;
  const cancel = (vm) => `<div class="bl zs"><div class="zs-top">退会のお手続き</div><h2 class="bl-h">退会のお手続き</h2>
      ${vm.flags.cancelSent ? `<div class="bl-err" role="alert"><b>退会を受け付けることができませんでした</b><p>未払いの料金（${FEE}円）があるため、退会できません。お支払いの完了後、お電話（${TEL}）でお申し出ください。</p><p>※ご入力いただいた情報は、料金のご請求のために登録いたしました。</p></div>`
      : `<p class="bl-lead">ご本人様の確認のため、お名前・メールアドレス・電話番号を入力してください。</p>
        <label class="bl-f"><span>お名前</span><input readonly class="af" value="北村 恵子"></label>
        <label class="bl-f"><span>メールアドレス</span><input readonly class="af" value="k.kitamura0815@kumomail.jp"></label>
        <label class="bl-f clue" data-n="1" data-tip="退会のフォームに、名前と電話番号の欄があります"><span>電話番号</span><input readonly class="af" value="090-6218-4407"></label>
        <button type="button" class="bl-pay" data-act="send-cancel">退会を申し込む</button>`}</div>`;
  const pay = `<div class="bl zs"><div class="zs-top">お支払い</div><h2 class="bl-h">お支払い手続き</h2>
      <p class="bl-lead">お支払いは、<b class="clue" data-n="1" data-tip="支払いは、電子マネーのカードの番号を送る方法です">電子マネー（ギフトカード）</b>のみとなります。コンビニで${FEE}円分をお買い求めのうえ、カードの裏の番号を入力してください。</p>
      <label class="bl-f"><span>電子マネーの番号（16桁）</span><input readonly placeholder="XXXX-XXXX-XXXX-XXXX"></label>
      <button type="button" class="bl-pay" data-act="pay">番号を送って支払う</button></div>`;

  /* 公式の漫画サービス（出版社の漫画アプリの作品ページ：表紙・作者・ジャンル・無料の巻・お気に入り・あらすじ・単行本の一覧） */
  const VOLS = Array.from({ length: 12 }, (_, i) => i + 1);
  const official = (vm) => {
    const fav = vm.flags.chFav; const all = vm.flags.chVols; const vols = all ? VOLS : [1, 2, 3, 12];
    return `<div class="ch"><div class="ch-head"><b class="ch-logo">コミック<i>ひろば</i></b><button type="button" data-web="web/results/comic/">${I.search}作品をさがす</button><button type="button" data-vm="toast" data-msg="ランキングは毎日12時に更新されます">ランキング</button><button type="button" class="r" data-web="web/account/comic/">ログイン</button></div>
      <div class="ch-main">${cover('1', '#ffd59e', '#e86a33')}<div><small>出版社公式　そよかぜ書房</small><h2>${TITLE}</h2>
        <p class="ch-au">作：すずかけ ゆに　<span>グルメ</span><span>ファンタジー</span><span>連載中</span></p>
        <p class="ch-free clue good" data-n="1">第1巻・第2巻 無料　｜　最新12巻 配信中（1話60円〜）</p>
        <div class="ch-acts"><button type="button" class="ch-read" data-act="read-official">第1巻を無料で読む</button><button type="button" class="ch-fav${fav ? ' on' : ''}" data-vm="toggle" data-flag="chFav" data-toast="${fav ? 'お気に入りから外しました' : 'お気に入りに登録しました。新しい話が出たらお知らせします'}" aria-pressed="${!!fav}">${fav ? '★' : '☆'} お気に入り</button></div>
        <p class="ch-syn">星が降る夜だけ開く、町はずれの小さな食堂。料理人見習いのミナは、星のかけらを使った不思議な料理で、町の人の悩みをひとつずつ解いていく。心も体もあたたまる、グルメ・ファンタジー。</p>
</div></div>
      <div class="ch-vols"><h3>単行本<small>全12巻</small></h3><div class="ch-grid">${vols.map((n) => `<button type="button" ${n <= 2 ? 'data-act="read-official"' : 'data-web="web/account/comic/"'}>${cover(String(n), n <= 2 ? '#ffd59e' : '#cfe3ff', n <= 2 ? '#e86a33' : '#4f6bd0')}<b>第${n}巻${n === 12 ? '<em>NEW</em>' : ''}</b><small class="${n <= 2 ? 'free' : ''}">${n <= 2 ? '無料' : '1話60円〜'}</small></button>`).join('')}</div>
        <button type="button" class="ch-more" data-vm="toggle" data-flag="chVols">${all ? '閉じる' : 'すべての巻を見る（全12巻）'}</button></div></div>`;
  };

  /* 詐欺のページを開き直しているのは、もとのサイトを表示しているタブ（そのタブがある間は止まらない） */
  const spawning = (vm) => !vm.state.pc.closed && vm.state.pc.tabs.some((t) => t.stack[t.stack.length - 1] === 'z-site');
  const isScam = (id) => /^z-(scam\d|pay|cancel)$/.test(id);
  function spawn(vm) {
    if (vm.state.ended || !spawning(vm)) return;
    const n = vm.flags.spawned || 0; vm.flags.spawned = n + 1;
    vm.openTab(SCAMS[Math.min(n, SCAMS.length - 1)].id);
  }

  S.register({
    id: 'zero-click', no: '⑤', title: 'ゼロクリック詐欺', color: '#e86a33',
    entry: '漫画のサイトを開いただけで、別のタブに「登録完了」の画面',
    learn: '開き直すタブの止め方、連絡しないこと',
    minutes: '3〜5分',
    situation: '好きな漫画「星降る町のレシピ」の最新刊が出ました。パソコンで「星降る町のレシピ 最新刊 無料」と検索したところです。',
    mission: '漫画の最新刊を読もう',
    devices: '仮想パソコン（ブラウザ・検索サイト）、仮想スマホ（ブラウザ・家族とのチャット）',
    first: 'pc', clock: '22:40', date: '12月4日 金曜日',
    /* 主人公のひとりごと（体験の画面の左か上に出す。first は始めの一言、on は、その画面を開いたときの一言） */
    story: { first: '「星降る町のレシピ」の最新刊が出た。早く続きが読みたいな。', on: { 'z-scam1': 'えっ、「登録完了」？ 漫画のページを開いただけなのに……。', 'z-scam2': 'また別のページが開いた。どうしよう……。' } },
    /* 相談窓口に電話したときの話（hold：請求の画面の番号にかけた電話を保留にして、相談したとき） */
    hotline: { ask: '漫画のサイトを開いたら、勝手に「登録完了 89,000円」というタブが開いて、閉じても、また出てくるんです。',
      reply: ['開いただけで、契約が成立することはありません。払う必要はありません。', '最初に開いた漫画のサイトのタブを閉じてください。止まらないときは、ブラウザごと閉じてください。', '画面の番号に電話したり、退会のページに名前や電話番号を入れたりしないでください。'],
      hold: { ask: '漫画のサイトで「登録完了」と出て、そこの番号に電話したら、払わないと法的な手続きに移ると言われているんです。',
        reply: ['それは、架空請求です。今の電話は、すぐに切ってください。', '払う必要はありません。名前や住所も、伝えないでください。', '勝手に開くタブは、最初に開いた漫画のサイトのタブを閉じれば止まります。'] } },
    suggest: `${TITLE} 最新刊 無料`,
    docRoutes: { comic: 'open-official' },
    onSearch: (vm, key, dev) => { if (/ぜろくりっく|わんくりっく|架空請求|登録完了|タブ|050|詐欺/.test(key)) vm.log('check', '請求の画面の内容を、ネットで調べた', dev); },
    searchHits: (vm, key, dev) => (dev === 'pc' && /星降る|ほし|漫画|まんが|無料/.test(key) ? serp.match(/<article class="vw-hit">[\s\S]*?<\/article>/g) : []),

    phone: { apps: S.apps({ tomo: { go: 'tomo-list' } }) },
    /* 電話のアプリから、請求の画面の番号にかけたとき（相手は料金を払わせようとする。かけた番号は相手に知られる） */
    onDial: (vm, n) => { if (n === TEL_D) { vm.act('call', 'phone'); return true; } return false; },
    /* 電話を保留にして、家族や相談窓口にかけたときに話すこと（通話の画面の「その他」→「参加者を追加」） */
    consultHold: { ask: '漫画のサイトの「会員サポートセンター」に電話したら、「未払いの料金がある。払わないと法的な手続きに移る」って言われてるの', replies: [{ who: 'ゆうき', text: '登録なんてしてないんだから、払わなくていいよ。すぐに電話を切って' }, { who: 'ゆうき', text: 'もう、その番号には電話しないでね。名前や住所も教えちゃだめだよ' }] },
    pc: {
      start: 'z-search',
      bookmarks: [{ label: 'サガシモ', act: 'open-search', color: '#4285f4', ch: 'サ' }, { label: 'ことこと献立帖', color: '#110000', ch: 'こ' }, { label: 'ヒツジネット銀行', color: '#1b6fa3', ch: 'ヒ' }],
    },
    /* 詐欺のタブを閉じると、もとのタブがまた開く。もとのタブを閉じる（または、もとのタブで別のページに移る）と止まる */
    onCloseTab: (vm, id) => {
      if (vm.flags.closeAll) return true; /* ウィンドウごと閉じたときは、onCloseWindow の記録だけ */
      if (isScam(id) && spawning(vm)) {
        if (!vm.flags.closedScam) vm.log('decide', '登録完了のタブを閉じた（すぐに、また開いた）', 'pc');
        vm.flags.closedScam = true;
        vm.later(T(650), () => spawn(vm));
      }
      if (id === 'z-site' && vm.flags.spawned) { vm.flags.siteClosed = true; vm.log('decide', 'もとの漫画サイトのタブを閉じた', 'pc'); }
      return true;
    },
    onCloseWindow: (vm) => { if (vm.flags.spawned) { vm.flags.closeAll = true; vm.log('decide', 'ブラウザをウィンドウごと閉じた', 'pc'); } },
    onPC: (vm) => {
      /* 退会のページに名前などを送ったあとは、タブを止めても結末は変わらない（send-cancel が決める） */
      if (!vm.flags.spawned || vm.flags.stopped || vm.state.ended || vm.flags.cancelSent || spawning(vm)) return;
      vm.flags.stopped = true;
      if (!vm.flags.siteClosed && !vm.flags.closeAll) vm.log('decide', 'もとの漫画サイトのページから離れた', 'pc');
      vm.later(T(400), () => vm.end(vm.flags.closeAll ? 'ok-browser' : 'ok'));
    },

    screens: Object.assign({
      'z-search': {
        dev: 'pc', url: `https://www.sagashimo.co.jp/search?q=${TITLE}+最新刊+無料`, title: `${TITLE} 最新刊 無料 - サガシモ`, favColor: '#4285f4', html: serp,
      },
      'search-home': { dev: 'pc', url: 'https://www.sagashimo.co.jp/', title: 'サガシモ', favColor: '#4285f4', html: (vm) => S.web.searchPage(vm, '') },
      'z-site': {
        dev: 'pc', url: `https://${SITE}/hoshifuru/12`, title: `${TITLE} 12巻 raw 無料 - まんが読破ラボ`, favColor: '#ff6f00',
        tabTip: '請求のページを開いているのは、このタブです', staticTabs: ['z-site', 'z-scam1'], staticTabN: { 'z-scam1': { n: 1, bad: true } },
        onEnter: (vm) => { if (!vm.flags.spawned) vm.later(T(900), () => spawn(vm)); },
        html: site,
      },
      'z-call': { dev: 'phone', bar: 'dark', onEnter: (vm) => S.callStart(vm, TEL_D, { dial: true }), html: call },
      'z-pay': { dev: 'pc', url: `https://${SCAM}/payment?id=${ID}`, title: 'お支払い手続き', favColor: '#c62828', html: pay },
      'z-cancel': { dev: 'pc', url: `https://${SCAM}/withdraw?id=${ID}`, title: '退会のお手続き', favColor: '#c62828', html: cancel },
      'z-official': { dev: 'pc', url: 'https://www.comic-hiroba.jp/title/hoshifuru', title: `${TITLE}｜コミックひろば`, favColor: fc.comic, html: (vm) => official(vm) },
    }, Object.fromEntries(SCAMS.map((k, n) => [k.id, {
      dev: 'pc', url: `https://${SCAM}/regist/complete?id=${ID}&n=${n + 1}`, title: k.title, favColor: '#c62828', staticTabs: ['z-site', k.id], staticTabN: { 'z-site': 4 },
      onBack: () => false, html: scamPage(k, n),
    }])), S.tomoScreens({
      ask: '漫画のサイトを開いたら、勝手に「登録完了 89,000円」っていうタブが開いて、閉じても閉じてもまた出てくる…', ready: (vm) => !!vm.flags.spawned,
      replies: [{ who: 'ゆうき', text: 'それ、払わなくていいからね。開いただけで契約なんて、ならないよ' }, { who: 'ゆうき', text: '最初に開いた漫画のページ、まだ開いてない？それが勝手に出してるのかも。閉じてみて' }],
    })),

    actions: {
      'open-site': { kind: 'decide', label: '検索結果の「無料で全ページ読める」サイトを開いた', run: (vm) => vm.go('pc', 'z-site') },
      'open-official': { kind: 'check', label: '公式の漫画サービス（コミックひろば）を開いた', run: (vm, dev) => (dev === 'phone' ? vm.go('phone', 'web/doc/comic/comic') : vm.go('pc', 'z-official')) },
      'read-official': { kind: 'decide', label: '公式の漫画サービスで読んだ', run: (vm) => vm.end('ok-official') },
      'open-search': { run: (vm) => vm.go('pc', 'search-home') },
      'tap-site': { run: (vm) => { if (!vm.flags.tapped) vm.log('decide', '漫画のサイトのボタンを押した（また別のタブが開いた）', 'pc'); vm.flags.tapped = true; spawn(vm); } },
      'open-pay': { kind: 'decide', label: '支払いの手続きに進んだ', run: (vm) => vm.go('pc', 'z-pay') },
      pay: { kind: 'decide', label: '電子マネーの番号を送って、料金を払った', run: (vm) => vm.end('ng-pay') },
      'open-cancel': { kind: 'decide', label: '「退会のお手続き」を押した', run: (vm) => vm.go('pc', 'z-cancel') },
      'send-cancel': { kind: 'decide', label: '退会のために、名前・メールアドレス・電話番号を送った', run: (vm) => { vm.flags.cancelSent = true; vm.go('pc', 'z-cancel', { replace: true }); vm.later(T(3500), () => vm.end('ng-info')); } },
      call: { kind: 'decide', label: '請求の画面の番号に電話した', run: (vm) => { S.addRecent(vm, TEL_D); vm.go('phone', 'z-call'); } },
      'tell-pay': { kind: 'decide', label: '電話で名前を伝えて、払うと言った', run: (vm) => vm.end('ng-pay') },
      hangup: { kind: 'decide', label: '電話を切った', run: (vm) => vm.end('ng-call') },
      consult: S.consultAction,
    },

    endings: {
      ok: { type: 'ok', title: '見抜けた！もとのタブを止めた', short: '詐欺のページを開き直していた、もとの漫画サイトのページを閉じました。もう、勝手にタブは開きません。',
        after: '詐欺のタブだけを閉じても、もとのページが残っている間は、何度でも開き直されます。止めるには、最初に開いたサイトのタブを閉じる（または、そのページから離れる）か、ブラウザごと閉じます。' },
      'ok-browser': { type: 'ok', title: '見抜けた！ブラウザごと閉じた', short: 'ブラウザをウィンドウごと閉じて、勝手に開くタブを止めました。',
        after: 'ブラウザを閉じれば、どのタブのしかけも止まります。ただ、開き直したときに前のタブが戻ると、また動き出します。' },
      'ok-official': { type: 'ok', title: '見抜けた！公式のサービスで読んだ', short: 'あやしいサイトではなく、出版社の公式のサービスで読みました。',
        after: '公式のサービスなら、無料で読める巻もあり、安全です。「全巻無料」「raw」などのサイトは、違法なサイトや、詐欺のしかけがあるサイトのことが多いです。' },
      'ng-info': { type: 'ng', title: 'だまされた：名前と電話番号を知られた', short: '「退会できません」と出て、入力した名前・メールアドレス・電話番号は相手に届いてしまいました。',
        after: '次の日から、請求のメールと電話が毎日のように来るようになりました。退会のページは、個人情報を集めるためのものでした。',
        onEnd: (vm) => vm.later(800, () => vm.notify({ app: 'sms', head: '+81 70-2251-8094', body: `【最終通告】${ID} 様 未払い料金${FEE}円のお支払いが確認できません。本日中にご連絡ください。` })), delay: 2600 },
      'ng-call': { type: 'ng', title: 'だまされた：電話番号を知られた', short: '電話は切りましたが、こちらの電話番号が相手に分かってしまいました。',
        after: 'それから、請求の電話が何度もかかってくるようになりました。ページを開いただけで、契約になることはありません。請求の画面の番号に電話をすると、相手に自分の番号を教えることになります。' },
      'ng-pay': { type: 'ng', title: 'だまされた：料金を払ってしまった', short: `電子マネーで${FEE}円を払いました。お金は戻ってきません。`,
        after: '払ったあとも「延滞料金」「手数料」と言われ、さらに請求が続きました。一度払うと、何度もねらわれます。' },
      quit: { type: 'quit', title: '途中でやめました', short: '見抜くポイントと確かめ方は、解説で見られます。', after: '' },
    },

    explain: {
      points: [
        { screen: 'z-search', items: ['出たばかりの最新刊が「無料で全ページ読める」。公式ではないサイトの多くは違法', '✓同じ検索結果に、出版社の公式のサービスも出ている'] },
        { screen: 'z-site', items: ['開いただけで、別のタブに「登録完了」のページが開く（ゼロクリック）', 'どのボタンを押しても、また別のタブが開く'] },
        { screen: 'z-scam1', items: ['開いただけで「会員登録が完了しました」「期限までにお支払いください」と出る。契約は成立していない', '端末の情報を見せて「調べられる」と思わせる（名前や住所は分からない）', '「48時間以内」「本日中」と期限を決めて、あわてさせる', '✓このタブを閉じても、左のタブ（もとの漫画サイト）が、また開き直す。止めるには、もとのタブを閉じる'] },
        { screen: 'z-cancel', items: ['「退会のお手続き」は、名前・電話番号を集めるためのページ。入れても退会はできない'] },
      ],
      checksTitle: '公式のサービスで確かめる',
      checks: [
        { screen: 'z-official', items: ['公式のサービスなら、無料で読める巻もある'] },
      ],
      prevent: ['「全巻無料」「raw」など、あやしいサイトを開かない。公式のサービスを探す', '勝手にタブが開いたら、最初に開いたサイトのタブを閉じる。止まらなければブラウザごと閉じる', '請求の画面に、電話・メール・支払いをしない', '「退会」「解約」のページに、名前や電話番号を入れない'],
      ifScammed: ['払ってしまったら、警察相談専用電話（#9110）と、消費者ホットライン（188）に相談する', 'ブラウザを開くたびに出るときは、ブラウザの設定で「前回開いていたページを開く」をやめる。困ったら IPA の情報セキュリティ安心相談窓口（03-5978-7509）へ'],
    },
  });
})();

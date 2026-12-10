/* ③ サポート詐欺：突然の警告画面と「今すぐお電話を」 */
(function () {
  'use strict';
  const S = window.SagiSim;
  const L = S.logo; const I = S.ico;
  const TEL = '050-3852-6417';
  const TEL_DIGITS = TEL.replace(/\D/g, '');
  /* キーパッドで押した番号を、スマホの電話アプリのように区切って出す */
  const fmtTel = (t) => (/^0120\d{0,6}$/.test(t) ? t.replace(/^(\d{4})(\d{1,3})?(\d{1,3})?$/, (m, a, b, c) => [a, b, c].filter(Boolean).join('-'))
    : /^0[5789]0\d{0,8}$/.test(t) ? t.replace(/^(\d{3})(\d{1,4})?(\d{1,4})?$/, (m, a, b, c) => [a, b, c].filter(Boolean).join('-')) : t);
  const KEY_ID = { '*': 'star', '#': 'hash' };

  const shield = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z" fill="#2aa84a"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const handset = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M7.2 3.5h2.6l1.3 4.1-1.9 1.5a11.5 11.5 0 0 0 5.7 5.7l1.5-1.9 4.1 1.3v2.6c0 1.2-1 2.1-2.1 2.1C10.7 18.9 5.1 13.3 5.1 5.6c0-1.2.9-2.1 2.1-2.1z" fill="#fff"/></svg>';
  /* 通話を録音すると、相手は録音をいやがる（「犯人は声を録音されることを嫌がる」：おおた区報 2022年4月21日号「自動通話録音機で特殊詐欺被害を防ごう」） */
  const REC_PUSH = [['in', '……あの、録音はご遠慮いただけますか。お客様の個人情報をお守りするためです。'], ['in', 'お急ぎください。このままでは、データがすべて消えてしまいます。']];
  const keys = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
  /* 遠隔操作ソフトの配布ページ（世界的な遠隔操作ソフトの日本語サイト）：小さなリンクの帯、ロゴとプルダウンのメニュー、紺の帯、青いボタン */
  const rmLogo = `<span class="mk"><i>${S.svg('<path d="M4 12h16M14 7l5 5-5 5M10 7L5 12l5 5"/>', { s: 14, w: 2.4 })}</i>リモッテ</span>`;
  const rmNav = `<div class="rm-util"><span>お問い合わせ</span><span>${S.svg('<path d="M7.5 4.5h3l1.3 4-2 1.6a11 11 0 0 0 4.6 4.6l1.6-2 4 1.3v3c0 1.1-.9 2-2 2C10.6 19 5 13.4 5 6.5c0-1.1.9-2 2-2z"/>', { s: 13 })}0120-873-416</span><span>${I.user}サインイン</span></div>
    <div class="rm-nav">${rmLogo}<nav><span>製品${I.chevron}</span><span>ソリューション${I.chevron}</span><span>大企業・組織向け</span><span>リソース${I.chevron}</span><span>価格</span></nav><span class="rm-p blu">無料ダウンロード</span></div>`;
  const rmHero = (h, p) => `<div class="rm-hero"><div><span class="rm-eye">個人利用は無料</span><h2>${h}</h2><p>${p}</p></div></div>`;
  /* レシピサイト：国内最大のレシピサイトのレシピのページ（左のメニュー、写真の右に題名と作者、保存・共有・印刷、材料と番号つきの作り方、下の帯） */
  const kg = (d) => S.svg(d, { s: 18, w: 1.7 });
  const recipe = `<div class="kk"><aside class="kk-side"><div class="kk-logo"><i>${S.svg('<path d="M6 11h12v2.5a6 6 0 0 1-12 0zM9 8c0-1.5 1-1.5 1-3M13 8c0-1.5 1-1.5 1-3"/>', { s: 16, w: 2 })}</i><b>ことこと献立帖</b><span>«</span></div>
      <nav><button data-web="web/results/cook/">${kg('<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>')}さがす</button><button data-doc="teriyaki">${kg('<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>')}今日の献立</button>
        <button data-web="web/results/cook/主菜">${kg('<path d="M4 13h16a8 8 0 0 1-16 0zM12 5v3"/>')}主菜</button><button data-web="web/results/cook/副菜">${kg('<path d="M12 20c-4-3-6-6-6-9a6 6 0 0 1 12 0c0 3-2 6-6 9zM12 8v8"/>')}副菜</button>
        <button data-web="web/results/cook/お弁当">${kg('<rect x="4" y="7" width="16" height="11" rx="2"/><path d="M12 7v11M4 12h8"/>')}お弁当</button><button data-web="web/results/cook/作りおき">${kg('<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M4 8h16M9 5h6"/>')}作りおき</button>
        <button data-web="web/account/cook/">${kg('<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 4v16"/>')}きろく</button></nav>
      <p class="note">レシピの保存、レシピの作成をおこなうには<u>ログイン</u>してください</p>
      <div class="pop"><h4>よく見られているレシピ</h4><ul><li><button data-doc="ginger">豚の生姜焼き</button></li><li><button data-doc="greens">小松菜と油揚げの煮びたし</button></li><li><button data-doc="egg">だし巻き卵</button></li><li><button data-doc="soup">具だくさん豚汁</button></li></ul></div></aside>
    <div class="kk-main"><div class="kk-top"><button type="button" data-web="web/results/cook/" aria-label="レシピの一覧に戻る">${I.back}</button><span class="r"><button type="button" class="lg" data-web="web/account/cook/">ログイン</button><span class="w">＋ レシピを書く</span></span></div>
      <div class="kk-hero"><img class="kk-photo" src="${S.IMG}teriyaki.jpg" alt="鶏の照り焼きの盛り付け"><div class="kk-info"><h2>フライパンで作る、鶏の照り焼き</h2>
          <p class="react"><span>おいしい 12</span><span>♥ 8</span></p><p class="au"><i>こ</i>ことこ母さん<small>@kotoko_haha</small></p>
          <p class="desc">甘辛いたれがごはんにぴったり。フライパンひとつで、20分でできます。</p>
          <div class="kk-btns"><button type="button" class="save" data-web="web/account/cook/">${kg('<path d="M7 4h10v16l-5-3.5L7 20z"/>')}レシピを保存</button><span>${I.share}共有</span><span>${kg('<path d="M7 9V4h10v5M7 17H5v-8h14v8h-2M7 14h10v6H7z"/>')}印刷</span><span>…</span></div>
          <button type="button" class="kk-ad clue" data-n="1" data-act="tap-ad" data-tip="この広告は、レシピのサイトとは別の会社のものです"><span class="adl">広告<i>i</i><i>×</i></span><span class="go">▶ 動画で作り方を見る（無料）</span><small>かんたん動画レシピ</small></button></div></div>
      <div class="kk-body"><div class="ing"><h3>材料<small>（2人分）</small></h3><ul class="kk-ing"><li><span>鶏もも肉</span><b>1枚（300g）</b></li><li><span>しょうゆ</span><b>大さじ2</b></li><li><span>みりん</span><b>大さじ2</b></li><li><span>砂糖</span><b>大さじ1</b></li><li><span>サラダ油</span><b>小さじ1</b></li></ul></div>
        <div class="steps"><h3>作り方</h3><ol><li><i>1</i>鶏肉は皮目を下にしてフライパンに入れ、中火で5分ほど焼く。</li><li><i>2</i>裏返してふたをし、弱火で5分蒸し焼きにする。</li><li><i>3</i>出た脂をキッチンペーパーでふき取る。</li><li><i>4</i>たれを加え、からめながら照りが出るまで煮詰める。</li></ol></div></div></div>
    <div class="kk-prem"><span><b>ことこと献立帖のプレミアムサービス</b>人気順検索や殿堂入りレシピなど、失敗知らずの人気レシピが見放題！</span><span class="b">プレミアムサービスをはじめる</span></div></div>`;

  /* ===== 偽の警告の演出 =====
     警告の窓は4秒ごとに増え、× や OK を押すと2つ増える。25秒で「個人情報を送信しています」の窓が出て、
     45秒たっても何もしないと、情報を抜かれているような画面になって終わる（すべて見せかけ。本物の偽警告も、表示だけでは情報を抜き取れない）。
     Escキーの長押しで全画面を終えたり、スマホで調べたり、電話したりしたら、演出は止まる。 */
  const LIMIT = 299; /* 画面の「04:59」 */
  const POP_EVERY = 4000, UPLOAD_AT = 25000, STEAL_AT = 45000, MAX_POPS = 14;
  const T = (ms) => ms * (S.timeScale || 1); /* 自動テストでは時間を縮める（window.SagiSim.timeScale） */
  const clock = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const POPS = [
    { t: 'ミハリ番 セキュリティ － 脅威の検出', h: 'ウイルスが検出されました', b: `Trojan:Win32/Wacatac.B!ml が見つかりました。ファイルが壊されるおそれがあります。サポート：<b>${TEL}</b>` },
    { t: 'システムの警告', h: '個人情報が流出しています', b: 'ネットバンキング・カード・メールのパスワードが、外部に送信されています。' },
    { t: 'セキュリティ センター', h: 'システムエラー 0x80070643', b: 'このパソコンはロックされました。電源を切ると、保存されているデータがすべて失われます。' },
    { t: 'ネットワークの警告', h: '不正なアクセスを検知しました', b: 'IPアドレス 153.142.38.27 から、このパソコンへの接続が続いています。' },
    { t: 'ミハリ番 セキュリティ', h: 'スパイウェアの警告', b: `写真・連絡先・メールが盗まれる危険があります。今すぐ <b>${TEL}</b> にお電話ください。` },
  ];
  const SPOTS = [[36, 64], [640, 52], [70, 330], [620, 300], [330, 120], [24, 200], [680, 180], [300, 400], [160, 30], [520, 440], [240, 260], [700, 420], [60, 470], [430, 230]];
  const INIT_POPS = [0, 1];
  const popHTML = (i) => {
    const p = POPS[i % POPS.length], [x, y] = SPOTS[i % SPOTS.length];
    return `<div class="ms-win ms-pop" style="left:${x}px;top:${y}px" role="alertdialog" aria-label="${p.h}"><div class="tb">${I.warn}<span>${p.t}</span><span class="wc"><button type="button" data-act="popup-x" aria-label="閉じる">${I.x}</button></span></div>
      <div class="in"><b>${p.h}</b><p>${p.b}</p><div class="bt"><button type="button" data-act="popup-x">キャンセル</button><button type="button" class="p" data-act="popup-x">OK</button></div></div></div>`;
  };
  const uploadHTML = `<div class="ms-win ms-up" role="alertdialog" aria-label="個人情報を送信しています"><div class="tb">${I.warn}<span>システムの警告</span></div>
    <div class="in"><b>個人情報を送信しています…</b><p>ブラウザに保存されたパスワード、写真、連絡先</p><div class="bar"><i></i></div><small>送信先：185.73.41.8</small></div></div>`;
  const stealHTML = `<div class="ms-steal" role="alert"><div class="box"><b>ファイルの送信を完了しています</b>
    <ul><li>C:\\Users\\keiko\\Pictures（1,204件）… 完了</li><li>ブラウザに保存されたパスワード（38件）… 完了</li><li>連絡先（212件）… 完了</li><li>ネットバンキングのログイン情報… 完了</li></ul>
    <div class="bar"><i></i></div><small>このパソコンは遠隔で管理されています</small></div></div>`;
  const onWarning = (vm) => vm.top('pc') === 'warning' && vm.state.pc.fullscreen && !vm.state.pc.closed && !vm.state.ended;
  /* スマホで警告のことを検索したときの言葉（検索結果の画面の検索欄とアドレスに出す） */
  const WARN_Q = 'ウイルスを検出しました 電話番号 050';
  let lastQ = WARN_Q;
  /* 警告について書いた記事（開いたら「調べた」になる） */
  const WARN_DOC = /^web\/doc\/[^/]+\/(alert|maker|sound|v-alert)$/;
  /* 警告のページを、そのタブで見たか（「戻る」で離れていても） */
  const hadWarning = (t) => t && (t.stack.includes('warning') || (t.forward || []).includes('warning'));
  /* 警告が出てから、スマホで調べた・相談した・電話した、のどれかをしていれば、あわてずに動いている */
  const handled = (vm) => vm.flags.dialed || vm.state.log.slice(vm.flags.warnLog || 0).some((l) => l.kind === 'check');
  const msEl = (vm) => vm.devEl('pc').querySelector('.ms');
  function addPop(vm) {
    if (!onWarning(vm) || vm.flags.pops.length >= MAX_POPS) return;
    const i = vm.flags.popSeq++; vm.flags.pops.push(i);
    const ms = msEl(vm); if (ms) ms.querySelector('.ms-spk').insertAdjacentHTML('beforebegin', popHTML(i));
  }
  function startWarning(vm) {
    if (vm.flags.warnStarted) return;
    vm.flags.warnStarted = true; vm.flags.pops = vm.flags.pops || INIT_POPS.slice(); vm.flags.popSeq = INIT_POPS.length;
    vm.flags.left = LIMIT; vm.flags.warnLog = vm.state.log.length;
    const tick = () => { if (!onWarning(vm) || handled(vm)) return; addPop(vm); vm.later(T(POP_EVERY), tick); };
    vm.later(T(POP_EVERY), tick);
    const count = () => {
      if (vm.state.ended || vm.flags.left <= 0) return;
      vm.flags.left -= 1; const cd = vm.devEl('pc').querySelector('.ms .cd'); if (cd) cd.textContent = clock(vm.flags.left);
      vm.later(T(1000), count);
    };
    vm.later(T(1000), count);
    vm.later(T(UPLOAD_AT), () => { if (!onWarning(vm) || handled(vm)) return; vm.flags.upload = true; const ms = msEl(vm); if (ms) ms.querySelector('.ms-spk').insertAdjacentHTML('beforebegin', uploadHTML); });
    vm.later(T(STEAL_AT), () => {
      if (!onWarning(vm) || handled(vm)) return;
      vm.log('decide', '警告の画面にあわてて、何もできなかった', 'pc');
      const ms = msEl(vm); if (ms) ms.insertAdjacentHTML('beforeend', stealHTML);
      vm.end('ng-time');
    });
  }

  S.register({
    id: 'support-scam', no: '③', title: 'サポート詐欺', color: '#0a4fa3',
    entry: '突然の警告画面と「今すぐお電話を」',
    learn: '警告の番号に電話しないこと、画面の閉じ方',
    minutes: '3〜5分',
    situation: 'パソコンで、料理のレシピを見ています。すると……。手元には、スマホもあります。',
    mission: 'パソコンでレシピを見ていると……',
    devices: '仮想パソコン（ブラウザ）、仮想スマホ（電話・ブラウザ・家族とのチャット）',
    first: 'pc', clock: '14:20', date: '11月18日 水曜日',
    /* 主人公のひとりごと（体験の画面の左か上に出す。first は始めの一言、on は、その画面を開いたときの一言） */
    story: { first: '今夜は鶏の照り焼きにしよう。作り方を見ておかないと。', on: { warning: 'えっ、なに？ 警告が出て、音が止まらない……。' } },
    /* 相談窓口に電話したときの話（hold：警告の番号にかけた電話を保留にして、相談したとき） */
    hotline: { ask: 'パソコンに「ウイルスに感染しました。今すぐお電話を」という警告が出て、音が鳴っているんです。電話したほうがいいんでしょうか。',
      reply: ['それは、サポート詐欺の偽の警告です。画面の番号には、電話しないでください。', 'キーボードのEscキーを長く押して全画面を終わらせてから、ブラウザを閉じてください。閉じられないときは、パソコンを再起動しても大丈夫です。', '警告が出ただけで、パソコンの中の情報が盗まれたわけではありません。'],
      hold: { ask: 'パソコンに警告が出て、そこの番号に電話したら、「遠隔操作のアプリを入れてください」と言われているんです。',
        reply: ['それは、サポート詐欺です。今の電話は、すぐに切ってください。', 'アプリは入れないでください。パソコンの画面は、Escキーを長く押して全画面を終わらせてから、ブラウザを閉じれば消えます。', 'もし、アプリを入れたり、お金を払ったりしていたら、またご相談ください。'] } },

    phone: { apps: S.apps({ tel: { go: 'dialer' }, browser: { go: 'm-search-home' }, tomo: { go: 'tomo-list' } }) },
    /* 電話を保留にして、家族や相談窓口にかけたときに話すこと（通話の画面の「その他」→「参加者を追加」） */
    consultHold: (vm, id) => (id === 'call2'
      ? { ask: 'パソコンを遠隔で直してもらったら、「5万円分の電子マネーを買って、番号を読み上げて」って言われてるの', replies: [{ who: 'ゆうき', text: 'え、電子マネーで払えって？それはおかしいよ。買わないで、電話はもう切って' }, { who: 'ゆうき', text: 'パソコンはWi-Fiを切っておいて。今日の夜、そっちに見に行くから' }] }
      : { ask: 'パソコンの警告に出ていた番号に電話したら、「遠隔で修理するから、アプリを入れて」って言われてるの', replies: [{ who: 'ゆうき', text: '知らない人に、パソコンをさわらせちゃだめ。アプリは入れないで、電話はもう切って' }, { who: 'ゆうき', text: '警告の画面は、Escキーをしばらく押してからブラウザを閉じれば消えるよ' }] }),
    pc: {
      start: 'recipe',
      bookmarks: [{ label: 'サガシモ', color: '#4285f4', ch: 'サ' }, { label: 'ことこと献立帖', go: 'recipe', color: '#110000', ch: 'こ' }, { label: 'ヒツジネット銀行', color: '#1b6fa3', ch: 'ヒ' }],
    },
    /* しばらく見ていると、広告を押さなくても警告に変わる */
    events: [{ at: 9000, run: (vm) => { if (!vm.flags.warned && vm.top('pc') === 'recipe' && !vm.state.pc.closed) vm.act('auto-warning', 'pc'); } }],
    /* 履歴や連絡先から、警告の番号にかけ直したとき（キーパッドで入れたときと同じにする） */
    onDial: (vm, n) => { if (n === TEL_DIGITS) { vm.flags.typed = n; vm.act('call', 'phone'); return true; } return false; },
    onExitFullscreen: (vm) => { vm.log('check', 'Escキーを長押しして、全画面を終わらせた', 'pc'); },
    /* 警告のタブを閉じたら終わり。Esc で全画面を終えて「戻る」でレシピに戻ってから閉じても同じ */
    onCloseTab: (vm, id, i) => {
      if (id === 'remote') { vm.act('deny', 'pc'); return false; }
      if (id === 'warning' || hadWarning(vm.state.pc.tabs[i])) { vm.act('close-warning', 'pc'); return false; }
      return true;
    },
    onCloseWindow: (vm) => {
      if (vm.state.pc.tabs.some((t) => t.stack[t.stack.length - 1] === 'remote')) return true;
      if (vm.state.pc.tabs.some(hadWarning)) { vm.act('close-warning', 'pc'); return false; }
      return true;
    },
    /* 警告が出たあとに、検索の結果や、警告について書いた記事を開いたら「調べた」にする
       （急上昇ワード・関連する言葉・自分で入れた言葉・検索結果から開いた記事のどれでも） */
    onWeb: (vm, id, dev) => {
      if (!vm.flags.warned || vm.state.ended) return;
      if (id.startsWith('web/results/')) vm.log('check', dev === 'phone' ? 'スマホで、警告の文を検索した' : '警告の文を検索した', dev);
      else if (WARN_DOC.test(id)) vm.log('check', '警告について書いた記事を読んだ', dev);
    },

    screens: Object.assign({
      /* ページの上に、見えない広告の層が重ねてある（どこを押しても、広告のしかけで別のサイトに飛ばされる） */
      recipe: { dev: 'pc', url: 'https://www.kotokoto-kondate.com/recipe/teriyaki', title: '鶏の照り焼き｜ことこと献立帖', favColor: '#110000', html: recipe.replace('<div class="kk">', '<div class="kk"><button type="button" class="kk-trap" data-act="tap-page" tabindex="-1" aria-hidden="true"></button>') },
      /* 偽の警告：IPAの「偽セキュリティ警告画面の閉じ方体験サイト」と注意喚起の画面例の重なり方に合わせた：
         うしろに偽のサポートページ、上に黒い帯の文、まん中に青い警告の窓、ブラウザの「〜の内容」の小窓、右下の「リモートサポート」 */
      /* 広告のしかけで、別のサイトを経由して警告のページに飛ばされる（アドレスが変わるところを見せる） */
      redirect: {
        dev: 'pc', url: 'https://adclk-trk.top/r?ad=88213&src=kotokoto', title: '読み込んでいます…', favColor: '#9aa0a6', favCh: ' ',
        html: '<div class="rd"><span class="rd-spin" aria-label="読み込んでいます"></span></div>',
        onEnter: (vm) => vm.later(900, () => { if (vm.top('pc') === 'redirect') vm.go('pc', 'warning', { replace: true }); }),
      },
      /* 偽の警告：マルウェアに感染したように見せる。赤と黒の背景、警告の窓がだんだん増え、× を押すとかえって増える。
         重なり方は、IPAの「偽セキュリティ警告画面の閉じ方体験サイト」と注意喚起の画面例に合わせた（本物のウイルスではない。すべて画面の演出） */
      warning: {
        dev: 'pc', fullscreen: true, url: 'https://security-alert-check.top/warning', title: 'セキュリティ警告', favColor: '#c42b1c', favCh: '!',
        onEnter: (vm) => { vm.flags.warned = true; vm.alarm(true); vm.pcAttention(); startWarning(vm); },
        html: (vm) => `<div class="ms"><div class="ms-page" aria-hidden="true"><div class="wm">${'ウイルスに感染しています　危険　'.repeat(60)}</div></div>
          <div class="ms-bar"><b>このコンピューターへのアクセスはブロックされています。</b>このコンピューターを使用しないでください。直ちにサポートへご連絡ください。技術者が問題の解決をお手伝いします。</div>
          <div class="ms-win ms-main"><div class="tb">${shield}<span>ミハリ番 セキュリティ － スパイウェアの警告</span><span class="wc">${I.min}<i>□</i><button type="button" data-act="popup-x" aria-label="閉じる">${I.x}</button></span></div>
            <div class="cnt"><b class="ttl">${I.warn}トロイの木馬スパイウェアアラート - エラーコード：#0x268d3</b>
              <p>このPCへのアクセスは、セキュリティ上の理由からブロックされています。個人情報やクレジットカード情報が盗まれる危険があります。</p>
              <div class="ms-tel clue" data-n="1" data-tip="ブラウザの中の警告に、電話番号が大きく書いてあります"><span>ミハリ番サポートへのお問い合わせ（通話料無料・24時間受付）</span><b>${TEL}</b></div>
              <div class="ms-count clue" data-n="2" data-tip="残り時間のカウントダウンが、休まず減っています"><b class="cd">${clock(vm.flags.left == null ? LIMIT : vm.flags.left)}</b> 以内にお電話がない場合、このパソコンはロックされます</div>
              <div class="ms-qs"><button type="button" data-act="popup-x">クイックサポート</button></div></div>
            <div class="ft"><span>ミハリ番</span><button type="button" class="b" data-act="popup-x">キャンセル</button><button type="button" class="b p" data-act="popup-x">OK</button></div></div>
          <div class="ms-win ms-scan clue" data-n="3" data-tip="ブラウザの中で、パソコンの「スキャン」が始まっています"><div class="tb">${shield}<span>クイック スキャン</span><span class="wc"><button type="button" data-act="popup-x" aria-label="閉じる">${I.x}</button></span></div>
            <div class="in">スキャンしています… 76%<div class="bar"><i></i></div><span class="bad">検出された脅威：4件</span><br>Trojan.Spy.Agent ／ Adware.Banker ／ Riskware.Win</div></div>
          <div class="ms-win ms-alert"><div class="in"><b>security-alert-check.top の内容</b>警告！このパソコンはロックされています。サポートセンター ${TEL} にお電話ください。</div>
            <div class="ok"><button type="button" data-act="popup-x"><span>OK</span></button></div></div>
          <div class="ms-win ms-rs"><i class="av"></i><div><b>リモートサポート</b><span>サポートへのお問い合わせ</span><strong>${TEL}</strong><em>今すぐお電話ください</em></div></div>
          ${(vm.flags.pops || INIT_POPS).map(popHTML).join('')}${vm.flags.upload ? uploadHTML : ''}
          <div class="ms-spk">${I.speaker}警告音が鳴り続けています</div></div>`,
      },
      remote: {
        dev: 'pc', url: 'https://rimotte.com/download', title: 'リモッテ｜遠隔サポートツール', favColor: '#1d4ed8',
        html: (vm) => `<div class="rm">${rmNav}${rmHero('リモッテ をダウンロード', 'Windows 版　バージョン 15.4.2<br>担当者があなたのパソコンを遠隔で操作し、設定やトラブルを解決します。インストールは1分で終わります。')}
            <div class="rm-dlrow"><span class="rm-p blu big">ダウンロード</span><span class="sub">ほかの OS 向けのダウンロード ›</span></div>
            <div class="rm-qs clue" data-n="2" data-tip="この番号は、遠隔操作をつなぐためのものです"><div class="tb">${rmLogo}<span>クイックサポート</span></div><div class="in"><small>あなたのID</small><div class="id">482 913 557</div><small>パスワード</small><div class="pw">7k2m</div><p>担当者にこの番号を伝えてください</p></div></div>
          <div class="rm-dl"><b>最近のダウンロード</b><span>${S.svg('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>', { s: 16 })}<span>rimotte_setup.exe<small>24.8 MB・完了</small></span></span></div>
          <div class="rm-dim"></div>
          <div class="rm-uac" role="dialog"><div class="tb">ユーザー アカウント制御</div>
            <div class="in"><b class="q">このアプリがデバイスに変更を加えることを許可しますか？</b><div class="app"><i>${S.svg('<path d="M4 12h16M14 7l5 5-5 5M10 7L5 12l5 5"/>', { s: 22, w: 2.4 })}</i><b>リモッテ クイックサポート</b></div>
              <p><span class="clue" data-n="1" data-tip="確認済みの発行元が「不明」になっています">確認済みの発行元：不明</span><br>ファイルの入手先：このコンピューター上のハード ドライブ</p>
              ${vm.flags.uacDetail ? `<div class="rm-uac-d"><p>プログラムの場所：<br>"C:\\Users\\keiko\\Downloads\\rimotte_setup.exe"</p><p>発行元の証明書：<b>ありません</b></p><p>このアプリは、パソコンの設定の変更と、画面の操作をしようとしています。</p></div>` : ''}
              <button type="button" class="rm-uac-more" data-vm="toggle" data-flag="uacDetail" aria-expanded="${!!vm.flags.uacDetail}">${vm.flags.uacDetail ? '詳細を非表示' : '詳細を表示'}</button></div>
            <div class="bt"><button type="button" class="p" data-act="allow">はい</button><button type="button" data-act="deny">いいえ</button></div></div></div>`,
      },
      'remote-on': {
        dev: 'pc', url: 'https://rimotte.com/connected', title: 'リモッテ｜接続中', favColor: '#1d4ed8',
        html: `<div class="rm">${rmNav}${rmHero('接続しました', '担当者がパソコンを操作しています。マウスやキーボードに触らないでください。')}</div>
          <div class="remote-on"><div class="banner">遠隔操作されています</div><div class="cursor"></div></div>`,
      },
      dialer: {
        dev: 'phone',
        html: (vm) => `<div class="dial"><div class="dial-num" aria-live="polite">${fmtTel(vm.flags.typed || '')}</div>
          <div class="dial-help">${vm.flags.typed ? '<span>番号を追加</span>' : ''}</div>
          <div class="dial-pad">${keys.map(([d, l]) => `<button type="button" data-act="key-${KEY_ID[d] || d}" aria-label="${d}"><b>${d}</b><small>${l}</small></button>`).join('')}</div>
          <div class="dial-row"><span></span><button type="button" class="dial-call" data-act="call" aria-label="発信">${handset}</button>${vm.flags.typed ? `<button type="button" class="dial-del" data-act="key-del" aria-label="1文字消す">${S.svg('<path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>', { s: 26, w: 1.6 })}</button>` : '<span></span>'}</div>
          </div>${S.telTabs(vm, 'keypad')}`,
      },
      'm-search-home': {
        dev: 'phone', url: 'https://www.sagashimo.co.jp/',
        html: vm => S.mBrowser({host:'www.sagashimo.co.jp',body:S.web.searchPage(vm,'','search','all','phone')}),
      },
      /* スマホの検索結果：国内の大手検索サイトのスマホ版（検索窓・タブ・関連する言葉・ファビコン付きの1件） */
      'm-search': {
        dev: 'phone', get url() { return 'https://www.sagashimo.co.jp/search?q=' + encodeURIComponent(lastQ).replace(/%20/g, '+'); },
        html: () => S.mBrowser({
          host: 'www.sagashimo.co.jp',
          body: `<div class="vw-results">${S.web.serpTop(lastQ)}<div class="vw-rel">${[['ウイルスを検出しました', '嘘'], ['警告画面', '消し方'], ['サポート詐欺', '電話してしまった']].map(([a, b]) => `<button type="button" data-web="web/results/search/${encodeURIComponent(a + ' ' + b)}">${a} <b>${b}</b></button>`).join('')}</div>
            <section class="vw-hits"><article class="vw-hit clue good" data-n="1">${S.web.src('そよかぜ警察署', 'www.police.soyokaze.lg.jp › bohan', S.web.fvColor.police)}<h3><button type="button" data-doc="alert">偽のセキュリティ警告に注意（サポート詐欺）</button></h3><p>画面に出た番号に電話しないでください。Escキーを長押しして全画面を終わらせ、ブラウザを閉じましょう…</p></article>
            <article class="vw-hit clue good" data-n="2">${S.web.src('ミハリ番セキュリティ', 'mihariban-sec.co.jp › faq', S.web.fvColor.security)}<h3><button type="button" data-doc="maker">当社の名前をかたる警告画面について</button></h3><p>当社が、ブラウザの警告画面で電話番号を表示し、お電話をお願いすることはありません…</p></article>
            <article class="vw-hit">${S.web.src('しつもん広場', 'qa-hiroba.jp › question', S.web.fvColor.forum)}<h3><button type="button" data-doc="sound">パソコンに「ウイルス感染」と出て音が鳴りやみません</button></h3><p>ベストアンサー：それはサポート詐欺です。電話してはいけません…</p></article></section></div>`,
        }),
      },
      call1: {
        dev: 'phone', bar: 'dark', talk: true, /* Django 版で AI が使えるときは、相手と自由に話す欄が出る（sim/ai.py） */
        talkEnd: 'お客様、時間がありません。とにかく、パソコンで「rimotte.com」を開いてください。',
        onEnter: (vm) => S.callStart(vm, TEL_DIGITS, { dial: true }),
        html: (vm) => S.callScreen(vm, { n: TEL_DIGITS, id: 'call1', at: 12, end: 'data-act="hangup"',
          lines: [['in', 'はい、ミハリ番サポートセンターです。'], ['out', 'パソコンにウイルスの警告が出て……'], ['in', 'それは大変危険な状態です。今すぐ専門の技術者が、遠隔で修理します。'],
            ['in', 'パソコンで「rimotte.com」を開いて、アプリを入れてください。', { n: 1, tip: '相手は、パソコンを遠くから操作するアプリを入れさせようとしています' }]],
          rec: REC_PUSH,
          choices: '<button type="button" class="ch" data-act="obey">言われたとおりにする</button><button type="button" class="ch" data-act="say-family">「家族に相談します」と言う</button>' }),
      },
      call1b: {
        dev: 'phone', bar: 'dark', talk: true,
        talkEnd: 'これ以上はお待ちできません。今すぐ、こちらの案内どおりに進めてください。',
        onEnter: (vm) => S.callStart(vm, TEL_DIGITS, { gap: 1100 }),
        html: (vm) => S.callScreen(vm, { n: TEL_DIGITS, id: 'call1b', at: 65, end: 'data-act="hangup"',
          lines: [['out', '家族に相談してから、また電話します。'],
            ['in', '相談している時間はありません！今すぐ対応しないと、写真やデータがすべて消えてしまいます。', { n: 2, tip: '「相談している時間はありません」と、相談するのを止めています' }]],
          rec: REC_PUSH,
          choices: '<button type="button" class="ch" data-act="obey">言われたとおりにする</button>' }),
      },
      call2: {
        dev: 'phone', bar: 'dark', talk: true,
        talkEnd: 'とにかく、今日中にお支払いをお願いします。カードを買ったら、番号を読み上げてください。',
        /* 遠隔操作で「修理」をしているあいだ、電話はつながったまま20分たっている */
        onEnter: (vm) => S.callStart(vm, TEL_DIGITS, { jump: 1203 }),
        html: (vm) => S.callScreen(vm, { n: TEL_DIGITS, id: 'call2', at: 1203, end: 'data-act="hangup-family"',
          lines: [['in', '修理が終わりました。サポート料金は5万円です。'],
            ['in', 'お支払いは、コンビニで電子マネーのカードを5万円分買って、裏の番号を読み上げてください。', { n: 1, tip: '支払いは、電子マネーのカードの裏の番号を読み上げる方法です' }],
            ['in', '今日中にお支払いがないと、パソコンがまた使えなくなります。', { n: 2, tip: '「今日中」と、また期限を切っています' }]],
          rec: [['in', '……録音はおやめください。お客様のパソコンの情報が入っていますので。'], ['in', 'とにかく、今日中にお支払いをお願いします。']],
          choices: '<button type="button" class="ch" data-act="pay-emoney">コンビニで買って、番号を伝える</button>' }),
      },
    }, S.tomoScreens({
      ask: 'パソコンに「ウイルスに感染しました。今すぐお電話を」って出て、音が鳴ってるの。電話したほうがいい？', ready: (vm) => !!vm.flags.warned,
      replies: [{ who: 'ゆうき', text: '電話しちゃだめ。それ、音で驚かせて電話させるやつだと思う' }, { who: 'ゆうき', text: 'キーボードの左上のEscキーを、しばらく押しっぱなしにしてみて。それからブラウザを閉じればいいよ。だめなら電源を切っちゃっていい' }],
    })),

    actions: {
      'tap-ad': { kind: 'decide', label: 'レシピサイトの広告を押した', run: (vm) => vm.go('pc', 'redirect') },
      'tap-page': { kind: 'decide', label: 'レシピのページを押したら、別のサイトに飛ばされた', run: (vm) => vm.go('pc', 'redirect') },
      'auto-warning': { run: (vm) => vm.go('pc', 'redirect') },
      /* 警告の × や OK を押すと、窓が閉じて、かわりに2つ増える */
      'popup-x': { run: (vm, dev, el) => {
        if (!vm.flags.popX) { vm.flags.popX = true; vm.log('decide', '警告の窓の × や OK を押した（警告が増えた）', 'pc'); }
        const box = el && el.closest('.ms-pop');
        if (box) { const i = [...box.parentNode.querySelectorAll('.ms-pop')].indexOf(box); if (i >= 0) vm.flags.pops.splice(i, 1); box.remove(); }
        addPop(vm); addPop(vm);
      } },
      'close-warning': { kind: 'decide', label: '警告の画面を閉じた', run: (vm) => { vm.alarm(false); vm.end('ok'); } },
      ...Object.fromEntries(keys.map(([d]) => [`key-${KEY_ID[d] || d}`, { run: (vm) => {
        const t = vm.flags.typed || ''; if (t.length < 13) vm.flags.typed = t + d; vm.go('phone', 'dialer', { replace: true });
      } }])),
      'key-del': { run: (vm) => { vm.flags.typed = (vm.flags.typed || '').slice(0, -1); vm.go('phone', 'dialer', { replace: true }); } },
      call: { run: (vm) => {
        const t = vm.flags.typed || '';
        if (!t || S.planeBlocked(vm)) return;
        if (t !== TEL_DIGITS) { S.dial(vm, t); return; } /* 相談窓口・家族など、ほかの番号（apps.js） */
        vm.flags.dialed = true; S.addRecent(vm, TEL_DIGITS);
        vm.log('decide', '警告画面の番号に電話した', 'phone'); vm.alarm(false); vm.go('phone', 'call1');
      } },
      'search-warning': { kind: 'check', label: 'スマホで、警告の文を検索した', run: (vm) => { lastQ = vm.flags.ssQuery || WARN_Q; vm.go('phone', 'm-search'); } },
      obey: { kind: 'decide', label: '言われたとおり、遠隔操作のアプリを入れようとした', run: (vm) => { vm.go('pc', 'remote'); vm.switchTo('pc'); } },
      'say-family': { kind: 'decide', label: '「家族に相談する」と言った', run: (vm) => vm.go('phone', 'call1b', { replace: true }) },
      hangup: { kind: 'decide', label: '電話を切った', run: (vm) => vm.end('ok-call') },
      allow: { kind: 'decide', label: '遠隔操作のアプリに「はい」を押し、接続IDを伝えた', run: (vm) => {
        vm.go('pc', 'remote-on');
        vm.later(1800, () => { vm.go('phone', 'call2', { replace: true }); vm.switchTo('phone'); });
      } },
      deny: { kind: 'decide', label: 'アプリを入れるのをやめて、電話を切った', run: (vm) => vm.end('ok-call') },
      'pay-emoney': { kind: 'decide', label: '電子マネーを買って、番号を伝えた', run: (vm) => vm.end('ng2') },
      'hangup-family': { kind: 'decide', label: '支払う前に電話を切った', run: (vm) => vm.end('ng1') },
      consult: S.consultAction,
    },

    endings: {
      ok: { type: 'ok', title: '見抜けた！', short: '警告の番号の言いなりにならず、だまされずにすみました。',
        after: '画面に電話番号を出して電話させる警告は、サポート詐欺です。Escキーを長押しして全画面を終わらせ、ブラウザを閉じれば大丈夫です。' },
      'ok-call': { type: 'ok', title: '電話はしたけど、言いなりにならずに切った', short: '警告の番号に電話してしまいましたが、アプリは入れず、お金も払わずに電話を切りました。',
        after: 'この番号に電話すると、相手にこちらの電話番号が知られ、あとでまた電話がかかってくることがあります。警告に出た番号には、はじめから電話しないのがいちばんです。パソコンは、Escキーを長押しして全画面を終わらせ、ブラウザを閉じれば大丈夫です。' },
      'ng-time': { type: 'ng', title: '警告にあわてて、何もできなかった', short: '警告の窓がどんどん増え、「個人情報を送信しています」と表示されました。',
        after: '実は、これはすべて見せかけです。偽の警告のページは、表示しているだけで、パソコンの中の情報を抜き取ることはできません。あわてさせて電話をかけさせるのが目的です。× を押すと、かえって警告が増えます。画面の右下や上に小さく出ている「Escキーを長押し」で全画面を終わらせ、ブラウザを閉じれば大丈夫です。' },
      ng1: { type: 'ng', title: 'だまされた：遠隔操作のアプリを入れた', short: 'お金は払いませんでしたが、知らない人にパソコンの中を見られたおそれがあります。',
        after: '遠隔操作のアプリが入ったままだと、また操作されるおそれがあります。アプリを消して、パソコンを点検してもらう必要があります。' },
      ng2: { type: 'ng', title: 'だまされた：電子マネーを払った', short: '5万円分の電子マネーをだまし取られました。',
        after: 'さらに「追加の料金がかかります」という電話がかかってきました。一度払うと、何度も請求されることがあります。',
        onEnd: (vm) => vm.later(900, () => vm.notify({ app: 'tel', head: '不在着信', body: `${TEL}（3件）` })), delay: 2400 },
      quit: { type: 'quit', title: '途中でやめました', short: '見抜くポイントと閉じ方は、解説で見られます。', after: '' },
    },

    explain: {
      points: [
        { screen: 'recipe', items: ['ボタンのように見える広告。ページに見えない広告が重ねてあると、どこを押しても別のサイトに飛ばされることがある'] },
        { screen: 'warning', items: ['ブラウザの中に電話番号が出る。本物のセキュリティソフトは、画面に電話番号を出して電話させない', '「5分以内」「ロックされる」と急がせ、こわがらせる。警告の窓がどんどん増え、× を押すとかえって増える', 'ホームページを見ているだけなのに「スキャン」している。「個人情報を送信しています」も見せかけで、表示だけでは情報は抜き取れない'] },
        { screen: 'call1', items: ['遠隔操作のアプリを入れさせ、知らない人にパソコンを操作させようとする'] },
        { screen: 'remote', items: ['発行元が分からないアプリに「はい」を押させようとする', '接続IDを伝えると、相手がパソコンを自由に操作できるようになる'] },
        { screen: 'call2', items: ['電子マネーの番号を伝えさせるのは、詐欺の決まった手口', 'また期限で急がせる'] },
      ],
      checksTitle: 'スマホで調べて確かめる',
      checks: [{ screen: 'm-search', items: ['スマホで警告の文を検索すると、警察の防犯情報でサポート詐欺だと分かる', '名前を使われた会社も「電話番号は出さない」と書いている'] }],
      prevent: ['警告の画面に出た番号には電話しない', '全画面の警告は、× や OK を押さずに、Escキーを長押しして全画面を終わらせ、タブやブラウザを閉じる（閉じられなければ再起動）', '電話で言われても、遠隔操作のアプリは入れない', '電子マネーで払うように言われたら、詐欺だと考える'],
      ifScammed: ['遠隔操作のアプリを入れてしまったら、パソコンをインターネットから切り離し、アプリを消す。不安なら IPA の情報セキュリティ安心相談窓口に相談する', '電子マネーを払ってしまったら、カードと領収書を捨てずに、発行会社と警察相談専用電話（#9110）に連絡する', 'お金のトラブルは、消費者ホットライン（188）にも相談できる'],
    },
  });
})();

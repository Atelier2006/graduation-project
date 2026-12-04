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
  const callTop = (t) => `<div class="call-head"><div class="num">${TEL}</div><div class="st">${t}</div></div>`;
  const endBtn = (act, label) => `<button type="button" class="end" data-act="${act}"><i>${handset}</i><span>${label}</span></button>`;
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
          <button type="button" class="kk-ad clue" data-n="1" data-act="tap-ad" data-tip="広告を押すと、別のサイトに移ることがあるよ"><span class="adl">広告<i>i</i><i>×</i></span><span class="go">▶ 動画で作り方を見る（無料）</span><small>かんたん動画レシピ</small></button></div></div>
      <div class="kk-body"><div class="ing"><h3>材料<small>（2人分）</small></h3><ul class="kk-ing"><li><span>鶏もも肉</span><b>1枚（300g）</b></li><li><span>しょうゆ</span><b>大さじ2</b></li><li><span>みりん</span><b>大さじ2</b></li><li><span>砂糖</span><b>大さじ1</b></li><li><span>サラダ油</span><b>小さじ1</b></li></ul></div>
        <div class="steps"><h3>作り方</h3><ol><li><i>1</i>鶏肉は皮目を下にしてフライパンに入れ、中火で5分ほど焼く。</li><li><i>2</i>裏返してふたをし、弱火で5分蒸し焼きにする。</li><li><i>3</i>出た脂をキッチンペーパーでふき取る。</li><li><i>4</i>たれを加え、からめながら照りが出るまで煮詰める。</li></ol></div></div></div>
    <div class="kk-prem"><span><b>ことこと献立帖のプレミアムサービス</b>人気順検索や殿堂入りレシピなど、失敗知らずの人気レシピが見放題！</span><span class="b">プレミアムサービスをはじめる</span></div></div>`;

  S.register({
    id: 'support-scam', no: '③', title: 'サポート詐欺', color: '#0a4fa3',
    entry: '突然の警告画面と「今すぐお電話を」',
    learn: '警告の番号に電話しないこと、画面の閉じ方',
    minutes: '3〜5分',
    situation: 'パソコンで、料理のレシピを見ています。すると……。何が起きても、あわてずに対応してみましょう。',
    mission: 'パソコンでレシピを見ていると……',
    devices: '仮想パソコン（ブラウザ）、仮想スマホ（電話・ブラウザ・家族とのチャット）',
    first: 'pc', clock: '14:20', date: '11月18日 水曜日',

    phone: { apps: S.apps({ tel: { go: 'dialer' }, browser: { go: 'm-search-home' }, tomo: { go: 'tomo' } }) },
    pc: {
      start: 'recipe',
      bookmarks: [{ label: 'サガシモ', color: '#4285f4', ch: 'サ' }, { label: 'ことこと献立帖', go: 'recipe', color: '#110000', ch: 'こ' }, { label: 'ヒツジネット銀行', color: '#1b6fa3', ch: 'ヒ' }],
    },
    /* しばらく見ていると、広告を押さなくても警告に変わる */
    events: [{ at: 9000, run: (vm) => { if (!vm.flags.warned && vm.top('pc') === 'recipe' && !vm.state.pc.closed) vm.act('auto-warning', 'pc'); } }],
    onExitFullscreen: (vm) => { vm.log('check', 'Escキーを長押しして、全画面を終わらせた', 'pc'); vm.toast('全画面が終わりました。タブの × で、この画面を閉じられます。'); },
    onCloseTab: (vm, id) => {
      if (id === 'warning') { vm.act('close-warning', 'pc'); return false; }
      if (id === 'remote') { vm.act('deny', 'pc'); return false; }
      return true;
    },

    screens: Object.assign({
      recipe: { dev: 'pc', url: 'https://www.kotokoto-kondate.com/recipe/teriyaki', title: '鶏の照り焼き｜ことこと献立帖', favColor: '#110000', html: recipe },
      /* 偽の警告：IPAの「偽セキュリティ警告画面の閉じ方体験サイト」と注意喚起の画面例の重なり方に合わせた：
         うしろに偽のサポートページ、上に黒い帯の文、まん中に青い警告の窓、ブラウザの「〜の内容」の小窓、右下の「リモートサポート」 */
      warning: {
        dev: 'pc', fullscreen: true, url: 'https://security-alert-check.top/warning', title: 'セキュリティ警告', favColor: '#c42b1c', favCh: '!',
        onEnter: (vm) => { vm.flags.warned = true; vm.alarm(true); vm.pcAttention(); },
        html: `<div class="ms"><div class="ms-page"><div class="hd">${shield}<b>ミハリ番セキュリティ</b><span>サポート</span><span>製品</span><span>ダウンロード</span></div>
            <div class="bd"><div><h3>ミハリ番 セキュリティ センター</h3><p>お使いのパソコンを守るための情報をお届けします。</p></div>
              <ul><li><b>質問がありますか？</b><u>ヘルプを取得する</u></li><li><b>誰が私を守ってくれるの？</b><u>サプライヤーの管理</u></li><li><b>プライバシー</b><u>プライバシーに関する声明</u></li></ul></div></div>
          <div class="ms-bar"><b>このコンピューターへのアクセスはブロックされています。</b>このコンピューターを使用しないでください。直ちにサポートへご連絡ください。技術者が問題の解決をお手伝いします。</div>
          <div class="ms-win ms-main"><div class="tb">${shield}<span>ミハリ番 セキュリティ － スパイウェアの警告</span><span class="wc">${I.min}<i>□</i>${I.x}</span></div>
            <div class="cnt"><b class="ttl">${I.warn}トロイの木馬スパイウェアアラート - エラーコード：#0x268d3</b>
              <p>このPCへのアクセスは、セキュリティ上の理由からブロックされています。個人情報やクレジットカード情報が盗まれる危険があります。</p>
              <div class="ms-tel clue" data-n="1" data-tip="本物のセキュリティソフトが、ブラウザに電話番号を出すかな？"><span>ミハリ番サポートへのお問い合わせ（通話料無料・24時間受付）</span><b>${TEL}</b></div>
              <div class="ms-count clue" data-n="2" data-tip="時間で急がせて、こわがらせていないかな？">04:59 以内にお電話がない場合、このパソコンはロックされます</div>
              <div class="ms-qs"><span>クイックサポート</span></div></div>
            <div class="ft"><span>ミハリ番</span><span class="b">キャンセル</span><span class="b p">OK</span></div></div>
          <div class="ms-win ms-scan clue" data-n="3" data-tip="ホームページを見ているだけで、パソコンの中を調べられるかな？"><div class="tb">${shield}<span>クイック スキャン</span><span class="wc">${I.x}</span></div>
            <div class="in">スキャンしています… 76%<div class="bar"><i></i></div><span class="bad">検出された脅威：4件</span><br>Trojan.Spy.Agent ／ Adware.Banker ／ Riskware.Win</div></div>
          <div class="ms-win ms-alert"><div class="in"><b>security-alert-check.top の内容</b>警告！このパソコンはロックされています。サポートセンター ${TEL} にお電話ください。</div>
            <div class="ok"><button type="button" data-act="alert-ok"><span>OK</span></button></div></div>
          <div class="ms-win ms-rs"><i class="av"></i><div><b>リモートサポート</b><span>サポートへのお問い合わせ</span><strong>${TEL}</strong><em>今すぐお電話ください</em></div></div>
          <div class="ms-spk">${I.speaker}警告音が鳴り続けています</div></div>`,
      },
      remote: {
        dev: 'pc', url: 'https://rimotte.com/download', title: 'リモッテ｜遠隔サポートツール', favColor: '#1d4ed8',
        html: `<div class="rm">${rmNav}${rmHero('リモッテ をダウンロード', 'Windows 版　バージョン 15.4.2<br>担当者があなたのパソコンを遠隔で操作し、設定やトラブルを解決します。インストールは1分で終わります。')}
            <div class="rm-dlrow"><span class="rm-p blu big">ダウンロード</span><span class="sub">ほかの OS 向けのダウンロード ›</span></div>
            <div class="rm-qs clue" data-n="2" data-tip="この番号を伝えると、どうなるかな？"><div class="tb">${rmLogo}<span>クイックサポート</span></div><div class="in"><small>あなたのID</small><div class="id">482 913 557</div><small>パスワード</small><div class="pw">7k2m</div><p>担当者にこの番号を伝えてください</p></div></div>
          <div class="rm-dl"><b>最近のダウンロード</b><span>${S.svg('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>', { s: 16 })}<span>rimotte_setup.exe<small>24.8 MB・完了</small></span></span></div>
          <div class="rm-dim"></div>
          <div class="rm-uac" role="dialog"><div class="tb">ユーザー アカウント制御</div>
            <div class="in"><b class="q">このアプリがデバイスに変更を加えることを許可しますか？</b><div class="app"><i>${S.svg('<path d="M4 12h16M14 7l5 5-5 5M10 7L5 12l5 5"/>', { s: 22, w: 2.4 })}</i><b>リモッテ クイックサポート</b></div>
              <p><span class="clue" data-n="1" data-tip="どこの会社のアプリか、分かるかな？">確認済みの発行元：不明</span><br>ファイルの入手先：このコンピューター上のハード ドライブ</p><u>詳細を表示</u></div>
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
          <div class="dial-tabs"><span>よく使う項目</span><span>履歴</span><span>連絡先</span><span class="on">キーパッド</span><span>留守番電話</span></div></div>`,
      },
      'm-search-home': {
        dev: 'phone', url: 'https://www.sagashimo.co.jp/',
        html: vm => S.mBrowser({host:'www.sagashimo.co.jp',body:S.web.searchPage(vm,'','search','all','phone')}),
      },
      /* スマホの検索結果：国内の大手検索サイトのスマホ版（検索窓・タブ・関連する言葉・ファビコン付きの1件） */
      'm-search': {
        dev: 'phone', url: 'https://www.sagashimo.co.jp/search?q=ウイルスを検出しました+電話番号+050',
        html: S.mBrowser({
          host: 'www.sagashimo.co.jp',
          body: `<div class="vw-results">${S.web.serpTop('ウイルスを検出しました 電話番号 050')}<div class="vw-rel"><span>ウイルスを検出しました <b>嘘</b></span><span>警告画面 <b>消し方</b></span><span>サポート詐欺 <b>電話してしまった</b></span></div>
            <section class="vw-hits"><article class="vw-hit clue good" data-n="1">${S.web.src('そよかぜ警察署', 'www.police.soyokaze.lg.jp › bohan', S.web.fvColor.police)}<h3><button type="button" data-doc="alert">偽のセキュリティ警告に注意（サポート詐欺）</button></h3><p>画面に出た番号に電話しないでください。Escキーを長押しして全画面を終わらせ、ブラウザを閉じましょう…</p></article>
            <article class="vw-hit clue good" data-n="2">${S.web.src('ミハリ番セキュリティ', 'mihariban-sec.co.jp › faq', S.web.fvColor.security)}<h3><button type="button" data-doc="maker">当社の名前をかたる警告画面について</button></h3><p>当社が、ブラウザの警告画面で電話番号を表示し、お電話をお願いすることはありません…</p></article>
            <article class="vw-hit">${S.web.src('しつもん広場', 'qa-hiroba.jp › question', S.web.fvColor.forum)}<h3><button type="button" data-doc="sound">パソコンに「ウイルス感染」と出て音が鳴りやみません</button></h3><p>ベストアンサー：それはサポート詐欺です。電話してはいけません…</p></article></section></div>`,
        }),
      },
      call1: {
        dev: 'phone', bar: 'dark', talk: true, /* Django 版で AI が使えるときは、相手と自由に話す欄が出る（sim/ai.py） */
        onEnter: (vm) => vm.seq('phone', 1300),
        html: `<div class="call">${callTop('00:12')}<div class="call-log">
            <p class="cl-in seq">はい、ミハリ番サポートセンターです。</p>
            <p class="cl-out seq">パソコンにウイルスの警告が出て……</p>
            <p class="cl-in seq">それは大変危険な状態です。今すぐ専門の技術者が、遠隔で修理します。</p>
            <p class="cl-in seq clue" data-n="1" data-tip="知らない人に、パソコンを操作させてもいいかな？">パソコンで「rimotte.com」を開いて、アプリを入れてください。</p></div>
          <div class="call-choices after-seq"><button type="button" class="ch" data-act="obey">言われたとおりにする</button><button type="button" class="ch" data-act="say-family">「家族に相談します」と言う</button>${endBtn('hangup', '電話を切る')}</div></div>`,
      },
      call1b: {
        dev: 'phone', bar: 'dark', talk: true,
        onEnter: (vm) => vm.seq('phone', 1100),
        html: `<div class="call">${callTop('01:05')}<div class="call-log">
            <p class="cl-out seq">家族に相談してから、また電話します。</p>
            <p class="cl-in seq clue" data-n="2" data-tip="相談させないように、急がせていないかな？">相談している時間はありません！今すぐ対応しないと、写真やデータがすべて消えてしまいます。</p></div>
          <div class="call-choices after-seq"><button type="button" class="ch" data-act="obey">言われたとおりにする</button>${endBtn('hangup', '電話を切る')}</div></div>`,
      },
      call2: {
        dev: 'phone', bar: 'dark', talk: true,
        onEnter: (vm) => vm.seq('phone', 1300),
        html: `<div class="call">${callTop('20:03')}<div class="call-log">
            <p class="cl-in seq">修理が終わりました。サポート料金は5万円です。</p>
            <p class="cl-in seq clue" data-n="1" data-tip="電子マネーの番号で支払わせるのは、どんな手口かな？">お支払いは、コンビニで電子マネーのカードを5万円分買って、裏の番号を読み上げてください。</p>
            <p class="cl-in seq clue" data-n="2" data-tip="また急がせていないかな？">今日中にお支払いがないと、パソコンがまた使えなくなります。</p></div>
          <div class="call-choices after-seq"><button type="button" class="ch" data-act="pay-emoney">コンビニで買って、番号を伝える</button>${endBtn('hangup-family', '電話を切って、家族に相談する')}</div></div>`,
      },
    }, S.tomoScreens({
      ask: 'パソコンに「ウイルスに感染しました。今すぐお電話を」って出て、音が鳴ってるの。電話したほうがいい？',
      replies: [{ who: 'ゆうき', text: '電話しちゃだめ！それはサポート詐欺だよ' }, { who: 'ゆうき', text: 'Escキーを長押しして、ブラウザを閉じて。閉じられなかったら、パソコンを再起動すればいいよ' }],
    })),

    actions: {
      'tap-ad': { kind: 'decide', label: 'レシピサイトの広告を押した', run: (vm) => vm.go('pc', 'warning') },
      'auto-warning': { run: (vm) => vm.go('pc', 'warning') },
      'alert-ok': { run: (vm) => vm.toast('OK を押しても、また同じ表示が出てきます。') },
      'close-warning': { kind: 'decide', label: '警告の画面を閉じた', run: (vm) => { vm.alarm(false); vm.end('ok'); } },
      ...Object.fromEntries(keys.map(([d]) => [`key-${KEY_ID[d] || d}`, { run: (vm) => {
        const t = vm.flags.typed || ''; if (t.length < 13) vm.flags.typed = t + d; vm.go('phone', 'dialer', { replace: true });
      } }])),
      'key-del': { run: (vm) => { vm.flags.typed = (vm.flags.typed || '').slice(0, -1); vm.go('phone', 'dialer', { replace: true }); } },
      call: { run: (vm) => {
        const t = vm.flags.typed || '';
        if (!t) return;
        if (t !== TEL_DIGITS) { vm.info('phone', fmtTel(t), 'おかけになった電話番号は、現在使われておりません。'); return; }
        vm.flags.dialed = true;
        vm.log('decide', '警告画面の番号に電話した', 'phone'); vm.alarm(false); vm.go('phone', 'call1');
      } },
      'search-warning': { kind: 'check', label: 'スマホで、警告の文を検索した', run: (vm) => vm.go('phone', 'm-search') },
      obey: { kind: 'decide', label: '言われたとおり、遠隔操作のアプリを入れようとした', run: (vm) => { vm.go('pc', 'remote'); vm.switchTo('pc'); } },
      'say-family': { kind: 'decide', label: '「家族に相談する」と言った', run: (vm) => vm.go('phone', 'call1b', { replace: true }) },
      hangup: { kind: 'decide', label: '電話を切った', run: (vm) => vm.end('ok') },
      allow: { kind: 'decide', label: '遠隔操作のアプリに「はい」を押し、接続IDを伝えた', run: (vm) => {
        vm.go('pc', 'remote-on');
        vm.later(1800, () => { vm.go('phone', 'call2', { replace: true }); vm.switchTo('phone'); });
      } },
      deny: { kind: 'decide', label: 'アプリを入れるのをやめて、電話を切った', run: (vm) => vm.end('ok') },
      'pay-emoney': { kind: 'decide', label: '電子マネーを買って、番号を伝えた', run: (vm) => vm.end('ng2') },
      'hangup-family': { kind: 'decide', label: '支払う前に電話を切った', run: (vm) => vm.end('ng1') },
      consult: S.consultAction,
    },

    endings: {
      ok: { type: 'ok', title: '見抜けた！', short: '警告の番号の言いなりにならず、だまされずにすみました。',
        after: '画面に電話番号を出して電話させる警告は、サポート詐欺です。Escキーを長押しして全画面を終わらせ、ブラウザを閉じれば大丈夫です。' },
      ng1: { type: 'ng', title: 'だまされた：遠隔操作のアプリを入れた', short: 'お金は払いませんでしたが、知らない人にパソコンの中を見られたおそれがあります。',
        after: '遠隔操作のアプリが入ったままだと、また操作されるおそれがあります。アプリを消して、パソコンを点検しましょう。' },
      ng2: { type: 'ng', title: 'だまされた：電子マネーを払った', short: '5万円分の電子マネーをだまし取られました。',
        after: 'さらに「追加の料金がかかります」という電話がかかってきました。一度払うと、何度も請求されることがあります。',
        onEnd: (vm) => vm.later(900, () => vm.notify({ app: 'tel', head: '不在着信', body: `${TEL}（3件）` })), delay: 2400 },
      quit: { type: 'quit', title: '途中でやめました', short: '解説で、見抜くポイントと閉じ方を見てみましょう。', after: '' },
    },

    explain: {
      points: [
        { screen: 'warning', items: ['ブラウザの中に電話番号が出る。本物のセキュリティソフトは、画面に電話番号を出して電話させない', '「5分以内」「ロックされる」と急がせ、こわがらせる', 'ホームページを見ているだけなのに「スキャン」している'] },
        { screen: 'call1', items: ['遠隔操作のアプリを入れさせ、知らない人にパソコンを操作させようとする'] },
        { screen: 'remote', items: ['発行元が分からないアプリに「はい」を押させようとする', '接続IDを伝えると、相手がパソコンを自由に操作できるようになる'] },
        { screen: 'call2', items: ['電子マネーの番号を伝えさせるのは、詐欺の決まった手口', 'また期限で急がせる'] },
      ],
      checks: [{ screen: 'm-search', items: ['スマホで警告の文を検索すると、警察の防犯情報でサポート詐欺だと分かる', '名前を使われた会社も「電話番号は出さない」と書いている'] }],
      prevent: ['警告の画面に出た番号には電話しない', '全画面の警告は、Escキーを長押しして全画面を終わらせ、タブやブラウザを閉じる（閉じられなければ再起動）', '電話で言われても、遠隔操作のアプリは入れない', '電子マネーで払うように言われたら、詐欺だと考える'],
      ifScammed: ['遠隔操作のアプリを入れてしまったら、パソコンをインターネットから切り離し、アプリを消す。不安なら IPA の安心相談窓口に相談する', '電子マネーを払ってしまったら、カードと領収書を捨てずに、発行会社と警察相談専用電話（#9110）に連絡する', 'お金のトラブルは、消費者ホットライン（188）にも相談できる'],
    },
  });
})();

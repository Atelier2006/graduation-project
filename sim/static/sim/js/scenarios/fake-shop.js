/* ② 偽通販：検索で見つけた激安ショッピングサイト */
(function () {
  'use strict';
  const S = window.SagiSim;
  const L = S.logo; const I = S.ico;
  const SHOP = 'kutsuyasu-market.shop';
  const ITEM = '定番キャンバススニーカー ローカット（男女兼用）';

  /* 検索結果：国内の大手検索サイトの検索結果ページ（四角い検索窓と青い検索ボタン、タブ、件数、ファビコン付きの1件、フッター） */
  const serp = (q, n, hits) => `<div class="vw-results">${S.web.serpTop(q)}<section class="vw-hits"><p class="vw-count">${S.web.hitCount(q)}</p>${hits}</section>${S.web.serpFoot}</div>`;
  const src = S.web.src; const fc = S.web.fvColor;
  const colors = {red:['レッド','#b8262b'], navy:['ネイビー','#23304a']};
  const sizes = ['23.0','24.0','25.0','26.0','27.0','28.0'];
  const colorOf = vm => vm.flags.shoeColor || 'red';
  const sizeOf = vm => vm.flags.shoeSize || '25.0';
  /* 偽の店：靴の通販大手の商品ページ（上の帯、ロゴと小さなリンク、検索窓とプルダウン、お気に入り・ログイン・カート、
     下線のパンくず、左の小さな写真、赤い値段とSALEの札、ポイント、写真の色見本、サイズ、青いカートのボタン、黒いフッター） */
  const kyHead = (vm, lawClue) => `<div class="ky-ann"><span class="b">広告</span><span class="clue" data-n="3" data-tip="「送料無料させていただきます」と、言い回しが不自然です">全商品は送料無料させていただきます！</span>本日限りの閉店セール開催中</div>
    <div class="ky-head"><button type="button" class="ky-logo" data-go="pc:shop" aria-label="KUTSU-YASU MARKET トップ"><b>KUTSU<br>YASU</b><span>MARKET</span></button>
      <div class="ky-hr"><div class="ky-util"><span class="ky-tag">靴の通販なら KUTSU-YASU MARKET｜スニーカー・シューズの激安通販【公式】</span>
        <span class="ky-lk"><button type="button" data-go="pc:ky-first">初めてのお客様へ</button><button type="button" data-go="pc:ky-guide">ご利用ガイド</button><button type="button" data-go="pc:ky-faq">よくあるご質問</button><button type="button" data-act="open-law" ${lawClue ? 'class="clue good" data-n="4"' : ''}>会社概要</button><button type="button" data-act="contact">お問い合わせ</button></span></div>
        <div class="ky-row2">${S.web.form('', 'market')}<nav><button type="button" data-go="pc:ky-list">カテゴリ${I.chevron}</button><button type="button" data-go="pc:ky-list">ブランド${I.chevron}</button><button type="button" data-go="pc:ky-list">絞り込み検索${I.chevron}</button></nav>
          <div class="ky-icons"><button type="button" data-act="favorite" aria-pressed="${!!vm.flags.favorite}">${I.heart}お気に入り</button><button type="button" data-go="pc:ky-login">${I.user}ログイン</button><button type="button" class="bagn" data-act="show-cart">${I.bag}<b>${vm.flags.inCart ? 1 : 0}</b>カート</button></div></div></div></div>`;
  const kyFoot = `<div class="ky-foot"><nav><button type="button" data-act="open-law">会社概要</button><button type="button" data-act="open-law">特定商取引法に基づく表記</button><button type="button" data-act="contact">お問い合わせ</button><button type="button" data-go="pc:ky-guide">配送・返品について</button><button type="button" data-go="pc:ky-privacy">プライバシーポリシー</button></nav><small>© KUTSU-YASU MARKET All Rights Reserved.</small></div>`;
  const kyLogo = '<span class="ky-logo"><b>KUTSU<br>YASU</b><span>MARKET</span></span>';
  const kyHome = '<button type="button" data-go="pc:ky-list">靴（シューズ・スニーカー等）の激安通販 KUTSU-YASU MARKET ホーム</button>';
  /* そよかぜ市のページの外側（見出し・メニュー・パンくず・右の欄）。o.crumb：ページの名前、o.read：読み上げの文、o.main：本文 */
  const LIST_T = '相談が多い通販サイトの一覧';
  const cityPage = (vm, o) => `<div class="city ${vm.flags.cityBig ? 'big' : ''}"><div class="city-in"><div class="city-head"><span class="city-logo"><i></i><span><b>そよかぜ市</b><small>くらしの安全・消費生活の情報</small></span></span>
            <div class="city-tools"><nav><button type="button" data-vm="toggle" data-flag="cityRead" aria-pressed="${!!vm.flags.cityRead}">音声読み上げ</button><button type="button" data-vm="toggle" data-flag="cityBig" aria-pressed="${!!vm.flags.cityBig}">文字サイズ・色合い変更</button><button type="button" data-vm="toggle" data-flag="cityEn" aria-pressed="${!!vm.flags.cityEn}">${vm.flags.cityEn ? '日本語' : 'Language'}</button><button type="button" data-web="web/results/city/">サイトマップ</button></nav>${S.web.form('', 'city')}</div></div></div>
          ${vm.flags.cityRead ? `<div class="city-read" role="status"><span class="eq"><i></i><i></i><i></i></span>読み上げ中：「${o.read}」<button type="button" data-vm="toggle" data-flag="cityRead">停止</button></div>` : ''}
          <div class="city-gnav"><div class="city-in"><button type="button" class="home" data-web="web/results/city/">${S.svg('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 10v9.5h12V10"/>', { s: 20, w: 2 })}トップ</button>
            <button type="button" data-doc="city-kurashi"><b>くらし・手続き</b><em>届け出・証明書・ごみなど<br>くらしの手続きはこちら</em></button><button type="button" data-doc="alert"><b>防犯・防災</b><em>犯罪の手口や、災害への<br>備えの情報はこちら</em></button><button type="button" data-doc="scams"><b>消費生活</b><em>トラブルに巻き込まれた？<br>相談したい方はこちら</em></button><button type="button" data-doc="city-health"><b>健康・福祉</b><em>健康づくりや、福祉の<br>サービスはこちら</em></button></div></div>
          <div class="city-in"><div class="city-crumb"><button type="button" data-web="web/results/city/">トップ</button> ＞ <button type="button" data-doc="scams">消費生活</button> ＞ ${o.crumb}</div>
          <div class="city-cols"><div class="city-main">${o.main}</div>
            <aside class="city-side"><div class="tel"><b>消費生活の相談</b><span>消費者ホットライン</span><strong>188</strong><small>いやや！と覚えてください</small></div>
              <h4>関連情報</h4><ul><li>${o.crumb === LIST_T ? '<button type="button" data-act="open-city">偽の通販サイトにご注意ください</button>' : '<button type="button" data-act="open-city-list">' + LIST_T + '</button>'}</li><li><button type="button" data-doc="alert">偽のセキュリティ警告に注意</button></li><li><button type="button" data-doc="city-teiki">「お試し」のつもりが定期購入に</button></li><li><button type="button" data-doc="city-center">消費生活センターの場所と受付時間</button></li></ul></aside></div></div></div>`;
  /* 偽の店のページ（閉じたときに「店を離れた」になる） */
  /* セール終了までの残り時間（店を開いてから1秒ずつ減る。解説の静止画では 00:14:59） */
  const saleLeft = (vm) => { const s = vm.flags.saleLeft ?? 899; return `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const SHOP_PAGES = ['shop', 'law', 'order', 'ky-list', 'ky-first', 'ky-guide', 'ky-faq', 'ky-privacy', 'ky-login'];
  const sawShop = (t) => !!t && [...t.stack, ...(t.forward || [])].some((id) => SHOP_PAGES.includes(id));
  /* 偽の店の中のページ（どれも、ほんの少し日本語がおかしい。支払いは銀行振込だけ） */
  const KY = {
    first: ['初めてのお客様へ', `<p>KUTSU-YASU MARKETへようこそ！当店は<span class="clue" data-n="1" data-tip="「正規品のみ」「安心して」と、わざわざ念を押しています">正規品のみ取り扱っておりますので、安心してお買い物してください。</span></p><p>全商品は送料無料させていただきます。ご注文後、ご入金確認でき次第、すぐ発送いたします。</p><p>閉店セールのため、在庫がなくなり次第終了となります。お早めにどうぞ！</p>`],
    guide: ['ご利用ガイド', `<table><tbody><tr><th>お支払い方法</th><td><span class="clue" data-n="1" data-tip="支払いは前払いの銀行振込だけで、カードは「メンテナンス中」です">銀行振込（前払い）のみとなります。</span>クレジットカード決済は、ただいまシステムメンテナンス中のため、ご利用いただけません。</td></tr>
      <tr><th>振込先</th><td>ご注文完了のメールにて、お知らせいたします。</td></tr><tr><th>送料</th><td>全国一律無料</td></tr><tr><th>発送</th><td>ご入金確認後、3〜5営業日以内</td></tr>
      <tr><th>返品・交換</th><td>お客様のご都合による返品は、承っておりません。</td></tr></tbody></table>`],
    faq: ['よくあるご質問', `<dl class="ky-qa"><dt>Q. 商品は本物ですか？</dt><dd>A. はい、100%正規品になります。安心してください。</dd><dt>Q. 注文をキャンセルしたいです。</dt><dd>A. ご入金後のキャンセルは、できかねます。</dd>
      <dt>Q. 電話で問い合わせたいです。</dt><dd><span class="clue" data-n="1" data-tip="電話での問い合わせは受けず、メールだけと書いてあります">A. お問い合わせは、メールのみとさせていただいております。</span></dd><dt>Q. 商品がまだ届きません。</dt><dd>A. 只今、ご注文が大変混み合っております。順番に発送しておりますので、しばらくお待ちください。</dd></dl>`],
    login: ['ログイン', `<div class="ky-login"><label>メールアドレス<input type="email" autocomplete="off"></label><label>パスワード<input type="password" autocomplete="off"></label>
      <button type="button" class="ky-buy" data-act="ky-login">ログイン</button><p>初めてのお客様は、ご注文の時に自動で会員登録させていただきます。</p></div>`],
    privacy: ['プライバシーポリシー', `<p>当社は、お客様の個人情報を適切に管理し、<span class="clue" data-n="1" data-tip="ここだけ、店の名前が「ROCK-SHOES STORE」になっています">ROCK-SHOES STORE</span>の運営のためにのみ利用いたします。</p><p>ただし、<span class="clue" data-n="2" data-tip="前の文と反対に、同意なく第三者に渡すことがあると書いてあります">当社が必要と判断した場合、お客様の同意なく第三者に提供する場合がございます。</span></p>`],
  };
  const KY_ITEMS = [['red', '定番キャンバススニーカー ローカット レッド', 4290, 14300, 'sneaker-red.jpg', '20% 50%'], ['navy', '定番キャンバススニーカー ローカット ネイビー', 4290, 14300, 'sneaker-navy.jpg', '50% 50%'],
    ['', '人気ブランド風 ランニングシューズ', 3980, 16800, 'sneaker-shelf.jpg', '15% 30%'], ['', 'レザースニーカー ホワイト', 5480, 19800, 'sneaker-shelf.jpg', '80% 40%'], ['', '厚底スニーカー ブラック', 4980, 17600, 'sneaker-shelf.jpg', '50% 85%'], ['', 'スリッポン キャンバス', 2980, 9900, 'sneaker-shelf.jpg', '90% 80%']];
  const kyPage = (key) => ({ dev: 'pc', url: `https://${SHOP}/pages/${key}`, title: `${KY[key][0]}｜KUTSU-YASU MARKET`, fav: '<span class="fav" style="background:#c8102e">K</span>',
    html: (vm) => `<div class="ky">${kyHead(vm)}<div class="ky-crumb">${kyHome} ＞ <b>${KY[key][0]}</b></div><div class="ky-law"><h2>${KY[key][0]}</h2>${KY[key][1]}</div>${kyFoot}</div>` });
  /* ポチッと通販の口コミ（お店の会社情報も出る。偽の店とくらべられる） */
  const PT_REV = {
    high: [['5', '40代・女性', 'いつものサイズでぴったりでした。2足目です。'], ['4', '30代・男性', 'ハイカットなので、はくのに少し時間がかかります。'], ['3', '50代・女性', '白は汚れが目立つので、黒にすればよかったかも。']],
    navy: [['5', '20代・男性', '色が落ち着いていて、通勤にも使えます。'], ['4', '40代・男性', '少し大きめなので、ハーフサイズ下げてもいいと思います。']],
    red: [['5', '30代・女性', '写真どおりのきれいな赤でした。'], ['4', '10代・女性', '白いひもがかわいい。少し細めです。']],
    low: [['5', '60代・女性', '軽くて、毎日の散歩にちょうどいいです。'], ['4', '40代・男性', '値段のわりにしっかりしています。']],
  };
  /* 住所は、実在の区に、実在しない町名を合わせた架空のもの */
  const PT_SHOP = { 'くつのミドリヤ': ['くつのミドリヤ株式会社', '東京都台東区こまち通り2丁目8番5号'], 'ポチッと通販 公式ストア': ['ポチッと通販株式会社', '東京都品川区ほしぞら台1丁目6番1号'], 'スニーカー堂 本店': ['スニーカー堂株式会社', '大阪府大阪市中央区あおば町3丁目4番12号'] };
  const kyFav = '<span class="fav" style="background:#c8102e">K</span>';
  /* いつもの店：大手ショッピングモールの検索結果（左の絞り込み、5列の商品、赤い値段と送料無料、ポイント、色の丸、評価、お届け日、店名） */
  const ptItems = [
    ['high', 'sneaker-shelf.jpg', '50% 30%', 'キャンバススニーカー ハイカット 定番 メンズ レディース', '9,900', '99', ['#222', '#fff', '#b8262b'], '4.6', '1,204', 'くつのミドリヤ'],
    ['navy', 'sneaker-navy.jpg', '50% 50%', 'キャンバススニーカー ネイビー ローカット 男女兼用', '8,800', '88', ['#23304a', '#fff'], '4.5', '872', 'ポチッと通販 公式ストア'],
    ['red', 'sneaker-red.jpg', '20% 50%', 'キャンバススニーカー レッド 赤 白ひも ローカット', '8,800', '88', ['#b8262b', '#222'], '4.4', '530', 'スニーカー堂 本店'],
    ['low', 'sneaker-shelf.jpg', '50% 80%', 'ローカット スニーカー 軽量 歩きやすい 日常使い', '7,700', '77', ['#fff', '#9aa0a6', '#222'], '4.5', '2,318', 'くつのミドリヤ'],
  ];
  const stars = (r) => '★★★★★'.slice(0, Math.round(+r)) + '☆☆☆☆☆'.slice(Math.round(+r));
  const ptHead = (q) => `<div class="pt-util"><button type="button" data-doc="pt-guide">はじめての方へ</button><button type="button" data-doc="pt-help">ヘルプ</button><button type="button" data-doc="pt-point">ポイント</button><span class="r">${S.web.accountBtn('shop')}</span></div>
    <div class="pt-head"><button type="button" class="pt-mark" data-go="pc:pochitto">ポチッと<i>通販</i></button>${S.web.form(q, 'shop')}<button type="button" class="pt-ic" data-web="web/account/shop/">${I.heart}お気に入り</button><button type="button" class="pt-ic" data-vm="toast" data-msg="買い物かごに商品はありません">${I.bag}買い物かご</button></div>`;
  const ptReview = (id) => {
    const it = ptItems.find((x) => x[0] === id); const [, img, pos, name, price, , , rate, n, shop] = it; const co = PT_SHOP[shop];
    return { dev: 'pc', url: `https://www.pochitto.co.jp/review/${id}`, title: `【みんなのレビュー】${name}｜ポチッと通販`, favColor: '#f08300',
      html: `<div class="pt">${ptHead('')}<div class="pt-rv"><div class="pt-rv-item"><img src="${S.IMG}${img}" alt="" style="object-position:${pos}"><div><h2>${name}</h2><p class="price"><b>${price}</b>円 <em>送料無料</em></p><p class="rev"><span>${stars(rate)}</span> ${rate}（${n}件のレビュー）</p><button type="button" class="pt-buy" data-doc="${id}">商品ページへ</button></div></div>
        <h3>みんなのレビュー</h3>${PT_REV[id].map(([r, who, t]) => `<div class="pt-rv-one"><p><span>${stars(r)}</span> <small>${who}・購入者</small></p><p>${t}</p></div>`).join('')}<p class="pt-rv-more">ほか ${(parseInt(n.replace(',', ''), 10) - PT_REV[id].length).toLocaleString()}件のレビュー</p>
        <h3>このお店について：${shop}</h3><table class="pt-rv-co"><tbody><tr><th>会社名</th><td>${co[0]}</td></tr><tr><th>所在地</th><td>${co[1]}</td></tr><tr><th>お問い合わせ</th><td>電話・メール（平日 10:00〜17:00）</td></tr><tr><th>お支払い方法</th><td>クレジットカード・コンビニ払い・代金引換・ポイント</td></tr></tbody></table></div></div>` };
  };
  S.register({
    id: 'fake-shop', no: '②', title: '偽通販', color: '#111',
    entry: '検索で見つけた激安ショッピングサイト',
    learn: '会社情報と支払い方法のチェック',
    minutes: '3〜5分',
    situation: '新しいスニーカーがほしくて、パソコンで「人気スニーカー 激安」と検索しました。とても安いお店が見つかりますが、そのお店は信用できるでしょうか？',
    mission: 'スニーカーを安全に買おう',
    devices: '仮想パソコン（ブラウザ・検索サイト）、仮想スマホ（銀行のアプリ・家族とのチャット）',
    first: 'pc', clock: '20:15', date: '11月18日 水曜日',
    /* 主人公のひとりごと（体験の画面の左か上に出す。first は始めの一言、on は、その画面を開いたときの一言） */
    story: { first: 'スニーカーがくたびれてきた。新しいのを、なるべく安く買いたいな。', on: { shop: '70%オフ！ こんなに安いお店があったんだ。' } },
    /* 相談窓口に電話したときの話 */
    hotline: { ask: 'スニーカーが7割引きの通販サイトがあって、支払いが銀行振込しか選べないんですが、買っても大丈夫でしょうか。',
      reply: ['とても安くて、支払いが銀行振込だけのお店は、偽の通販サイトのことがあります。', '注文する前に、お店の名前で検索して、評判や、会社の住所・電話番号がきちんと書いてあるかを確かめてください。', 'もし振り込んでしまったら、すぐに振込先の銀行と、警察にご相談ください。'] },

    phone: { apps: S.apps({ bank: { act: 'open-bank' }, tomo: { go: 'tomo-list' } }) },
    pc: {
      start: 'search1',
      bookmarks: [{ label: 'サガシモ', act: 'open-search', color: '#4285f4', ch: 'サ' }, { label: 'ポチッと通販', act: 'open-pochitto', color: '#f08300', ch: 'ポ' }, { label: 'ことこと献立帖', color: '#110000', ch: 'こ' }],
    },
    /* 偽の店のページを見たタブを閉じたら、店を離れたことにする（「戻る」で検索結果に戻ってから閉じても同じ） */
    onCloseTab: (vm, id, i) => {
      if (SHOP_PAGES.includes(id) || sawShop(vm.state.pc.tabs[i])) { vm.act('close-shop', 'pc'); return false; }
      return true;
    },
    onCloseWindow: (vm) => {
      if (vm.state.pc.tabs.some(sawShop)) { vm.act('close-shop', 'pc'); return false; }
      return true;
    },

    screens: Object.assign({
      search1: {
        dev: 'pc', url: 'https://www.sagashimo.co.jp/search?q=人気スニーカー+激安', title: '人気スニーカー 激安 - サガシモ', favColor: '#4285f4',
        html: serp('人気スニーカー 激安', 3, `
          <article class="vw-hit">${src('KUTSU-YASU MARKET', `https://${SHOP} › sale`, fc.market)}
            <h3 class="clue" data-n="1" data-tip="「公式」と名乗りながら、「最大70%OFF」をうたっています"><button type="button" data-act="open-shop">【公式】人気スニーカーが最大70%OFF｜KUTSU-YASU MARKET</button></h3>
            <p>人気ブランドのスニーカーが今だけ最大70%OFF！全品送料無料・即日発送。在庫限りの閉店セールを開催中…</p></article>
          <article class="vw-hit">${src('ポチッと通販', 'https://www.pochitto.co.jp › shoes', fc.shop)}
            <h3><button type="button" data-act="open-pochitto">スニーカー 人気ランキング｜ポチッと通販</button></h3>
            <p>メンズ・レディースの人気スニーカーを毎日更新。レビュー 4.5以上の商品だけを集めました…</p></article>
          <article class="vw-hit clue good" data-n="2">${src('そよかぜ市', 'https://www.city.soyokaze.lg.jp › kurashi › shohi', fc.city)}
            <h3><button type="button" data-act="open-city">偽の通販サイトにご注意ください｜そよかぜ市</button></h3>
            <p>極端に安い値段、銀行振込だけの支払い、会社の住所や電話番号がない、などに当てはまるサイトは…</p></article>`),
      },
      'search-home': {
        dev: 'pc', url: 'https://www.sagashimo.co.jp/', title: 'サガシモ', favColor: '#4285f4',
        html: vm => S.web.searchPage(vm,''),
      },
      /* 市の注意喚起：都の消費生活のサイト（左上のロゴと右上の小さなリンク・検索、紺のメニューと青い説明の札、パンくず、見出しの帯、右の相談窓口） */
      city: {
        dev: 'pc', url: 'https://www.city.soyokaze.lg.jp/kurashi/shohi/1004321.html', title: '偽の通販サイトにご注意ください｜そよかぜ市', favColor: '#2f6f4f',
        html: (vm) => cityPage(vm, { crumb: '偽の通販サイトにご注意ください', read: '偽の通販サイトにご注意ください。インターネットの通販サイトで買い物をして……', main: `${vm.flags.cityEn ? `<div class="city-en"><h2>Beware of fake online shops</h2><p>We are receiving many reports of people who paid but never received their items. Before you buy, check: the price is not extremely low, you can pay by more than bank transfer, and the seller shows an address and phone number. If in trouble, call the Consumer Hotline: 188.</p><small>This page was translated automatically.</small></div>` : ''}<h2>偽の通販サイトにご注意ください</h2><div class="city-meta">ページ番号 1004321　更新日：2026年11月10日</div>
            <p>インターネットの通販サイトで買い物をして、「お金を払ったのに商品が届かない」「店と連絡がつかない」という相談が増えています。</p>
            <div class="city-box clue good" data-n="1"><h3>次のようなサイトに注意しましょう</h3><ol>
              <li>ほかの店とくらべて、値段が極端に安い</li><li>支払い方法が銀行振込（前払い）だけ。振込先が個人の名前の口座</li>
              <li>「特定商取引法に基づく表記」に、住所・電話番号がない、またはおかしい</li><li>日本語が少し不自然。残り時間などで急がせる</li></ol></div>
            <p>あてはまるときは買わずに、店の名前で検索して評判を確かめましょう。困ったときは、消費者ホットライン（188）に相談してください。</p>
            <div class="city-contact"><b>このページに関するお問い合わせ</b><button type="button" data-doc="city-center">そよかぜ市 消費生活センター</button>　電話：0478-52-3196（平日 9:00〜16:00）</div>` }),
      },
      /* 市の消費生活センターに相談が多い通販サイトの一覧（検索結果の説明文と同じく、KUTSU-YASU MARKET の名前がある） */
      'city-list': {
        dev: 'pc', url: 'https://www.city.soyokaze.lg.jp/kurashi/shohi/1004322.html', title: `${LIST_T}｜そよかぜ市`, favColor: '#2f6f4f',
        html: (vm) => cityPage(vm, { crumb: LIST_T, read: '相談が多い通販サイトの一覧。市の消費生活センターに……', main: `<h2>${LIST_T}</h2><div class="city-meta">ページ番号 1004322　更新日：2026年11月14日</div>
            <p>市の消費生活センターに、「お金を振り込んだのに商品が届かない」という相談が続けて寄せられている通販サイトです。同じ作りのまま、名前とアドレスを変えて作り直されることがあります。</p>
            <table class="city-table clue good" data-n="1"><thead><tr><th>サイトの名前</th><th>アドレス</th><th>主な相談の内容</th></tr></thead><tbody>
              <tr><td>KUTSU-YASU MARKET</td><td>${SHOP}</td><td>スニーカーの代金を振り込んだが、商品が届かない。メールの返事もない</td></tr>
              <tr><td>ROCK-SHOES STORE</td><td>（閉鎖）</td><td>振込先が個人名義の口座だった。注文後に連絡がつかなくなった</td></tr></tbody></table>
            <p>このほかにも、ブランドのバッグや家電を「閉店セール」「70%OFF」とうたうサイトの相談があります。お金を払う前に、店の名前で検索して評判を確かめてください。困ったときは、消費者ホットライン（188）に相談してください。</p>
            <div class="city-contact"><b>このページに関するお問い合わせ</b><button type="button" data-doc="city-center">そよかぜ市 消費生活センター</button>　電話：0478-52-3196（平日 9:00〜16:00）</div>` }),
      },
      pochitto: {
        dev: 'pc', url: 'https://www.pochitto.co.jp/search?q=スニーカー', title: '【楽しくお買い物】スニーカーの通販｜ポチッと通販', favColor: '#f08300',
        html: (vm) => `<div class="pt">${ptHead('スニーカー')}
          <div class="pt-cats"><button data-web="web/results/shop/">すべて</button><button data-web="web/results/shop/メンズ">メンズ</button><button data-web="web/results/shop/レディース">レディース</button><button data-web="web/results/shop/キッズ">キッズ</button><button data-go="pc:pochitto" class="on">ランキング</button></div>
          <div class="pt-wrap"><aside class="pt-side"><h4>ジャンル</h4><ul><li>靴</li><li class="i1">メンズ靴</li><li class="i2 on">スニーカー</li><li class="i1">レディース靴</li><li class="i2">スニーカー</li><li class="i1">キッズ靴</li></ul>
              <h4>商品価格</h4><div class="pr"><span>円</span>〜<span>円</span></div><h4>靴サイズ（cm）</h4><div class="sz">${['22.0','22.5','23.0','23.5','24.0','24.5','25.0','25.5','26.0','26.5','27.0','28.0'].map((z) => `<button type="button" class="${vm.flags.ptSize === z ? 'on' : ''}" data-vm="set" data-flag="ptSize" data-value="${vm.flags.ptSize === z ? '' : z}" aria-pressed="${vm.flags.ptSize === z}">${z}</button>`).join('')}</div></aside>
            <div class="pt-main"><p class="pt-path">トップ ＞ 靴 ＞ スニーカー${vm.flags.ptSize ? `（${vm.flags.ptSize}cm）` : ''}</p><div class="pt-tt"><h2>スニーカー 人気ランキング</h2><span>4件</span><span class="sort">並び順：<button type="button" class="${vm.flags.ptSort ? '' : 'on'}" data-vm="set" data-flag="ptSort" data-value="">おすすめ順</button><button type="button" class="${vm.flags.ptSort ? 'on' : ''}" data-vm="set" data-flag="ptSort" data-value="price">価格の安い順</button></span></div>
              <div class="pt-grid">${(vm.flags.ptSort ? ptItems.slice().sort((a, b) => parseInt(a[4].replace(',', ''), 10) - parseInt(b[4].replace(',', ''), 10)) : ptItems).map(([id, img, pos, name, price, pt, dots, rate, n, shop]) => `<article><figure><button type="button" data-doc="${id}" aria-label="${name}"><img src="${S.IMG}${img}" alt="" style="object-position:${pos}"></button></figure>
                <h4><button type="button" data-doc="${id}">${name}</button></h4><p class="price"><b>${price}</b>円 <em>送料無料</em></p><p class="pts">${pt}ポイント（1倍）</p>
                <p class="dots">${dots.map((c) => `<i style="background:${c}"></i>`).join('')}</p><p class="rev"><span>${stars(rate)}</span> ${rate} <button type="button" data-go="pc:pt-rev-${id}">(${n}件)</button></p>
                <p class="dl">12:00までの注文で<b>最短 11/20(木)</b>お届け</p><span class="bd">最短翌日配送</span><p class="shop">${shop}</p></article>`).join('')}</div>
              <button type="button" class="pt-buy" data-act="buy-trusted">いつもの店で、ふつうの値段で買う</button></div></div></div>`,
      },
      shop: {
        dev: 'pc', url: `https://${SHOP}/products/canvas-low-red`, title: '【閉店セール】KUTSU-YASU MARKET', fav: kyFav,
        onEnter: (vm) => {
          vm.flags.shopSeen = true;
          if (vm.flags.saleTick) return;
          vm.flags.saleTick = true; vm.flags.saleLeft = vm.flags.saleLeft ?? 899;
          const tick = () => {
            if (vm.state.ended || vm.flags.saleLeft <= 0) return;
            vm.flags.saleLeft -= 1;
            const b = vm.devEl('pc').querySelector('[data-ky-timer]'); if (b) b.textContent = saleLeft(vm);
            vm.later(1000, tick);
          };
          vm.later(1000, tick);
        },
        html: vm => `<div class="ky">${kyHead(vm, true)}<div class="ky-crumb">${kyHome} ＞ <button type="button" data-go="pc:ky-list">スニーカー</button> ＞ <button type="button" data-go="pc:ky-list">ローカットスニーカー</button> ＞ <b>${ITEM}</b></div>
          <div class="ky-prod"><div class="ky-thumbs">${['red','navy','shelf'].map(key=>`<button data-shoe="photo" data-value="${key}" aria-label="${key==='shelf'?'売り場':colors[key][0]}の写真" aria-pressed="${(vm.flags.shoePhoto || colorOf(vm))===key}"><img src="${S.IMG}sneaker-${key}.jpg" alt=""></button>`).join('')}</div>
            <div class="ky-mainbox"><img class="ky-main" src="${S.IMG}sneaker-${vm.flags.shoePhoto || colorOf(vm)}.jpg" alt="選択した商品写真"><span class="pg">1 / 3</span></div>
            <div class="ky-info"><div class="ky-brand">KUTSU-YASU ORIGINAL</div><h2>${ITEM}</h2>
              <div class="ky-price clue" data-n="1" data-tip="定価14,300円の靴が、4,290円になっています"><b>￥4,290</b><span class="tax">（税込）</span><s>￥14,300（税込）</s></div>
              <div class="ky-badge"><span class="sale">SALE</span><span class="off">70%OFF</span></div>
              <div class="ky-timer clue" data-n="2" data-tip="残り時間と「あと3点」の表示で、決めるのを急がせています">${S.svg('<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 1.5M9.5 3.5h5"/>', { s: 15 })}セール終了まで <b data-ky-timer>${saleLeft(vm)}</b>　残りわずか：あと3点</div>
              <div class="ky-pt"><i>P</i>獲得予定ポイント <b>42pt</b></div>
              <div class="ky-svc"><span>${I.check}送料無料</span><span>${I.check}即日発送</span><span>${I.check}本物保証100%</span></div>
              <div class="ky-opt"><div class="hd"><b>カラー</b><span>選択されたカラー：${colors[colorOf(vm)][0]}</span></div><div class="ky-sw">${Object.entries(colors).map(([key,[name]])=>`<button data-shoe="color" data-value="${key}" aria-label="${name}" aria-pressed="${key===colorOf(vm)}"><img src="${S.IMG}sneaker-${key}.jpg" alt=""></button>`).join('')}</div></div>
              <div class="ky-opt"><div class="hd"><b>サイズ</b><small>即日出荷</small><button type="button" class="lnk" data-act="size-chart">サイズ表</button></div><div class="ky-sizes">${sizes.map(sz=>`<button data-shoe="size" data-value="${sz}" aria-pressed="${sz===sizeOf(vm)}" ${sz==='27.0'?'disabled title="在庫なし"':''}>${sz}cm<small>${sz==='27.0'?'× 在庫なし':'○ 在庫あり'}</small></button>`).join('')}</div></div>
              <button type="button" class="ky-cart" data-act="add-cart">${I.bag}カートへ入れる</button><button type="button" class="ky-buy" data-act="order">今すぐ購入する</button></div></div>
          ${kyFoot}</div>`,
      },
      law: {
        dev: 'pc', url: `https://${SHOP}/pages/legal`, title: '特定商取引法に基づく表記｜KUTSU-YASU MARKET', fav: kyFav,
        html: vm => `<div class="ky">${kyHead(vm)}<div class="ky-crumb">${kyHome} ＞ <b>特定商取引法に基づく表記</b></div>
          <div class="ky-law"><h2>特定商取引法に基づく表記</h2><table><tbody>
            <tr><th>販売業者</th><td>クツヤス商事株式会社</td></tr>
            <tr><th>所在地</th><td><span class="clue" data-n="1" data-tip="所在地は「銀座1丁目」までで、番地がありません">東京都中央区銀座1丁目</span></td></tr>
            <tr><th>電話番号</th><td><span class="clue" data-n="2" data-tip="電話番号の欄に、番号が書いてありません">お問い合わせはメールのみ受け付けております</span></td></tr>
            <tr><th>メールアドレス</th><td><span class="clue" data-n="3" data-tip="連絡先が、だれでも作れるフリーメールのアドレスです">kutsuyasu.shop2026@kumomail.jp</span></td></tr>
            <tr><th>販売価格</th><td>各商品ページに記載しております（消費税込み）</td></tr>
            <tr><th>お支払い方法</th><td><span class="clue" data-n="4" data-tip="支払い方法は、前払いの銀行振込だけです">銀行振込のみ（前払い）</span></td></tr>
            <tr><th>商品の引渡し時期</th><td>ご入金の確認後、3〜5営業日以内に発送</td></tr>
            <tr><th>返品・交換</th><td>お客様のご都合による返品は承っておりません</td></tr></tbody></table>
          <button type="button" class="ky-back law-back" data-back>${I.back}商品ページに戻る</button></div>${kyFoot}</div>`,
      },
      ...Object.fromEntries(Object.keys(KY).map((k) => ['ky-' + k, kyPage(k)])),
      'ky-list': {
        dev: 'pc', url: `https://${SHOP}/collections/sneakers`, title: 'スニーカー｜【閉店セール】KUTSU-YASU MARKET', fav: kyFav,
        html: (vm) => `<div class="ky">${kyHead(vm)}<div class="ky-crumb">${kyHome} ＞ <b>スニーカー</b></div><div class="ky-list"><h2>スニーカー <small>全${KY_ITEMS.length}件</small></h2>
          <p class="ky-listnote clue" data-n="1" data-tip="どの商品も、定価のおよそ7割引きです">★閉店セール★ 全品 最大70%OFF！ 在庫なくなり次第終了！</p><div class="ky-grid">${KY_ITEMS.map(([key, name, price, was, img, pos]) => `<article class="${key ? '' : 'sold'}">${key ? `<button type="button" data-act="ky-item" data-value="${key}">` : '<div>'}<img src="${S.IMG}${img}" alt="" style="object-position:${pos}">${key ? '' : '<span class="so">SOLD OUT</span>'}<b>${name}</b><s>￥${was.toLocaleString()}</s><em>￥${price.toLocaleString()}</em>${key ? '</button>' : '</div>'}</article>`).join('')}</div></div>${kyFoot}</div>`,
      },
      ...Object.fromEntries(ptItems.map(([id]) => ['pt-rev-' + id, ptReview(id)])),
      search2: {
        dev: 'pc', url: 'https://www.sagashimo.co.jp/search?q=KUTSU-YASU+MARKET+評判', title: 'KUTSU-YASU MARKET 評判 - サガシモ', favColor: '#4285f4',
        html: serp('KUTSU-YASU MARKET 評判', 3, `
          <article class="vw-hit clue good" data-n="1">${src('しつもん広場', 'https://qa-hiroba.jp › question › 88213', fc.forum)}
            <h3><button type="button" data-doc="question">KUTSU-YASU MARKETで注文したのに商品が届きません</button></h3><p>先週、代金を振り込みましたが、商品が届かず、メールの返事もありません。同じ人はいますか？…</p></article>
          <article class="vw-hit">${src('通販ひょうばん帳', 'https://tsuhan-hyoban.com › shop › kutsuyasu', fc.review)}
            <h3><button type="button" data-doc="reviews">KUTSU-YASU MARKETの口コミ・評判</button></h3><p><span class="vw-stars">★☆☆☆☆ 1.2</span>　「届かない」「連絡がつかない」という口コミが多数あります…</p></article>
          <article class="vw-hit clue good" data-n="2">${src('そよかぜ市', 'https://www.city.soyokaze.lg.jp › kurashi › shohi', fc.city)}
            <h3><button type="button" data-act="open-city-list">相談が多い通販サイトの一覧｜そよかぜ市</button></h3><p>商品が届かないという相談が寄せられているサイト：KUTSU-YASU MARKET ほか…</p></article>`),
      },
      order: {
        dev: 'pc', url: `https://${SHOP}/checkouts/thank-you`, title: 'ご注文完了｜KUTSU-YASU MARKET', fav: kyFav,
        html: vm => `<div class="ky"><div class="ky-co">${kyLogo}<ol class="ky-steps"><li>カート</li><li>お届け先・お支払い方法</li><li>ご注文内容の確認</li><li class="on">ご注文完了</li></ol><span class="ssl">${I.lock}SSL暗号化通信</span></div>
          <div class="ky-done"><div class="ky-done-l">
            <div class="ky-ok"><i>${I.check}</i><div><b>ご注文ありがとうございました</b><small>ご注文番号：KY-20261118-0413　ご注文確認メールを送信しました</small></div></div>
            <div class="ky-box"><h3>お支払いについて（銀行振込・前払い）</h3><p>下記の口座へ <b class="clue" data-n="2" data-tip="振り込みの期限は「24時間以内」です">24時間以内</b> にお振込みください。お振込みの確認ができない場合、ご注文はキャンセルとなります。</p>
              <table class="ky-bank"><tbody><tr><th>銀行名</th><td>コトリ銀行</td></tr><tr><th>支店名</th><td>さくら支店</td></tr><tr><th>口座種別</th><td>普通</td></tr><tr><th>口座番号</th><td>7254186</td></tr>
                <tr><th>口座名義</th><td><span class="clue" data-n="1" data-tip="口座名義が、店や会社ではなく個人の名前です">ハセガワ ユウト</span></td></tr><tr><th>お振込金額</th><td><b>4,290円</b></td></tr></tbody></table></div>
            <div class="ky-box"><h3>発送について</h3><p>お振込みの確認後、3〜5営業日以内に発送します。</p></div>
            <button type="button" class="ky-buy" data-act="go-bank">スマホの銀行アプリで振り込む</button></div>
            <div class="ky-done-r"><h3>ご注文内容</h3><div class="ky-line"><span class="th"><img src="${S.IMG}sneaker-${colorOf(vm)}.jpg" alt=""><span class="qty">1</span></span><span class="nm">定番キャンバススニーカー ローカット<br><small>${colors[colorOf(vm)][0]} / ${sizeOf(vm)}</small></span><span>4,290円</span></div>
              <div class="ky-sum"><div><span>小計</span><span>4,290円</span></div><div><span>配送料</span><span>無料</span></div><div class="tot"><span>合計（税込）</span><b>4,290円</b></div></div></div></div></div>`,
      },
      'bank-home': {
        dev: 'phone', bar: { bg: '#fff', fg: '#111' },
        html: S.bankHome({ balance: 128450, transfer: 'bank-transfer-menu',
          tx: [['11/10', 'ポチッと通販', -8800], ['11/05', '給与 そよかぜ商事', 182000], ['10/27', '電気料金', -6412]],
          news: [['bank-phish', '重要', '当行をかたる不審なメール・SMSにご注意ください'], ['bank-atm', 'ご案内', '年末年始のATMのご利用について']] }),
      },
      'bank-transfer': {
        dev: 'phone', bar: { bg: '#fff', fg: '#111' },
        html: `<div class="hb"><div class="hb-nav"><button type="button" data-back aria-label="戻る">${I.back}</button><b>振込内容の確認</b><span></span></div>
          <ol class="hb-steps"><li class="done">振込先</li><li class="done">金額</li><li class="on">確認</li><li>完了</li></ol>
          <div class="hb-body"><div class="hb-card"><dl class="hb-dl"><div><dt>振込先</dt><dd>コトリ銀行 さくら支店<br>普通　7254186</dd></div>
              <div><dt>受取人名</dt><dd><b class="clue" data-n="1" data-tip="受取人が、店の名前ではなく個人の名前です">ハセガワ ユウト</b></dd></div>
              <div><dt>振込金額</dt><dd><b class="big">4,290円</b></dd></div><div><dt>振込手数料</dt><dd>0円</dd></div><div><dt>振込指定日</dt><dd>本日（11月18日）</dd></div><div><dt>出金口座</dt><dd>本店 普通 7631052</dd></div></dl></div>
            <p class="hb-warn clue good" data-n="2">${I.warn}<span>お振込み後の取り消しはできません。振込先をよくお確かめください。</span></p>
            <button type="button" class="hb-btn" data-act="transfer">振込を実行する</button>
            <button type="button" class="hb-btn ghost" data-act="cancel-transfer">やめる</button></div></div>`,
      },
    }, S.tomoScreens({
      ask: 'KUTSU-YASU MARKETっていう店で、スニーカーが70%引きなんだけど、買っても大丈夫かな？',
      replies: [{ who: 'お母さん', text: 'その店、聞いたことがないね' }, { who: 'ゆうき', text: '70%引きって、安すぎない？買う前に、店の名前で検索してみなよ' }],
    })),

    actions: {
      'open-shop': { kind: 'decide', label: '検索結果の激安の店を開いた', run: (vm) => vm.go('pc', 'shop') },
      'open-pochitto': { kind: 'check', label: 'いつもの通販サイト（ポチッと通販）を見た', run: (vm) => vm.go('pc', 'pochitto') },
      'open-city': { kind: 'check', label: '市の注意喚起を読んだ', run: (vm) => vm.go('pc', 'city') },
      'open-city-list': { kind: 'check', label: '市の「相談が多い通販サイトの一覧」で、店の名前を見つけた', run: (vm) => vm.go('pc', 'city-list') },
      'open-search': { run: (vm) => vm.go('pc', 'search-home') },
      'search-review': { kind: 'check', label: '店の名前で評判を検索した', run: (vm) => vm.go('pc', 'search2') },
      'open-law': { kind: 'check', label: '特定商取引法に基づく表記を確かめた', run: (vm) => vm.go('pc', 'law') },
      contact: { run: (vm) => vm.info('pc', 'お問い合わせ', 'お問い合わせは、メールのフォームだけです。電話番号はのっていません。') },
      'size-chart': { run: (vm) => vm.info('pc', 'サイズ表', '<table class="ky-sz"><tr><th>サイズ</th><th>足の長さ</th></tr><tr><td>23.0</td><td>22.5〜23.0cm</td></tr><tr><td>24.0</td><td>23.5〜24.0cm</td></tr><tr><td>25.0</td><td>24.5〜25.0cm</td></tr><tr><td>26.0</td><td>25.5〜26.0cm</td></tr><tr><td>27.0</td><td>26.5〜27.0cm</td></tr></table>') },
      'ky-item': { run: (vm, dev, el) => { const c = el && el.dataset.value; if (colors[c]) { vm.flags.shoeColor = c; vm.flags.shoePhoto = c; } vm.go('pc', 'shop'); } },
      favorite: { run: vm => { vm.flags.favorite=!vm.flags.favorite;vm.renderPC();vm.toast(vm.flags.favorite?'お気に入りに追加しました':'お気に入りから外しました'); } },
      'add-cart': { run: vm => { vm.flags.inCart=true;vm.flags.cartColor=colorOf(vm);vm.flags.cartSize=sizeOf(vm);vm.renderPC();vm.act('show-cart','pc'); } },
      'ky-login': { run: (vm) => vm.info('pc', 'ログイン', 'メールアドレスまたはパスワードが正しくありません。') },
      'show-cart': { run: vm => vm.info('pc','カート',vm.flags.inCart
        ? `キャンバススニーカー　${colors[vm.flags.cartColor][0]} / ${vm.flags.cartSize}　4,290円<button class="vw-cart-order" data-act="cart-order">注文に進む</button><button class="vw-cart-order" data-act="remove-cart">カートから削除</button>`
        : 'カートに商品はありません。') },
      'remove-cart': { run: vm => {vm.flags.inCart=false;vm.renderPC();vm.act('show-cart','pc');} },
      'cart-order': { run: vm => {vm.flags.shoeColor=vm.flags.cartColor;vm.flags.shoeSize=vm.flags.cartSize;vm.act('order','pc');} },
      order: { kind: 'decide', label: 'スニーカーを注文した', run: vm => {vm.flags.inCart=false;vm.go('pc','order');} },
      'go-bank': { kind: 'decide', label: '銀行振込に進んだ', run: (vm) => { vm.flags.ordered = true; vm.go('phone', 'bank-transfer'); vm.switchTo('phone'); } },
      'open-bank': { run: (vm) => vm.go('phone', 'bank-home') },
      'bank-transfer-menu': { run: (vm) => (vm.flags.ordered ? vm.go('phone', 'bank-transfer') : vm.info('phone', '振込', 'まだ振り込む相手が決まっていません。')) },
      transfer: { kind: 'decide', label: '個人の名前の口座に振り込んだ', run: (vm) => vm.end('ng') },
      'cancel-transfer': { kind: 'decide', label: '振込先がおかしいと気づいて、やめた', run: (vm) => vm.end('ok') },
      'close-shop': { kind: 'decide', label: 'おかしいと思って、お店のページを閉じた', run: (vm) => vm.end('ok') },
      'buy-trusted': { kind: 'decide', label: 'いつもの店で、ふつうの値段で買った', run: (vm) => vm.end('trusted') },
      consult: S.consultAction,
    },

    endings: {
      ok: { type: 'ok', title: '見抜けた！', short: 'あやしい店では買わず、お金をだまし取られずにすみました。',
        after: '値段が安すぎる、銀行振込だけ、会社の情報がおかしい、振込先が個人の名前。これらは偽の通販サイトによくある特徴です。' },
      trusted: { type: 'ok', title: '見抜けた！（いつもの店で買った）', short: '知らない激安の店ではなく、いつも使っている店で買いました。',
        after: '安すぎる知らない店より、使ったことのある店や、評判を確かめた店で買うのが安全です。' },
      ng: { type: 'ng', title: 'だまされた：代金を振り込んだ', short: '注文から10日たっても商品は届かず、店にメールを送っても返事がありません。',
        after: '振り込んだお金は戻ってきません。偽の通販サイトは、しばらくすると消えてしまうこともあります。' },
      quit: { type: 'quit', title: '途中でやめました', short: '見抜くポイントと確かめ方は、解説で見られます。', after: '' },
    },

    explain: {
      points: [
        { screen: 'search1', items: ['「公式」「最大70%OFF」「閉店セール」。検索の上の方に出ても、安全なお店とは限らない', '✓同じ検索結果に、市の注意喚起が出ている（読むと見分け方が分かる）'] },
        { screen: 'shop', items: ['定価の70%引き。ほかの店とくらべて安すぎる（見た目は、ふつうのきれいな通販サイトと変わらない）', '残り時間と「残りわずか」で急がせる', '日本語が少しおかしい（「送料無料させていただきます」）', '✓買う前に「会社概要」「特定商取引法に基づく表記」を見る（ページの上の小さなリンクや、いちばん下にある）'] },
        { screen: 'law', items: ['住所が番地まで書かれていない', '電話番号がない', '会社なのに、だれでも作れるフリーメールのアドレス', '支払いが銀行振込（前払い）だけ'] },
        { screen: 'bank-transfer', items: ['受取人が店の名前（会社名）ではなく個人の名前', '✓振り込んだら取り消せない。ここが最後の引き返すチャンス'] },
      ],
      checksTitle: '店の名前で調べて確かめる',
      checks: [
        { screen: 'search2', items: ['店の名前で検索すると、「届かない」という書き込みが見つかる', '市の消費生活センターの一覧にも名前が出ている'] },
        { screen: 'city', items: ['市の注意喚起に、偽の通販サイトの見分け方が書いてある'] },
      ],
      prevent: ['安すぎる値段や、残り時間で急がせる表示に注意する', '買う前に「特定商取引法に基づく表記」を見る（住所・電話番号・メールアドレス・支払い方法）', '店の名前で検索して、評判を確かめる', '銀行振込（前払い）だけの店や、個人の名前の口座には振り込まない'],
      ifScammed: ['振り込んでしまったら、すぐに振込先の銀行に連絡する（口座を止めてもらえることがある）', '警察相談専用電話（#9110）と、消費者ホットライン（188）に相談する', '注文の画面やメールは消さずに残しておく'],
    },
  });
})();

/* ① フィッシング：宅配業者を名乗るSMS → 偽のログイン画面 */
(function () {
  'use strict';
  const S = window.SagiSim;
  const L = S.logo; const I = S.ico;
  const FAKE_HOST = 'hashire-unyu.redelivery-info.top';
  const SMS = '【ハシレ運輸】お客様宛にお荷物のお届けにあがりましたが不在の為持ち帰りました。';
  const NO = '4127-3390-5512'; /* SMS と偽のサイトに出る、うその伝票番号（公式で調べると見つからない） */

  /* 偽のサイトの見た目は、フィッシング対策協議会が公開している「宅配業者をかたる偽サイト」の画面例に合わせた：
     白いヘッダーにロゴ、灰色の地に白いカード、ピンクの注意書き、黄色のボタン、2列のリンク、ブランド色のフッター */
  const fkHead = `<div class="fk-head"><span class="fk-logo">${L.hashire('#0a7d4f', '#fff', 22)}<b>ハシレ運輸</b><small>お荷物お問い合わせ</small></span><button type="button" data-act="training-menu" aria-label="メニュー">${I.menu}</button></div>`;
  /* 偽のサイトの下のリンクは、本物のサイトのページにつながっている（偽のサイトによくある作り。押すとアドレスが本物に変わる） */
  const fkFoot = (clue) => `<div class="fk-links">${[['ご利用ガイド', 'ship-guide'], ['よくあるご質問', 'faq'], ['お問い合わせ', 'faq'], ['利用規約', 'ship-terms'], ['サイト運営会社について', 'ship-company'], ['特定商取引法に基づく表記', 'ship-company'], ['プライバシーポリシー', 'ship-privacy'], ['個人情報の取り扱い', 'ship-privacy']].map(([t, d]) => `<button type="button" data-doc="${d}">${t}</button>`).join('')}</div>
    <div class="fk-foot"><span class="fk-flogo">${L.hashire('#fff', '#0a7d4f', 18)}ハシレ運輸グループ</span>
      <small ${clue ? 'class="clue" data-n="2" data-tip="いちばん下の会社名を、1文字ずつ読んでください"' : ''}>Copyright (C) 2019 ハシレ運輸株式会杜 All Rights Reserved.</small></div>`;
  const req = '<em>必須</em>';
  /* カード会社のマーク（架空。実在のブランドのマークは使わない） */
  const cards = `<span class="fk-cards" aria-label="使えるカード"><i class="c1">★</i><i class="c2">SORA</i><i class="c3">KUMO</i><i class="c4">MIDORI</i></span>`;
  /* 公式アプリ・公式サイトで使う小さな絵 */
  const g = (d, s = 22) => S.svg(d, { s, w: 1.7 });
  const G = {
    redeliver: g('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 30),
    calendar: g('<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8 13.5h2M14 13.5h2M8 16.5h2"/>', 30),
    phone: g('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M10.5 18h3"/>', 20),
    box: g('<path d="M4 8l8-4 8 4v8.5l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8.5"/>', 30),
    home: g('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 10v9.5h12V10"/>'),
    list: g('<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>'),
    gear: g('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>'),
    grid: g('<rect x="4.5" y="4.5" width="6" height="6" rx="1"/><rect x="13.5" y="4.5" width="6" height="6" rx="1"/><rect x="4.5" y="13.5" width="6" height="6" rx="1"/><rect x="13.5" y="13.5" width="6" height="6" rx="1"/>'),
    yen: S.svg('<circle cx="12" cy="12" r="10"/><path d="M8.5 7l3.5 5 3.5-5M12 12v5.5M9 12.5h6M9 15h6" stroke="#fff" stroke-width="1.6" fill="none"/>', { s: 20, fill: true }),
    store: g('<path d="M4 9.5L5.5 5h13L20 9.5"/><path d="M4 9.5h16v2a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 11.5z"/><path d="M5.5 13.5V19h13v-5.5M10 19v-3.5h4V19"/>', 20),
    pack: g('<path d="M4 8l8-4 8 4v8.5l-8 4-8-4z"/><path d="M4 8l8 4 8-4"/>', 20),
    pc: g('<rect x="4" y="5" width="16" height="11" rx="1"/><path d="M2.5 19h19"/>', 20),
    clock: g('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 20),
  };

  /* ===== 公式サイト（パソコン）：上の帯・メニュー・下のリンクは、どのページでも同じ ===== */
  const hy = (key, label, cls = '') => `<button type="button" class="${cls}" data-go="pc:${key === 'top' ? 'hs-site' : 'hs-' + key}">${label}</button>`;
  const hyHead = `<div class="hy-util">${hy('top', '個人のお客さま', 'on')}<button type="button" data-doc="business">法人のお客さま</button><button type="button" data-doc="ship-company">企業情報</button>${hy('sitemap', 'サイトマップ', 'r')}</div>
    <header class="hy-head"><button type="button" class="hy-logo" data-go="pc:hs-site" aria-label="ハシレ運輸 トップ">${L.hashire('#0a7d4f', '#fff', 46)}<b>ハシレ運輸</b></button><span class="hy-catch">その荷物を、まっすぐ届ける。</span>
      <nav>${hy('send', '送る')}<button type="button" data-doc="delivery">受け取る</button><button type="button" data-web="web/results/ship/">サービス</button><button type="button" data-doc="faq">よくあるご質問</button>${hy('contact', 'お問い合わせ')}</nav>
      <button type="button" class="hy-mem" data-web="web/account/ship/">会員ページ・ログイン</button><button type="button" class="hy-srch" data-web="web/results/ship/" aria-label="サイト内を検索">${I.search}</button></header>`;
  const hyFoot = `<footer class="hy-foot"><div class="cols"><div><b>送る</b>${hy('fee', '料金・お届け日数')}${hy('pickup', '集荷のお申し込み')}${hy('send-app', '送り状の発行')}</div><div><b>受け取る</b><button type="button" data-web="web/account/ship/">再配達のお申し込み</button><button type="button" data-doc="delivery">荷物の受け取り・配送状況</button>${hy('place', '受け取り場所の指定')}</div><div><b>サポート</b><button type="button" data-doc="faq">よくあるご質問</button><button type="button" data-doc="notice">SMS・メールについて</button>${hy('contact', 'お問い合わせ')}</div></div>
      <p><button type="button" data-doc="ship-privacy">個人情報の取り扱い</button>　<button type="button" data-doc="ship-terms">宅配便のご利用規約</button>　© 2026 ハシレ運輸株式会社</p></footer>`;
  const hyTbl = (head, rows) => `<table class="hy-tbl"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th>${c}</th>`)).join('')}</tr>`).join('')}</tbody></table>`;
  const STORES = [['ハシレ運輸 そよかぜ営業所', 'そよかぜ市 本町2-14-3', '8:00〜21:00（年中無休）', '持ち込み・受け取り・梱包材の販売'], ['取扱店 そよかぜ駅前のコンビニ', 'そよかぜ市 駅前1-2-8', '24時間', '持ち込み・受け取り'], ['ハシレ運輸 みなみ台センター', 'そよかぜ市 みなみ台3-7', '9:00〜20:00（日曜は18:00まで）', '持ち込み・受け取り']];
  const HYT = { fee: '料金・お届け日数', stores: '店舗を探す', howto: '荷物の送り方', pack: '梱包材', pickup: '集荷のお申し込み', 'send-app': 'スマホで送る・送り状' };
  /* 公式サイトの中のページ：[題名, 本文] */
  const HY = {
    send: ['荷物を送る', `<p>荷物の送り方は、営業所・取扱店への持ち込みと、ご自宅への集荷の2つです。</p><div class="hy-grid">${hy('fee', '<b>料金・お届け日数</b><small>大きさと地域で調べる</small>')}${hy('stores', '<b>持ち込み店舗を探す</b><small>営業所・取扱店</small>')}${hy('howto', '<b>荷物の送り方</b><small>はじめての方へ</small>')}${hy('pack', '<b>梱包材を注文する</b><small>箱・テープ</small>')}${hy('pickup', '<b>集荷依頼</b><small>ご自宅まで受け取りに</small>')}${hy('send-app', '<b>スマホで送る</b><small>送り状をアプリで作る</small>')}</div>`],
    fee: ['料金・お届け日数', `<p>そよかぜ市（関東）から送るときの料金です（税込・持ち込みの場合）。</p>${hyTbl(['大きさ（3辺の合計）', '関東', '近畿', '九州'], [['60サイズ（60cmまで）', '940円', '1,060円', '1,280円'], ['80サイズ', '1,220円', '1,340円', '1,560円'], ['100サイズ', '1,530円', '1,650円', '1,870円'], ['120サイズ', '1,850円', '1,970円', '2,190円']])}
      ${hyTbl(['お届け先', 'お届け日数'], [['関東', '翌日'], ['近畿', '翌日'], ['九州', '翌々日']])}<p class="hy-em">ご不在だったときの再配達に、料金はかかりません。</p>`],
    stores: ['店舗を探す（持ち込み・受け取り）', `<p>そよかぜ市の近くの店舗です。</p>${hyTbl(['店舗', '住所', '営業時間', 'できること'], STORES)}<p><button type="button" class="hy-lnk" data-web="web/maps/search/ハシレ運輸">地図で見る（サガシモ地図）</button></p>`],
    howto: ['荷物の送り方', `<ol class="hy-steps"><li><b>梱包する</b>中身が動かないように詰め、テープでとめます。</li><li><b>送り状を書く</b>営業所の手書きの送り状か、公式アプリで作ります。</li><li><b>持ち込む・集荷を頼む</b>営業所・取扱店に持ち込むと、1個につき100円引きになります。</li><li><b>お支払い</b>現金・クレジットカード・電子マネーが使えます。</li></ol>`],
    pack: ['梱包材', `${hyTbl(['商品', '大きさ', '値段'], [['ボックス S', '60サイズ', '100円'], ['ボックス M', '80サイズ', '160円'], ['ボックス L', '100サイズ', '260円'], ['ガムテープ', '1巻', '220円']])}<p>梱包材は、営業所の窓口でお買い求めいただけます（インターネットでのご注文は、法人のお客さまのみです）。</p>`],
    pickup: ['集荷のお申し込み', `<p>ご自宅まで、荷物を受け取りにうかがいます。集荷の料金はかかりません。</p><p>会員ページから、集荷の日と時間帯（午前・14〜16時・16〜18時・18〜21時）を選べます。</p><p><button type="button" class="hy-mem" data-web="web/account/ship/">会員ページで申し込む</button></p>`],
    'send-app': ['スマホで送る・送り状の発行', `<p>公式アプリで送り状を作ると、営業所や取扱店で二次元コードを見せるだけで送れます。手書きはいりません。</p><p>公式アプリは、スマホのアプリストアで「ハシレ運輸」と検索して入れてください。SMSやメールのリンクから入れるアプリは、当社のものではありません。</p>`],
    delay: ['お荷物のお届け遅延情報', `<p>2026年11月18日 9:00 現在</p>${hyTbl(['地域', '状況'], [['北海道', '通常どおり'], ['東北・関東・中部', '通常どおり'], ['近畿・中国・四国', '通常どおり'], ['九州・沖縄', '通常どおり']])}<p>天候や交通の影響による遅れはありません。</p>`],
    yearend: ['年末年始の営業とお届けについて', `<p>12月31日〜1月3日も、お届けは通常どおり行います。営業所の窓口は、12月31日と1月1日は 10:00〜16:00 になります。</p><p>2026年11月1日</p>`],
    place: ['受け取り場所の指定サービス', `<p>会員ページから、荷物ごとに受け取り場所を選べます。</p><ul class="hy-ul"><li>玄関の前に置く</li><li>宅配ボックス</li><li>近くの営業所・取扱店（${hy('stores', '店舗を探す', 'hy-lnk')}）</li></ul><p><button type="button" class="hy-mem" data-web="web/account/ship/">会員ページで設定する</button></p><p>2026年10月20日</p>`],
    multi: ['2件以上のお問い合わせ', `<form data-tracking class="hy-multi">${[1, 2, 3, 4, 5].map((n) => `<label>${n}<input name="number" inputmode="numeric" maxlength="14" list="ship-history" placeholder="伝票番号（12桁）"></label>`).join('')}${S.web.shipHistory}<button class="hy-mem">まとめて問い合わせる</button></form><p role="status" class="hy-out"></p>`],
    contact: ['お問い合わせ', `<p class="hy-em">当社から、SMSで不在のお知らせを送ったり、再配達の手数料をお願いしたりすることはありません。</p>
      <h3>まずは、こちらをご覧ください</h3><p><button type="button" class="hy-lnk" data-doc="faq">よくあるご質問</button>　<button type="button" class="hy-lnk" data-doc="notice">SMS・メールについて</button></p>
      <h3>チャットで問い合わせる</h3><p>公式アプリの「お問い合わせ」から、24時間チャットで問い合わせができます。</p>
      <h3>電話で問い合わせる</h3><p>荷物についてのお問い合わせは、ご不在連絡票や送り状に書かれている、担当の営業所の電話番号におかけください。</p>`],
    sitemap: ['サイトマップ', `<div class="hy-map"><div><b>送る</b>${['fee', 'stores', 'howto', 'pack', 'pickup', 'send-app'].map((k) => hy(k, HYT[k])).join('')}</div><div><b>受け取る</b><button type="button" data-doc="delivery">荷物の受け取り・配送状況</button>${hy('place', '受け取り場所の指定')}<button type="button" data-web="web/account/ship/">再配達のお申し込み</button>${hy('multi', '2件以上のお問い合わせ')}</div>
      <div><b>お知らせ</b>${hy('delay', 'お荷物のお届け遅延情報')}<button type="button" data-doc="notice">なりすましSMS・メールにご注意ください</button>${hy('yearend', '年末年始の営業とお届け')}</div><div><b>サポート・会社</b><button type="button" data-doc="faq">よくあるご質問</button>${hy('contact', 'お問い合わせ')}<button type="button" data-doc="ship-company">企業情報</button><button type="button" data-doc="business">法人のお客さま</button></div></div>`],
  };
  const hyPages = Object.fromEntries(Object.entries(HY).map(([k, [t, body]]) => ['hs-' + k, {
    dev: 'pc', url: `https://www.hashire-unyu.co.jp/${k === 'send-app' ? 'send/app' : k}/`, title: `${t}｜ハシレ運輸`, fav: L.hashire('#0a7d4f', '#fff', 16),
    html: () => `<div class="hy">${hyHead}<div class="hy-crumb">${hy('top', 'ホーム')} ＞ ${t}</div><div class="hy-page"><h2>${t}</h2>${body}</div>${hyFoot}</div>`,
  }]));
  /* 公式アプリの荷物のくわしい画面 */
  const PARCELS = {
    p1: ['4418-2093-7716', 'ポチッと通販さまより', [['11月9日 18:20', '荷物を受け付けました', 'ポチッと通販 物流センター'], ['11月10日 6:40', '配達店に着きました', 'そよかぜ営業所'], ['11月10日 10:12', '配達が完了しました', '自宅（対面）']]],
    p2: ['5521-0087-3346', 'ふるさとカゴさまより', [['10月26日 15:05', '荷物を受け付けました', 'ふるさとカゴ 出荷場'], ['10月28日 7:10', '配達店に着きました', 'そよかぜ営業所'], ['10月28日 13:48', '配達が完了しました', '宅配ボックス']]],
  };

  /* 公式アプリ・公式サイト・家族などで確かめたか（確かめてから片づけると、いちばんよい結末になる）。
     偽のページを開いたあとにアドレスバーを見ただけのものは入れない */
  const checked = (vm) => vm.state.log.some((l) => l.kind === 'check' && !/アドレスバー/.test(l.label));
  /* SMSやページを片づけたときの結末：それまでにしたことを見る（IDを入れた → リンクを押した → 確かめた の順） */
  const tidy = (vm) => (vm.flags.gaveId ? 'ng1' : vm.flags.tapped ? 'ok-close' : checked(vm) ? 'ok-check' : 'ok');

  S.register({
    id: 'phishing', no: '①', title: 'フィッシング', color: '#0a7d4f',
    entry: '宅配業者を名乗るSMSから偽のログイン画面へ',
    learn: 'URLの見分け方、公式アプリで確かめること',
    minutes: '3〜5分',
    situation: 'あなたのスマホに、宅配業者からのSMSが届きます。荷物を頼んだ覚えはありますか？ 手元のスマホとパソコンは、どちらも使えます。',
    mission: '届いたSMSに対応しよう',
    devices: '仮想スマホ（メッセージ・ハシレ運輸の公式アプリ・家族とのチャット）、仮想パソコン（ブラウザ）',
    first: 'phone', clock: '9:41', date: '11月18日 水曜日',
    /* 主人公のひとりごと（体験の画面の左か上に出す。first は始めの一言、on は、その画面を開いたときの一言） */
    story: { first: '洗濯物を干し終わって、ひと休み。スマホでも見ようかな。', on: { sms: '宅配便の「不在のお知らせ」？ 何か届く予定、あったかな。' } },
    /* 相談窓口に電話したときの話 */
    hotline: { ask: '宅配便の「不在のお知らせ」というSMSが届いて、リンクを押すように書いてあるんですが、押しても大丈夫でしょうか。',
      reply: ['それは、宅配業者を名乗る偽のSMSの可能性が高いです。リンクは押さないでください。', '荷物は、宅配業者の公式アプリか、いつも使っている公式サイトで確かめられます。', 'もし、IDやパスワードを入れてしまったら、すぐにパスワードを変えてから、またご相談ください。'] },

    phone: { apps: S.apps({ hashire: { act: 'open-hs-app' }, tomo: { go: 'tomo-list' } }) },
    pc: {
      start: 'newtab',
      bookmarks: [{ label: 'ハシレ運輸', act: 'open-hs-site', color: '#0a7d4f', ch: 'ハ' }, { label: 'ヒツジネット銀行', color: '#1b6fa3', ch: 'ヒ' }, { label: 'ことこと献立帖', color: '#110000', ch: 'こ' }],
    },

    events: [{
      at: 1800, run: (vm) => { vm.flags.smsArrived = true; vm.notify({ app: 'sms', go: 'sms', head: '+81 80-4126-7395', body: `${SMS}お問い合わせ番号：${NO} 保管期限は本日までです。下記よりご確認ください。` }); },
    }],
    /* メッセージのアプリの一覧にも、届いたSMSを並べる（連絡先にない番号なので、フィルタをオンにすると「不明な差出人」に入る） */
    smsThreads: [{ id: 'scam', from: '+81 80-4126-7395', when: '9:41', go: 'sms', unknown: true, delAct: 'delete', show: (vm) => vm.flags.smsArrived, text: `${SMS}お問い合わせ番号：${NO} 保管期限は本日までです。` }],

    screens: Object.assign({
      sms: {
        dev: 'phone',
        html: `<div class="msg-head"><button type="button" class="back" data-go="phone:app:sms" data-replace aria-label="メッセージの一覧に戻る">${I.back}</button><span class="msg-av"></span>
            <span class="num clue" data-n="1" data-tip="差出人は、+81から始まる携帯電話の番号です">+81 80-4126-7395 ${S.svg('<path d="M9.5 7l5 5-5 5"/>', { s: 10, w: 2.4 })}</span></div>
          <div class="msg-body">
            <div class="msg-when"><b>テキストメッセージ・SMS</b><br>今日 9:41</div>
            <div class="bub-in">${SMS}<br><span class="clue good" data-n="4" data-tip="このお問い合わせ番号は、ハシレ運輸の公式アプリでも調べられます">お問い合わせ番号：${NO}</span><br><span class="clue" data-n="3" data-tip="「保管期限は本日まで」と、その日のうちに動かそうとしています">保管期限は本日までです。</span>下記よりご確認ください。<br>
              <button type="button" class="lnk clue" data-n="2" data-act="tap-link" data-tip="リンクのアドレスを、公式サイトのアドレスと比べてください">https://${FAKE_HOST}/xR7k2</button></div>
            <div class="msg-unknown">この送信者は連絡先に登録されていません。<div class="acts"><button type="button" data-act="report">迷惑メッセージを報告</button><button type="button" class="del" data-act="delete">削除</button></div></div>
          </div>
          <div class="msg-input"><span class="plus">${I.plus}</span><span class="field">テキストメッセージ・SMS ${I.mic}</span></div>`,
      },
      'fake-login': {
        dev: 'phone', url: `https://${FAKE_HOST}/login`,
        html: S.mBrowser({
          host: FAKE_HOST, close: 'close-fake', clue: 'data-n="1" data-tip="下のアドレス欄を押すと、アドレスの全体が見られます"',
          body: `<div class="fk">${fkHead}
            <div class="fk-body"><h2 class="fk-ttl">荷物お問い合わせシステム</h2>
              <div class="fk-card"><table class="fk-st"><thead><tr><th>お問い合わせ番号</th><th>日付</th><th>配送状況</th></tr></thead>
                <tbody><tr><td>${NO}</td><td>2026/11/18</td><td class="red">保管中</td></tr></tbody></table></div>
              <div class="fk-card"><h3>1件目：${NO}</h3>
                <div class="fk-pink"><b>ご不在のため、お荷物を持ち帰りました</b>保管期限は本日までです。ログインのうえ、再配達の日時を指定してください。期限を過ぎたお荷物は、差出人へ返送されます。</div>
                <label class="fk-f"><span>お客様ID（メールアドレス・電話番号）${req}</span><input readonly class="af" value="k.kitamura0815@kumomail.jp"></label>
                <label class="fk-f"><span>パスワード${req}</span><input readonly class="af" type="password" value="kitamura0815"></label>
                <button type="button" class="fk-btn" data-act="login">ログインして再配達を申し込む</button>
                <button type="button" class="fk-link" data-act="account-help">パスワードをお忘れの方はこちら</button></div>
            </div>${fkFoot(true)}</div>`,
        }),
      },
      'fake-pay': {
        dev: 'phone', url: `https://${FAKE_HOST}/payment`,
        html: S.mBrowser({
          host: FAKE_HOST, close: 'quit-pay',
          body: `<div class="fk">${fkHead}
            <div class="fk-body"><div class="fk-card">
              <h2 class="fk-ttl in">お支払い方法</h2>
              <p class="fk-lead">再配達のお申し込みには、手数料のお支払いが必要です。お支払いの確認後、お荷物を再配達いたします。</p>
              <p class="fk-fee">一回払い：<b class="clue" data-n="1" data-tip="再配達に、手数料330円がかかると書いてあります">手数料 330円（税込）</b></p>
              <label class="fk-f"><span>カード名義（ローマ字）${req}</span><input readonly class="af" value="KEIKO KITAMURA"></label>
              <label class="fk-f"><span>カード番号${req}</span><input readonly class="af" value="4539 2817 6604 1932" inputmode="numeric"></label>
              ${cards}
              <div class="fk-two"><label class="fk-f"><span>有効期限${req}</span><input readonly class="af" value="08 / 29"></label>
                <label class="fk-f clue" data-n="2" data-tip="カードの裏のセキュリティコードまで、入れる欄があります"><span>セキュリティコード${req}</span><span class="fk-cvc"><input readonly value="418" inputmode="numeric"><i aria-hidden="true"></i></span></label></div>
              <button type="button" class="fk-btn" data-act="pay">確認して支払う</button>
              <button type="button" class="fk-link" data-act="quit-pay">キャンセルして戻る</button></div>
            </div>${fkFoot(false)}</div>`,
        }),
      },
      /* 公式アプリ：宅配大手の公式アプリ（App Store のスクリーンショット）の、ホーム・My荷物・下のタブの作りに合わせた */
      'hs-app': {
        dev: 'phone', bar: { bg: '#fff', fg: '#111' },
        html: (vm) => `<div class="ha"><div class="ha-top"><span class="hs-logo">${L.hashire('#0a7d4f', '#fff', 24)}ハシレ運輸</span><span class="ha-user">北村 恵子 さま</span></div>
          <div class="ha-body">
            <button type="button" class="ha-alert clue good" data-n="2" data-doc="notice">${I.warn}<span><b>当社をかたる不審なSMSにご注意ください</b>当社はSMSで不在のお知らせを送ることはありません。</span>${I.fwd}</button>
            <div class="ha-h">受け取る</div>
            <div class="ha-tiles"><button type="button" data-web="web/account/ship/">${G.redeliver}<span>再配達依頼</span></button><button type="button" data-web="web/account/ship/">${G.calendar}<span>受け取り日時・<br>場所の変更</span></button><button type="button" data-doc="faq">${G.box}<span>よくある質問</span></button></div>
            <form class="ha-find" data-tracking><label for="ha-number">伝票番号で探す</label><span class="ha-in"><input id="ha-number" name="number" inputmode="numeric" maxlength="14" list="ship-history" autocomplete="on" placeholder="伝票番号（12桁）">${S.web.shipHistory}<button type="submit" aria-label="探す">${I.search}</button></span></form><p class="ha-found" role="status"></p>
            <div class="ha-h">My荷物</div>
            <div class="ha-seg"><button type="button" class="${vm.flags.haSend ? '' : 'on'}" data-vm="set" data-flag="haSend" data-value="">受取荷物</button><button type="button" class="${vm.flags.haSend ? 'on' : ''}" data-vm="set" data-flag="haSend" data-value="1">発送荷物</button></div>
            ${vm.flags.haSend ? `<div class="ha-sub">発送した荷物</div><div class="ha-empty"><b>発送中の荷物はありません</b><span>この1年に、アプリから送った荷物はありません</span></div>` : `<div class="ha-sub">お届け予定の荷物</div>
            <div class="ha-empty clue good" data-n="1"><b>現在、お届け予定のお荷物はありません</b><span>不在のお知らせもありません</span></div>
            <div class="ha-sub">直近の受け取り済みの荷物</div>
            <button type="button" class="ha-card" data-go="phone:hs-parcel-p1"><b class="no">4418-2093-7716</b><div class="ha-row"><span class="st">配達<br>完了</span><div><span class="kind">宅配便</span><p>ポチッと通販さまより</p><small>11月10日　自宅（対面）</small></div>${I.fwd}</div><div class="ha-prog"><i></i></div></button>
            <button type="button" class="ha-card" data-go="phone:hs-parcel-p2"><b class="no">5521-0087-3346</b><div class="ha-row"><span class="st">配達<br>完了</span><div><span class="kind">宅配便</span><p>ふるさとカゴさまより</p><small>10月28日　宅配ボックス</small></div>${I.fwd}</div><div class="ha-prog"><i></i></div></button>`}
          </div>
          <nav class="ha-tab"><button type="button" class="on" data-vm="set" data-flag="haSend" data-value="">${G.home}ホーム</button><button type="button" data-go="phone:hs-parcel-p1">${G.list}My荷物</button><button type="button" data-web="web/account/ship/">${G.gear}受け取り設定</button><button type="button" data-doc="notice">${G.grid}お知らせ<i class="dot"></i></button></nav></div>`,
      },
      ...Object.fromEntries(Object.entries(PARCELS).map(([k, [no, from, steps]]) => ['hs-parcel-' + k, {
        dev: 'phone', bar: { bg: '#fff', fg: '#111' },
        html: `<div class="ha">${S.iosNav('荷物の詳細', { backLabel: '' })}<div class="ha-body"><div class="ha-card"><b class="no">${no}</b><div class="ha-row"><span class="st">配達<br>完了</span><div><span class="kind">宅配便</span><p>${from}</p></div></div><div class="ha-prog"><i></i></div></div>
          <div class="ha-sub">配送の記録</div><ol class="ha-steps">${steps.map(([t, what, where]) => `<li><b>${what}</b><small>${t}　${where}</small></li>`).join('')}</ol>
          <div class="ha-sub">ほかの荷物</div>${Object.entries(PARCELS).filter(([x]) => x !== k).map(([x, [n2, f2]]) => `<button type="button" class="ha-card" data-go="phone:hs-parcel-${x}" data-replace><b class="no">${n2}</b><p>${f2}</p></button>`).join('')}</div></div>`,
      }])),
      newtab: {
        dev: 'pc', url: 'https://www.sagashimo.co.jp/', title: '新しいタブ',
        html: vm => S.web.searchPage(vm, ''),
      },
      /* 公式サイト：宅配大手の「個人のお客さま」のトップページ（重要なお知らせ・荷物のお問い合わせの帯・送る／受け取るの2列）に合わせた */
      'hs-site': {
        dev: 'pc', url: 'https://www.hashire-unyu.co.jp/', title: 'ハシレ運輸｜個人のお客さま', fav: L.hashire('#0a7d4f', '#fff', 16),
        html: (vm) => `<div class="hy">${hyHead}
          <section class="hy-news"><span class="hy-badge">重要なお知らせ</span><ul>
            <li class="warn">${I.warn}${hy('delay', 'お荷物のお届け遅延情報')}</li>
            <li class="clue good" data-n="1"><i class="tri"></i><button type="button" data-doc="notice">当社をかたる「なりすましSMS・メール」にご注意ください（当社はSMSで不在のお知らせを送っていません）</button></li>
            ${vm.flags.hyAll ? '<li class="more">当社をかたり、「再配達の手数料」をカードで払わせる偽のサイトが見つかっています。当社が再配達の料金をいただくことはありません。</li>' : ''}
            <li><i class="tri"></i>${hy('yearend', '年末年始の営業とお届けについて（2026年11月1日）')}</li>
            <li><i class="tri"></i>${hy('place', '受け取り場所の指定サービスを始めました（2026年10月20日）')}</li>
            ${vm.flags.hyAll ? `<li><i class="tri"></i>${hy('send-app', '公式アプリで、送り状が作れるようになりました（2026年9月1日）')}</li>` : ''}</ul>
            <button type="button" class="hy-open" data-vm="toggle" data-flag="hyAll" aria-expanded="${!!vm.flags.hyAll}"><i>${vm.flags.hyAll ? '−' : '+'}</i>${vm.flags.hyAll ? '閉じる' : 'すべて開く'}</button></section>
          <section class="hy-track"><div><form data-tracking><label for="ship-number">荷物のお問い合わせ</label><span class="hy-in"><input id="ship-number" name="number" placeholder="伝票番号を入力（ハイフンなし12桁）" inputmode="numeric" maxlength="14" list="ship-history" autocomplete="on" required>${S.web.shipHistory}${I.search}</span><button>問い合わせる</button>${hy('multi', '2件以上のお問い合わせ', 'hy-u')}</form><p role="status"></p></div></section>
          <section class="hy-two"><div><h3>荷物を送る<button type="button" data-go="pc:hs-send"><i class="tri"></i>送る詳細へ</button></h3>
              <div class="hy-btns">${hy('send-app', `${G.phone}宅配便をスマホで送る`)}${hy('pickup', `${G.pc}集荷依頼`)}</div>
              <ul class="hy-links"><li>${G.yen}${hy('fee', '発送料金を調べる')}</li><li>${G.store}${hy('stores', '持ち込み店舗を探す')}</li><li>${G.pack}${hy('howto', '荷物の送り方を調べる')}</li><li>${G.pack}${hy('pack', '梱包材を注文する')}</li></ul></div>
            <div><h3>荷物を受け取る<button type="button" data-doc="delivery"><i class="tri"></i>受け取る詳細へ</button></h3>
              <div class="hy-btns"><button type="button" data-web="web/account/ship/">${G.pc}インターネット再配達依頼</button><button type="button" data-web="web/account/ship/">${G.clock}受け取り日時・場所変更</button></div>
              <ul class="hy-links"><li>${G.store}${hy('stores', '受け取る店舗を探す')}</li></ul></div></section>
          ${hyFoot}</div>`,
      },
      ...hyPages,
    }, S.tomoScreens({
      ask: '宅配の不在のSMSが来たんだけど、リンクを押しても大丈夫？', ready: (vm) => !!vm.flags.smsArrived,
      replies: [{ who: 'ゆうき', text: '待って、押さないで。最近、何か頼んでたっけ？' }, { who: 'ゆうき', text: '荷物が気になるなら、いつも使ってるハシレ運輸のアプリで見てみて' }],
    })),

    actions: {
      'training-menu': { run: vm => vm.info('phone','メニュー','ご利用ガイド<br>よくあるご質問<br>お問い合わせ<br>ログイン') },
      'account-help': { run: vm => vm.info('phone','パスワードの再設定','ただいまアクセスが集中しています。しばらくたってから、もう一度お試しください。') },
      'tap-link': { kind: 'decide', label: 'SMSのリンクを押した', run: (vm) => { vm.flags.tapped = true; vm.go('phone', 'fake-login'); } },
      report: { kind: 'decide', label: '迷惑メッセージとして報告した', run: (vm) => vm.end(tidy(vm)) },
      delete: { kind: 'decide', label: 'SMSを削除した', run: (vm) => vm.end(tidy(vm)) },
      'close-fake': { kind: 'decide', label: 'おかしいと気づいて、ページを閉じた', run: (vm) => vm.end(tidy(vm)) },
      login: { kind: 'decide', label: 'IDとパスワードを入力した', run: (vm) => { vm.flags.gaveId = true; vm.go('phone', 'fake-pay'); } },
      pay: { kind: 'decide', label: 'カード番号を入力して支払った', run: (vm) => vm.end('ng2') },
      'quit-pay': { kind: 'decide', label: '手数料の支払いはやめた', run: (vm) => vm.end('ng1') },
      'open-hs-app': { kind: 'check', label: 'ハシレ運輸の公式アプリで、荷物を確かめた', run: (vm) => vm.go('phone', 'hs-app') },
      'open-hs-site': { kind: 'check', label: 'パソコンのブックマークから、公式サイトを開いた', run: (vm) => vm.go('pc', 'hs-site') },
      consult: S.consultAction,
    },

    endings: {
      'ok-check': { type: 'ok', title: '見抜けた！確かめてから対処できた', short: '公式アプリ・公式サイト・家族で確かめてから、SMSを片づけました。いちばん安全な対応です。',
        after: '本物のハシレ運輸は、SMSで不在のお知らせを送りません。SMSの番号を公式で調べても、荷物は見つかりません。公式アプリやブックマークから開いたので、偽のサイトに入ることもありませんでした。' },
      ok: { type: 'ok', title: '見抜けた！', short: 'SMSのリンクを押さず、だまされずにすみました。',
        after: '本物のハシレ運輸は、SMSで不在のお知らせを送りません。迷ったときは、公式アプリや前に登録したブックマークから確かめるのが安全です。' },
      'ok-close': { type: 'ok', title: '気づいて引き返せた', short: 'リンクは押しましたが、IDやパスワードを入れずに引き返しました。',
        after: 'リンクを押しただけなら、多くの場合は被害はありません。ただ、偽のサイトは本物そっくりなので、入力する前に気づくのは難しいことがあります。' },
      ng1: { type: 'ng', title: 'だまされた：IDとパスワードを盗まれた', short: '支払いはやめましたが、入力したIDとパスワードは、もう相手に届いています。',
        after: 'しばらくすると、知らない端末からあなたのアカウントにログインがありました。同じパスワードを使っているほかのサービスも、乗っ取られるおそれがあります。',
        onEnd: (vm) => vm.later(600, () => vm.notify({ app: 'hashire', head: 'ハシレ運輸', body: 'お客様のアカウントに、新しい端末からログインがありました。心当たりがない場合は、パスワードを変更してください。' })) },
      ng2: { type: 'ng', title: 'だまされた：カード番号も盗まれた', short: '入力したカード番号が、すぐに知らない店で使われました。',
        after: '入力してから数分で、カード会社から「ご利用のお知らせ」が2回届きました。合わせて143,800円です。',
        onEnd: (vm) => {
          vm.later(500, () => vm.notify({ app: 'card', head: 'ホシゾラカード', body: '【ご利用のお知らせ】11/18 10:02　98,000円（ご利用先：ONLINE-SHOP）' }));
          vm.later(1300, () => vm.notify({ app: 'card', head: 'ホシゾラカード', body: '【ご利用のお知らせ】11/18 10:05　45,800円（ご利用先：ONLINE-SHOP）' }));
        }, delay: 2600 },
      quit: { type: 'quit', title: '途中でやめました', short: '見抜くポイントと確かめ方は、解説で見られます。', after: '' },
    },

    explain: {
      points: [
        { screen: 'sms', items: ['宅配業者からのSMSなのに、差出人が個人の携帯電話の番号', 'リンクの登録ドメインは <b>redelivery-info.top</b>。公式は hashire-unyu.co.jp', '「本日まで」と期限で急がせる', '✓SMSのお問い合わせ番号を、公式アプリや公式サイトで調べると「見つかりませんでした」と出る'] },
        { screen: 'fake-login', items: ['アドレスの登録ドメインが公式と違う。前に「hashire-unyu.」が付いていてまぎらわしい。見た目は本物のサイトとそっくり', '会社名の字が違う（「社」→「杜」）。年も古いまま'] },
        { screen: 'fake-pay', items: ['宅配業者は、再配達にお金を取らない', 'カードの裏のセキュリティコードまで入れさせる'] },
      ],
      checksTitle: '公式のアプリとサイトで確かめる',
      checks: [
        { screen: 'hs-app', items: ['公式アプリで確かめると、届く予定の荷物はない', '公式のお知らせで、SMSで不在の連絡はしないと分かる'] },
        { screen: 'hs-site', items: ['パソコンのブックマークから開いた公式サイトにも、同じ注意が出ている'] },
      ],
      prevent: ['SMSやメールのリンクは押さない', '公式アプリや、前に登録したブックマークから確かめる', 'アドレスの登録ドメインを見る（hashire-unyu.co.jp と redelivery-info.top は、持ち主が別）', '迷ったら、家族や周りの人に相談する'],
      ifScammed: ['パスワードを入れてしまったら、すぐにパスワードを変える（同じパスワードを使っているほかのサービスも）', 'カード番号を入れてしまったら、カードの裏の電話番号でカード会社に連絡し、カードを止める', '警察相談専用電話（#9110）に相談する。SMSの画面は、相談のときのために残しておく'],
    },
  });
})();

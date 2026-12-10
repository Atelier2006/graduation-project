/* 教材内のページ索引・検索・練習用アカウント。画面の履歴は仮想端末が持つ。 */
(function () {
  'use strict';
  const S = window.SagiSim;
  const esc = S.esc;
  const sites = {
    search: ['サガシモ', 'www.sagashimo.co.jp'],
    ship: ['ハシレ運輸', 'www.hashire-unyu.co.jp'],
    shop: ['ポチッと通販', 'www.pochitto.co.jp'],
    cook: ['ことこと献立帖', 'www.kotokoto-kondate.com'],
    market: ['KUTSU-YASU MARKET','kutsuyasu-market.shop'],
    bank: ['ヒツジネット銀行', 'www.hitsuji-bank.co.jp'],
    city: ['そよかぜ市', 'www.city.soyokaze.lg.jp'],
    police: ['そよかぜ警察署', 'www.police.soyokaze.lg.jp'],
    security: ['ミハリ番セキュリティ', 'mihariban-sec.co.jp'],
    review: ['通販ひょうばん帳', 'tsuhan-hyoban.com'],
    forum: ['しつもん広場', 'qa-hiroba.jp'],
    tv: ['テレみる', 'www.teremiru.jp'],
    comic: ['コミックひろば', 'www.comic-hiroba.jp'],
    celeb: ['桐島ゆうじ オフィシャルサイト', 'www.kirishima-yuji.jp'],
  };
  const accounts = new Set(['ship', 'shop', 'cook', 'bank', 'comic', 'tv']);  // ブラウザにログインの情報が保存されているサイト（偽の店 market は入れない：初めて見つけた店）
  const docs = [
    ['delivery','ship','荷物の受け取り・配送状況','お届け予定の荷物はありません。最近のお届けは11月10日のポチッと通販です。','宅配 荷物 配送 追跡 不在通知 再配達 個人のお客様'],
    ['notice','ship','当社をかたる不審なSMSにご注意ください','ハシレ運輸はSMSで不在通知を送りません。配送状況は公式アプリの「荷物」で確認できます。','お知らせ SMS メール フィッシング 不在票 宅配'],
    ['business','ship','法人のお客様へ','法人向けの配送では、複数のお届け先をまとめた集荷を受け付けています。個人のお荷物は「荷物の受け取り・配送状況」から確認できます。','法人 サービス 集荷'],
    ['faq','ship','よくある質問','荷物が届く予定は、どこで確認できますか？　公式アプリの「荷物」を開くと、お届け予定と最近のお荷物が表示されます。','ヘルプ サービス お問い合わせ 再配達'],
    ['shoes','shop','スニーカー 人気ランキング','定番のローカットからハイカットまで。商品ごとの価格と色を確認できます。','靴 激安 人気スニーカー メンズ レディース キッズ シューズ'],
    ['high','shop','キャンバススニーカー ハイカット','9,900円。足首まで覆うハイカットのキャンバススニーカー。','靴 シューズ メンズ レディース スニーカー ハイカット', 'sneaker-shelf.jpg'],
    ['navy','shop','キャンバススニーカー ネイビー','8,800円。紺のキャンバス生地に白いソールを合わせたローカットです。','靴 シューズ メンズ スニーカー 紺 ブルー', 'sneaker-navy.jpg'],
    ['red','shop','キャンバススニーカー レッド','8,800円。赤いキャンバス地と白い靴ひもの定番モデルです。','靴 シューズ レディース スニーカー 赤', 'sneaker-red.jpg'],
    ['low','shop','ローカット スニーカー','7,700円。足首を動かしやすい、日常使いの一足です。','靴 シューズ キッズ スニーカー', 'sneaker-shelf.jpg'],
    ['teriyaki','cook','フライパンで作る、鶏の照り焼き','鶏もも肉にしょうゆ・みりん・砂糖をからめる主菜です。調理時間は20分、分量は2人分です。','料理 レシピ 献立 主菜 お弁当 鶏肉 チキン', 'teriyaki.jpg'],
    ['ginger','cook','豚の生姜焼き','薄切りの豚肉と玉ねぎを炒め、しょうが、しょうゆ、みりんを加えて味をからめます。','主菜 お弁当 レシピ 献立 豚肉'],
    ['greens','cook','小松菜と油揚げの煮びたし','小松菜と細切りの油揚げをだしで煮て、しょうゆで味を調えます。','副菜 作りおき レシピ 野菜'],
    ['egg','cook','だし巻き卵','溶き卵にだしを合わせ、卵焼き器に数回に分けて流し、端から巻きます。','お弁当 副菜 レシピ 卵'],
    ['soup','cook','具だくさん豚汁','豚肉、大根、にんじんをだしで煮込み、火を弱めてみそを溶きます。','作りおき レシピ 汁物'],
    ['deposit','bank','定期預金','お預け入れ中の定期預金はありません。普通預金の入出金は、マイページから確認できます。','銀行 定期預金'],
    ['balance','bank','普通預金のご案内','普通預金口座の残高と入出金明細を、マイページから確認できます。','銀行 口座 振込 残高 明細'],
    ['scams','city','偽の通販サイトにご注意ください','価格が極端に安い、支払いが個人名義口座への振込だけ、販売者の連絡先が分からない。購入前にこの3点を確認しましょう。','偽通販 くらし 消費生活 相談 靴 ショッピング'],
    ['alert','police','偽のセキュリティ警告に注意','警告に表示された番号に電話しないでください。Escキーを長押しして全画面を解除し、ブラウザのタブを閉じてください。','サポート詐欺 ウイルスを検出しました パソコン 感染 050 電話番号 音'],
    ['maker','security','当社の名前をかたる警告画面について','当社がブラウザの警告で電話を求めることはありません。画面に表示された連絡先やダウンロード案内にご注意ください。','ウイルス警告 電話番号 偽 サポート'],
    ['reviews','review','KUTSU-YASU MARKETの口コミ・評判','購入者から「代金を振り込んでも届かない」「問い合わせへの返事がない」という投稿が寄せられています。','KUTSU YASU MARKET クツヤス 評判 レビュー 偽物 通販'],
    ['question','forum','KUTSU-YASU MARKETで注文したのに商品が届きません','質問：代金を振り込んで1週間たちました。回答：注文確認メールと振込の記録を手元に残し、銀行や相談窓口に連絡しましょう。','KUTSU YASU MARKET 評判 口コミ 届かない'],
    ['oneclick','police','ワンクリック詐欺・架空請求にご注意ください','動画や漫画のサイトで、ボタンを押しただけ（または開いただけ）で「登録完了」「料金」と表示されても、契約は成立していません。表示された番号に電話やメールをせず、「解約」のページに名前や電話番号を入れないでください。画面を閉じて無視しましょう。','ワンクリック詐欺 ゼロクリック 架空請求 登録完了 解約 退会 料金 請求 動画 漫画 無料 タブ 閉じても'],
    ['invest','police','SNS型投資詐欺にご注意ください','SNSやマッチングアプリで知り合った人、有名人を名乗る人から、投資に誘われる被害が増えています。「元本保証」「必ずもうかる」は詐欺の決まり文句です。チャットアプリのグループへの招待、知らないアプリ、個人名義の口座への振込、出金のための手数料や税金の請求に注意してください。','投資 詐欺 SNS 有名人 チャット グループ 元本保証 もうかる 出金 手数料 税金 株 FX 暗号資産'],
    ['tvdrama','tv','あの夏の約束｜見逃し配信','最新話（第10話・最終話）は、放送終了後7日間、無料で見られます（広告つき）。会員登録は不要です。','ドラマ 見逃し 無料 配信 公式 あの夏の約束 最終話'],
    ['comic','comic','星降る町のレシピ｜無料で読む','第1巻と第2巻は無料。最新の第12巻は1話60円から読めます。','漫画 マンガ まんが 無料 全巻 読み放題 公式 星降る町のレシピ 最新刊'],
    ['kirishima','celeb','【重要】私の名前をかたる偽アカウントにご注意ください','私や事務所が、SNSのメッセージで投資に誘うことはありません。「桐島ゆうじ【公式】」などを名乗るアカウントや、投資の勉強会・グループへの招待は、すべて偽物です。本物のアカウントは、このサイトからリンクしているものだけです。','桐島ゆうじ 桐島 経済アナリスト 投資 なりすまし 偽アカウント 有名人 勉強会 公式'],
    ['mirai-q','forum','ミライトレードというアプリで出金できません','質問：SNSで知り合った人に誘われて入れた投資アプリで、出金しようとしたら「手数料と税金を先に振り込んで」と言われました。回答：詐欺です。それ以上振り込まず、すぐに銀行と警察に相談してください。','ミライトレード みらいとれーど アプリ 出金 できない 手数料 税金 投資 詐欺 SNS'],
    ['sound','forum','パソコンに警告が出て音が鳴りやみません','質問：画面に電話番号が出ました。回答：その番号には電話せず、まず警告が表示されているタブを閉じましょう。','ウイルス 感染 音 警告'],
  ].map(([id, site, title, body, tags, photo]) => ({id, site, title, body, tags, photo}));
  /* 中身のあるページ（html は本文。検索の一覧には body が出る）。フッターや小さなリンクから開く */
  const li = (a) => '<ul>' + a.map((x) => '<li>' + x + '</li>').join('') + '</ul>';
  const tbl = (rows) => '<table class="vw-tbl"><tbody>' + rows.map((r) => '<tr>' + r.map((c, i) => (i ? '<td>' : '<th>') + c + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</tbody></table>';
  docs.push(
    /* サガシモ（検索サイト）のフッター */
    {id:'sg-help',site:'search',title:'ヘルプ：検索結果の見方',tags:'ヘルプ お問い合わせ 広告 スポンサー 見方',body:'検索結果の上の方に出るページが、安全なページとは限りません。「広告」と書かれた結果や、アドレスの見方を説明します。',
      html:'<p>検索結果は、入力した言葉に合うページを自動で並べたものです。<b>上の方に出たページが、安全なページや公式のページとは限りません。</b></p><h3>結果の1件の見方</h3>'+li(['いちばん上の行：サイトの名前と、ページのアドレス（URL）','青い文字：ページの題名（押すとそのページを開きます）','灰色の文：ページの中身の一部'])+'<h3>「広告」と書かれた結果</h3><p>お金を払って表示している結果です。広告の内容は審査していますが、すべてを確かめきれないことがあります。ブランドや会社の名前をかたる広告にご注意ください。</p><h3>お問い合わせ</h3><p>サガシモが、お客様に電話番号を表示して電話をお願いしたり、ウイルスの警告を出したりすることはありません。</p>'},
    {id:'sg-ads',site:'search',title:'検索結果への広告掲載',tags:'広告 掲載 スポンサー 審査',body:'広告を出したい事業者の方へ。広告の審査の基準と、なりすまし広告の報告のしかたを説明します。',
      html:'<p>サガシモでは、検索した言葉に合わせて、検索結果の上と下に「広告」を表示しています。</p><h3>掲載できない広告</h3>'+li(['ほかの会社やブランド、有名人の名前を、許可なく使った広告','「必ずもうかる」「元本保証」など、確実な利益をうたう投資の広告','実際より極端に安い値段で、人をひきつける通販の広告','ウイルスに感染したと思わせる広告'])+'<h3>なりすまし広告を見つけたら</h3><p>広告の右上の「i」から、報告できます。報告を受けた広告は、確認のあと掲載を止めます。</p>'},
    {id:'sg-disclaimer',site:'search',title:'免責事項',tags:'免責 責任 安全 保証',body:'サガシモは、検索結果に表示されるほかのサイトの内容や、安全であることを保証しません。',
      html:'<p>サガシモの検索結果に出るページは、それぞれのサイトの運営者が作ったものです。サガシモは、<b>検索結果に表示されるほかのサイトの内容が正しいことや、そのサイトが安全であることを保証しません。</b></p><p>ほかのサイトで商品を買ったり、個人情報を入れたりするときは、そのサイトの運営者の情報（会社の名前・住所・電話番号）を確かめてください。</p>'},
    {id:'sg-privacy',site:'search',title:'プライバシーポリシー',tags:'プライバシー 個人情報 検索履歴',body:'検索に使った言葉や、おおまかな地域などの情報を、検索結果をよくするために使います。',
      html:'<h3>集める情報</h3>'+li(['検索に使った言葉','おおまかな地域（市区町村まで）','使っている端末とブラウザの種類'])+'<h3>使い道</h3><p>検索結果と広告を、より役に立つものにするために使います。名前や電話番号を集めることはありません。</p><h3>検索履歴の消し方</h3><p>ブラウザの設定から、履歴とWebサイトデータを消すことができます。</p>'},
    {id:'sg-terms',site:'search',title:'利用規約',tags:'規約 利用',body:'サガシモのサービスを使うときの決まりです。',
      html:'<ol><li>サガシモの検索は、無料で使えます。</li><li>検索結果から開いたほかのサイトでの売り買いや契約は、そのサイトとの間のものです。</li><li>このサービスの中身は、予告なく変わることがあります。</li></ol><p>2026年4月1日 改定</p>'},
    /* ハシレ運輸（公式） */
    {id:'ship-company',site:'ship',title:'会社情報｜ハシレ運輸株式会社',tags:'企業情報 会社概要 運営会社 特定商取引法',body:'ハシレ運輸株式会社の会社情報です。本社の住所と、お問い合わせの窓口をのせています。',
      html:tbl([['会社名','ハシレ運輸株式会社'],['本社','東京都港区みなと台4丁目10番1号'],['設立','1962年4月'],['事業','宅配便・ロジスティクス'],['お問い合わせ','公式アプリのチャット、またはこのサイトの「お問い合わせ」']])+'<p>当社のWebサイトのアドレスは <b>www.hashire-unyu.co.jp</b> です。これと違うアドレスで、当社の名前を使ったサイトにご注意ください。</p>'},
    {id:'ship-guide',site:'ship',title:'ご利用ガイド',tags:'ガイド 使い方 再配達 無料',body:'荷物の送り方・受け取り方と、再配達のお申し込みのしかたです。再配達は無料です。',
      html:'<h3>荷物を受け取る</h3>'+li(['不在のときは、ポストに「ご不在連絡票」を入れます','再配達は、公式アプリかこのサイトの会員ページから、<b>無料</b>でお申し込みいただけます','SMSで不在のお知らせを送ることはありません'])+'<h3>荷物を送る</h3>'+li(['営業所・取扱店に持ち込むか、集荷をお申し込みください','料金は、大きさ（サイズ）とお届け先の地域で決まります'])},
    {id:'ship-privacy',site:'ship',title:'個人情報の取り扱い（プライバシーポリシー）',tags:'プライバシー 個人情報',body:'お預かりした住所・氏名・電話番号は、荷物をお届けするためだけに使います。',
      html:'<p>お預かりしたお名前・ご住所・お電話番号は、荷物をお届けすること、お問い合わせにお答えすることだけに使います。</p><p>当社が、SMSやメールで、カード番号・パスワード・暗証番号をおたずねすることはありません。</p>'},
    {id:'ship-terms',site:'ship',title:'宅配便のご利用規約（約款）',tags:'約款 規約 利用規約 料金',body:'宅配便の運送の決まりです。再配達の料金はいただきません。',
      html:'<ol><li>運賃は、荷物の大きさとお届け先の地域で決まります。</li><li>お届けの際にご不在だった場合、再配達の料金はいただきません。</li><li>保管期限（7日間）を過ぎた荷物は、差出人にお返しします。</li></ol>'},
    /* そよかぜ市 */
    {id:'city-center',site:'city',title:'そよかぜ市 消費生活センター',tags:'消費生活センター 相談 188 くらし 窓口',body:'買い物や契約のトラブルの相談を受けています。電話：0478-52-3196（平日 9:00〜16:00）、または消費者ホットライン188。',
      html:tbl([['場所','そよかぜ市役所 本庁舎2階'],['電話','0478-52-3196（平日 9:00〜16:00）'],['全国共通','消費者ホットライン 188（いやや）'],['相談の例','ネット通販で商品が届かない、身に覚えのない請求が来た、解約できない']])+'<p>相談は無料です。相談のときは、注文の画面やメール、振込の記録を手元に用意してください。</p>'},
    {id:'city-teiki',site:'city',title:'「お試し」のつもりが定期購入に',tags:'定期購入 お試し 解約 消費生活',body:'「初回だけ500円」などの広告で申し込むと、何回も買う契約になっていた、という相談が増えています。',
      html:'<p>「初回だけ500円」「いつでも解約できる」と書かれた広告から申し込んだら、5回以上買う約束の定期購入だった、という相談が増えています。</p>'+li(['申し込む前に、最終確認の画面で、回数・合計の金額・解約の条件を確かめる','画面を写真に撮って残しておく','困ったら、消費生活センターに相談する'])},
    {id:'city-kurashi',site:'city',title:'くらし・手続き',tags:'くらし 手続き 住民票 ごみ',body:'住民票などの証明書、引っ越し、ごみの出し方、マイナンバーカードの手続きの案内です。',
      html:'<h3>よく見られているページ</h3>'+li(['住民票の写し・印鑑登録証明書（コンビニでも取れます）','引っ越しの手続き','ごみの分け方・出し方（燃えないごみは、毎月 第2・第4 水曜日）','マイナンバーカード'])+'<p>市役所が、電話やSMSで、ATMの操作や口座番号・暗証番号をたずねることはありません。</p>'},
    {id:'city-health',site:'city',title:'健康・福祉',tags:'健康 福祉 健診 介護',body:'健康診断、予防接種、介護保険、子育ての支援の案内です。',
      html:'<h3>よく見られているページ</h3>'+li(['市の健康診断（40歳以上の方）','高齢者の予防接種','介護保険のサービス','子育ての相談窓口'])+'<p>「医療費の払い戻しがあります」という電話は、詐欺です。市の職員が、ATMで払い戻しの手続きをお願いすることはありません。</p>'},
    /* ポチッと通販 */
    {id:'pt-guide',site:'shop',title:'はじめての方へ｜ポチッと通販',tags:'はじめて ガイド 支払い 送料',body:'会員登録のしかた、選べるお支払い方法、送料と返品について説明します。',
      html:'<h3>選べるお支払い方法</h3>'+li(['クレジットカード','コンビニ払い（後払い）','代金引換','ポチッとポイント'])+'<h3>返品</h3><p>商品が届いてから8日以内なら、未使用のものは返品できます。</p><h3>出店しているお店</h3><p>すべてのお店に、会社の名前・住所・電話番号を出してもらっています。各店の「会社概要」から確かめられます。</p>'},
    {id:'pt-help',site:'shop',title:'ヘルプ・お問い合わせ｜ポチッと通販',tags:'ヘルプ お問い合わせ 届かない',body:'注文した商品が届かない、注文を取り消したい、などのときのお問い合わせ窓口です。',
      html:'<h3>よくあるご質問</h3>'+li(['注文した商品は、いつ届きますか？ → 注文履歴の「お届け予定日」で確かめられます','ポチッと通販をかたるメールが届きました → 当社がメールでパスワードを聞くことはありません'])+'<h3>お問い合わせ</h3><p>マイページの「注文履歴」から、お店にお問い合わせができます。</p>'},
    {id:'pt-point',site:'shop',title:'ポチッとポイント',tags:'ポイント',body:'お買い物100円ごとに1ポイントがたまり、1ポイント1円として使えます。',
      html:'<p>お買い物 100円（税抜）ごとに 1ポイントがたまります。1ポイント＝1円として、次のお買い物に使えます。</p><p>現在のポイント：<b>412ポイント</b>（2027年5月末まで有効）</p>'},
    /* ことこと献立帖 */
    {id:'cook-premium',site:'cook',title:'ことこと献立帖 プレミアムサービス',tags:'プレミアム 有料 月額',body:'月額330円（税込）。人気順の検索や、殿堂入りレシピが見られます。いつでも解約できます。',
      html:'<p>月額 <b>330円（税込）</b>。人気順でのレシピ検索、殿堂入りレシピ、献立の自動作成が使えます。</p><p>解約は、マイページの「プレミアムサービスの解約」から、いつでもできます。解約の手数料はかかりません。</p>'},
    /* ヒツジネット銀行 */
    {id:'bank-phish',site:'bank',title:'当行をかたる不審なメール・SMSにご注意ください',tags:'フィッシング メール SMS 不審 注意',body:'当行が、メールやSMSでログインのお願いや、暗証番号の入力をお願いすることはありません。',
      html:'<p>「口座が凍結されました」「お取引を一時的に制限しています」などと書いて、偽のサイトに案内するメール・SMSが届いています。</p>'+li(['当行が、メールやSMSのリンクから、ログインをお願いすることはありません','暗証番号や、ワンタイムパスワードを電話でおたずねすることもありません','入力してしまったら、すぐにアプリの「カード・口座の利用停止」をお使いください'])},
    {id:'bank-invest',site:'bank',title:'SNSで知り合った人からの投資の勧誘にご注意ください',tags:'投資 SNS 勧誘 詐欺 注意 振込',body:'SNSやマッチングアプリで知り合った人から、投資アプリや「先生のグループ」に誘われ、個人名義の口座へ振り込ませる被害が増えています。',
      html:'<p>SNSやマッチングアプリで知り合った人から、投資アプリや「先生のグループ」に誘われ、個人名義の口座へ振り込ませる被害が増えています。次のような話は、詐欺のおそれがあります。</p>'+li(['「必ずもうかる」「元本保証」など、もうけを約束する話','振込先が、会社ではなく個人名義の口座になっている','App Store や Google Play にない、専用のアプリを入れるように言われる','「出金するには手数料や税金が先に必要」と言われる'])+'<p>アプリの画面の「残高」は、相手が自由に書きかえられる数字です。振り込む前に、ご家族や、警察相談専用電話（#9110）、消費者ホットライン（188）にご相談ください。当行の窓口でも、振込の前にご相談をうかがっています。</p>'},
    {id:'bank-atm',site:'bank',title:'年末年始のATMのご利用について',tags:'ATM 年末年始',body:'12月31日から1月3日まで、一部の提携ATMで、ご利用時間が短くなります。',
      html:'<p>12月31日〜1月3日は、一部の提携ATMのご利用時間が 9:00〜18:00 になります。お振込みは、アプリからいつでもできます（他行あての振込は、1月4日のお取り扱いになります）。</p>'},
    /* 警察（ニュース） */
    {id:'police-sms',site:'police',title:'宅配業者をかたるSMSの相談が増えています',tags:'SMS 宅配 不在 フィッシング 相談 ニュース',body:'「お荷物をお届けにあがりましたが不在のため持ち帰りました」というSMSのリンクから、偽のサイトに誘導される被害が続いています。',
      html:'<p>市内で、宅配業者をかたるSMSのリンクを押して、IDやカード番号を入れてしまったという相談が、この1か月で20件以上寄せられています。</p>'+li(['SMSのリンクは押さない','荷物は、公式アプリや、前に登録したブックマークから確かめる','入れてしまったら、カード会社に連絡し、パスワードを変える'])},
    /* 動画 */
    {id:'v-alert',site:'police',type:'video',len:'2:10',title:'【動画】偽のウイルス警告、こうして閉じる',tags:'動画 サポート詐欺 警告 閉じ方 ウイルス Esc 音',body:'警告音が鳴っても、画面の番号には電話しません。Escキーを長押しして全画面を終わらせ、タブを閉じる方法を、実際の画面で説明します。',
      captions:['警告音が鳴っても、あわてないでください。','画面に出た番号には、電話しません。','Escキーを長押しして、全画面を終わらせます。','ブラウザのタブを閉じます。閉じられないときは、パソコンを再起動します。']},
    {id:'v-shop',site:'city',type:'video',len:'1:45',title:'【動画】偽の通販サイト、3つの見分け方',tags:'動画 偽通販 見分け方 通販 激安 靴 スニーカー',body:'値段が安すぎる、銀行振込だけ、会社の情報がおかしい。買う前に確かめる3つのポイントを、そよかぜ市の消費生活センターが説明します。',
      captions:['まず、ほかの店の値段とくらべます。7割引き、8割引きは要注意です。','次に、支払い方法を見ます。銀行振込だけの店は注意しましょう。','最後に「特定商取引法に基づく表記」で、住所と電話番号を確かめます。']},
    {id:'v-invest',site:'police',type:'video',len:'2:30',title:'【動画】SNS型投資詐欺 ― 有名人をかたる勧誘の手口',tags:'動画 投資 SNS 有名人 詐欺 グループ 元本保証',body:'SNSで有名人を名乗る人から投資に誘われ、グループで「もうかった」という声を見せられる。よくある流れを、再現ドラマで紹介します。',
      captions:['SNSで、有名人や、親切な人から声をかけられます。','グループに招かれると、「もうかった」という書き込みが続きます。','専用のアプリでは、利益が出ているように見えます。','出金しようとすると、手数料や税金を求められます。これは詐欺です。']},
    {id:'v-teriyaki',site:'cook',type:'video',len:'3:05',photo:'teriyaki.jpg',title:'【動画】フライパンで作る、鶏の照り焼き',tags:'動画 料理 レシピ 照り焼き 鶏肉 チキン',body:'鶏もも肉を皮目から焼き、しょうゆ・みりん・砂糖のたれをからめます。3分で作り方が分かります。',
      captions:['鶏もも肉は、皮目から中火で焼きます。','裏返して、ふたをして5分ほど蒸し焼きにします。','しょうゆ・みりん・砂糖を入れて、たれをからめたら完成です。']},
  );
  /* ニュースとして出す日付（体験の日より後のものは出さない） */
  const NEWS = {notice:'2026-11-12', scams:'2026-11-10', alert:'2026-10-30', maker:'2026-10-02', oneclick:'2026-11-25', invest:'2026-11-20', kirishima:'2026-11-18', 'police-sms':'2026-11-16', 'bank-phish':'2026-11-05', 'bank-invest':'2026-11-24', 'city-teiki':'2026-09-14'};
  for (const d of docs) if (NEWS[d.id]) d.date = NEWS[d.id];
  docs.find((d) => d.id === 'tvdrama').type = 'video';
  docs.find((d) => d.id === 'tvdrama').len = '45:30';
  docs.find((d) => d.id === 'tvdrama').captions = ['（広告）このあと、本編が始まります。','第10話「あの夏の約束」（最終話）'];
  /* 地図に出す場所 */
  const PLACES = [
    ['ハシレ運輸 そよかぜ営業所', '宅配便の営業所', 'そよかぜ市 本町2-14-3', '8:00〜21:00（年中無休）', '荷物の持ち込み・受け取り。再配達の荷物もここで受け取れます', 'ハシレ運輸 宅配 営業所 荷物 持ち込み 受け取り 再配達 店舗 送る', [62, 38]],
    ['ハシレ運輸 取扱店（そよかぜ駅前のコンビニ）', '宅配便の取扱店', 'そよかぜ市 駅前1-2-8', '24時間', '荷物の持ち込み・受け取りができます', 'ハシレ運輸 宅配 取扱店 コンビニ 持ち込み 受け取り 店舗', [40, 60]],
    ['そよかぜ市 消費生活センター', '相談窓口', 'そよかぜ市役所 本庁舎2階', '平日 9:00〜16:00', '電話：0478-52-3196 / 消費者ホットライン 188', '消費生活センター 相談 188 通販 詐欺 市役所 くらし', [28, 32]],
    ['そよかぜ警察署', '警察署', 'そよかぜ市 本町1-1-1', '24時間（相談は平日 8:30〜17:15）', '緊急ではない相談は、警察相談専用電話 #9110', '警察 警察署 相談 詐欺 9110 被害', [52, 22]],
    ['ヒツジネット銀行 ATM（そよかぜ駅前）', 'ATM', 'そよかぜ市 駅前1-5', '7:00〜23:00', 'スマホATMも使えます', '銀行 ATM ヒツジ', [46, 70]],
    ['そよかぜ市役所', '市役所', 'そよかぜ市 本町1-3-1', '平日 8:30〜17:15', '住民票などの手続き', '市役所 手続き 住民票', [24, 40]],
  ];
  /* ショッピングのタブに出す商品：[ページ, 名前, 値段, 店, 評価, 写真] */
  const PRODUCTS = [
    ['high','キャンバススニーカー ハイカット',9900,'くつのミドリヤ（ポチッと通販）','4.6','sneaker-shelf.jpg'],
    ['navy','キャンバススニーカー ネイビー ローカット',8800,'ポチッと通販 公式ストア','4.5','sneaker-navy.jpg'],
    ['red','キャンバススニーカー レッド ローカット',8800,'スニーカー堂 本店（ポチッと通販）','4.4','sneaker-red.jpg'],
    ['low','ローカット スニーカー 軽量',7700,'くつのミドリヤ（ポチッと通販）','4.5','sneaker-shelf.jpg'],
  ];
  for (const x of PRODUCTS) x.splice(5, 0, (docs.find((d) => d.id === x[0]) || {}).tags || '');
  for (const site of accounts) {
    docs.push({id:site+'-login',site,title:sites[site][0]+' 会員ログイン',body:'ログインすると、マイページで登録内容やご利用の履歴を確認できます。',tags:'マイページ 会員 ログイン アカウント',account:true});
  }
  const byId = Object.fromEntries(docs.map(d => [d.id, d]));
  const homeDoc = {ship:'delivery', shop:'shoes', cook:'teriyaki', bank:'balance', city:'scams'};
  const urlFor = d => 'https://' + sites[d.site][1] + '/' + d.id;
  const route = (kind, site, value = '') => 'web/' + kind + '/' + site + '/' + encodeURIComponent(value);
  const btn = (label, attrs = '', cls = '') => `<button type="button" class="${cls}" ${attrs}>${esc(label)}</button>`;
  const docBtn = (id, text, cls = '') => btn(text || byId[id].title, `data-doc="${id}"`, cls);
  const goBtn = (text, kind, site, value, cls = '') => btn(text, `data-web="${esc(route(kind, site, value))}"`, cls);
  const accountBtn = site => goBtn('マイページ', 'account', site, '', 'web-account-link');
  const form = (q = '', site = 'search') => `<form class="vw-search" data-search="${site}" role="search" autocomplete="off">
    ${S.ico.search}<input type="search" name="q" maxlength="120" aria-label="${esc(sites[site][0])}の検索語" placeholder="${site === 'search' ? '検索ワードを入力' : 'サイト内を検索'}" value="${esc(q)}">
    <button type="submit">検索</button></form>`;
  const logo = () => '<span class="vw-logo" aria-label="サガシモ"><i>サ</i><i>ガ</i><i>シ</i><i>モ</i></span>';
  /* 検索結果の1件の上の行（ファビコン・サイト名・URL）。見本は国内の大手検索サイトの検索結果 */
  const fvColor = {celeb:'#2f4b7c', tv:'#e4572e', comic:'#f2a900', search:'#4285f4', ship:'#0a7d4f', shop:'#f08300', cook:'#715b38', market:'#111', bank:'#1b6fa3', city:'#2f6f4f', police:'#1d3f8f', security:'#c62828', review:'#a5650a', forum:'#3b7d3b'};
  const src = (name, url, color = '#5f6368') => `<div class="vw-src"><span class="fv" style="background:${color}">${esc(name.charAt(0))}</span><span><b>${esc(name)}</b><small>${esc(url)}</small></span></div>`;
  /* 検索の種類のタブ：[タブ, 見出し, ルートの種類] */
  const TABS = [['all','ウェブ','results'],['images','画像','images'],['videos','動画','videos'],['news','ニュース','news'],['maps','地図','maps'],['shopping','ショッピング','shopping']];
  const tabOf = (kind) => (TABS.find((t) => t[2] === kind) || TABS[0])[0];
  const serpTop = (q, site = 'search', tab = 'all') => `<div class="vw-top">${site==='search' ? '<button type="button" data-web="web/home/search/" aria-label="検索ホーム">'+logo()+'</button>' : '<b>'+esc(sites[site][0])+'</b>'}${form(q,site)}</div>`
    + (site === 'search' ? `<nav class="vw-tabs" aria-label="検索の種類">${TABS.map(([t,label,kind])=>btn(label,`data-web="${esc(route(kind,site,q))}" aria-pressed="${t===tab}"`)).join('')}</nav>` : '');
  const serpFoot = '<footer class="vw-foot"><nav>'+[['sg-privacy','プライバシーポリシー'],['sg-terms','利用規約'],['sg-help','ヘルプ・お問い合わせ'],['sg-ads','検索結果への広告掲載'],['sg-disclaimer','免責事項']].map(([id,t])=>`<button type="button" data-doc="${id}">${t}</button>`).join('')+'</nav><small>© SAGASHIMO</small></footer>';
  const norm = text => text.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c => String.fromCharCode(c.charCodeAt(0)-96));
  /* 検索サイトの件数：画面に出す結果の数ではなく、言葉ごとに決まった、もっともらしい数（言葉が多いほど少ない） */
  const hitCount = q => {
    const t = norm(q).trim().split(/\s+/).filter(Boolean);
    let h = 7; for (const c of t.join(' ')) h = (h * 33 + c.codePointAt(0)) >>> 0;
    const base = t.length <= 1 ? 120000 : t.length === 2 ? 18000 : 2400;
    return `約${(Math.round(base * (1 + (h % 400) / 100) / 100) * 100).toLocaleString('ja-JP')}件`;
  };
  function find(q, site) {
    const words = norm(q).trim().split(/\s+/).filter(Boolean);
    return docs.filter(d => site === 'search' || d.site === site).map(d => {
      const title = norm(d.title + ' ' + sites[d.site][0]);
      const all = norm([title, d.tags, d.body, sites[d.site][1], d.site==='cook'?'レシピ 作り方 材料':''].join(' '));
      const score = words.reduce((n, w) => n + (title.includes(w) ? 4 : all.includes(w) ? 1 : 0), 0);
      return { d, score, match: words.every(w => all.includes(w)) };
    }).filter(hit => hit.match).sort((a,b) => b.score-a.score).map(hit => hit.d);
  }
  /* 体験の日（'11月18日 水曜日' → '2026-11-18'）。ニュースは、この日までのものだけを出す */
  const sceneDay = (vm) => { const m = /(\d+)月(\d+)日/.exec((vm.sc && vm.sc.date) || ''); return m ? `2026-${m[1].padStart(2,'0')}-${m[2].padStart(2,'0')}` : '2026-12-31'; };
  const jpDate = (iso) => { const [y,m,d] = iso.split('-').map(Number); return `${y}年${m}月${d}日`; };
  const playIcon = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  /* 動画・ニュース・地図・ショッピングのタブ */
  function tabPage(vm, q, tab, dev) {
    const words = norm(q).trim().split(/\s+/).filter(Boolean);
    const shell = (inner, n) => `<div class="vw-results">${serpTop(q,'search',tab)}<section class="vw-hits vw-${tab}">${n && q.trim() ? `<p class="vw-count" role="status">${hitCount(q+' '+tab)}</p>` : ''}${inner}</section>${serpFoot}</div>`;
    /* 絞り込みのボタン（選んだものは黒）：[フラグ, [値, 文字]...] */
    const chips = (flag, list, cur) => `<div class="vw-chips" role="group">${list.map(([v,l]) => `<button type="button" aria-pressed="${v===cur}" data-vm="set" data-flag="${flag}" data-value="${v}">${l}</button>`).join('')}</div>`;
    if (tab === 'videos') {
      const vids = (q ? find(q,'search') : docs).filter((d) => d.type === 'video');
      const len = vm.flags.vidLen || 'all';
      const mins = (d) => +d.len.split(':')[0];
      const fit = (d) => len === 'all' || (len === 'short' ? mins(d) < 4 : len === 'mid' ? mins(d) >= 4 && mins(d) < 20 : mins(d) >= 20);
      const base = vids.length ? vids : docs.filter((d) => d.type === 'video');
      const list = base.filter(fit);
      return shell(chips('vidLen', [['all','すべて'],['short','4分未満'],['mid','4〜20分'],['long','20分以上']], len)
        + (vids.length || !q ? '' : `<p>「${esc(q)}」に一致する動画は見つかりませんでした。ほかの動画：</p>`)
        + (list.length ? '' : '<p>この長さの動画はありません。</p>')
        + list.map((d) => `<article class="vw-vid"><button type="button" class="th" data-doc="${d.id}" aria-label="${esc(d.title)}を再生">${d.photo ? `<img src="${S.IMG}${d.photo}" alt="">` : ''}<i>${playIcon}</i><span class="len">${d.len}</span></button>
        <div>${src(sites[d.site][0],'https://'+sites[d.site][1]+' › '+d.id,fvColor[d.site])}<h3>${docBtn(d.id)}</h3><p>${esc(d.body)}</p></div></article>`).join(''), vids.length ? list.length : 0);
    }
    /* ニュース：見出し・配信元・日付、右に写真（写真がない記事は、配信元の色の枠）。「関連度順／新着順」で並べかえ */
    if (tab === 'news') {
      const day = sceneDay(vm);
      const all = docs.filter((d) => d.date && d.date <= day).sort((a,b) => b.date.localeCompare(a.date));
      const hits = q ? find(q,'search').filter((d) => all.includes(d)) : all;
      const sort = q ? vm.flags.newsSort || 'rel' : 'new';
      const list = (hits.length ? hits : all).slice();
      if (sort === 'new') list.sort((a,b) => b.date.localeCompare(a.date));
      const thumb = (d) => `<button type="button" class="nth" data-doc="${d.id}" tabindex="-1" aria-hidden="true">${d.photo ? `<img src="${S.IMG}${d.photo}" alt="">` : `<i style="background:${fvColor[d.site] || '#5f6368'}">${esc(sites[d.site][0].charAt(0))}</i>`}</button>`;
      return shell((q ? `<div class="vw-sort">並べ替え：${[['rel','関連度順'],['new','新着順']].map(([v,l]) => `<button type="button" aria-pressed="${v===sort}" data-vm="set" data-flag="newsSort" data-value="${v}">${l}</button>`).join('')}</div>` : '')
        + (q && !hits.length ? `<p>「${esc(q)}」に一致するニュースは見つかりませんでした。</p><h4 class="vw-sub">最近のニュース</h4>` : '')
        + list.map((d) => `<article class="vw-nw"><div><h3>${docBtn(d.id)}</h3><p>${esc(d.body)}</p>${src(sites[d.site][0], jpDate(d.date), fvColor[d.site])}</div>${thumb(d)}</article>`).join(''), hits.length);
    }
    if (tab === 'maps') {
      const hit = PLACES.map((p,i) => [p,i]).filter(([p]) => words.some((w) => norm(p[0]+' '+p[5]).includes(w)));
      const list = hit.length ? hit : PLACES.map((p,i) => [p,i]);
      const sel = vm.flags.mapSel != null && list.some(([,i]) => String(i) === String(vm.flags.mapSel)) ? +vm.flags.mapSel : list[0][1];
      const map = `<div class="vw-map" role="img" aria-label="そよかぜ市の地図"><i class="rd h" style="top:30%"></i><i class="rd h" style="top:64%"></i><i class="rd v" style="left:34%"></i><i class="rd v" style="left:58%"></i><i class="rv"></i><span class="st">そよかぜ駅</span>
        ${list.map(([p,i],k) => `<button type="button" class="pin ${i===sel?'on':''}" style="left:${p[6][0]}%;top:${p[6][1]}%" data-vm="set" data-flag="mapSel" data-value="${i}" aria-label="${esc(p[0])}">${k+1}</button>`).join('')}</div>`;
      return shell(`${q && !hit.length ? `<p>「${esc(q)}」に一致する場所は見つかりませんでした。そよかぜ市の主な場所：</p>` : ''}<div class="vw-mapwrap">${map}<ol class="vw-places">${list.map(([p,i],k) => `<li><button type="button" class="${i===sel?'on':''}" data-vm="set" data-flag="mapSel" data-value="${i}"><b>${k+1}. ${esc(p[0])}</b><small>${esc(p[1])}・${esc(p[2])}</small>${i===sel?`<span>営業時間：${esc(p[3])}<br>${esc(p[4])}</span>`:''}</button></li>`).join('')}</ol></div>`, hit.length);
    }
    /* ショッピング：提携しているモールの商品（値段の目安が分かる） */
    const loose = words.map((w) => w.replace(/激安|格安|最安|人気|安い|せーる|通販|おすすめ/g, '')).filter(Boolean);
    const items = PRODUCTS.filter((x) => loose.length && loose.some((w) => norm(x[1]+' '+x[5]).split(/\s+/).some((t) => t.includes(w) || w.includes(t))));
    if (!items.length) return shell(`<p>「${esc(q)}」に一致する商品は見つかりませんでした。</p>`, 0);
    const pr = items.map((x) => x[2]);
    return shell(`<div class="vw-price">価格の目安：<b>${Math.min(...pr).toLocaleString()}円〜${Math.max(...pr).toLocaleString()}円</b>（${items.length}件・送料込み）</div><div class="vw-shopgrid">${items.map(([id,name,price,store,rate,,img]) => `<article><button type="button" data-doc="${id}" class="im"><img src="${S.IMG}${img}" alt=""></button><h3>${docBtn(id,name)}</h3><b>${price.toLocaleString()}円</b><small>${esc(store)}</small><small class="vw-stars">★ ${rate}</small></article>`).join('')}</div><p class="vw-note">掲載しているのは、提携しているショッピングモールの商品です。</p>`, items.length);
  }
  function searchPage(vm, q, site = 'search', tab = 'all', dev = 'pc') {
    if (site === 'search' && ['videos','news','maps','shopping'].includes(tab) && (q || tab !== 'shopping')) return tabPage(vm, q, tab, dev);
    if (!q && site === 'search' && tab !== 'images') {
      const suggested = vm.sc.suggest ? (typeof vm.sc.suggest === 'function' ? vm.sc.suggest(vm) : vm.sc.suggest) : vm.sc.id === 'fake-shop' ? (vm.flags.shopSeen ? 'KUTSU-YASU MARKET 評判' : '人気スニーカー 激安') : vm.sc.id === 'phishing' ? 'ハシレ運輸' : 'ウイルス 警告';
      return `<div class="vw-home">${logo()}${form()}<div class="vw-shortcuts">${['ship','shop','cook','bank'].map(k=>docBtn(homeDoc[k],sites[k][0])).join('')}</div><div class="vw-suggest"><h4>急上昇ワード</h4>${[vm.sc.id==='fake-shop' && vm.flags.shopSeen && site==='search' && dev==='pc' ? btn(suggested,'data-act="search-review"') : goBtn(suggested,'results','search',suggested), goBtn('あすの天気','results','search','あすの天気'), goBtn('年末調整 書き方','results','search','年末調整 書き方')].join('')}</div></div>`;
    }
    const hits = find(q,site).filter(d => tab !== 'images' || d.photo);
    const terms = norm(q).trim().split(/\s+/).filter(Boolean);
    const storeWords = norm('KUTSU-YASU MARKET クツヤス 人気スニーカー 激安 靴 スニーカー 商品 セール メンズ レディース 通販');
    const offer = vm.sc.id === 'fake-shop' && dev === 'pc' && site === 'search' && tab === 'all'
      && terms.length > 0 && terms.every(term => storeWords.includes(term));
    const exerciseResult = offer ? `<article class="vw-hit">${src('KUTSU-YASU MARKET','https://kutsuyasu-market.shop › sale',fvColor.market)}<h3><button data-act="open-shop">KUTSU-YASU MARKET｜スニーカー</button></h3><p>スニーカーの商品ページ。</p></article>` : '';
    const extra = site === 'search' && tab === 'all' && vm.sc.searchHits && q ? vm.sc.searchHits(vm, norm(q), dev) : [];
    /* シナリオが足した結果（extra）と同じページ（data-doc）は、二重に出さない */
    const shown = hits.filter(d => !extra.some(h => h.includes(`data-doc="${d.id}"`)));
    const results = exerciseResult + extra.join('') + shown.map(d => `<article class="vw-hit">${tab==='images' ? `<img src="${S.IMG}${d.photo}" alt="">` : ''}${src(sites[d.site][0],'https://'+sites[d.site][1]+' › '+d.id,fvColor[d.site])}<h3>${docBtn(d.id)}</h3><p>${esc(d.body)}</p></article>`).join('');
    return `<div class="vw-results">${serpTop(q,site,tab)}<section class="vw-hits">${results ? `<p class="vw-count" role="status">${site==='search' ? hitCount(q) : `${q ? '' : '掲載ページ　'}${shown.length + Number(offer) + extra.length}件`}</p>` : ''}${results || `<p>「${esc(q)}」に一致する情報は見つかりませんでした。</p>`}</section>${site==='search' ? serpFoot : ''}</div>`;
  }
  function siteHeader(site) {
    return `<header class="vw-sitehead"><strong>${esc(sites[site][0])}</strong><nav>${goBtn('サイト内検索','results',site,'')}${accounts.has(site)?accountBtn(site):''}</nav></header>`;
  }
  function article(d, vm, dev) {
    const related = docs.filter(x=>x.site===d.site && x!==d);
    let extra = '';
    if (d.id==='balance') extra=accountBtn('bank');
    if (d.id==='delivery') extra=goBtn('荷物を調べる','tracking','ship','');
    if (d.photo && d.site==='shop' && dev==='pc' && vm.sc.id==='fake-shop') extra=btn('いつもの店で購入する','data-act="buy-trusted"','vw-primary');
    if (d.photo && d.site==='cook') extra=goBtn('保存したレシピを管理','account','cook','');
    let media = d.photo && d.type !== 'video' ? '<img class="vw-photo" src="'+S.IMG+d.photo+'" alt="">' : '';
    if (d.type === 'video') {
      const on = !!(vm.flags && vm.flags['play_'+d.id]);
      media = `<div class="vw-player ${on?'on':''}">${d.photo?'<img src="'+S.IMG+d.photo+'" alt="">':''}<button type="button" data-vm="toggle" data-flag="play_${d.id}" aria-label="${on?'一時停止':'再生'}">${on?'<b>❚❚</b>':playIcon}</button>${on?`<p class="cap">${esc(d.captions[0])}</p>`:''}<span class="len">${on?'0:12':'0:00'} / ${d.len}</span></div>`
        + (on ? '<h3>字幕</h3><ol class="vw-caps">'+d.captions.map((c)=>'<li>'+esc(c)+'</li>').join('')+'</ol>' : '');
    }
    const head = d.site === 'search' ? `<header class="vw-sitehead"><button type="button" data-web="web/home/search/" aria-label="サガシモのトップ">${logo()}</button><nav>${docBtn('sg-help','ヘルプ')}</nav></header>` : siteHeader(d.site);
    return `<section class="vw-site vw-${d.site==='search'?'sg':d.site}">${head}<article class="vw-article"><h2>${esc(d.title)}</h2>${d.date ? `<p class="vw-date">${jpDate(d.date)}</p>` : ''}${media}${d.html || '<p>'+esc(d.body)+'</p>'}${extra}${related.length ? '<h3>関連ページ</h3><ul>'+related.map(x=>'<li>'+docBtn(x.id)+'</li>').join('')+'</ul>' : ''}</article>${d.site==='search'?serpFoot:''}</section>`;
  }
  function account(vm,dev,site) {
    const logged = vm.webAccounts[dev].has(site);
    const panels = {
      market:'<h3>お気に入り</h3>'+(vm.flags.favorite?'キャンバススニーカー 1件':'まだ登録されていません。'),
      ship:'<h3>お届け予定</h3><p>現在、受け取り予定の荷物はありません。</p>'+docBtn('notice')+'<h3>受け取り設定</h3>'+btn(vm.flags.doorDelivery?'玄関前に置く（変更する）':'対面で受け取る（変更する）','data-web-action="delivery"'),
      shop:'<h3>注文履歴</h3><p>11月10日　キャンバススニーカー 1足　配達完了</p>'+docBtn('shoes','商品一覧を見る'),
      bank:'<h3>普通預金　128,450円</h3><p>11月10日　ポチッと通販　出金 8,800円</p>',
      comic:'<h3>本棚</h3><p>購入した作品はありません。</p><p>無料の作品は、ログインしなくても読めます。</p>'+docBtn('comic','星降る町のレシピ｜無料で読む'),
      tv:'<h3>マイリスト</h3><p>登録した番組はありません。</p><p>見逃し配信は、ログインしなくても無料で見られます。</p>'+docBtn('tvdrama','あの夏の約束｜見逃し配信'),
      cook:'<h3>保存したレシピ</h3>'+(vm.savedRecipe?docBtn('teriyaki'):'<p>まだ保存したレシピはありません。</p>')+btn(vm.savedRecipe?'照り焼きの保存を解除':'鶏の照り焼きを保存','data-web-action="save"'),
    };
    return `<section class="vw-site vw-${site}">${siteHeader(site)}<div class="vw-article vw-account"><h2>${logged?'マイページ':'会員ログイン'}</h2>${logged
      ? '<p>北村 恵子 さま</p>'+panels[site]+btn('ログアウト','data-web-action="logout"','vw-secondary')
      : '<div class="vw-login"><label>メールアドレス<input readonly class="af" value="k.kitamura0815@kumomail.jp"></label><label>パスワード<input readonly class="af" type="password" value="kitamura0815"></label></div>'+btn('ログイン','data-web-action="login"','vw-primary')}</div></section>`;
  }
  function view(vm, id, dev) {
    const [,kind,site,encoded=''] = id.split('/');
    const val = decodeURIComponent(encoded);
    let title=sites[site][0], body, url='https://'+sites[site][1]+'/';
    if (kind==='account') { body=account(vm,dev,site);title+='｜マイページ';url+='account'; }
    else if (kind==='doc') {const d=byId[val];body=article(d,vm,dev);title=d.title;url=urlFor(d);}
    else if (kind==='tracking') {
      body=siteHeader('ship')+'<div class="vw-article"><h2>荷物を調べる</h2><form data-tracking><label>お問い合わせ番号<input name="number" maxlength="14" inputmode="numeric" list="ship-history" autocomplete="on" placeholder="伝票番号（12桁）" required></label>'+S.web.shipHistory+'<button class="vw-primary">配送状況を確認</button></form><p role="status"></p></div>';url+='tracking';
    } else {const tab=tabOf(kind);body=searchPage(vm,val,site,tab,dev);if(val){title=val+' - '+title;url+=(tab==='all'?'search':tab)+'?q='+encodeURIComponent(val).replace(/%20/g,'+');}else if(tab!=='all'){url+=tab;}}
    const html = dev==='phone'?S.mBrowser({host:sites[site][1], body}):body;
    return {url,title,html};
  }
  function openDoc(vm,dev,id) {
    const d=byId[id]; if(!d)return;
    if(vm.sc.docRoutes && vm.sc.docRoutes[id])return vm.act(vm.sc.docRoutes[id],dev);
    if(d.account)return vm.go(dev,route('account',d.site));
    const action = {delivery:'open-hs-site', shoes:'open-pochitto', scams:'open-city'}[id];
    if(dev==='pc' && action && vm.sc.actions[action]){
      if(id==='delivery'){vm.log('check','検索から公式の配送サイトを開いた',dev);return vm.go(dev,'hs-site');}
      return vm.act(action,dev);
    }
    if(dev==='pc' && id==='teriyaki' && vm.sc.screens.recipe)return vm.go(dev,'recipe');
    vm.go(dev,route('doc',d.site,id));
  }
  function submit(vm,e) {
    const f=e.target, dev=f.closest('[data-dev]')?.dataset.dev;
    if(!dev || !(f.hasAttribute('data-search') || f.hasAttribute('data-tracking')))return;
    e.preventDefault();
    if(f.hasAttribute('data-tracking')){
      const out=f.parentNode.querySelector('[role=status]');
      const boxes=[...f.querySelectorAll('input[name=number]')];
      const nums=boxes.map(i=>i.value.normalize('NFKC').replace(/[\s-]/g,'')).filter(Boolean);
      if(!nums.length){out.textContent='お問い合わせ番号を入力してください。';return;}
      /* 2件以上をまとめて調べるページでは、1件ずつ行を分けて出す */
      if(boxes.length>1){out.innerHTML=nums.map(n=>esc(track(vm,n,dev))).join('<br>');return;}
      out.textContent=track(vm,nums[0],dev);
      return;
    }
    const q=f.elements.q.value.trim().slice(0,120), site=f.dataset.search;
    if(!q && site==='search'){vm.go(dev,route('home','search'));return;}
    const key=norm(q);
    if(site==='search' && vm.sc.id==='fake-shop' && dev==='pc'){
      if(/(kutsu|くつやす)/i.test(key) && /評判|口コミ|れびゅー/.test(key))vm.log('check','店の名前で評判を検索した',dev);
      if(key==='人気すにーかー 激安'){vm.go(dev,'search1');return;}
    }
    if(site==='market' && vm.sc.screens['ky-list']){vm.go(dev,'ky-list');return;}  // 偽の店の中の検索は、店の商品一覧（どの言葉でも靴が並ぶ）
    if(site==='search' && vm.sc.onSearch)vm.sc.onSearch(vm,key,dev);
    if(site==='search' && vm.sc.id==='support-scam' && /警告|ういるす|050|さぽーと|感染/.test(key)){
      if(dev==='phone'){vm.flags.ssQuery=q;vm.act('search-warning','phone');return;}
      vm.log('check','警告の文を検索した',dev);
    }
    vm.go(dev,route('results',site,q));
  }
  /* 公式の荷物の問い合わせ（1件分の答え） */
  function track(vm,n,dev) {
    const known={'441820937716':'4418-2093-7716　11月10日　配達完了（ポチッと通販さまより）','552100873346':'5521-0087-3346　10月28日　配達完了（ふるさとカゴさまより）'};
    if(known[n]){vm.log('check','公式で、荷物の配送状況を調べた',dev);return known[n];}
    if(n==='412733905512'){vm.flags.numberNotFound=true;vm.log('check','SMSのお問い合わせ番号を公式で調べた（荷物は見つからなかった）',dev);}
    const shown=n.replace(/^(\d{4})(\d{4})(\d{4})$/,'$1-$2-$3');
    return `お問い合わせ番号 ${shown} のお荷物は見つかりませんでした。番号をお確かめのうえ、もう一度入力してください。`;
  }
  function click(vm,t,dev) {
    if(t.dataset.doc)return openDoc(vm,dev,t.dataset.doc);
    if(t.dataset.web){
      if(dev==='pc' && vm.sc.id==='fake-shop' && t.dataset.web===route('results','search','人気スニーカー 激安'))return vm.go(dev,'search1');
      return vm.go(dev,t.dataset.web);
    }
    const site=vm.top(dev).split('/')[2];
    if(!accounts.has(site))return;
    if(t.dataset.webAction==='login')vm.webAccounts[dev].add(site);
    if(t.dataset.webAction==='logout')vm.webAccounts[dev].delete(site);
    if(t.dataset.webAction==='delivery' && site==='ship' && vm.webAccounts[dev].has(site))vm.flags.doorDelivery=!vm.flags.doorDelivery;
    if(t.dataset.webAction==='save' && vm.webAccounts[dev].has(site))vm.savedRecipe=!vm.savedRecipe;
    vm.go(dev,vm.top(dev),{replace:true});
  }
  // 検索対象は現在表示中の本文。仮想ブラウザの枠や入力欄は対象外。
  function findInPage(vm, dev) {
    const device=vm.devEl(dev);
    const existing=device.querySelector('.vw-find');
    if(existing){existing.querySelector('input').focus();return;}
    /* スマホのアプリ（ブラウザ以外）は、本物と同じように、上に検索欄を出す。一覧なら、言葉が入っている行だけにしぼりこむ */
    const app=dev==='phone' && !device.querySelector('.mb-page');
    const body=device.querySelector(app?'.tt-scroll,.tm-chat,.ap-body':'.b-body,.mb-page,.tm-chat,.ap-body');
    if(!body)return;
    const rows=app?[...body.querySelectorAll('.tt-row,.ap-thread-w,.ap-crow')]:[];
    const extras=app?[...body.querySelectorAll('.tt-chips,.tt-sec,.ap-sec,.tt-h3,.ap-me,.ap-count')]:[];
    const covered=app?[...body.querySelectorAll('.ap-big,.tt-sbar,.ap-search'),...device.querySelectorAll('.ap-msgs-bot,.ap-idx')]:[];
    const panel=document.createElement('div');
    panel.className='vw-find'+(app?' ph'+(rows.length?' list':''):'');
    panel.innerHTML=app?'<label class="ph-f">'+S.ico.search+'<input type="search" maxlength="60" placeholder="'+(body.matches('.tm-chat')?'トーク内を検索':'検索')+'" aria-label="検索"></label><span role="status"></span><button type="button" aria-label="前の一致">↑</button><button type="button" aria-label="次の一致">↓</button><button type="button" class="cx">キャンセル</button>'
      :'<label>ページ内検索<input type="search" maxlength="120"></label><span role="status">0件</span><button type="button" aria-label="前の一致">↑</button><button type="button" aria-label="次の一致">↓</button><button type="button" aria-label="検索を閉じる">×</button>';
    if(app)body.before(panel);else device.append(panel);
    for(const x of covered)x.hidden=true;
    const input=panel.querySelector('input'), status=panel.querySelector('[role=status]');
    const [previous,next,close]=panel.querySelectorAll('button');
    let marks=[], current=0;
    function clear() {
      for(const mark of marks)mark.replaceWith(document.createTextNode(mark.textContent));
      body.normalize();marks=[];current=0;
    }
    function show() {
      previous.disabled=next.disabled=!marks.length;
      const q=input.value.trim();
      if(rows.length){status.textContent=q&&!marks.length?'結果なし':'';}
      else status.textContent=marks.length?(current+1)+' / '+marks.length:(app&&!q?'':'0件');
      if(!marks.length)return;
      marks.forEach((node,i)=>node.classList.toggle('selected',i===current));
      marks[current].scrollIntoView?.({block:'nearest',inline:'nearest'});
    }
    function update() {
      clear();
      const q=input.value.trim().toLowerCase();
      for(const r of rows)r.hidden=false;
      for(const x of extras)x.hidden=!!q;
      if(q){
        const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT),nodes=[];
        while(walker.nextNode())if(!walker.currentNode.parentElement.closest('input,textarea,script,style,[hidden],svg'))nodes.push(walker.currentNode);
        for(const node of nodes){
          const raw=node.data, text=raw.toLowerCase();
          let pos=0,at=text.indexOf(q);
          if(at<0)continue;
          const frag=document.createDocumentFragment();
          while(at>=0){
            frag.append(raw.slice(pos,at));
            const mark=document.createElement('mark');mark.className='vw-match';mark.textContent=raw.slice(at,at+q.length);frag.append(mark);marks.push(mark);
            pos=at+q.length;at=text.indexOf(q,pos);
          }
          frag.append(raw.slice(pos));node.replaceWith(frag);
        }
      }
      for(const r of rows)r.hidden=!!q&&!r.querySelector('mark.vw-match');
      show();
    }
    function step(delta){if(marks.length){current=(current+delta+marks.length)%marks.length;show();}}
    previous.onclick=()=>step(-1); next.onclick=()=>step(1);
    close.onclick=()=>{clear();for(const r of rows.concat(extras,covered))r.hidden=false;panel.remove();device.querySelector('[data-vm=find]')?.focus();};
    input.addEventListener('input',update);
    input.addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Enter'){e.preventDefault();step(e.shiftKey?-1:1);}if(e.key==='Escape'){e.preventDefault();close.click();}});
    show();input.focus();
  }

  /* ブラウザが覚えている、前に入れた伝票番号（入力欄を押すと候補に出る） */
  const shipHistory='<datalist id="ship-history"><option value="441820937716"><option value="552100873346"></datalist>';
  S.web={hitCount,findInPage,view,submit,click,openDoc,form,goBtn,docBtn,accountBtn,searchPage,logo,src,serpTop,serpFoot,fvColor,shipHistory};
})();

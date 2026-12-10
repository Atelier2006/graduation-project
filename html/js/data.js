/* tools/build_html.py が作ったファイル。直接直さず、Django 版のデータを直してから作り直す */
window.SagiSim = window.SagiSim || {};
window.SagiSim.data = {
 "scenes": {
  "phishing": {
   "number": "①",
   "title": "フィッシング",
   "scene_title": "宅配の不在通知が届いたら",
   "summary": "SMSに届いた再配達の案内。どこから荷物を確かめますか。",
   "photo": "parcel.jpg"
  },
  "fake-shop": {
   "number": "②",
   "title": "偽通販",
   "scene_title": "欲しかった靴が安くなっていたら",
   "summary": "検索で見つけたスニーカー。注文する前に、店の情報を確認します。",
   "photo": "sneaker-red.jpg"
  },
  "support-scam": {
   "number": "③",
   "title": "サポート詐欺",
   "scene_title": "レシピを見ていて警告が出たら",
   "summary": "料理の記事を読んでいると、突然パソコンに警告が表示されます。",
   "photo": "teriyaki.jpg"
  },
  "one-click": {
   "number": "④",
   "title": "ワンクリック詐欺",
   "scene_title": "見逃したドラマを探していたら",
   "summary": "無料で見られそうな動画サイト。「更新してください」と出ます。",
   "photo": "phone-hand.jpg"
  },
  "zero-click": {
   "number": "⑤",
   "title": "ゼロクリック詐欺",
   "scene_title": "漫画の最新刊を探していたら",
   "summary": "サイトを開いた瞬間、別のタブに「登録完了」の画面が開きます。",
   "photo": "laptop-night.jpg"
  },
  "invest": {
   "number": "⑥",
   "title": "SNS型投資詐欺",
   "scene_title": "SNSで投資に誘われたら",
   "summary": "知らない人から届いたメッセージ。「元本保証で毎月15%」と誘われます。",
   "photo": "stock-chart.jpg"
  }
 },
 "questions": [
  {
   "id": "q1",
   "text": "宅配業者を名乗るSMSに「お荷物をお届けにあがりましたが不在のため持ち帰りました」とリンクが付いていました。いちばん安全な行動はどれですか。",
   "explanation": "SMSやメールのリンクは押さず、公式アプリやブックマークなど、自分で調べた入口から確かめます。",
   "choices": [
    {
     "id": "q1c0",
     "text": "SMSのリンクを開いて、再配達を申し込む",
     "correct": false
    },
    {
     "id": "q1c1",
     "text": "宅配業者の公式アプリや、前に登録したブックマークから荷物を確かめる",
     "correct": true
    },
    {
     "id": "q1c2",
     "text": "SMSに返信して、本物かどうか聞く",
     "correct": false
    },
    {
     "id": "q1c3",
     "text": "SMSに書かれた電話番号に電話する",
     "correct": false
    }
   ]
  },
  {
   "id": "q2",
   "text": "「https://hashire-unyu.redelivery-info.top/login」というアドレスで、サイトの持ち主を表す部分（登録ドメイン）はどれですか。",
   "explanation": "登録ドメインは、いちばん右の「.top」とその左の1つです（「.co.jp」のように2つで1つの終わり方なら、その左の1つまで）。前に「hashire-unyu.」が付いていても、持ち主は別の人です。本物のハシレ運輸は hashire-unyu.co.jp です。",
   "choices": [
    {
     "id": "q2c0",
     "text": "hashire-unyu",
     "correct": false
    },
    {
     "id": "q2c1",
     "text": "redelivery-info.top",
     "correct": true
    },
    {
     "id": "q2c2",
     "text": "login",
     "correct": false
    },
    {
     "id": "q2c3",
     "text": "https",
     "correct": false
    }
   ]
  },
  {
   "id": "q3",
   "text": "無料の動画サイトで再生ボタンを押したら、「会員登録が完了しました。3日以内に99,800円をお支払いください」と出て、IPアドレスや機種も表示されました。どうしますか。",
   "explanation": "ボタンを1回押しただけでは、契約は成立していません。IPアドレスや機種だけでは、名前や住所は分かりません。電話やメールをすると、相手に連絡先を知られてしまいます。払ってしまったら #9110 や 188 に相談します。",
   "choices": [
    {
     "id": "q3c0",
     "text": "IPアドレスで家が分かるので、すぐに払う",
     "correct": false
    },
    {
     "id": "q3c1",
     "text": "払わず、電話もメールもしないで画面を閉じる（契約は成立していない）",
     "correct": true
    },
    {
     "id": "q3c2",
     "text": "「解約するには」のページに名前と電話番号を入れる",
     "correct": false
    },
    {
     "id": "q3c3",
     "text": "書かれた番号に電話して、間違いだと伝える",
     "correct": false
    }
   ]
  },
  {
   "id": "q4",
   "text": "偽のサイトにカード番号を入力してしまいました。まずすることはどれですか。",
   "explanation": "すぐにカード会社に連絡して、カードを止めてもらいます。連絡先は、カードの裏や公式アプリで確かめます。",
   "choices": [
    {
     "id": "q4c0",
     "text": "SMSを消して、忘れる",
     "correct": false
    },
    {
     "id": "q4c1",
     "text": "カードの裏の電話番号からカード会社に連絡し、カードを止めてもらう",
     "correct": true
    },
    {
     "id": "q4c2",
     "text": "偽のサイトの問い合わせ先に連絡する",
     "correct": false
    },
    {
     "id": "q4c3",
     "text": "請求が来るまで様子を見る",
     "correct": false
    }
   ]
  },
  {
   "id": "q5",
   "text": "ネット通販のサイトで、とくに注意したほうがよい組み合わせはどれですか。",
   "explanation": "極端に安い値段、前払いの銀行振込だけ、会社の情報がない、は偽の通販サイトによくある特徴です。",
   "choices": [
    {
     "id": "q5c0",
     "text": "値段が極端に安い・支払いが銀行振込だけ・会社の住所や電話番号がない",
     "correct": true
    },
    {
     "id": "q5c1",
     "text": "送料が無料・ポイントがたまる・レビューがある",
     "correct": false
    },
    {
     "id": "q5c2",
     "text": "クレジットカードが使える・電話番号がのっている・返品ができる",
     "correct": false
    },
    {
     "id": "q5c3",
     "text": "会員登録ができる・メールマガジンがある・セールがある",
     "correct": false
    }
   ]
  },
  {
   "id": "q6",
   "text": "漫画のサイトを開いただけで、別のタブに「登録完了・料金のお支払い」のページが開き、閉じてもまた開きます。どうしますか。",
   "explanation": "開いただけで出る請求は、何も契約していません。もとのサイトがタブを開き直しているので、最初に開いたタブを閉じます。「退会」のページは、名前や電話番号を集めるためのものです。",
   "choices": [
    {
     "id": "q6c0",
     "text": "料金を払えば止まるので、払う",
     "correct": false
    },
    {
     "id": "q6c1",
     "text": "請求のページの「退会のお手続き」に名前と電話番号を入れる",
     "correct": false
    },
    {
     "id": "q6c2",
     "text": "最初に開いた漫画のサイトのタブを閉じる（止まらなければブラウザごと閉じる）",
     "correct": true
    },
    {
     "id": "q6c3",
     "text": "請求のページに書かれた番号に電話する",
     "correct": false
    }
   ]
  },
  {
   "id": "q7",
   "text": "注文したあと、振込先の口座の名前が店の名前ではなく、個人の名前でした。どうしますか。",
   "explanation": "個人の名前の口座への振込は、偽の通販サイトでよくある手口です。振り込むと取り戻すのは難しくなります。",
   "choices": [
    {
     "id": "q7c0",
     "text": "急いでいるので、すぐに振り込む",
     "correct": false
    },
    {
     "id": "q7c1",
     "text": "振り込まずに、店の名前で評判を検索したり、家族や消費生活センターに相談したりする",
     "correct": true
    },
    {
     "id": "q7c2",
     "text": "半分だけ振り込む",
     "correct": false
    },
    {
     "id": "q7c3",
     "text": "ATMで現金で振り込めば安全なので、そうする",
     "correct": false
    }
   ]
  },
  {
   "id": "q8",
   "text": "パソコンで、突然「ウイルスに感染しました。今すぐお電話ください」という全画面の警告が出て、警告音が鳴り続けています。どうしますか。",
   "explanation": "ブラウザに電話番号を出して電話させる警告は、サポート詐欺です。閉じられないときは、パソコンを再起動します。",
   "choices": [
    {
     "id": "q8c0",
     "text": "画面に出ている番号に、すぐに電話する",
     "correct": false
    },
    {
     "id": "q8c1",
     "text": "電話はせず、Escキーを長押しして全画面を終わらせ、ブラウザやタブを閉じる",
     "correct": true
    },
    {
     "id": "q8c2",
     "text": "画面の指示どおりに、アプリをダウンロードする",
     "correct": false
    },
    {
     "id": "q8c3",
     "text": "パソコンの電源を入れたまま、そのままにしておく",
     "correct": false
    }
   ]
  },
  {
   "id": "q9",
   "text": "SNSで知り合った人に投資のグループへ誘われ、「元本保証で月15%」「専用アプリで出金するには、先に手数料と税金を振り込んで」と言われました。正しい考え方はどれですか。",
   "explanation": "「元本保証」で投資に誘うことは法律で禁止されています。アプリの残高は書きかえられる数字で、グループの「もうかった」人は仲間（サクラ）のことがあります。出金のために先にお金を払わせるのも、よくある手口です。",
   "choices": [
    {
     "id": "q9c0",
     "text": "アプリの残高が増えているので、手数料を払って出金する",
     "correct": false
    },
    {
     "id": "q9c1",
     "text": "元本保証をうたう誘いや、出金のための先払いは詐欺の手口なので、振り込まずに相談する",
     "correct": true
    },
    {
     "id": "q9c2",
     "text": "振込先が個人の名前でも、担当者の口座なら問題ない",
     "correct": false
    },
    {
     "id": "q9c3",
     "text": "グループのほかの人ももうかっているので、信じてよい",
     "correct": false
    }
   ]
  },
  {
   "id": "q10",
   "text": "お金のトラブルにあったとき、近くの消費生活センターなどにつながる電話番号はどれですか。",
   "explanation": "消費者ホットラインは188です。警察に相談したいとき（緊急でないとき）は、警察相談専用電話の#9110を使います。",
   "choices": [
    {
     "id": "q10c0",
     "text": "110",
     "correct": false
    },
    {
     "id": "q10c1",
     "text": "119",
     "correct": false
    },
    {
     "id": "q10c2",
     "text": "188",
     "correct": true
    },
    {
     "id": "q10c3",
     "text": "177",
     "correct": false
    }
   ]
  }
 ]
};

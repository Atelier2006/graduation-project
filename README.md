# graduation-project

2026年度 後期 卒業制作Ⅱ のチーム開発リポジトリです。

> 11/12 の企画プレゼンで **「詐欺シミュ」（ネット犯罪体験教材）** に決まりました。制作前の検討資料は [docs/design/](docs/design/README.md)、試作品は [prototype/](prototype/README.md) にあります。11/19 から Django で本制作を始めました（このリポジトリのいちばん上のフォルダ）。

## プロジェクト概要

| 項目 | 内容 |
| --- | --- |
| 作品名 | 詐欺シミュ：ネット犯罪体験教材 |
| 一言でいうと | ブラウザの中の仮想スマホと仮想パソコンで、実際にあるネット詐欺（フィッシング・偽通販・サポート詐欺・ワンクリック詐欺・ゼロクリック詐欺・SNS型投資詐欺の6本）を体験し、見抜き方と防ぎ方を学ぶ教材 |
| 体験の前後 | 同じ10問の力だめしテストを体験の前と後に解き、どれだけ見抜けるようになったかを比べる |
| 想定ユーザー | スマホやパソコンを使う一般の方（学生・社会人と、その家族） |

### チームメンバー（チームF）

| 名前 | 担当 |
| --- | --- |
| A308 進藤 稜真 | |
| B313 佐野 快 | |
| B314 下口 諒人 | |
| B319 程塚 唯斗 | |
| B321 森園 寛哉 | |

## 技術スタック

| 区分 | 採用技術 | 条件（[概要説明](docs/overview.md#制作物の条件)） |
| --- | --- | --- |
| サーバーサイド | Python 3.12／3.13 ＋ Django 5.2 LTS | Windows上で動作する PHP / Java / Python のフレームワーク |
| データベース | SQLite（そのまま動く）または MySQL 8／MariaDB（`.env` で切り替え）。テーブルは教材用に10個 | テーブル3つ以上 |
| CSSフレームワーク | Bootstrap 5.3（`sim/static/sim/vendor/` に同梱）＋ Template Party のデザイン | Bootstrap / Tailwind CSS のどちらか |
| 仮想環境 | HTML・CSS・JavaScript（外部のライブラリなし） | |
| AI | **Ollama ＋ gemma4:12b**（③の電話で詐欺師の役のセリフを作る）。体験に使う各PCの中で動くので、インターネットの API もAPIキーも使わない。タブレットでは使わない | 「AI・生成AI」（第2階層） |
| 外部API | 使わない（ネットにつながらない展示会場でも動かすため） | 使う場合は1つに絞る |

## 必須機能

| 機能 | 詐欺シミュでの形 | 画面 |
| --- | --- | --- |
| **保存** | 体験の記録（結末・自分の行動）とテストの結果。会員はマイページに残る。ログインしていないときも、そのブラウザでは前回の結果が出る | マイページ、結果、体験を選ぶ |
| **共有** | みんなの結果（シナリオごとの見抜けた割合、だまされた人が最後に選んだこと）とランキング（ニックネームを出すかは本人が選ぶ） | みんなの結果 |
| **分析** | 確かめた人・確かめなかった人の見抜けた割合、体験の前後のテストの正答率、アンケートの平均 | みんなの結果 |
| ログイン認証 | Django の認証。パスワードはソルト付きの PBKDF2 でハッシュ化して保存。本名・メールアドレスは聞かない | 会員登録、ログイン |
| レスポンシブ | パソコンでは2台を並べ、スマホの幅では1台ずつ切り替える | すべて |

**AI との会話**：③サポート詐欺で警告の番号に電話すると、相手（詐欺師の役）と文字で自由に話せます。⑥SNS型投資詐欺では、SNSのメッセージと招待制のグループで、相手と自由にやりとりできます（選んだ年代に合わせて誘ってきます）。セリフは AI（gemma4:12b）が作り、本物の番号や会社名が入っていないかをサーバーで調べてから出します。結末は今までどおりボタンで決まります。AI を使うのは、Ollama を入れたPCで開いたときだけです。AI が動いていないときやタブレットでは、ボタンだけで進みます。くわしくは [docs/design/07-ai-talk.md](docs/design/07-ai-talk.md)。

**作り込み**：仮想のサイトとスマホのアプリは、押せそうに見える場所をすべて押せるようにしています（検索のタブ、宅配・通販・市・銀行のサイトの各ページ、スマホの電話・設定・カレンダーなど）。スマホの電話アプリからは、家族や 188・#9110 に電話して相談でき、相談したことは「確かめた」として記録されます。2026年12月4日のレビューで見つけたことと直したことは [docs/review-20261204.md](docs/review-20261204.md)、12月6日に実在のサイト・アプリ（iPhoneのメッセージ、Instagram、TVer、少年ジャンプ＋、Yahoo!ニュースなど）と見比べて直したことは [docs/review-20261206.md](docs/review-20261206.md)、12月9日〜10日に全体をAIっぽさ・動線・画面の崩れの3つの点で見直したことと、チームの改善案を入れたことは [docs/review-20261209.md](docs/review-20261209.md) にあります。

**本物らしさ**：作品は学内の展示だけで使い、外には公開しません。そのため、体験の画面には「練習用」などの説明を出さず、アドレスは本物と同じ形（`hashire-unyu.co.jp`・`redelivery-info.top` など。名前は架空）、電話番号は適当な番号にしています。番号は実在の番号と重なることがあるので、体験の中の番号に本物の電話でかけないでください。練習だと分かるのは、画面の上の帯だけです（パソコン・スマホの外には、主人公のひとりごとも出します）。

ログインしなくても、すべてのシナリオとテストを体験できます。ログインすると、それまでにそのブラウザでした記録もマイページに引き継ぎます。

## スケジュール

| 日付 | イベント |
| --- | --- |
| 2026/11/12 | 企画プレゼン（8分 + 質疑8分） |
| 2027/01/14 | 中間プレゼン・現状報告（6分 + 質疑8分） |
| 2027/02/22（予定） | 発表会（8分 + 質疑12分） |
| 2027/02/26・27 | 展示会 |

全体の流れと必須工程は [docs/overview.md](docs/overview.md#全体スケジュール) にあります。

## ドキュメント

- [docs/overview.md](docs/overview.md)：卒業制作Ⅱ 概要説明（目的・テーマ・条件・評価）
- [docs/design/](docs/design/README.md)：制作開始前の検討資料（内容のすり合わせ・画面遷移・テンプレート・仮想環境・シナリオ別の画面デザイン・見本・AI との会話）
- [docs/checklist.md](docs/checklist.md)：品質・セキュリティ・展示会のチェックリスト
- [docs/review-20261204.md](docs/review-20261204.md)：アプリ全体のレビュー（利用者・サイトの完成度・動線など8つの視点）と直したこと
- [docs/review-20261206.md](docs/review-20261206.md)：実在のサイト・アプリと見比べた見直し（メッセージ、⑥のメッセージリクエスト、銀行のアプリ、④⑤の公式ページ、検索のタブ）
- [docs/review-20261209.md](docs/review-20261209.md)：全体の見直し（AIっぽさ・動線・画面の崩れ）と、チームの改善案（⑥のメッセージへの入り口・招待のリンク・AIの回数の表示・主人公のひとりごと）
- [docs/requirements.md](docs/requirements.md)：要件定義書（ネット詐欺見抜きトレーニング）
- [docs/project-plan/](docs/project-plan/README.md)：プロジェクト計画書（1項目1ファイル。ゴール・成果物・WBS/PERT・スケジュール・ステークホルダー・コミュニケーション・品質・リスク・ルール）
- [docs/question-bank/](docs/question-bank/README.md)：問題集（問題案92問と、もとにした事例集88件。書き方ガイド・MVPの40問の案）
- [docs/theme-research.md](docs/theme-research.md)：テーマ選定の調査レポート（推奨テーマ・候補の比較・Claude中心の進め方）
- [docs/theme-research-non-ai.md](docs/theme-research-non-ai.md)：AIを前面に出さない企画案（追加調査・AI案との比較）
- [docs/theme-research-more.md](docs/theme-research-more.md)：その他の企画案（15案の追加調査・全案の総合ランキング）

## フォルダの構成

| フォルダ | 中身 |
| --- | --- |
| `config/` | Django の設定（`settings.py`）と URL |
| `sim/` | 体験：シナリオ・結末・体験の記録の表、ホーム・体験を選ぶ・開始・仮想環境・結果・解説・みんなの結果・相談先の画面、記録を受け取る API（`/api/plays/`）、AI の相手役（`ai.py`、`/api/talk/`、確かめるコマンド `ai_check`） |
| `sim/static/sim/` | 仮想環境のエンジン（`js/engine.js`）、シナリオ（`js/scenarios/*.js`）、画面の CSS、写真 |
| `accounts/` | 会員：会員登録・ログイン・マイページ・会員の情報。ログインしたときに記録を引き継ぐ処理（`signals.py`） |
| `quiz/` | 力だめしテスト（体験の前と後）とアンケート |
| `templates/` | すべての画面の共通部分（ヘッダー・メニュー・フッター） |
| `html/` | **HTML版**：サーバーなしで `html/index.html` をダブルクリックして使える版（記録はそのブラウザの中だけ。会員登録とランキングはなし）。くわしくは [html/README.md](html/README.md) |
| `prototype/` | 試作品（サーバーなしで開ける）。ここで直したものは `python tools/sync_prototype.py` で `sim/static/sim/` にうつす |
| `e2e/` | ブラウザで最初から最後まで通して確かめるテスト（Playwright） |
| `tools/` | プロトタイプ → static のうつし（`sync_prototype.py`）、HTML版の作り直し（`build_html.py`）、Ollama のモック（`mock_ollama.py`）、シナリオの JS から DB に入れる説明を取り出す（`export_scenarios.js`。シナリオや結末を足したら、新しい `sim/migrations/data/scenarios_*.json` とデータの移行を作る） |
| `docs/` | 概要説明・要件定義・計画書・検討資料 |

## HTML版（サーバーなしで動かす）

`html/index.html` をダブルクリックすると、ブラウザで開いて、体験・テスト・アンケート・結果・みんなの結果（そのブラウザの分）まで使えます。Python も VSCode も要りません。
仮想環境・シナリオ・CSS・写真・テストの問題は Django 版がもとです。それらを直したら `python tools/build_html.py` で `html/` にうつします（`python manage.py test` で、うつし忘れが分かります）。

提出の条件（フレームワークとデータベースを使う）を満たすのは Django 版です。HTML版は、手軽に見せるとき・配るとき用です。

## セットアップ（Windows）

### はじめて動かす（VS Code）

1. **Python 3.13 を入れる**：<https://www.python.org/downloads/windows/> から入れる。インストーラーの最初の画面で「Add python.exe to PATH」にも印を付ける（3.12・3.14 でも動く）。
2. **短い場所に置く**：zip は `C:\sagisim\` のような、日本語・空白・OneDrive を含まない場所に展開する（展開したあとにフォルダを動かすと、`.venv` が壊れることがある）。
3. **VS Code でフォルダを開く**：「ファイル → フォルダーを開く」で **`graduation-project`**（`.vscode` が入っているフォルダ）を開く。「このフォルダー内のファイルの作成者を信頼しますか？」は「信頼する」を選ぶ（信頼しないと、タスクも F5 も動かない）。右下に「おすすめの拡張機能」が出たら入れる（Python と Python Debugger）。
4. **F5 を押す**（または左の「実行とデバッグ」で **▶ 起動（このPC）** を選んで ▷）。はじめての時は「準備」のタスクが、`.venv` を作り、ライブラリを入れ、`.env` を作って、データベースを用意する（1〜3分）。終わると、ブラウザで <http://127.0.0.1:8000/> が開く。
5. 止めるときは、上に出るツールバーの □（停止）か Shift + F5。

はじめての F5 では、右下や「出力」に「Unable to handle …\.venv\Scripts\python.exe」「Default interpreter path … could not be resolved」と出ることがあります。`.venv` がまだ無いときに、VS Code が `.venv` の Python を探して出すものです。準備のタスクが終わったら、**もう一度 F5** を押せば動きます。

### うまく動かないとき

| 出たもの | わけ | すること |
| --- | --- | --- |
| 「Unable to handle …\.venv\Scripts\python.exe」 | `.venv` がまだ無い（準備の前） | ターミナルの「準備」の表示が終わるのを待って、もう一度 F5。エクスプローラーで `graduation-project\.venv\Scripts\python.exe` があるか確かめる |
| 赤い字で「.venv を作れませんでした」 | Python が入っていない、または PATH に無い | 手順1で Python を入れ、VS Code を開き直して F5 |
| 赤い字で「ライブラリを入れられませんでした」 | インターネットにつながっていない（学校のネットワークなど） | つながる場所で F5（1回入れれば、あとはネットが無くても動く） |
| 「preLaunchTask '準備' が終了コード 1 で終了しました」 | 上のどれか | 「エラーを表示」を押し、ターミナルの赤い字を読む |
| 「You need to select a Python interpreter before you start debugging.」 | VS Code が Python を決められない | 準備が終わってから F5。直らなければ Ctrl + Shift + P →「Python: インタープリターを選択」→ `.\.venv\Scripts\python.exe` |
| タスクも F5 の設定も出ない | 開いたフォルダが違う、または「信頼しない」を選んだ | `graduation-project` を開き直す。左下の「制限モード」を押して「信頼する」 |
| 「No module named 'django'」 | `.venv` ではない Python で動いた | Ctrl + Shift + P →「Python: インタープリターを選択」→ `.\.venv\Scripts\python.exe` |

ほかに困ったときは、VS Code のターミナルで `.\.venv\Scripts\python.exe -c "import django; print(django.get_version())"` を実行し、5.2 と出るか確かめます。「表示 → 出力」で「Python Environments」を選ぶと、VS Code が Python を探したときの記録が読めます。

### コマンドで動かす

Python 3.12〜3.14 を入れてから、`graduation-project` のフォルダで PowerShell を開きます。

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1          # 「スクリプトの実行が無効」と出たら：Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
pip install -r requirements.txt
copy .env.example .env             # 中身はそのままで動く（SQLite を使う）
python manage.py migrate           # 表を作り、シナリオ6本とテストの10問を入れる
python manage.py createsuperuser   # 管理画面（/admin/）に入る人を作る
python manage.py runserver
```

ブラウザで <http://127.0.0.1:8000/> を開きます。管理画面は <http://127.0.0.1:8000/admin/> です（シナリオの説明・結末・テストの問題を直せる。体験の記録は見るだけ）。VS Code では「ターミナル → タスクの実行 → 管理者を作る（createsuperuser）」でも作れます。

「実行とデバッグ」で選べるもの：

| 名前 | すること |
| --- | --- |
| ▶ 起動（このPC） | ふだんの起動。起動の前に「準備」が自動で動く（できていれば数秒で終わる） |
| ▶ 起動（Ollama なしで試す） | Ollama のまねをするモック（`tools/mock_ollama.py`）と一緒に起動する。AI の画面の動きだけを確かめるとき |
| 展示会：体験に使うPC | `127.0.0.1:8000` で、`--insecure` を付けて起動する（`DEBUG=False` でも CSS などを配る）。データベースはサーバーPCのものを使うので、`migrate` はしない |
| 展示会：サーバーPC（タブレット・大画面用） | `0.0.0.0:8000` で起動し、ほかの機械から開けるようにする |
| AI の確かめ（ai_check） | `python manage.py ai_check --repeat 3` と同じ |
| テスト（Django） | `python manage.py test` と同じ |

「ターミナル → タスクの実行」には、ほかに「管理者を作る（createsuperuser）」「Ollama：gemma4:12b を入れる」がある。

**スマホで確かめるとき**：`.env` の `ALLOWED_HOSTS` にパソコンの IP アドレスを足し（例：`ALLOWED_HOSTS=localhost,127.0.0.1,192.168.1.23`）、`python manage.py runserver 0.0.0.0:8000` で起動して、同じ Wi-Fi のスマホから `http://192.168.1.23:8000/` を開きます。

### MySQL を使うとき

MySQL 8（または MariaDB 10.11 以降）で、データベースと利用者を作ります。

```sql
CREATE DATABASE sagisim CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sagisim'@'localhost' IDENTIFIED BY '（パスワード）';
GRANT ALL PRIVILEGES ON sagisim.* TO 'sagisim'@'localhost';
GRANT ALL PRIVILEGES ON test_sagisim.* TO 'sagisim'@'localhost';  -- テストを動かすとき
```

`.env` の `DB_ENGINE=mysql` から下の行の `#` を外し、`DB_PASSWORD` を書いてから `python manage.py migrate` をします。MySQL への接続には PyMySQL を使うので、ビルドの道具は要りません。

**ほかのPCからつなぐとき**（展示会で、体験に使うPCがサーバーPCの MySQL に記録を書くとき）：サーバーPCで、会場のネットワークからつなげる利用者を作ります（`192.168.0.%` は会場のアドレスに合わせる）。Windows のファイアウォールでは、MySQL のポート（3306）への受信を許可します（MySQL のインストーラーで「Open Windows Firewall ports」を選んでいれば済んでいます）。

```sql
CREATE USER 'sagisim'@'192.168.0.%' IDENTIFIED BY '（パスワード）';
GRANT ALL PRIVILEGES ON sagisim.* TO 'sagisim'@'192.168.0.%';
```

体験に使うPCの `.env` は、サーバーPCと同じ中身にして、`DB_HOST` だけをサーバーPCのアドレス（例 `DB_HOST=192.168.0.10`）にします。`migrate` はサーバーPCで1回だけすれば済みます。

### AI（Ollama）を使うとき

③の電話で AI と話すのは **PCだけ**です。**体験に使うPCそれぞれに**、Django と Ollama を入れます。AI と話せるのは、そのPCで開いたブラウザ（`http://127.0.0.1:8000/`）だけです。タブレットなど、ほかの機械から開いたときは、今までどおりボタンだけで進みます。Ollama を入れなくても、ほかはすべて動きます。

1. 上の「セットアップ」をする。展示会では、`.env` の `DB_HOST` にサーバーPCのアドレスを書き、記録をサーバーPCの MySQL に集める（上の「ほかのPCからつなぐとき」）。
2. <https://ollama.com/download> から Ollama を入れる（管理者の権限は要らない）。
3. PowerShell で `ollama pull gemma4:12b` を実行する（約8GB。ネットにつながる場所で）。
4. Windows の環境変数に `OLLAMA_KEEP_ALIVE=-1` を入れ、Ollama を起動し直す（モデルを読み込んだままにする）。
5. `python manage.py ai_check --repeat 3` で、決まりを守るか・返事の速さを確かめる（結果は `check_gemma4_12b.txt`）。PCによって速さが違うので、全部のPCでする。
6. `python manage.py runserver 127.0.0.1:8000` で起動し（`.env` が `DEBUG=False` のときは、後ろに `--insecure` を付ける）、そのPCのブラウザで <http://127.0.0.1:8000/> を開く。<http://127.0.0.1:8000/api/talk/status/> を開き、`"ready": true` になっていれば使える（③で警告の番号に電話すると、通話の画面に入力欄が出る）。

返事がよくなければ、`ollama pull gemma4:26b` をして `.env` に `OLLAMA_MODEL=gemma4:26b` と書きます（体験に使うPCが全部メモリ32GB でないと使えない）。設定できる値は `.env.example` にあります。エラーと警告は `logs/sagisim.log` に残ります（入力された文は書きません）。

ブラウザから Ollama を直接呼ぶ形にしないのは、Chrome と Edge（141 以降）が、`http://` で開いた別のPCのページから `127.0.0.1` に送ることを止めるからです（[設計資料 7章](docs/design/07-ai-talk.md)）。

### 展示会などで公開するとき

`.env` を `DEBUG=False` にし、`SECRET_KEY` に長いランダムな文字列を書きます（`python -c "import secrets; print(secrets.token_urlsafe(50))"` で作れる）。`python manage.py collectstatic` で CSS・JS・写真を `staticfiles/` に集め、Web サーバーから配ります（会場のパソコン1台で動かすだけなら、`python manage.py runserver --insecure` でも配れます）。HTTPS を使わない会場では `SECURE_COOKIES=False` も書きます。

体験に使うPCを何人もが続けて使うときは、`.env` に `SESSION_HOURS=3` も書きます（会員登録していない人の進み具合が、最後の操作から3時間で消える）。人が交代するときは、ホームやアンケートのお礼の画面にある「次の人に交代する」で、すぐに消せます（みんなの結果の集計には残る）。

APIキーやパスワードなどの秘密の値は `.env` に書き、Git にはコミットしません（`.gitignore` で除外済み）。

## テスト

```powershell
python manage.py test                    # Django のテスト（記録の保存・他の人の結果が見えないこと・採点・ログインでの引き継ぎ・集計・AI の返事の検査など）
python tools/sync_prototype.py --check   # プロトタイプと static が同じか
```

ブラウザでのテスト（Node.js と Playwright が要る：`npm install playwright` と `npx playwright install chromium`）：

```powershell
python manage.py runserver               # 別のターミナルで動かしたまま
node e2e/site.js                         # 6本の体験 → 結果の保存 → 解説 → テスト → 会員登録 → 記録の引き継ぎ → みんなの結果 → AI と話す（③電話・⑥チャット）
node e2e/html.js                         # HTML版（サーバーは要らない）
node prototype/tests/playthrough.js      # プロトタイプの6本の主な道
```

AI と話す道は、AI が使えるときだけ確かめます。Ollama がなくても、モック（`python tools/mock_ollama.py`）を動かしてから `runserver` すれば確かめられます。

## テンプレートについて

画面のデザインは [Template Party](https://template-party.com/) のテンプレートをもとにしています。テンプレートの元のファイルはチームの Google ドライブに保存しています。フッターの「Web Design:Template-Party」の表記は、テンプレートの規約により消さないでください。

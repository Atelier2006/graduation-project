// Django の画面を、ブラウザで最初から最後まで通して確かめる（体験 → 結果の保存 → 解説 → テスト → 会員登録 → 記録の引き継ぎ → AI と話す・チャットする）
// 使い方：python manage.py runserver を動かしたまま、node e2e/site.js [アドレス] [画面を保存するフォルダ]
//   Node.js と Playwright が必要（npm install playwright と npx playwright install chromium）
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const BASE = (process.argv[2] || 'http://127.0.0.1:8000').replace(/\/$/, '');
const OUT = process.argv[3] || path.join(__dirname, 'screenshots');
fs.mkdirSync(OUT, { recursive: true });
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };
const wait = (p, ms) => p.waitForTimeout(ms);
const act = (p, name) => p.click(`[data-act="${name}"]:visible`);
const nick = 'テスト' + Date.now().toString().slice(-6);

async function start(p, id) {
  await p.goto(`${BASE}/scenarios/${id}/`); await p.click('#start'); await p.waitForSelector('.vm');
}
async function finish(p, expect) {
  await p.waitForSelector('.vm-sheet:not([hidden]) [data-vm="result"]', { timeout: 10000 });
  await p.click('[data-vm="result"]'); await p.waitForURL(/\/results\/\d+\/$/, { timeout: 10000 });
  const t = await p.textContent('.result h1');
  check(t.includes(expect), `結果が違う: ${t}（期待：${expect}）`);
  return t.trim();
}
async function answerAll(p, pick) {
  const names = await p.$$eval('.qbox', (l) => l.map((x) => x.id));
  for (const id of names) await p.click(`#${id} .qchoice >> nth=${pick(id)}`);
  return names.length;
}

(async () => {
  const b = await chromium.launch();
  const mk = async (opt) => { const c = await b.newContext(opt); const p = await c.newPage();
    p.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    p.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    p.on('response', (r) => { if (r.status() >= 500) errors.push(`${r.status()} ${r.url()}`); });
    return p; };
  const p = await mk({ viewport: { width: 1440, height: 900 } });

  await p.goto(BASE + '/'); await p.screenshot({ path: `${OUT}/home.png`, fullPage: true });
  await p.goto(BASE + '/scenarios/'); await p.screenshot({ path: `${OUT}/mode.png`, fullPage: true });

  // ① だまされる道 → 結果がサーバーに残る → 解説
  await start(p, 'phishing'); await wait(p, 2300);
  await p.click('.vm-phone [data-vm="note"]'); await act(p, 'tap-link');
  await p.click('.vm-phone [data-vm="url"]'); await p.click('[data-vm="info-close"]');
  await act(p, 'login'); await act(p, 'pay'); await wait(p, 1500);
  console.log('①', await finish(p, 'カード番号'));
  const steps = await p.$$eval('.actlog li', (l) => l.length);
  check(steps >= 3, `行動の記録が少ない: ${steps}`);
  await p.screenshot({ path: `${OUT}/result.png`, fullPage: true });
  const resultUrl = p.url();
  await p.click('text=解説を見る'); await p.waitForSelector('.point .mini'); await wait(p, 300);
  await p.screenshot({ path: `${OUT}/explain.png`, fullPage: true });

  // ② 評判を調べて、タブを閉じる道
  await start(p, 'fake-shop'); await act(p, 'open-shop');
  await p.click('.vm-pc [data-vm="bm"][data-i="0"]'); await act(p, 'search-review'); await wait(p, 200);
  await p.click('.vm-pc [data-back]'); await p.click('.vm-pc [data-back]');
  await p.click('.vm-pc [data-vm="close-tab"]'); console.log('②', await finish(p, '見抜けた'));

  // ③ Escキーの長押しで全画面を終わらせる道
  await start(p, 'support-scam'); await p.waitForSelector('.pc-fs', { timeout: 12000 });
  await p.keyboard.down('Escape'); await wait(p, 1200); await p.keyboard.up('Escape'); await wait(p, 200);
  await p.click('.vm-pc [data-vm="close-tab"]'); console.log('③', await finish(p, '見抜けた'));

  // ④ 公式の見逃し配信で見る道・⑤ もとのタブを閉じる道・⑥ 知らない人をブロックする道
  await start(p, 'one-click'); await wait(p, 900); await p.click('.vm-phone .vw-hit [data-doc="tvdrama"] >> nth=0'); await act(p, 'watch-official'); console.log('④', await finish(p, '公式の見逃し配信'));
  await start(p, 'zero-click'); await act(p, 'open-site'); await wait(p, 1300);
  check((await p.locator('.vm-pc .b-tab').count()) === 2, '⑤ 詐欺のタブが開いていない');
  await p.click('.vm-pc .b-tab >> nth=0 >> [data-vm="close-tab"]'); console.log('⑤', await finish(p, 'もとのタブ'));
  await start(p, 'invest'); await wait(p, 2000); await p.click('.vm-phone [data-vm="note"] >> nth=0');
  await act(p, 'open-a'); await wait(p, 1500); await act(p, 'block-a'); await act(p, 'open-b'); await wait(p, 800); await act(p, 'block-b');
  console.log('⑥', await finish(p, '知らない人の誘い'));

  // 一覧に前回の結果が出る
  await p.goto(BASE + '/scenarios/');
  check((await p.textContent('.list1')).includes('見抜けた'), '一覧に前回の結果が出ていない');

  // 体験の前のテスト：答えない問題があると出し直す → 全部答える
  await p.goto(BASE + '/test/pre/');
  await p.click('.qbox >> nth=0 >> .qchoice >> nth=0');
  await p.click('main button[type=submit]'); await p.waitForSelector('.qbox.missing');
  check(await p.isChecked('.qbox >> nth=0 >> input >> nth=0'), '出し直したとき、選んだ答えが消えた');
  const n = await answerAll(p, () => 0); check(n === 10, `問題の数が違う: ${n}`);
  await p.screenshot({ path: `${OUT}/test-take.png`, fullPage: true });
  await p.click('main button[type=submit]'); await p.waitForURL(/\/test\/results\/\d+\/$/);
  console.log('テスト（前）', (await p.textContent('.result h1')).trim());

  // 別のブラウザからは、この結果は見えない
  const other = await mk({ viewport: { width: 1280, height: 800 } });
  const r404 = await other.goto(resultUrl); check(r404.status() === 404, `他の人の結果が見えた: ${r404.status()}`);
  errors.splice(0, errors.length, ...errors.filter((e) => !e.includes('404')));

  // 会員登録 → 今までの記録がマイページに引き継がれる
  await p.goto(BASE + '/accounts/signup/');
  await p.fill('#id_username', 'u' + Date.now()); await p.fill('#id_nickname', nick);
  await p.fill('#id_password1', 'Sagisim-2026-test'); await p.fill('#id_password2', 'Sagisim-2026-test');
  await p.screenshot({ path: `${OUT}/signup.png`, fullPage: true });
  await p.click('main button[type=submit]'); await p.waitForURL(/\/accounts\/mypage\/$/);
  const rows = await p.$$eval('table tbody tr', (l) => l.length);
  check(rows === 6, `マイページの体験の履歴が6件でない: ${rows}`);
  check((await p.textContent('.progress-grid')).includes('見抜けた'), 'マイページに見抜けたシナリオがない');
  check((await p.textContent('main')).includes('体験の前'), 'マイページにテストの結果がない');
  await p.screenshot({ path: `${OUT}/mypage.png`, fullPage: true });
  await p.goto(resultUrl); check((await p.textContent('.result h1')).includes('カード番号'), '会員になった後、前の結果が見られない');

  // 体験の後のテスト（どの問題も2番目の選択肢を選ぶ。選択肢の順番は毎回変わるので、点数も毎回変わる）→ 前と後の比べ → アンケート
  await p.goto(BASE + '/test/post/');
  await answerAll(p, () => 1); await p.click('main button[type=submit]'); await p.waitForURL(/\/test\/results\/\d+\/$/);
  const postResult = (await p.textContent('.result h1')).trim(); console.log('テスト（後）', postResult);
  const postScore = Number((postResult.match(/(\d+)問 正解/) || [])[1]);
  check((await p.textContent('.result')).includes('体験の前'), '前と後の比べが出ていない');
  await p.screenshot({ path: `${OUT}/test-result.png`, fullPage: true });
  await p.click('text=アンケートに答える');
  for (const f of ['clarity', 'tension', 'usefulness', 'again']) await p.click(`input[name=${f}][value="4"]`);
  await p.fill('#id_comment', '分かりやすかった'); await p.click('main button[type=submit]'); await p.waitForURL(/thanks/);

  // みんなの結果：集計とランキング
  await p.goto(BASE + '/stats/'); await p.screenshot({ path: `${OUT}/stats.png`, fullPage: true });
  // ランキングは10位まで（sim/views.py の ranking_rows）。前の e2e で作った会員などが DB に残っていると、この会員が10位までに入らないことがある
  // （見抜けた数と点が同じ人どうしは、ニックネームの順に並ぶ）。そのときは、10人とも、この会員と同じかより上の成績であることを確かめる
  const me = { ok: 5, post: postScore }; // 見抜けたのは②〜⑥の5本
  const ranking = await p.$$eval('.rank tbody tr', (l) => l.map((tr) => ({
    name: tr.cells[1].textContent.trim(), ok: parseInt(tr.cells[2].textContent, 10), post: parseInt(tr.cells[3].textContent, 10) || 0 })));
  const mine = ranking.findIndex((r) => r.name === nick);
  console.log('ランキング', mine >= 0 ? `${mine + 1}位` : '10位までに入らなかった');
  if (mine >= 0) {
    const r = ranking[mine];
    check(r.ok === me.ok && r.post === me.post, `ランキングの成績が違う: ${r.ok}本・${r.post}点（期待：${me.ok}本・${me.post}点）`);
  } else {
    check(ranking.length === 10 && ranking.every((r) => r.ok > me.ok || (r.ok === me.ok && r.post >= me.post)),
      `ランキングにニックネームが出ていない（${me.ok}本・${me.post}点）: ${ranking.map((r) => `${r.name} ${r.ok}本・${r.post}点`).join('、') || '誰もいない'}`);
  }

  // フッターのページと、相談先の公的機関のリンク
  for (const [path, t] of [['/about/', 'このサイトについて'], ['/terms/', '利用規約'], ['/privacy/', 'プライバシーポリシー']]) {
    await p.click(`.footer-links a[href="${path}"]`); await p.waitForURL(BASE + path);
    check((await p.textContent('h1')).includes(t), `フッターから「${t}」が開けない`);
  }
  await p.goto(BASE + '/help/'); check((await p.$$eval('.official-links a[target=_blank]', (l) => l.length)) === 4, '相談先に公的機関のリンクが4つない');
  const miss = await p.request.get(BASE + '/no-such-page/'); check(miss.status() === 404, '無いページが 404 にならない');

  // ログアウト → ログイン
  await p.click('.account-box button[type=submit]'); await p.waitForURL(BASE + '/');
  check((await p.textContent('.account-box')).includes('ログイン'), 'ログアウトできていない');

  // ③ 電話の相手（AI）と自由に話す道。AI が使えるときだけ（Ollama か、モック：python tools/mock_ollama.py）
  const t = await mk({ viewport: { width: 1440, height: 900 } });
  const st = await (await t.request.get(BASE + '/api/talk/status/')).json();
  if (st.ready) {
    await start(t, 'support-scam'); await t.waitForSelector('.pc-fs', { timeout: 12000 });
    await t.click('.vm-phone [data-vm="unlock"]'); await t.click('.vm-phone [data-app="tel"]');
    for (const d of '05038526417') await act(t, 'key-' + d); await act(t, 'call');
    await t.waitForSelector('.call-talk input:visible', { timeout: 10000 });
    await t.fill('.call-talk input', '本当にミハリ番の人ですか？'); await t.keyboard.press('Enter');
    await t.waitForSelector('.cl-in.talk:not(.typing)', { timeout: 30000 });
    const reply = await t.textContent('.cl-in.talk:not(.typing)');
    check(reply.trim().length > 0, 'AI の返事が出ていない');
    await t.screenshot({ path: `${OUT}/talk.png` });
    await act(t, 'hangup'); console.log('③ AI と話す', await finish(t, '言いなりにならずに切った'), `（返事：${reply.trim()}）`);
    check((await t.textContent('.actlog')).includes('自由に話した（1回）'), '話した回数が記録されていない');

    // ⑥ SNSのメッセージで、相手（AI）と自由にやりとりする。選んだ年代も、サーバーに送られる
    await start(t, 'invest'); await t.evaluate(() => { window.SagiSim.timeScale = 0.2; }); await wait(t, 2000);
    await t.click('.vm-phone [data-vm="note"] >> nth=0'); await act(t, 'open-a'); await wait(t, 1500);
    await act(t, 'reply-a'); await wait(t, 3000); await act(t, 'age-60'); await wait(t, 4500);
    await t.waitForSelector('.chat-talk input:visible', { timeout: 10000 });
    const sent = t.waitForRequest((r) => r.url().endsWith('/api/talk/'));
    await t.fill('.chat-talk input', '本当に元本保証なんですか？'); await t.keyboard.press('Enter');
    const body = JSON.parse((await sent).postData());
    check(body.scenario === 'invest' && body.scene === 'pitch-a' && body.vars && body.vars.age === '60', `チャットで送る中身が違う: ${JSON.stringify(body).slice(0, 120)}`);
    await t.waitForSelector('.px-b.in.talk:not(.typing)', { timeout: 30000 });
    const chat = await t.textContent('.px-b.in.talk:not(.typing)');
    check(chat.trim().length > 0, 'チャットの返事が出ていない');
    await t.locator('.vm-phone .phone').screenshot({ path: `${OUT}/talk-invest.png` });
    await act(t, 'decline'); await wait(t, 3000);
    check((await t.textContent('.vm-phone [data-talk-log]')).includes(chat.trim()), '選んだあと、自由にやりとりした内容が消えた');
    await t.click('.vm-phone [data-go="dm-info-a"]'); await act(t, 'block-a'); console.log('⑥ AI とチャットする', await finish(t, '投資の話を断った'), `（返事：${chat.trim()}）`);
    check((await t.textContent('.actlog')).includes('自由にやりとりした（1回）'), 'チャットした回数が記録されていない');
  } else {
    console.log('③⑥ AI と話す：AI が使えないので飛ばした（python tools/mock_ollama.py を動かすと確かめられる）');
  }

  // スマホの幅
  const m = await mk({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await m.goto(BASE + '/'); await m.screenshot({ path: `${OUT}/m-home.png`, fullPage: true });
  check(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'スマホの幅で横にはみ出している（ホーム）');
  await m.goto(BASE + '/test/pre/'); await m.screenshot({ path: `${OUT}/m-test.png` });
  check(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'スマホの幅で横にはみ出している（テスト）');
  await m.goto(BASE + '/stats/'); await m.screenshot({ path: `${OUT}/m-stats.png`, fullPage: true });
  await start(m, 'phishing'); await wait(m, 2400); await m.screenshot({ path: `${OUT}/m-play.png` });

  await b.close();
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'エラーなし');
  if (errors.length) process.exit(1);
})().catch((e) => { console.error('FAILED', e.message); console.log(errors.join('\n')); process.exit(1); });

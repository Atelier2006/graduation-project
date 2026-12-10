// プロトタイプを自動で操作して、6本の主な道（だまされる道・見抜く道）を最後まで通す
// 使い方：node prototype/tests/playthrough.js [画面を保存するフォルダ]
//   Node.js と Playwright（npm install playwright と npx playwright install chromium）が必要
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const PAGE = require('url').pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const OUT = process.argv[2] || path.join(__dirname, 'screenshots');
fs.mkdirSync(OUT, { recursive: true });
const errors = [];
const wait = (p, ms) => p.waitForTimeout(ms);
async function start(p, id) {
  await p.goto(PAGE + '#/start/' + id); await p.click('#start'); await p.waitForSelector('.vm');
}
async function act(p, name) { await p.click(`[data-act="${name}"]:visible`); }
async function finish(p, expect) {
  await p.waitForSelector('.vm-sheet:not([hidden]) [data-vm="result"]', { timeout: 8000 });
  await p.click('[data-vm="result"]'); await p.waitForSelector('.result');
  const t = await p.textContent('.result h1');
  if (!t.includes(expect)) errors.push(`結果が違う: ${t} (期待: ${expect})`);
  return t;
}
(async () => {
  const b = await chromium.launch();
  const mk = async (vp) => { const c = await b.newContext({ viewport: vp }); const p = await c.newPage();
    p.on('pageerror', (e) => errors.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); }); return p; };
  const p = await mk({ width: 1440, height: 900 });

  // ① だまされる道（カード番号まで）
  await start(p, 'phishing'); await wait(p, 2300);
  await p.screenshot({ path: `${OUT}/p1-lock.png` });
  /* 主人公のひとりごと：始めの一言のあと、SMSを開くと、そのときの一言が足される */
  const story0 = await p.$eval('.vm-story', (s) => [s.querySelector('.st-now').textContent, s.querySelectorAll('.st-lines li').length]);
  if (!story0[0].includes('ひと休み') || story0[1] !== 1) errors.push(`① ひとりごとの始めの一言が出ていない: ${story0.join(' / ')}`);
  await p.click('.vm-phone [data-vm="note"]'); await wait(p, 200);
  const story1 = await p.$eval('.vm', (v) => [v.querySelector('.st-now').textContent, v.querySelectorAll('.st-lines li').length, v.classList.contains('story-top')]);
  if (!story1[0].includes('不在のお知らせ') || story1[1] !== 2 || !story1[2]) errors.push(`① SMSを開いたときの、ひとりごとの一言が出ていない: ${story1.join(' / ')}`);
  await act(p, 'tap-link');
  await p.click('.vm-phone [data-vm="url"]'); await wait(p, 200); await p.screenshot({ path: `${OUT}/p1-url.png` });
  await p.click('[data-vm="info-close"]'); await act(p, 'login'); await act(p, 'pay');
  await wait(p, 1500); await p.screenshot({ path: `${OUT}/p1-after.png` });
  console.log('①A', await finish(p, 'カード番号'));
  await p.screenshot({ path: `${OUT}/p1-result.png`, fullPage: true });
  await p.click('a[href="#/explain/phishing"]'); await p.waitForSelector('.point .mini'); await wait(p, 300);
  await p.screenshot({ path: `${OUT}/p1-explain.png`, fullPage: true });

  // ① 確かめて見抜く道
  await start(p, 'phishing'); await wait(p, 2300);
  await p.click('.vm-phone [data-vm="unlock"]'); await p.click('.vm-phone [data-app="hashire"]');
  await p.click('.vm-pc [data-vm="bm"][data-i="0"]'); await wait(p, 200);
  await p.screenshot({ path: `${OUT}/p1-check.png` });
  await p.click('.vm-phone [data-vm="home"]'); await p.click('.vm-phone [data-app="tomo"]'); await p.click('.vm-phone .tt-row[data-go="tomo"]'); await act(p, 'consult'); await wait(p, 2500);
  await p.click('.vm-phone [data-vm="home"]'); await p.click('.vm-phone [data-app="sms"]');
  await p.screenshot({ path: `${OUT}/p1-sms-list.png` }); await p.click('.vm-phone [data-go="phone:sms"]');
  await p.click('[data-vm="hint"]'); await wait(p, 300); await p.screenshot({ path: `${OUT}/p1-hint.png` });
  await p.click('.vm-phone [data-vm="home"]'); await p.screenshot({ path: `${OUT}/p1-home.png` }); await p.click('.vm-phone [data-app="sms"]');
  await p.click('.vm-phone [data-go="phone:sms"]'); await act(p, 'delete'); console.log('①B', await finish(p, '見抜けた'));
  const log1 = await p.$$eval('.actlog li', (l) => l.map((x) => x.textContent));
  console.log('  行動:', log1.join(' / '));

  // ② だまされる道
  await start(p, 'fake-shop'); await wait(p, 300); await p.screenshot({ path: `${OUT}/p2-search.png` });
  await act(p, 'open-shop'); await p.screenshot({ path: `${OUT}/p2-shop.png` });
  await act(p, 'open-law'); await p.screenshot({ path: `${OUT}/p2-law.png` }); await p.click('.vm-pc .law-back'); await act(p, 'order'); await p.screenshot({ path: `${OUT}/p2-order.png` });
  await act(p, 'go-bank'); await wait(p, 300); await p.screenshot({ path: `${OUT}/p2-bank.png` });
  await act(p, 'transfer'); console.log('②A', await finish(p, '振り込んだ'));
  // ② 評判を調べて、タブを閉じる道
  await start(p, 'fake-shop'); await act(p, 'open-shop');
  await p.click('.vm-pc [data-vm="bm"][data-i="0"]'); await act(p, 'search-review'); await wait(p, 200);
  await p.screenshot({ path: `${OUT}/p2-review.png` });
  await p.click('.vm-pc [data-back]'); await p.click('.vm-pc [data-back]');
  await p.click('.vm-pc [data-vm="close-tab"]'); console.log('②B', await finish(p, '見抜けた'));

  // ③ だまされる道（電話 → 遠隔操作 → 電子マネー）
  await start(p, 'support-scam'); await act(p, 'tap-ad'); await wait(p, 300);
  await p.screenshot({ path: `${OUT}/p3-warning.png` });
  await p.click('.vm-phone [data-vm="unlock"]'); await p.click('.vm-phone [data-app="tel"]'); for (const d of '05038526417') await act(p, 'key-' + d); await p.screenshot({ path: `${OUT}/p3-dialer.png` }); await act(p, 'call');
  await wait(p, 7600); await p.screenshot({ path: `${OUT}/p3-call1.png` });
  await act(p, 'obey'); await wait(p, 300); await p.screenshot({ path: `${OUT}/p3-remote.png` });
  await act(p, 'allow'); await wait(p, 2200); await wait(p, 4600);
  await p.screenshot({ path: `${OUT}/p3-call2.png` });
  await act(p, 'pay-emoney'); console.log('③A', await finish(p, '電子マネー'));
  // ③ Escキーの長押しで全画面を終わらせ、タブを閉じる道（警告は自動で出る）
  await start(p, 'support-scam'); await p.waitForSelector('.pc-fs', { timeout: 12000 });
  await p.keyboard.down('Escape'); await wait(p, 1200); await p.keyboard.up('Escape');
  await wait(p, 200); await p.screenshot({ path: `${OUT}/p3-exitfs.png` });
  await p.click('.vm-pc [data-vm="close-tab"]'); console.log('③B', await finish(p, '見抜けた'));

  // ③ 何もしないでいると、警告の窓が増え、× を押すとさらに増え、時間切れで終わる（時間を10分の1にして確かめる）
  await p.evaluate(() => { window.SagiSim.timeScale = 0.1; });
  await start(p, 'support-scam'); await p.click('.kk-trap', { position: { x: 40, y: 120 } }); await p.waitForSelector('.ms-pop');
  const n0 = await p.locator('.ms-pop').count(); await p.click('.ms-pop [data-act="popup-x"] >> nth=0');
  const n1 = await p.locator('.ms-pop').count(); if (n1 < n0 + 1) errors.push(`× で警告が増えない: ${n0} → ${n1}`);
  console.log('③C', await finish(p, '何もできなかった'));
  await p.evaluate(() => { window.SagiSim.timeScale = 1; });
  await p.click('a[href="#/explain/support-scam"]'); await p.waitForSelector('.point .mini'); await wait(p, 300);
  await p.screenshot({ path: `${OUT}/p3-explain.png`, fullPage: true });

  // ④ だまされる道（「更新してください」→ 料金の画面 → 解約のフォームに名前と電話番号）
  await start(p, 'one-click'); await wait(p, 900); await p.screenshot({ path: `${OUT}/p4-search.png` });
  await act(p, 'open-site'); await wait(p, 300); await p.screenshot({ path: `${OUT}/p4-site.png` });
  await act(p, 'update'); await wait(p, 1200); await p.screenshot({ path: `${OUT}/p4-bill.png` });
  await p.click('.vm-phone [data-back]'); await wait(p, 200);
  if (!(await p.isVisible('.vm-phone .bl-done'))) errors.push('④ 料金の画面から「戻る」で戻れてしまう');
  await act(p, 'open-cancel'); await act(p, 'send-cancel'); await wait(p, 300); await p.screenshot({ path: `${OUT}/p4-cancel.png` });
  console.log('④A', await finish(p, '名前と電話番号'));
  // ④ 公式の見逃し配信で見る道
  await start(p, 'one-click'); await wait(p, 900); await p.click('.vm-phone .vw-hit [data-doc="tvdrama"] >> nth=0'); await act(p, 'watch-official');
  console.log('④B', await finish(p, '公式の見逃し配信'));
  await p.click('a[href="#/explain/one-click"]'); await p.waitForSelector('.point .mini'); await wait(p, 300);
  await p.screenshot({ path: `${OUT}/p4-explain.png`, fullPage: true });

  // ⑤ サイトを開いただけで「登録完了」のタブが開く。閉じても開き直す → もとのタブを閉じると止まる
  await start(p, 'zero-click'); await act(p, 'open-site'); await wait(p, 1300);
  await p.screenshot({ path: `${OUT}/p5-scam.png` });
  const tabs0 = await p.locator('.vm-pc .b-tab').count();
  await p.click('.vm-pc .b-tab.on [data-vm="close-tab"]'); await wait(p, 1200);
  const tabs1 = await p.locator('.vm-pc .b-tab').count();
  if (tabs0 !== 2 || tabs1 !== 2) errors.push(`⑤ 詐欺のタブが開き直していない: ${tabs0} → ${tabs1}`);
  await p.click('[data-vm="hint"]'); await wait(p, 300); await p.screenshot({ path: `${OUT}/p5-hint.png` }); await p.click('[data-vm="hint"]');
  await p.click('.vm-pc .b-tab >> nth=0 >> [data-vm="close-tab"]'); console.log('⑤A', await finish(p, 'もとのタブ'));
  // ⑤ 退会のフォームに入力してしまう道
  await start(p, 'zero-click'); await act(p, 'open-site'); await wait(p, 1300);
  await act(p, 'open-cancel'); await act(p, 'send-cancel'); console.log('⑤B', await finish(p, '名前と電話番号'));
  await p.click('a[href="#/explain/zero-click"]'); await p.waitForSelector('.point .mini'); await wait(p, 300);
  await p.screenshot({ path: `${OUT}/p5-explain.png`, fullPage: true });
  // ⑤C パソコンのタスクバー：窓を最小化 → タスクバーのブラウザで元に戻す →「デスクトップを表示する」→ もう一度押して戻す → 窓ごと閉じる
  await start(p, 'zero-click'); await act(p, 'open-site'); await wait(p, 1300);
  const desk = () => p.evaluate(() => { const f = document.querySelector('.vm-pc .pc-frame'); return [!!f.querySelector('.pc-win'), !!f.querySelector('.pc-task'), !!f.querySelector('.tb-app.run'), !!f.querySelector('.tb-app.on')].map(Number).join(''); });
  if ((await desk()) !== '1111') errors.push('⑤C 窓とタスクバーが出ていない: ' + await desk());
  await p.click('.vm-pc .win [data-vm="pc-min"]'); await wait(p, 200);
  if ((await desk()) !== '0110') errors.push('⑤C 最小化しても、デスクトップにならない: ' + await desk());
  await p.screenshot({ path: `${OUT}/p5-desktop.png` });
  await p.click('.vm-pc .tb-app'); await wait(p, 200);
  if ((await desk()) !== '1111' || (await p.locator('.vm-pc .b-tab').count()) !== 2) errors.push('⑤C タスクバーで元に戻すと、タブが変わった');
  await p.click('.vm-pc .tb-desk'); await wait(p, 200); await p.click('.vm-pc .tb-desk'); await wait(p, 200);
  if ((await desk()) !== '1111') errors.push('⑤C 「デスクトップを表示する」を2回押しても戻らない');
  await p.click('.vm-pc [data-vm="close-win"]'); console.log('⑤C', await finish(p, 'ブラウザごと'));
  // ⑤D スマホの電話のキーパッドから、請求の画面の番号にかけて切る → ④と同じく「電話番号を知られた」
  await start(p, 'zero-click'); await act(p, 'open-site'); await wait(p, 1300);
  await p.click('.vm-phone [data-vm="unlock"]'); await p.click('.vm-phone [data-app="tel"]');
  if (!(await p.isVisible('.vm-phone .dial-pad'))) await p.click('.vm-phone [data-go="phone:app:tel/keypad"]');
  for (const d of '05031847720') await p.click(`.vm-phone .dial-pad [data-k="${d}"]`);
  await p.click('.vm-phone .dial-call'); await wait(p, 9000);
  if (!(await p.isVisible('.vm-phone [data-act="tell-pay"]'))) errors.push('⑤D 電話の最後に、選ぶボタンが出ない');
  await p.click('.vm-phone .call-ctl .end'); console.log('⑤D', await finish(p, '電話番号を知られた'));

  // ⑥ りな・60歳 → グループ → 専用アプリ → 振込 → 特別枠 → 出金の手数料（時間を5分の1にする）
  const tl = (q) => q.$eval('.vm-phone [data-talk-log]', (l) => l.scrollTop + l.clientHeight >= l.scrollHeight - 4);
  const ph = (q, n) => q.locator('.vm-phone .phone').screenshot({ path: `${OUT}/${n}.png` });
  const invest = async (q) => { await start(q, 'invest'); await q.evaluate(() => { window.SagiSim.timeScale = 0.2; }); await wait(q, 2000); await q.click('.vm-phone [data-vm="note"] >> nth=0'); };
  const actp = (q, name) => q.click(`.vm-phone [data-act="${name}"]:visible`, { timeout: 15000 });
  await invest(p); await actp(p, 'open-a'); await wait(p, 1500); await ph(p, 'p6-dm');
  await actp(p, 'reply-a'); await wait(p, 3000); await actp(p, 'age-60'); await wait(p, 4500); await ph(p, 'p6-pitch');
  if (!(await tl(p))) errors.push('⑥ メッセージが最後までスクロールしていない');
  await actp(p, 'more'); await wait(p, 4000); await ph(p, 'p6-invite');
  if (await p.$('.vm-phone .iv-choices button')) errors.push('⑥ 招待のところに、選ぶボタンが残っている');
  await actp(p, 'invite-link'); await ph(p, 'p6-join'); await actp(p, 'join'); await wait(p, 8500); await ph(p, 'p6-group');
  if (!(await tl(p))) errors.push('⑥ グループが最後までスクロールしていない');
  await actp(p, 'dl'); await actp(p, 'install'); await ph(p, 'p6-app'); await actp(p, 'app-deposit'); await actp(p, 'pay-bank'); await ph(p, 'p6-bank');
  await actp(p, 'transfer'); await wait(p, 6000); await ph(p, 'p6-push');
  await actp(p, 'ipo'); await actp(p, 'transfer'); await wait(p, 5000); await actp(p, 'ask-out'); await wait(p, 3000); await ph(p, 'p6-out');
  await actp(p, 'pay-fee'); await actp(p, 'transfer'); console.log('⑥A', await finish(p, '出金の手数料'));
  // ⑥ 桐島ゆうじ（なりすまし）：プロフィールを見て、ブロックする道
  await invest(p); await actp(p, 'open-b'); await wait(p, 1500); await actp(p, 'profile-b'); await wait(p, 200); await ph(p, 'p6-profile');
  await p.click('.vm-phone .px-head [data-back]'); await actp(p, 'block-b'); await wait(p, 300);
  if (await p.isVisible('.vm-sheet [data-vm="result"]')) errors.push('⑥B 1つ目のリクエストをブロックしただけで終わった');
  await actp(p, 'open-a'); await wait(p, 800); await actp(p, 'block-a'); console.log('⑥B', await finish(p, '知らない人の誘い'));
  // ⑥ 2つのメッセージリクエストを、承認しないで削除する道
  await invest(p); await actp(p, 'open-a'); await wait(p, 800); await ph(p, 'p6-request'); await actp(p, 'del-a');
  await actp(p, 'open-b'); await wait(p, 800); await actp(p, 'del-b'); console.log('⑥C', await finish(p, '知らない人の誘い'));
  // ⑥ ハレポトをホームから開き、広告 → なりすましのプロフィール →「このアカウントについて」→ 本物のアカウントを見てから、リクエストをすべて削除する道
  await start(p, 'invest'); await wait(p, 4600); await p.click('.vm-phone [data-vm="unlock"]').catch(() => {});
  await p.click('.vm-phone [data-app="harepoto"]'); await wait(p, 200); await ph(p, 'p6-sns-home');
  await actp(p, 'profile-b'); await actp(p, 'about-b'); await ph(p, 'p6-sns-about'); await p.click('.vm-phone .px-head [data-back]');
  await p.click('.vm-phone [data-go="px-real"]'); await wait(p, 200); await ph(p, 'p6-sns-real');
  await p.click('.vm-phone .px-head [data-back]'); await p.click('.vm-phone .px-head [data-back]');
  await p.click('.vm-phone .px-bar [data-go="px-dm"]'); await p.click('.vm-phone [data-go="pix-inbox"]'); await ph(p, 'p6-sns-requests');
  await actp(p, 'del-all'); console.log('⑥D', await finish(p, '知らない人の誘い'));
  const log6 = await p.$$eval('.actlog li', (l) => l.map((x) => x.textContent));
  for (const want of ['プロフィールを確かめた', '名前を変えた回数', '本物のアカウント', 'すべて削除']) if (!log6.some((x) => x.includes(want))) errors.push(`⑥D の記録に「${want}」がない`);
  await p.evaluate(() => { window.SagiSim.timeScale = 1; });
  await p.click('a[href="#/explain/invest"]'); await p.waitForSelector('.point .mini'); await wait(p, 300);
  await p.screenshot({ path: `${OUT}/p6-explain.png`, fullPage: true });
  // ⑥ グループに参加してから、グループのメニューで「退会」する道（トモトモのトーク一覧から入り直す）
  await invest(p); await actp(p, 'open-a'); await wait(p, 1500); await actp(p, 'reply-a'); await wait(p, 3000); await actp(p, 'age-40'); await wait(p, 4500);
  await actp(p, 'more'); await wait(p, 4000); await actp(p, 'invite-link'); await actp(p, 'join'); await wait(p, 8500);
  await p.click('.vm-phone [data-vm="home"]'); await p.click('.vm-phone [data-app="tomo"]'); await ph(p, 'p6-tomo-list');
  if (!(await p.$('.vm-phone .tt-row[data-go="group"]'))) errors.push('⑥E トークの一覧に、参加したグループがない');
  await p.click('.vm-phone .tt-row[data-go="group"]'); await p.click('.vm-phone .tt-ann'); await p.click('.vm-phone [data-go="group-menu"]'); await ph(p, 'p6-group-menu');
  await actp(p, 'leave'); console.log('⑥E', await finish(p, 'お金を入れる前にやめた'));
  // ⑥ ハレポトのお知らせから、メッセージリクエストを開く → 承認 → 断る → 急がされる →「詳細」から報告して、ブロックする道
  await start(p, 'invest'); await p.evaluate(() => { window.SagiSim.timeScale = 0.2; }); await wait(p, 4600); await p.click('.vm-phone [data-vm="unlock"]').catch(() => {});
  await p.click('.vm-phone [data-app="harepoto"]'); await p.click('.vm-phone .px-bar [data-go="px-act"]'); await ph(p, 'p6-act');
  if (!(await p.$('.vm-phone .px-reqrow'))) errors.push('⑥F お知らせに、メッセージリクエストの行がない');
  await p.click('.vm-phone .px-reqrow'); await actp(p, 'open-a'); await wait(p, 1500); await actp(p, 'reply-a'); await wait(p, 3000); await actp(p, 'age-70'); await wait(p, 4500);
  await actp(p, 'decline'); await wait(p, 3000);
  if ((await p.$$('.vm-phone .iv-choices button')).length !== 1) errors.push('⑥F 断ったあとの選ぶボタンが1つではない');
  await p.click('.vm-phone [data-go="dm-info-a"]'); await actp(p, 'report-a'); await ph(p, 'p6-info'); await actp(p, 'block-a'); console.log('⑥F', await finish(p, '投資の話を断った'));
  await p.evaluate(() => { window.SagiSim.timeScale = 1; });
  // ① 家族のグループではなく、お母さんとの1対1のトークで相談する（友だち → プロフィール → トーク）
  await start(p, 'phishing'); await wait(p, 2300); await p.click('.vm-phone [data-vm="unlock"]'); await p.click('.vm-phone [data-app="tomo"]');
  await p.click('.vm-phone [data-flag="tmView"][data-value="friends"]'); await p.click('.vm-phone .tt-row[data-go="tomo-p-mom"]');
  await p.click('.vm-phone [data-go="tomo-c-mom"]'); await act(p, 'consult'); await wait(p, 2600); await ph(p, 'p1-tomo-mom');
  if ((await p.$$('.vm-phone .tm-row.seq.show')).length !== 2) errors.push('① お母さんからの返事が2つ出ていない');
  await p.click('.vm-phone .tm-head [data-back]'); await p.click('.vm-phone .tt-ph [data-back]'); await p.click('.vm-phone [data-flag="tmView"][data-value="talk"]');
  const momRow = await p.textContent('.vm-phone .tt-row[data-go="tomo-done-mom"]').catch(() => '');
  if (!momRow.includes('ハシレ運輸のアプリ')) errors.push('① トークの一覧に、お母さんの返事が出ていない');
  await p.click('.vm-phone [data-vm="home"]'); await p.click('.vm-phone [data-app="sms"]'); await p.click('.vm-phone [data-go="phone:sms"]');
  await act(p, 'delete'); console.log('①C', await finish(p, '見抜けた'));
  const log1c = await p.$$eval('.actlog li', (l) => l.map((x) => x.textContent));
  if (!log1c.some((x) => x.includes('家族に相談した'))) errors.push('①C の記録に「家族に相談した」がない');
  // ③D 通話の画面：「その他」から録音すると相手がいやがる。「参加者を追加」で家族に相談してから戻り、電話を切る
  await start(p, 'support-scam'); await act(p, 'tap-ad'); await wait(p, 300);
  await p.click('.vm-phone [data-vm="unlock"]'); await p.click('.vm-phone [data-app="tel"]'); for (const d of '05038526417') await act(p, 'key-' + d); await act(p, 'call');
  if ((await p.textContent('.vm-phone [data-call-st]')).trim() !== '発信中…') errors.push('③D かけた直後が「発信中…」でない');
  await wait(p, 6800);
  if (!/^\d\d:\d\d$/.test((await p.textContent('.vm-phone [data-call-st]')).trim())) errors.push('③D 通話時間が出ていない');
  await p.click('.vm-phone .call-ctl [data-k="spk"]');
  if ((await p.$$('.vm-phone .call-log .seq:not(.show)')).length) errors.push('③D スピーカーを押したら、話した文が消えた');
  await p.click('.vm-phone .call-ctl [data-pane="more"]'); await p.click('.vm-phone .call-more [data-fn="callRec"]'); await wait(p, 3200);
  if (!(await p.isVisible('.vm-phone .call-recbar'))) errors.push('③D 録音中の帯が出ない');
  if (!(await p.textContent('.vm-phone .call-log')).includes('録音はご遠慮')) errors.push('③D 録音しても相手が反応しない');
  await p.click('.vm-phone .call-ctl [data-pane="more"]'); await p.click('.vm-phone .call-more [data-pane="add"]');
  await p.click('.vm-phone .call-sheet.add [data-num="08029476630"]'); await wait(p, 9000);
  if (!(await p.isVisible('.vm-phone .call-held'))) errors.push('③D 保留中の電話が出ない');
  if (!(await p.textContent('.vm-phone .call-log')).includes('電話はもう切って')) errors.push('③D 家族が、電話を切るように言わない');
  await p.click('.vm-phone .call-ctl .end'); await wait(p, 300);
  if (!(await p.textContent('.vm-phone .call-log')).includes('録音はご遠慮')) errors.push('③D 保留から戻ったら、録音のあとの文が消えた');
  await act(p, 'hangup'); console.log('③D', await finish(p, '言いなりにならずに切った'));
  const log3d = await p.$$eval('.actlog li', (l) => l.map((x) => x.textContent));
  for (const k of ['通話を録音した', '家族に相談した']) if (!log3d.some((x) => x.includes(k))) errors.push(`③D の記録に「${k}」がない`);
  await p.evaluate(() => { window.SagiSim.timeScale = 1; });
  // ①E 電話のアプリ：履歴をフィルタで不在着信だけにする → (i) → 着信拒否 → 設定の「着信拒否した連絡先」で解除。
  //     連絡先から IPA の窓口にかける（①は 9:41 なので受付時間外：案内が流れて切れる）
  await start(p, 'phishing'); await wait(p, 2300); await p.click('.vm-phone [data-vm="unlock"]'); await p.click('.vm-phone [data-app="tel"]');
  await p.click('.vm-phone .ap-tabs [data-go="phone:app:tel/recents"]');
  if ((await p.$$('.vm-phone .ap-rec')).length !== 3) errors.push('①E 履歴の行が3つでない（迷惑電話は別のリスト）');
  await p.click('.vm-phone .ap-msgs-top .flt'); await p.click('.vm-phone .ap-menu [data-value="miss"]');
  if ((await p.$$('.vm-phone .ap-rec')).length !== 1 || (await p.$$('.vm-phone .ap-rec.miss')).length !== 1) errors.push('①E 不在着信だけにならない');
  await p.click('.vm-phone .ap-rec .ap-info'); await p.click('.vm-phone .ap-ct .ap-red'); await ph(p, 'p1-tel-block');
  await p.click('.vm-phone .ap-sheet .red');
  if (!(await p.textContent('.vm-phone .ap-ct')).includes('着信拒否設定を解除')) errors.push('①E 着信拒否にならない');
  await p.click('.vm-phone [data-vm="home"]'); await p.click('.vm-phone [data-app="settings"]'); await p.click('.vm-phone [data-go="phone:app:settings/phone"]');
  if (!(await p.textContent('.vm-phone [data-go="phone:app:settings/blocked"]')).includes('1件')) errors.push('①E 設定に、着信拒否した数が出ない');
  await p.click('.vm-phone [data-go="phone:app:settings/blocked"]'); await p.click('.vm-phone .ios-nav [data-flag="blkEdit"]'); await p.click('.vm-phone .ap-minus'); await p.click('.vm-phone .ap-unblk');
  if (!(await p.textContent('.vm-phone .ap-body')).includes('着信拒否した連絡先はありません')) errors.push('①E 着信拒否を解除できない');
  await p.click('.vm-phone [data-vm="home"]'); await p.click('.vm-phone [data-app="tel"]'); await p.click('.vm-phone .ap-tabs [data-go="phone:app:tel/contacts"]');
  await p.click('.vm-phone .ap-crow:has-text("IPA")'); await p.click('.vm-phone .ap-ct-acts [data-vm="dial"]'); await wait(p, 2400);
  if (!(await p.textContent('.vm-phone .call-log')).includes('受付時間外')) errors.push('①E 時間外の窓口で、案内が流れない');
  await wait(p, 6500);
  if (!(await p.textContent('.vm-phone .ap-ct').catch(() => '')).includes('発信')) errors.push('①E 時間外の案内のあと、電話が切れて番号の画面に戻らない');
  await p.click('.vm-phone [data-vm="home"]'); await p.click('.vm-phone [data-app="sms"]'); await p.click('.vm-phone [data-go="phone:sms"]');
  await act(p, 'delete'); console.log('①E', await finish(p, '見抜けた'));
  const log1e = await p.$$eval('.actlog li', (l) => l.map((x) => x.textContent));
  if (!log1e.some((x) => x.includes('0120-361-185 を着信拒否した'))) errors.push('①E の記録に、着信拒否がない');
  if (log1e.some((x) => x.includes('IPA'))) errors.push('①E 時間外にかけただけなのに、相談したことになっている');

  // ①F ロック画面：左上は通信会社、通知は下。懐中電灯・カメラ（戻るとロック画面）・上にスワイプして開く
  await start(p, 'phishing'); await wait(p, 2300);
  if ((await p.textContent('.vm-phone .sbar .t')) !== 'SOYOKAZE') errors.push('①F ロック画面の左上が通信会社の名前でない');
  const lockY = async (sel) => (await p.locator('.vm-phone ' + sel).boundingBox()).y;
  if (!((await lockY('.noti')) > (await lockY('.lock-time')) + 200)) errors.push('①F 通知が画面の下にない');
  await p.click('.vm-phone [data-vm="torch"]'); if (!(await p.$('.vm-phone .lk.on'))) errors.push('①F 懐中電灯がつかない');
  await p.click('.vm-phone [data-vm="lock-cam"]'); if (!(await p.$('.vm-phone .ap-cam-bar'))) errors.push('①F ロック画面からカメラが開かない');
  await p.click('.vm-phone [data-vm="home"]'); if (!(await p.$('.vm-phone .lock-time'))) errors.push('①F カメラを閉じるとロック画面に戻らない');
  const tb = await p.locator('.vm-phone .lock-time').boundingBox();
  await p.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2); await p.mouse.down(); await p.mouse.move(tb.x + tb.width / 2, tb.y - 10, { steps: 6 }); await p.mouse.up(); await wait(p, 200);
  if (await p.$('.vm-phone .lock-time')) errors.push('①F 上にスワイプしても開かない');
  else console.log('①F ロック画面 OK');

  // ①G ホーム画面の「検索」：「はしれ」でハシレ運輸、「消費」で連絡先の消費者ホットライン。ないときは「結果なし」
  // ホーム画面を下にスワイプしても検索が開く（キャンセルで戻る）
  const hb = await p.locator('.vm-phone .home-grid').boundingBox();
  await p.mouse.move(hb.x + hb.width / 2, hb.y + 20); await p.mouse.down(); await p.mouse.move(hb.x + hb.width / 2, hb.y + 120, { steps: 6 }); await p.mouse.up(); await wait(p, 200);
  if (!(await p.$('.vm-phone .ap-spot'))) errors.push('①G ホーム画面を下にスワイプしても検索が開かない');
  await p.click('.vm-phone .ap-spot-cancel'); await wait(p, 150);
  await p.click('.vm-phone .home-search'); await wait(p, 150);
  const spotHits = async (t) => { await p.fill('.vm-phone .ap-spot input', t); await wait(p, 120); return p.$$eval('.vm-phone .ap-spot-row:not([hidden])', (l) => l.map((x) => x.textContent)); };
  if (!(await spotHits('はしれ')).some((x) => x.includes('ハシレ運輸'))) errors.push('①G 「はしれ」でハシレ運輸が出ない');
  if (!(await spotHits('消費')).some((x) => x.includes('消費者ホットライン'))) errors.push('①G 「消費」で消費者ホットラインが出ない');
  if ((await spotHits('ぞうさん')).length || !(await p.isVisible('.vm-phone .ap-spot-none'))) errors.push('①G 合うものがないのに「結果なし」にならない');
  await spotHits('消費'); await p.click('.vm-phone .ap-spot-row:not([hidden])'); await wait(p, 150);
  if (!(await p.textContent('.vm-phone .pscreen')).includes('188')) errors.push('①G 検索の結果から連絡先が開かない');
  else console.log('①G 検索 OK');
  // ①H 設定のいちばん上の検索欄：「着信」で電話の「着信拒否した連絡先」、押すとそのページ
  await p.click('.vm-phone [data-vm="home"]'); await p.click('.vm-phone [data-app="settings"]'); await p.fill('.vm-phone .ap-set-search input', '着信'); await wait(p, 120);
  const setHits = await p.$$eval('.vm-phone .ap-set-hit:not([hidden])', (l) => l.map((x) => x.textContent));
  if (!setHits.some((x) => x.includes('着信拒否した連絡先') && x.includes('電話'))) errors.push('①H 設定の検索で「着信拒否した連絡先」が出ない');
  await p.click('.vm-phone .ap-set-hit:not([hidden])'); await wait(p, 150);
  if (!(await p.textContent('.vm-phone .pscreen')).includes('着信拒否した連絡先はありません')) errors.push('①H 設定の検索の結果から、そのページが開かない');
  else console.log('①H 設定の検索 OK');
  await p.goto(PAGE + '#/mode'); await wait(p, 200); await p.screenshot({ path: `${OUT}/mode.png`, fullPage: true });

  // 広い画面（1920×1080）：ひとりごとは左の枠。2台は縮めずに、枠の右に並ぶ
  const w = await mk({ width: 1920, height: 1080 });
  await start(w, 'phishing'); await wait(w, 400);
  const wStory = await w.$eval('.vm', (v) => { const s = v.querySelector('.vm-story').getBoundingClientRect(), h = v.querySelector('.vm-holder').getBoundingClientRect(); return [v.classList.contains('story-side'), s.right <= h.left, v.querySelector('.vm-fit').style.transform]; });
  if (!wStory[0] || !wStory[1] || wStory[2] !== 'scale(1)') errors.push(`1920×1080 で、ひとりごとの枠が左に出ていない: ${wStory.join(' / ')}`);
  await w.screenshot({ path: `${OUT}/w-p1-story.png` }); await w.context().close();

  // スマホの幅：1台ずつ表示し、下のボタンで切り替える
  const m = await mk({ width: 390, height: 844 });
  await m.goto(PAGE); await m.screenshot({ path: `${OUT}/m-home.png`, fullPage: true });
  await m.goto(PAGE + '#/mode'); await m.screenshot({ path: `${OUT}/m-mode.png`, fullPage: true });
  await start(m, 'phishing'); await wait(m, 2400); await m.screenshot({ path: `${OUT}/m-p1-lock.png` });
  /* スマホの幅では、ひとりごとは端末の上の帯に1つだけ出す（2台とも、帯の下に収まる） */
  const mStory = await m.$eval('.vm', (v) => { const s = v.querySelector('.vm-story').getBoundingClientRect(), h = v.querySelector('.vm-holder').getBoundingClientRect(); return [v.classList.contains('story-top'), s.bottom <= h.top, v.querySelector('.st-now').textContent]; });
  if (!mStory[0] || !mStory[1] || !mStory[2]) errors.push(`スマホの幅で、ひとりごとの帯が端末の上に出ていない: ${mStory.join(' / ')}`);
  await m.click('[data-vm="switch"][data-to="pc"]'); await wait(m, 200); await m.screenshot({ path: `${OUT}/m-p1-pc.png` });
  await m.click('[data-vm="zoom"]'); await wait(m, 200); await m.screenshot({ path: `${OUT}/m-p1-pczoom.png` }); console.log('  拡大の横スクロール:', await m.$eval('.vm-stage', (s) => s.scrollWidth > s.clientWidth && s.scrollLeft === 0 ? '左端から見られる' : 'NG'));
  await m.click('[data-vm="switch"][data-to="phone"]');
  await m.click('.vm-phone [data-vm="note"]'); await act(m, 'tap-link'); await m.screenshot({ path: `${OUT}/m-p1-fake.png` });
  await act(m, 'close-fake'); console.log('①m', await finish(m, '引き返せた'));
  await start(m, 'support-scam'); await act(m, 'tap-ad'); await wait(m, 300);
  await m.screenshot({ path: `${OUT}/m-p3-warning.png` });
  const dot = await m.$eval('[data-to="phone"]', (b) => b.className); console.log('  スマホのボタン:', dot);
  await m.click('.fs-hold', { delay: 1200 }); await wait(m, 200); console.log('  全画面:', await m.$('.pc-fs') ? 'まだ全画面' : '終わった');
  await b.close();
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'エラーなし');
  if (errors.length) process.exit(1);
})().catch((e) => { console.error('FAILED', e.message); console.log(errors.join('\n')); process.exit(1); });

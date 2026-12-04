// プロトタイプのシナリオの JS から、Django に入れるシナリオと結末の説明を取り出す（sim/migrations/data/scenarios_*.json の元）
// 使い方：node tools/export_scenarios.js sim/migrations/data/scenarios_YYYYMMDD.json
//   Node.js と Playwright が必要。写真・場面の見出し・場面の説明は prototype/js/app.js の scenes から取る
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2];
if (!OUT) { console.error('使い方：node tools/export_scenarios.js <出力するJSON>'); process.exit(2); }

// app.js の「const scenes = { ... };」を取り出す（中身はただのオブジェクト）
const appJs = fs.readFileSync(path.join(ROOT, 'prototype/js/app.js'), 'utf8');
const m = appJs.match(/const scenes = (\{[\s\S]*?\n {2}\});/);
if (!m) { console.error('app.js の scenes が見つかりません'); process.exit(1); }
const scenes = Function(`return ${m[1]};`)();

// モデルの長さの上限（sim/models.py と同じ）
const LIMITS = { number: 4, title: 40, scene_title: 60, summary: 160, entry: 80, learn: 120, minutes: 20, mission: 80, devices: 160, photo: 80, script: 120 };
const ENDING_LIMITS = { code: 20, title: 80, short: 200 };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto(require('url').pathToFileURL(path.join(ROOT, 'prototype/index.html')).href);
  const list = await p.evaluate(() => window.SagiSim.order.map((id) => {
    const sc = window.SagiSim.scenarios[id];
    return { id, no: sc.no, title: sc.title, entry: sc.entry, learn: sc.learn, minutes: sc.minutes, situation: sc.situation, mission: sc.mission, devices: sc.devices,
      endings: Object.entries(sc.endings).map(([code, e]) => ({ code, kind: e.type, title: e.title, short: e.short, after: e.after || '' })) };
  }));
  await b.close();
  const errors = [];
  const data = list.map((sc, i) => {
    const scene = scenes[sc.id];
    if (!scene) errors.push(`app.js の scenes に ${sc.id} がない`);
    const item = { slug: sc.id, number: sc.no, title: sc.title, scene_title: scene.title, summary: scene.summary, entry: sc.entry, learn: sc.learn,
      minutes: sc.minutes || '3〜5分', situation: sc.situation, mission: sc.mission, devices: sc.devices, photo: scene.photo,
      script: `sim/js/scenarios/${sc.id}.js`, order: i + 1, endings: sc.endings };
    for (const [k, n] of Object.entries(LIMITS)) if (!item[k] || item[k].length > n) errors.push(`${sc.id}.${k} が空か、${n}文字より長い`);
    for (const e of sc.endings) for (const [k, n] of Object.entries(ENDING_LIMITS)) if (!e[k] || e[k].length > n) errors.push(`${sc.id}.endings.${e.code}.${k} が空か、${n}文字より長い`);
    if (!fs.existsSync(path.join(ROOT, 'prototype/js/scenarios', `${sc.id}.js`))) errors.push(`${sc.id}.js がない`);
    if (!fs.existsSync(path.join(ROOT, 'prototype/img', item.photo))) errors.push(`写真 ${item.photo} がない`);
    return item;
  });
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  fs.writeFileSync(OUT, JSON.stringify(data, null, 1) + '\n');
  console.log(`${data.length}本のシナリオ（結末 ${data.reduce((n, s) => n + s.endings.length, 0)}個）を ${OUT} に書きました`);
})().catch((e) => { console.error(e); process.exit(1); });

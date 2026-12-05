#!/usr/bin/env node
/**
 * 自检：不启动 DSH，直接校验包的元数据、技能文件、参考文件与审计脚本行为。
 * 运行：node test\smoke.mjs
 * 任何一项失败都会以退出码 1 结束，便于 CI 或安装前确认。
 */

import { readFileSync, existsSync, statSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import * as plugin from '../lib/index.js'
import { audit, render } from '../skill/scripts/audit.mjs'
import { buildReport } from '../skill/scripts/review.mjs'
import { buildPaperName, nextVersion, slugify, TYPES } from '../skill/scripts/paper-name.mjs'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const at = (...p) => join(root, ...p)
const read = (...p) => readFileSync(at(...p), 'utf8')
const json = (...p) => JSON.parse(read(...p))

let passed = 0
const failures = []

function test(label, fn) {
  try {
    fn()
    passed += 1
    console.log(`  ok   ${label}`)
  } catch (error) {
    failures.push({ label, message: error.message })
    console.log(`  FAIL ${label}\n         ${error.message}`)
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) throw new Error(`${message ?? '值不相等'}：期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`)
}

function assertHas(list, item, message) {
  assert(list.includes(item), `${message ?? '缺少'}：${item}`)
}

console.log('dsh-wenshi 自检\n')

// ---------------------------------------------------------------- 包元数据
const pkg = json('package.json')

test('包名是 dsh-wenshi', () => assertEqual(pkg.name, 'dsh-wenshi'))

test('按 ESM 发布', () => assertEqual(pkg.type, 'module'))

test('main 指向存在的文件', () => assert(existsSync(at(pkg.main ?? '')), `main 不存在：${pkg.main}`))

test('icon 指向存在的文件', () => assert(existsSync(at(pkg.icon ?? '')), `icon 不存在：${pkg.icon}`))

test('声明 dsh manifestVersion 1', () => assertEqual(pkg.dsh?.manifestVersion, 1))

test('dsh.bundle.patch 存在', () => {
  const patch = pkg.dsh?.bundle?.patch
  assert(patch, '缺少 dsh.bundle.patch')
  assert(existsSync(at(patch)), `补丁文件不存在：${patch}`)
})

test('dsh.engines.dsh 有版本范围', () => assert(/^[><=^~]/.test(pkg.dsh?.engines?.dsh ?? ''), '缺少 dsh.engines.dsh'))

test('files 覆盖 lib 与 skill', () => {
  assertHas(pkg.files ?? [], 'lib')
  assertHas(pkg.files ?? [], 'skill')
})

test('exports 暴露 cordis.patch.yml 与 locale', () => {
  const exp = pkg.exports ?? {}
  assert('./cordis.patch.yml' in exp, 'exports 缺少 ./cordis.patch.yml')
  assert('./locale/*.json' in exp, 'exports 缺少 ./locale/*.json')
})

test('提供 test、audit 与 review 脚本', () => {
  assert(pkg.scripts?.test, '缺少 scripts.test')
  assert(pkg.scripts?.audit, '缺少 scripts.audit')
  assert(pkg.scripts?.review, '缺少 scripts.review')
})

// ---------------------------------------------------------------- 补丁
test('cordis.patch.yml 插入 wenshi-skill 行', () => {
  const patch = read('cordis.patch.yml')
  assert(/id:\s*wenshi-skill/.test(patch), '缺少行 id wenshi-skill')
  assert(/name:\s*dsh-wenshi/.test(patch), '缺少插件名 dsh-wenshi')
})

// ---------------------------------------------------------------- 插件入口
test('插件导出 name = wenshi-skill', () => assertEqual(plugin.name, 'wenshi-skill'))

test('插件注入 skills 服务', () => assertHas(plugin.inject ?? [], 'skills'))

test('插件导出 apply 函数', () => assertEqual(typeof plugin.apply, 'function'))

test('parseSkillMarkdown 解析裸值', () => {
  const { meta } = plugin.parseSkillMarkdown('---\nname: demo\ndescription: 一句话\n---\n正文')
  assertEqual(meta.name, 'demo')
  assertEqual(meta.description, '一句话')
})

test('parseSkillMarkdown 解析引号值', () => {
  const { meta } = plugin.parseSkillMarkdown('---\nname: "demo"\ntitle: \'单引号\'\n---\n正文')
  assertEqual(meta.name, 'demo')
  assertEqual(meta.title, '单引号')
})

test('parseSkillMarkdown 解析块标量 |', () => {
  const text = '---\nname: demo\ndescription: |\n  第一行\n  第二行\n---\n正文'
  const { meta } = plugin.parseSkillMarkdown(text)
  assertEqual(meta.description, '第一行\n第二行')
})

test('parseSkillMarkdown 无 frontmatter 时抛错', () => {
  let thrown = false
  try {
    plugin.parseSkillMarkdown('没有 frontmatter')
  } catch {
    thrown = true
  }
  assert(thrown, '应当抛出错误')
})

// ---------------------------------------------------------------- SKILL.md
const skill = plugin.parseSkillMarkdown(read('skill', 'SKILL.md'))

test('SKILL.md name 为 wenshi 且是合法 kebab-case', () => {
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill.meta.name ?? ''), `非法 name：${skill.meta.name}`)
  assertEqual(skill.meta.name, 'wenshi')
})

test('SKILL.md description 足够长且含触发说明', () => {
  assert((skill.meta.description ?? '').length > 100, 'description 太短')
  assert(/Triggers|触发/.test(skill.meta.description), 'description 缺少触发场景')
})

test('SKILL.md 正文不少于 1000 字', () => assert(skill.body.length > 1000, `正文仅 ${skill.body.length} 字符`))

test('SKILL.md 路由到全部细则文件', () => {
  for (const name of [
    '01-workflow.md', '02-source.md', '03-criticism.md', '04-argument.md',
    '05-evidence.md', '06-chronology.md', '07-citation.md', '08-style.md', '09-review.md',
    '10-guiding.md',
  ]) {
    assertHas(skill.body, name, '正文未路由')
  }
})

test('SKILL.md 含四条不让渡原则', () => {
  for (const id of ['P1', 'P2', 'P3', 'P4']) assertHas(skill.body, id, '缺少原则')
})

// ---------------------------------------------------------------- 细则与模板
test('十个细则文件齐备且非空', () => {
  const names = ['01-workflow', '02-source', '03-criticism', '04-argument', '05-evidence',
    '06-chronology', '07-citation', '08-style', '09-review', '10-guiding']
  for (const n of names) {
    const file = at('skill', 'references', `${n}.md`)
    assert(existsSync(file), `缺少 ${n}.md`)
    assert(statSync(file).size > 2000, `${n}.md 过短（${statSync(file).size}B）`)
  }
})

test('指导思想写明且与三条原则不冲突', () => {
  assertHas(skill.body, '指导思想', 'SKILL.md 缺少指导思想一节')
  assertHas(skill.body, '唯物史观', 'SKILL.md 未点明唯物史观')
  assertHas(skill.body, '毛泽东思想', 'SKILL.md 未写明毛泽东思想')
  assertHas(skill.body, '实事求是', 'SKILL.md 未写实事求是')
})

test('引经据典写成三层引用而非堆引文', () => {
  assertHas(skill.body, '引经据典', 'SKILL.md 缺少引经据典一节')
  for (const layer of ['理论层', '材料层', '研究层']) assertHas(skill.body, layer, '缺少引用层次')
  assertHas(skill.body, '删掉检验', '缺少可操作的检验方法')
})

test('经典引用规范写入细则', () => {
  const text = read('skill', 'references', '10-guiding.md')
  for (const key of ['查', '版本', '页码', '贴标签', '以论带史']) {
    assertHas(text, key, '10-guiding.md 缺少要件')
  }
  assertHas(text, '页码与版本须自行核对', '未声明页码须核对')
})

test('四个模板齐备且非空', () => {
  for (const n of ['ledger', 'source-card', 'proposal', 'response']) {
    const file = at('skill', 'templates', `${n}.md`)
    assert(existsSync(file), `缺少 ${n}.md`)
    assert(statSync(file).size > 200, `${n}.md 过短`)
  }
})

test('证据台账模板含六列与缺口清单', () => {
  const text = read('skill', 'templates', 'ledger.md')
  for (const col of ['断言', '材料', '推论', '等级', '反例']) assertHas(text, col, '台账缺列')
  assertHas(text, '缺口清单')
})

// ---------------------------------------------------------------- 并发/纪律
test('SKILL.md 不承诺代写或代结论', () => {
  assert(!/我(来|帮你)(写|写完整|替你写)/.test(skill.body), '出现了代写承诺')
})

// ---------------------------------------------------------------- 审计脚本
const clean = audit(read('test', 'fixture-clean.md'), 'fixture-clean.md')
const paper = audit(read('test', 'fixture-paper.md'), 'fixture-paper.md', { era: '明清' })

test('干净样本无任何问题', () => assertEqual(clean.issues.length, 0, '干净样本被误报'))

test('干净样本的注数统计正确（9 处）', () => assertEqual(clean.stats.notes, 9, '注数'))

test('干净样本注释密度不低于 5 处/千字', () => assert(clean.stats.density >= 5, `密度 ${clean.stats.density}`))

test('问题样本命中全部预期规则码', () => {
  const codes = new Set(paper.issues.map((i) => i.code))
  for (const code of ['G1', 'G2', 'G3', 'G5', 'G6', 'C1', 'C2', 'C3', 'R1', 'A1', 'A2', 'W1', 'N3', 'P1', 'L3']) {
    assert(codes.has(code), `未命中 ${code}`)
  }
})

test('问题样本在 --era 下命中时代性检查', () => {
  const codes = new Set(paper.issues.map((i) => i.code))
  assert(codes.has('T1'), '未命中 T1 理论术语')
  assert(codes.has('T2'), '未命中 T2 时代性词')
})

test('不传 --era 时不做时代性检查', () => {
  const plain = audit(read('test', 'fixture-paper.md'), 'x.md')
  const codes = new Set(plain.issues.map((i) => i.code))
  assert(!codes.has('T1') && !codes.has('T2'), '未指定时代却做了时代性检查')
})

test('问题按行号升序排列', () => {
  const lineNos = paper.issues.map((i) => i.line)
  assert(lineNos.every((n, i) => i === 0 || lineNos[i - 1] <= n), '未按行号排序')
})

test('每条问题都有等级、行号与建议', () => {
  for (const issue of paper.issues) {
    assert(['error', 'warn', 'info'].includes(issue.severity), `非法等级：${issue.severity}`)
    assert(Number.isInteger(issue.line) && issue.line >= 1, '行号非法')
    assert(issue.suggestion && issue.suggestion.length > 4, '缺少建议')
  }
})

test('参考资料区不参与标点与断言检查', () => {
  const codes = new Set(paper.issues.filter((i) => i.line > 21).map((i) => i.code))
  assert(!codes.has('G1'), '参考文献区被误报中英标点')
})

test('结果可 JSON 序列化', () => {
  const round = JSON.parse(JSON.stringify(paper))
  assertEqual(round.issues.length, paper.issues.length)
})

test('render 输出人读报告', () => {
  const out = render(paper)
  assert(out.includes('fixture-paper.md'), '缺少文件名')
  assert(/错误 \d+ · ⚠ 警告 \d+ · ℹ 提示 \d+/.test(out), '缺少汇总行')
})

test('空文本不崩溃', () => {
  const empty = audit('', 'empty.md')
  assertEqual(empty.issues.length, 0)
  assertEqual(empty.stats.chars, 0)
})

// ---------------------------------------------------------------- 定稿门槛
const finalDoc = audit(read('test', 'fixture-final.md'), 'fixture-final.md', { final: true })

test('定稿样本通过定稿门槛', () => {
  const bad = finalDoc.issues.filter((i) => i.severity === 'error' || i.severity === 'warn')
  assertEqual(bad.length, 0, `定稿样本被误报：${bad.map((i) => i.code).join(',')}`)
  assertEqual(finalDoc.final, true)
  assertEqual(finalDoc.pending, 0)
})

test('定稿模式把「待核」按错误计', () => {
  const text = `# 题\n\n${'甲'.repeat(900)}\n\n此处页次待核。\n`
  const r = audit(text, 'x.md', { final: true })
  assertEqual(r.pending, 1, '未统计待核处数')
  assert(r.issues.some((i) => i.code === 'F1' && i.severity === 'error'), '未命中 F1')
})

test('非定稿模式不把「待核」当错误', () => {
  const text = `# 题\n\n${'甲'.repeat(900)}\n\n此处页次待核。\n`
  const r = audit(text, 'x.md', {})
  assert(!r.issues.some((i) => i.code === 'F1'), '初稿模式不应报 F1')
})

test('定稿模式报缺摘要与关键词', () => {
  const text = `# 题\n\n${'甲'.repeat(900)}[^1]\n\n[^1]: 某书，第 3 页。\n`
  const r = audit(text, 'x.md', { final: true })
  assertEqual(r.issues.filter((i) => i.code === 'F2').length, 2, 'F2 数量')
})

test('定稿模式报空注', () => {
  const text = `# 题\n\n摘 要 略。关键词 略。\n\n${'甲'.repeat(900)}[^1]\n\n[^1]:\n`
  const r = audit(text, 'x.md', { final: true })
  assert(r.issues.some((i) => i.code === 'F3'), '未命中 F3 空注')
})

// ---------------------------------------------------------------- 审稿报告
const review = buildReport(read('test', 'fixture-final.md'), 'fixture-final.md', { final: true })

test('审稿报告含七节结构', () => {
  for (const head of ['一、稿件体检', '二、章节证据分布', '三、机器检出的确定性问题',
    '四、断言抽样', '五、审稿人三问', '六、修改优先级', '七、定稿门槛']) {
    assertHas(review.markdown, head, '报告缺节')
  }
})

test('审稿报告识别结构要素', () => {
  assert(/✓ 摘要/.test(review.markdown), '未识别摘要')
  assert(/✓ 关键词/.test(review.markdown), '未识别关键词')
  assert(/✓ 结论或余论/.test(review.markdown), '未识别结论')
})

test('审稿报告给出章节密度表', () => {
  assert(/\| 节 \| 字数 \| 注数 \| 密度 \| 判断 \|/.test(review.markdown), '缺表头')
  assert(/问题的提出/.test(review.markdown), '未列出章节')
})

test('审稿报告保留人工槽位', () => {
  assert(review.markdown.includes('材料：______'), '缺少人工填写位')
  assert(/前人做过没有/.test(review.markdown), '缺少三问')
})

test('审稿报告在 --final 下给出结论', () => {
  assert(/本次带 `--final` 运行：\*\*通过\*\*/.test(review.markdown), '未给出通过结论')
})

// ---------------------------------------------------------------- 本地化
test('中英文文案齐备且键名一致', () => {
  const zh = json('locale', 'zh.json')
  const en = json('locale', 'en.json')
  assert(zh.meta?.title && zh.meta?.description, 'zh.json 缺 meta')
  assert(en.meta?.title && en.meta?.description, 'en.json 缺 meta')
  assertEqual(
    Object.keys(zh.meta).sort().join(','),
    Object.keys(en.meta).sort().join(','),
    '中英文键不一致',
  )
})

// ---------------------------------------------------------------- 论文命名
test('命名规则文档存在且写明四段式', () => {
  const doc = read('skill/references/11-files.md')
  assert(doc.includes('YYYYMMDD-主题-文体-vN'), '缺少四段式说明')
  assert(doc.includes('最终版'), '缺少禁词清单')
})

test('SKILL.md 有命名与归档一节', () => {
  const body = read('skill/SKILL.md')
  assert(/##\s*命名与归档/.test(body), '缺少「命名与归档」节')
  assert(body.includes('paper-name.mjs'), '未指向命名脚本')
  assert(/references\/11-files\.md/.test(body), '未指向 11-files.md')
})

test('slugify 去掉书名号与标点', () => {
  assertEqual(slugify('《黄仁勋听证会》与身份'), '黄仁勋听证会与身份')
  assertEqual(slugify('转译的中介：近代中国接受日本文化'), '转译的中介近代中国接受日')
})

test('命名是日期-主题-文体-版本', () => {
  assertEqual(
    buildPaperName({ title: '黄仁勋听证会', type: '论文', date: new Date('2026-12-06') }),
    '20261206-黄仁勋听证会-论文-v1.md',
  )
  assertEqual(
    buildPaperName({ title: '黄仁勋听证会', type: '短评', date: new Date('2026-12-06'), version: 3 }),
    '20261206-黄仁勋听证会-短评-v3.md',
  )
})

test('同题材再写自动进到下一版', () => {
  const dir = mkdtempSync(join(tmpdir(), 'wenshi-name-'))
  const first = buildPaperName({ title: '明代招由', type: '论文', date: new Date('2026-12-06') })
  writeFileSync(join(dir, first), 'x', 'utf8')
  assertEqual(nextVersion(dir, { title: '明代招由', type: '论文', date: new Date('2026-12-06') }), 2)
  assertEqual(nextVersion(dir, { title: '另一篇', type: '论文', date: new Date('2026-12-06') }), 1)
})

test('未知文体与空标题被拒绝', () => {
  let badType = false
  try {
    buildPaperName({ title: '题目', type: '散文' })
  } catch {
    badType = true
  }
  assert(badType, '未知文体应抛错')
  assert(TYPES.includes('论文'), '文体白名单缺少「论文」')
  let empty = false
  try {
    buildPaperName({ title: '《》', type: '论文' })
  } catch {
    empty = true
  }
  assert(empty, '空主题应抛错')
})

// ---------------------------------------------------------------- 汇总
console.log('')
if (failures.length > 0) {
  console.error(`${passed} 项通过，${failures.length} 项失败：`)
  for (const f of failures) console.error(`  - ${f.label}：${f.message}`)
  process.exitCode = 1
} else {
  console.log(`${passed} 项全部通过`)
}

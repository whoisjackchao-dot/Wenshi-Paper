#!/usr/bin/env node
/**
 * 审稿 · 生成《审稿意见》初筛报告
 *
 * 它做两件事：
 *   1. 机器初筛：结构完整度、章节证据密度、断言抽样、已检出的确定性问题；
 *   2. 给出人工槽位：三问、五层清单里机器查不了的部分，留空让你填。
 *
 * 它不评价论证质量，也不给「通过/不通过」的学术判断——那是审稿人的事。
 *
 * 用法：node review.mjs 稿件.md [--out 审稿意见.md] [--era 民国] [--final]
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { pathToFileURL } from 'node:url'
import { audit } from './audit.mjs'

const NOTE = /\[\^[^\]]+\]/g
const cn = (s) => (s.match(/[\u4e00-\u9fff]/g) || []).length

function usage() {
  return [
    '文史稿件 · 审稿初筛',
    '',
    '用法：node review.mjs <稿件.md> [选项]',
    '',
    '选项：',
    '  --out <文件>     把报告写成 Markdown 文件',
    '  --era <时代>     传递时代性检查给审计脚本',
    '  --final          同时做定稿门槛检查',
    '  --help           显示本说明',
  ].join('\n')
}

/** 按二级标题切节；第一个片段是题名与引言。注文行不属于任何一节。 */
function splitSections(body) {
  const chunks = body.split(/\n(?=##\s)/)
  return chunks.map((chunk, index) => {
    const lines = chunk.split('\n')
    const headLine = lines[0].trim()
    const isArticle = index === 0 && !/^##\s/.test(headLine)
    const heading = isArticle ? '（题名与引言）' : headLine.replace(/^#+\s*/, '')
    const rest = isArticle ? chunk.split('\n') : lines.slice(1)
    const text = rest.filter((l) => !/^\s*\[\^[^\]]+\]:/.test(l)).join('\n')
    return { heading, text }
  })
}

/** 正文段落（去掉标题、表格、引用、代码围栏）。 */
function paragraphs(body) {
  return body
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((s) => !/^\s*(#{1,6}\s|\||>|```)/.test(s))
    .filter((s) => cn(s) >= 40)
}

function firstSentence(text) {
  const s = text.replace(/\n/g, '').split(/[。！？]/)[0].trim()
  return s.length > 46 ? `${s.slice(0, 46)}…` : s
}

// 修改优先级：把检出的规则码归到七级工序
const PRIORITY = [
  ['一 问题', []],
  ['二 证据', ['N0', 'N1', 'N2', 'R1', 'A1', 'C2', 'C3', 'C4', 'F1']],
  ['三 论证链', ['A2', 'A9', 'C1']],
  ['四 边界', ['P4']],
  ['五 结构', ['S1', 'F2']],
  ['六 表述', ['W1', 'L1', 'L2', 'L3', 'T1', 'T2', 'N3', 'G5']],
  ['七 格式', ['G1', 'G2', 'G3', 'G4', 'G6', 'P1', 'F3']],
]

function buildReport(text, file, options = {}) {
  const result = audit(text, file, options)
  const body = text.replace(/\r\n/g, '\n')
  const sections = splitSections(body)
  const paras = paragraphs(body)
  const counts = { error: 0, warn: 0, info: 0 }
  for (const i of result.issues) counts[i.severity] += 1

  const out = []
  out.push(`# 审稿意见 · ${file}`)
  out.push('')
  out.push('> 本报告由 `review.mjs` 机器初筛生成，与作者自审（第三节人工项）合起来才是完整审稿。')
  out.push('> 机器部分只查形式与结构，不判断学术价值。')
  out.push('')

  // 一、体检
  const s = result.stats
  out.push('## 一、稿件体检')
  out.push('')
  out.push('| 项 | 值 | 判断 |')
  out.push('| --- | --- | --- |')
  out.push(`| 字数 | ${s.chars} | ${s.chars > 8000 ? '偏长，检查是否有可压缩章节' : '常规篇幅'} |`)
  out.push(`| 段落 | ${s.blocks} | ${s.blocks < 8 ? '段落过少，注意分段' : '正常'} |`)
  out.push(`| 注释 | ${s.notes} 处 | ${s.density < 5 ? '偏紧' : '正常'} |`)
  out.push(`| 注释密度 | ${s.density} /千字 | ${s.density < 2.5 ? '过低，判断多于材料' : s.density < 5 ? '偏紧' : '合理'} |`)
  out.push(`| 行内页码引证 | ${s.pages} 处 | ${s.pages === 0 && s.notes > 0 ? '页码全在注中，可接受' : '正常'} |`)
  out.push(`| 节数 | ${sections.length} | ${sections.length < 4 ? '结构单薄' : '正常'} |`)
  out.push('')

  // 结构要素
  const has = (re) => re.test(body)
  const items = [
    ['摘要', has(/摘\s*要/)],
    ['关键词', has(/关键词|關鍵詞/)],
    ['学术史定位', has(/学术史|研究现状|已有研究|相关研究|既有(研究|解释|说法)|学界(的)?讨论/)],
    ['结论或余论', has(/##\s*[一二三四五六七八九十\d]*\s*[、.．]?\s*(结论|结语|余论|小结)/)],
    ['注释或参考文献', has(/\[\^\d+\]|参考文献|引用文献/)],
  ]
  out.push('结构要素：' + items.map(([k, v]) => `${v ? '✓' : '✗'} ${k}`).join(' · '))
  out.push('')
  const missing = items.filter(([, v]) => !v).map(([k]) => k)
  if (missing.length) {
    out.push(`缺：${missing.join('、')}。${missing.includes('学术史定位') ? '第三问答不上来的稿件，多半在做重复劳动。' : ''}`)
    out.push('')
  }

  // 二、章节证据分布
  out.push('## 二、章节证据分布')
  out.push('')
  out.push('| 节 | 字数 | 注数 | 密度 | 判断 |')
  out.push('| --- | --- | --- | --- | --- |')
  for (const sec of sections) {
    const c = cn(sec.text)
    if (c < 80) continue
    const n = (sec.text.match(NOTE) || []).length
    const d = n / (c / 1000)
    const verdict = n === 0 ? '整节无注' : d < 2 ? '偏紧' : d < 5 ? '一般' : '充分'
    out.push(`| ${sec.heading.slice(0, 24)} | ${c} | ${n} | ${d.toFixed(1)} | ${verdict} |`)
  }
  out.push('')
  out.push('整节无注的章节，要么是理论铺陈（应压缩），要么是论断未给材料（应补）。')
  out.push('')

  // 三、机器检出的确定性问题
  out.push('## 三、机器检出的确定性问题')
  out.push('')
  if (result.issues.length === 0) {
    out.push('未检出。注意这只说明形式合格，不说明论证成立。')
  } else {
    out.push(`错误 ${counts.error} · 警告 ${counts.warn} · 提示 ${counts.info}`)
    out.push('')
    for (const i of result.issues.slice(0, 30)) {
      out.push(`- \`${i.code}\` 第 ${i.line} 行：${i.message}${i.suggestion ? `（${i.suggestion}）` : ''}`)
    }
    if (result.issues.length > 30) out.push(`- ……另有 ${result.issues.length - 30} 条，见 \`audit.mjs\` 输出`)
  }
  out.push('')

  // 四、断言抽样：留给人工
  out.push('## 四、断言抽样（需人工判断）')
  out.push('')
  out.push('逐段取首句。对每一句自问：*它凭什么成立？材料能支持到这一步吗？*')
  out.push('')
  const picked = paras.slice(0, 8)
  for (let k = 0; k < picked.length; k += 1) {
    const p = picked[k]
    const n = (p.match(NOTE) || []).length
    out.push(`${k + 1}. 「${firstSentence(p)}」${n > 0 ? `（本段注 ${n} 处）` : '（**本段无注**）'}`)
    out.push(`   - 材料：______　推论跳了几步：______　反例：______`)
  }
  out.push('')

  // 五、三问与五层
  out.push('## 五、审稿人三问（须作者自答，机器不代答）')
  out.push('')
  out.push('1. **前人做过没有？** 你的学术史段落在第几节？与哪一位学者对话？')
  out.push('2. **材料够不够？** 台账里 A 级几条、B 级几条？核心结论由哪几条独立材料支撑？')
  out.push('3. **推论跳没跳？** 上面抽样的段落里，哪一句需要「一步以上的推理」？那一步交代了吗？')
  out.push('')
  out.push('五层自审（详见 `references/09-review.md`）：事实层、论证层、结构层、表述层、格式层。')
  out.push('')

  // 六、修改优先级
  out.push('## 六、修改优先级')
  out.push('')
  out.push('| 级 | 内容 | 本次检出 |')
  out.push('| --- | --- | --- |')
  for (const [label, codes] of PRIORITY) {
    const hit = result.issues.filter((i) => codes.includes(i.code))
    const shown = codes.length === 0 ? '—（看第一节的三问）' : hit.length ? `${hit.length} 条（${[...new Set(hit.map((i) => i.code))].join('/')}）` : '—'
    out.push(`| ${label} | ${codes.length ? codes.join('、') : '选题与问题意识'} | ${shown} |`)
  }
  out.push('')
  out.push('从「一 问题」开始改，不要从「七 格式」开始——格式改完一遍，问题一改还要再改一遍。')
  out.push('')

  // 七、定稿门槛
  out.push('## 七、定稿门槛')
  out.push('')
  if (result.final) {
    const passed = counts.error === 0 && counts.warn === 0
    out.push(`- 本次带 \`--final\` 运行：**${passed ? '通过' : '未通过'}**`)
    out.push(`- 待核标记：${result.pending} 处（定稿门槛要求 0）`)
  } else {
    out.push('- 本次未带 `--final`。定稿前请运行：')
    out.push('')
    out.push('```bash')
    out.push(`node scripts/audit.mjs ${file} --final`)
    out.push('```')
  }
  out.push('')
  return { markdown: out.join('\n'), result }
}

function main(argv) {
  const args = argv.slice(2)
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(usage())
    return args.length === 0 ? 2 : 0
  }
  let file = null
  let outFile = null
  let era = null
  let final = false
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i]
    if (a === '--out') {
      outFile = args[i + 1]
      i += 1
      if (!outFile) {
        console.error('--out 需要文件名')
        return 2
      }
    } else if (a === '--era') {
      era = args[i + 1]
      i += 1
    } else if (a === '--final') final = true
    else if (a.startsWith('-')) {
      console.error(`未知选项：${a}\n\n${usage()}`)
      return 2
    } else if (!file) file = a
    else {
      console.error(`多余参数：${a}`)
      return 2
    }
  }
  if (!file) {
    console.error('缺少稿件路径\n\n' + usage())
    return 2
  }

  let text
  try {
    text = readFileSync(file, 'utf8')
  } catch (error) {
    console.error(`无法读取 ${file}：${error.message}`)
    return 2
  }

  const { markdown } = buildReport(text, basename(file), { era, final })
  if (outFile) {
    writeFileSync(outFile, markdown, 'utf8')
    console.log(`审稿意见已写入 ${outFile}`)
  } else {
    console.log(markdown)
  }
  return 0
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (invokedDirectly) {
  process.exitCode = main(process.argv)
}

export { buildReport }

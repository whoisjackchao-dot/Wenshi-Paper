#!/usr/bin/env node
/**
 * 文史稿件审计 —— 只报确定性问题，不评价论证。
 *
 * 用法：
 *   node audit.mjs 稿件.md
 *   node audit.mjs 稿件.md --json
 *   node audit.mjs 稿件.md --strict        # 提示也按失败计
 *   node audit.mjs 稿件.md --era 明清      # 追加「现代概念用于古代语境」检查
 *
 * 退出码：0 通过 / 1 有错误或警告 / 2 用法错误
 *
 * 设计原则：宁可漏报，不可误报。凡需读材料才能判断的（材料真假、推论成立与否、
 * 前人是否做过），一律不检查，只在报告末尾提示去看台账。
 */

import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { pathToFileURL } from 'node:url'

const ERAS = ['先秦', '秦汉', '魏晋', '隋唐', '宋元', '明清', '民国']
const PREMODERN = new Set(['先秦', '秦汉', '魏晋', '隋唐', '宋元', '明清'])

/** 现代理论术语：无论什么时代都提示（它们几乎总是分析性概念，不是当时人的词）。 */
const THEORY_TERMS = [
  '公共领域', '市民社会', '现代性', '主体性', '他者', '场域', '惯习',
  '文化资本', '象征资本', '想象的共同体', '印刷资本主义', '规训', '全景敞视',
  '祛魅', '内卷化', '合法性危机', '话语建构', '知识型',
]

/** 时代性词：古汉语有其词但义不同，用于古代时段需交代用法。 */
const PERIOD_SENSITIVE = [
  '民族', '经济', '社会', '封建', '阶级', '科学', '知识分子', '革命', '民主', '市民',
]

/** AI 味 / 空转表达。 */
const AI_SMELL = [
  '毋庸置疑', '范式转移', '深刻揭示', '赋能', '闭环', '底层逻辑',
  '值得注意的是', '综上所述', '总而言之', '不言而喻', '相得益彰',
  '举足轻重', '具有重要的意义', '不可忽视', '具有深远影响', '开启了新的篇章',
]

/** 强断言（出现即要求同行有支撑）。 */
const STRONG_CLAIM = [
  '显然', '必然', '无疑', '毫无疑问', '毋庸置疑', '完全可以断定', '不言而喻', '必定',
]

/** 无注的模糊引用。 */
const VAGUE_CITE = [
  '有学者', '研究者们', '学界普遍', '学者们', '论者认为', '一般认为', '普遍认为',
  '众所周知', '有人指出', '大量研究表明', '研究表明',
]

/** 人名异写：同一人两套译名混用。 */
const NAME_PAIRS = [
  ['福柯', '傅柯'], ['德里达', '德希达'], ['布迪厄', '布尔迪厄'], ['布迪厄', '布丢'],
  ['吉登斯', '纪登斯'], ['哈贝马斯', '哈伯玛斯'], ['伽达默尔', '加达默尔'],
  ['本雅明', '班雅明'], ['施特劳斯', '史特劳斯'], ['涂尔干', '杜尔凯姆'],
]

const CIRCLED = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'
const NOTE_RE = new RegExp(`\\[\\^[^\\]]+\\]|[${CIRCLED}]`, 'g')
const PAGE_RE = /第\s*[0-9一二三四五六七八九十百千]+\s*[页葉叶]/g

/** 去掉代码块，避免误报。 */
function stripFences(text) {
  return text.replace(/```[\s\S]*?```/g, (m) => m.replace(/[^\n]/g, ' '))
}

/** 按空行切段，返回 {text, startLine}。 */
function blocks(text) {
  const lines = text.split('\n')
  const out = []
  let buf = []
  let start = 0
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].trim() === '') {
      if (buf.length) {
        out.push({ text: buf.join('\n'), startLine: start + 1 })
        buf = []
      }
      continue
    }
    if (!buf.length) start = i
    buf.push(lines[i])
  }
  if (buf.length) out.push({ text: buf.join('\n'), startLine: start + 1 })
  return out
}

const isStructural = (t) => /^\s*(#{1,6}\s|\||>|[-*+]\s|\d+\.\s)/.test(t) || /^\s*$/.test(t)

function snippet(line, index, width = 10) {
  const from = Math.max(0, index - width)
  const to = Math.min(line.length, index + width)
  return `…${line.slice(from, to).replace(/\n/g, ' ')}…`
}

/**
 * @param {string} text 稿件全文
 * @param {string} file 文件名
 * @param {{era?: string, final?: boolean}} options
 */
export function audit(text, file, options = {}) {
  const raw = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const body = stripFences(raw)
  const lines = body.split('\n')
  const chinese = (body.match(/[\u4e00-\u9fff]/g) || []).length
  const issues = []
  const era = options.era && ERAS.includes(options.era) ? options.era : null
  const final = Boolean(options.final)

  const push = (code, severity, line, message, suggestion) =>
    issues.push({ code, severity, line, message, suggestion })

  // 参考文献区：不做标点与断言检查（GB/T 7714 本身用半角）
  let refStart = lines.length + 1
  const refEnd = lines.length
  for (let i = 0; i < lines.length; i += 1) {
    if (/^\s*#{0,6}\s*(参考文献|引用文献|参考书目|征引文献)\s*$/.test(lines[i])) {
      refStart = i + 1
      break
    }
  }
  const inRefs = (n) => n > refStart && n <= refEnd
  const isNoteLine = (line) => /^\s*\[\^/.test(line)

  // ---------------------------------------------------------------- G 标点与规范
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    const lineNo = i + 1
    if (inRefs(lineNo)) continue
    if (/^\s*(#{1,6}\s|\||```)/.test(line)) continue

    // G1 中英标点混用（中文紧邻半角标点）
    const g1 = /[\u4e00-\u9fff][,;:!?]|[,;:!?][\u4e00-\u9fff]/.exec(line)
    if (g1) {
      push('G1', 'error', lineNo, `中英标点混用：${snippet(line, g1.index)}`,
        '中文行文用全角标点（，。；：！？），数字与英文内部除外')
    }

    // G2 省略号
    if (/\.{3,}|。{3,}/.test(line) && !/……/.test(line)) {
      push('G2', 'warn', lineNo, '省略号用了三点或句号连写',
        '中文省略号是 ……（两个六点，共六点），不是 ... 或 。。。')
    }

    // G3 破折号
    if (/--/.test(line)) {
      push('G3', 'warn', lineNo, '双短横代替破折号', '中文破折号用 ——（占两字）')
    }
    if (/\s—\s/.test(line)) {
      push('G3', 'info', lineNo, '破折号或连接号前后有空格',
        '中文破折号 —— 前后不加空格；时间/地域起止的一字线 — 亦不加空格')
    }

    // G4 引号体系混用
    const hasCorner = /[「」『』]/.test(body)
    const hasCurly = /[“”]/.test(body)
    if (hasCorner && hasCurly) {
      push('G4', 'warn', lineNo, '两套引号混用（「」与“”并存）',
        '大陆学术文本用“”，港台用「」；全篇只用一套')
      break
    }

    // URL 里的数字不是正文数值（2026-12/04 之类），G5/G6 一律跳过
    const urlSpans = [...line.matchAll(/https?:\/\/[^\s，。）)」]+/g)]
      .map(m => [m.index, m.index + m[0].length])
    const inUrl = (i) => urlSpans.some(([s, e]) => i >= s && i < e)

    // G5 年份简写
    const g5 = /(?<![0-9])[0-9]{2}\s*年(代|代初|代末|代中)?/.exec(line)
    if (g5 && !inUrl(g5.index) && !/[0-9]{4}\s*年/.test(line) && !inRefs(lineNo)) {
      if (!/^\s*(图|表|注)/.test(line)) {
        push('G5', 'info', lineNo, `两位年份可能缺世纪：${snippet(line, g5.index)}`,
          '写全四位年份，或明确「20 世纪 90 年代」')
      }
    }

    // G6 数值范围
    const g6 = /[0-9]\s*[-~]\s*[0-9]/.exec(line)
    if (g6 && !inUrl(g6.index) && !/[0-9]\s*[～—]\s*[0-9]/.test(line)) {
      push('G6', 'info', lineNo, `范围号用半角：${snippet(line, g6.index)}`,
        '数值范围用 ～（或一字线 —），不用半角连字符')
    }
  }

  // ---------------------------------------------------------------- 注释密度
  // 只数正文中的注号；`[^n]:` 是注文本身，不是又一次引用
  let noteMarks = 0
  let pageRefs = 0
  for (const line of lines) {
    if (/^\s*\[\^[^\]]+\]:/.test(line)) continue
    noteMarks += (line.match(NOTE_RE) || []).length
    pageRefs += (line.match(PAGE_RE) || []).length
  }
  const citations = noteMarks + pageRefs
  const density = chinese > 0 ? (citations / (chinese / 1000)) : 0

  if (chinese > 1200 && citations === 0) {
    push('N0', 'warn', 1, `正文约 ${chinese} 字，未发现任何注释或页码引证`,
      '文史论文的核心特征是可复核的引证；先补注，再谈论证')
  } else if (chinese > 1500 && density < 2.5) {
    push('N1', 'warn', 1, `注释密度偏低：约 ${density.toFixed(1)} 处/千字`,
      '史学论文常在 8–20 处/千字；密度过低通常意味着论断多于材料')
  } else if (chinese > 1500 && density < 5) {
    push('N2', 'info', 1, `注释密度偏紧：约 ${density.toFixed(1)} 处/千字`,
      '检查是否有段落只下判断而未给材料')
  }

  // ---------------------------------------------------------------- 逐段检查
  const bs = blocks(body)

  for (const block of bs) {
    const first = block.text.split('\n')[0]
    if (isStructural(first)) continue
    const blockLines = block.text.split('\n')

    for (let k = 0; k < blockLines.length; k += 1) {
      const line = blockLines[k]
      const lineNo = block.startLine + k
      if (inRefs(lineNo)) continue
      if (isStructural(line)) continue

      const hasNote = NOTE_RE.test(line) || PAGE_RE.test(line)
      NOTE_RE.lastIndex = 0
      PAGE_RE.lastIndex = 0

      // R1 模糊引用
      for (const w of VAGUE_CITE) {
        const at = line.indexOf(w)
        if (at < 0) continue
        if (hasNote) continue
        push('R1', 'warn', lineNo, `模糊引用「${w}」而本行无注：${snippet(line, at)}`,
          '给出具体作者、论著与页码；给不出说明尚未核到原始研究')
        break
      }

      // A 强断言
      for (const w of STRONG_CLAIM) {
        const at = line.indexOf(w)
        if (at < 0) continue
        const supported = /因为|由于|据此|参见|见注|见第|数据显示|统计|比例|涨幅|第\s*[0-9一二三四五六七八九十]+\s*[页叶葉卷章节]|[表图]\s*[0-9]/.test(line)
        if (supported) continue
        push('A1', 'warn', lineNo, `强断言「${w}」缺支撑：${snippet(line, at)}`,
          '补出依据（因为/据/见注/数据），或把断言降级为「可能」「或」')
        break
      }

      // A2 越界表述：从材料跳到社会/时代/心态
      const a2 = /(这说明|由此可见|可见)(当时|整个|社会|时代|普遍|一代|士人普遍|世人)/.exec(line)
      if (a2) {
        push('A2', 'info', lineNo, `可能越界：${snippet(line, a2.index)}`,
          '一份材料推到「社会/时代/普遍」，中间缺一层；补中间材料或收窄结论')
      }
    }

    // W1 AI 味词（按块统计）
    let hits = 0
    for (const w of AI_SMELL) if (block.text.includes(w)) hits += 1
    if (hits >= 2) {
      push('W1', 'warn', block.startLine, `本段出现 ${hits} 个空转表达`,
        '删掉后读一遍：论点是否还在？不在了说明它本来就没被论证')
    }

    // 注释行是著录与引文，不适用「段落过长」「长引文须有分析」这类正文规则
    const isNote = /^\s*\[\^[^\]]+\]:/.test(block.text)

    // L1 段落过长
    const blockChinese = (block.text.match(/[\u4e00-\u9fff]/g) || []).length
    if (!isNote && blockChinese > 900) {
      push('L1', 'info', block.startLine, `段落过长（约 ${blockChinese} 字）`,
        '超过 15 行的段落通常混了两个论点，拆开')
    }

    // L3 长引文无分析
    const quotes = [...block.text.matchAll(/[「“]([^」”]{100,})[」”]/g)]
    if (!isNote && quotes.length > 0) {
      const quotedChars = quotes.reduce((sum, m) => sum + m[1].length, 0)
      if (quotedChars > blockChinese * 0.8) {
        push('L3', 'info', block.startLine, '长引文占本段八成以上，未见分析',
          '引文之后要说明它证明了什么；否则读者不知为何引它')
      }
    }

    // P1 占位符
    // 注意：「待核」「待考」不算占位，它们是技能允许的悬念标记（见 references/05-evidence.md
    // 的「待考」三段式与缺口清单），交稿时应保留而非清除。
    const p1 = /(待补|待定|此处补|TODO|FIXME|×××?|X{2,}|？？|【】|（\s*）)/.exec(block.text)
    if (p1) {
      push('P1', 'error', block.startLine, `残留占位：${p1[0]}`,
        '交稿前清掉所有占位符；「待核」「待考」不在此列，那是合规的悬念标记')
    }
  }

  // L2 相邻段同开头
  const plain = bs.filter((b) => !isStructural(b.text.split('\n')[0]))
  for (let i = 1; i < plain.length; i += 1) {
    const a = plain[i - 1].text.slice(0, 8)
    const b = plain[i].text.slice(0, 8)
    if (a.length >= 6 && a === b) {
      push('L2', 'info', plain[i].startLine, `与上一段开头重复：${a}…`,
        '换一个切入角度，或合并两段')
    }
  }

  // ---------------------------------------------------------------- 时代性
  if (era) {
    const seen = new Set()
    // 《》内的书名、篇名不参与术语判定：如《革命的现代性》里的「现代性」是书名的一部分，
    // 标它为「理论术语未界定」属于误报。
    const titleSpans = []
    for (const m of body.matchAll(/《[^》]*》/g)) {
      titleSpans.push([m.index, m.index + m[0].length])
    }
    const inTitle = (i) => titleSpans.some(([s, e]) => i >= s && i < e)
    for (const w of THEORY_TERMS) {
      if (seen.has(w)) continue
      const re = new RegExp(w, 'g')
      let m
      while ((m = re.exec(body))) {
        if (inTitle(m.index)) continue
        const lineNo = body.slice(0, m.index).split('\n').length
        seen.add(w)
        push('T1', 'info', lineNo, `理论术语「${w}」`,
          '此类词多为分析性概念；首次使用请界定来源与适用范围，并说明它与材料的对应关系')
        break
      }
    }
    if (PREMODERN.has(era)) {
      for (const w of PERIOD_SENSITIVE) {
        const re = new RegExp(w, 'g')
        let m
        while ((m = re.exec(body))) {
          const lineNo = body.slice(0, m.index).split('\n').length
          if (inRefs(lineNo) || inTitle(m.index)) continue
          push('T2', 'info', lineNo, `${era}语境出现「${w}」`,
            `该词现代通行义晚出；若指当时含义需说明，若指现代概念需论证可比性（见 references/08-style.md）`)
          break
        }
      }
    }
  }

  // ---------------------------------------------------------------- 干支
  const ganzhi = /([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])(年|之|战|事|变法|革命|兵变|起义)/g
  let gm
  const gzLines = new Set()
  while ((gm = ganzhi.exec(body))) {
    const lineNo = body.slice(0, gm.index).split('\n').length
    if (gzLines.has(lineNo)) continue
    if (inRefs(lineNo)) continue
    const line = lines[lineNo - 1] || ''
    if (/[0-9]{3,4}/.test(line)) continue
    gzLines.add(lineNo)
    push('C1', 'info', lineNo, `干支纪年「${gm[1]}」未括注公元`,
      '干支 60 年一轮，必须锚定；正文首次出现时括注公元年份')
  }

  // ---------------------------------------------------------------- 引注缺版本
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    const lineNo = i + 1
    if (inRefs(lineNo) || isNoteLine(line)) continue
    if (!/《[^》]{2,40}》/.test(line)) continue
    if (!/第\s*[0-9一二三四五六七八九十]+\s*[页葉叶]/.test(line)) continue
    if (/出版社|书局|書局|点校|點校|校注|集解|影印|刻本|抄本|稿本|藏|版|整理本/.test(line)) continue
    push('C2', 'info', lineNo, '引注有书名与页码，但未见版本信息',
      '古籍须给版本（如「中华书局点校本」），否则重印本页码无法核对')
  }

  // ---------------------------------------------------------------- 经典引用
  const CLASSIC_PERSON = '马克思|恩格斯|列宁|斯大林|毛泽东|邓小平|江泽民|胡锦涛|习近平'
  const SAY_VERB = '指出|认为|强调|教导|告诫|提出|论述|批示|说过'
  const classicSays = new RegExp(`(?:${CLASSIC_PERSON})[^，。；！？]{0,14}(?:${SAY_VERB})`)
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    const lineNo = i + 1
    if (inRefs(lineNo) || isNoteLine(line)) continue
    if (!classicSays.test(line)) continue
    const hasWork = /《[^》]{1,60}》/.test(line)
    const hasPos = /第\s*[0-9一二三四五六七八九十百]+\s*[页卷册葉叶]/.test(line)
    if (!hasWork && !hasPos) {
      push('C3', 'warn', lineNo, '经典引用缺篇目与位置',
        '写清篇目《…》与卷次或页码；只写「某某指出」不可复核（见 references/10-guiding.md）')
    } else if (hasWork && !hasPos) {
      push('C4', 'info', lineNo, '经典引用有篇目但无卷次页码',
        '补出版本、卷次与页码；换版须重核，不要沿用别人论文里的页码')
    }
  }

  // ---------------------------------------------------------------- 术语漂移
  for (const [a, b] of NAME_PAIRS) {
    if (body.includes(a) && body.includes(b)) {
      const at = body.indexOf(a) < body.indexOf(b) ? body.indexOf(a) : body.indexOf(b)
      const lineNo = body.slice(0, at).split('\n').length
      push('N3', 'warn', lineNo, `同一人两套译名混用：「${a}」与「${b}」`,
        '全篇统一一个译名，首次出现括注原文')
    }
  }

  // ---------------------------------------------------------------- 定稿门槛
  // 初稿阶段「待核」「待考」是合规的悬念标记；定稿阶段它们就是未完成的工作量。
  let pendingCount = 0
  if (final) {
    const pendingLines = []
    for (let i = 0; i < lines.length; i += 1) {
      if (/待核|待考|待补|待查|待定/.test(lines[i])) pendingLines.push(i + 1)
    }
    pendingCount = pendingLines.length
    if (pendingCount > 0) {
      const head = pendingLines.slice(0, 5).join('、')
      push('F1', 'error', pendingLines[0],
        `定稿门槛未过：仍有 ${pendingCount} 处未核标记（第 ${head}${pendingCount > 5 ? ' 等' : ''} 行）`,
        '逐条核到具体版本与页码；核不到就改标「转引自」并注明所据二手文献，或删去该注支撑的那句话')
    }
    if (chinese > 800 && !/摘\s*要/.test(body)) {
      push('F2', 'warn', 1, '定稿未见摘要', '期刊与学位论文均需摘要：200 至 300 字，含目的、方法、结果、结论')
    }
    if (chinese > 800 && !/关键词|關鍵詞/.test(body)) {
      push('F2', 'warn', 1, '定稿未见关键词', '3 至 8 个，以分号分隔；从题目与摘要中取')
    }
    const emptyNotes = lines.filter((l) => /^\s*\[\^[^\]]+\]:\s*$/.test(l)).length
    if (emptyNotes > 0) {
      push('F3', 'error', 1, `有 ${emptyNotes} 条注释只有标号没有内容`, '空注是排版残留，定稿前删除或补齐')
    }
  }

  const severityRank = { error: 0, warn: 1, info: 2 }
  issues.sort((x, y) => x.line - y.line || severityRank[x.severity] - severityRank[y.severity])

  return {
    file,
    era,
    final,
    pending: pendingCount,
    stats: {
      chars: chinese,
      blocks: bs.length,
      citations,
      notes: noteMarks,
      pages: pageRefs,
      density: Number(density.toFixed(1)),
    },
    issues,
  }
}

const ICON = { error: '✗', warn: '⚠', info: 'ℹ' }
const LABEL = { error: '错误', warn: '警告', info: '提示' }

/** 渲染为人读报告。 */
export function render(result) {
  const out = []
  out.push(`📄 ${result.file}`)
  const s = result.stats
  out.push(
    `   中文 ${s.chars} 字 · ${s.blocks} 段 · 注释 ${s.notes} 处 · 页码引证 ${s.pages} 处 · ` +
      `密度 ${s.density}/千字${result.era ? ` · 时代 ${result.era}` : ''}`,
  )
  out.push('')

  if (result.issues.length === 0) {
    out.push('未发现确定性问题。论证与证据仍需按 references/05-evidence.md 逐条上账。')
    if (result.final) out.push('定稿门槛：通过。')
    return out.join('\n')
  }

  for (const issue of result.issues) {
    out.push(`${ICON[issue.severity]} [${issue.code}] 第 ${issue.line} 行  ${issue.message}`)
    if (issue.suggestion) out.push(`     → ${issue.suggestion}`)
  }

  const count = (sev) => result.issues.filter((i) => i.severity === sev).length
  out.push('')
  out.push(`✗ 错误 ${count('error')} · ⚠ 警告 ${count('warn')} · ℹ 提示 ${count('info')}`)
  if (result.final) {
    const passed = count('error') === 0 && count('warn') === 0
    out.push(
      `定稿门槛：${passed ? '通过' : '未通过'}（错误 ${count('error')} 须为 0，警告 ${count('warn')} 须为 0；` +
        `待核 ${result.pending} 处）`,
    )
  }
  out.push('脚本只查形式层；材料真伪、推论与学术史请走证据台账。')
  return out.join('\n')
}

function usage() {
  return [
    '文史稿件审计',
    '',
    '用法：node audit.mjs <稿件.md> [选项]',
    '',
    '选项：',
    '  --json           输出 JSON',
    '  --strict         提示（info）也按失败计',
    '  --final          定稿模式：待核标记、缺摘要关键词、空注均按未通过计',
    `  --era <时代>     追加时代性检查：${ERAS.join(' / ')}`,
    '  --help           显示本说明',
    '',
    '退出码：0 通过 / 1 有问题 / 2 用法错误',
  ].join('\n')
}

function main(argv) {
  const args = argv.slice(2)
  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    console.log(usage())
    return args.length === 0 ? 2 : 0
  }

  let file = null
  let json = false
  let strict = false
  let final = false
  let era = null
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i]
    if (a === '--json') json = true
    else if (a === '--strict') strict = true
    else if (a === '--final') final = true
    else if (a === '--era') {
      era = args[i + 1]
      i += 1
      if (!era || !ERAS.includes(era)) {
        console.error(`--era 需为：${ERAS.join(' / ')}`)
        return 2
      }
    } else if (a.startsWith('-')) {
      console.error(`未知选项：${a}\n\n${usage()}`)
      return 2
    } else if (!file) file = a
    else {
      console.error(`多余的参数：${a}`)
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

  const result = audit(text, basename(file), { era, final })
  if (json) {
    console.log(JSON.stringify(result, null, 2))
  } else {
    console.log(render(result))
  }

  const bad = result.issues.some((i) => i.severity === 'error' || i.severity === 'warn' || (strict && i.severity === 'info'))
  return bad ? 1 : 0
}

// 作为 CLI 运行时才执行；被 import 时只暴露 audit/render。
const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (invokedDirectly) {
  process.exitCode = main(process.argv)
}

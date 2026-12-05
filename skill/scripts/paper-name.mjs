#!/usr/bin/env node
/**
 * 论文文件命名器：YYYYMMDD-主题-文体-vN.md
 *
 * 为什么要它：论文稿一旦跨目录、跨设备、跨平台导出，同名文件会互相覆盖；
 * 「最终版」「最终版2」「确定版」是目前最可靠的互相毁灭方式。这里用
 * 「日期 + 主题 + 文体 + 版本」四段式，让同一天写三篇也不撞车，让迭代可追溯。
 *
 * 用法：
 *   node paper-name.mjs "《明代的招由》" --type 论文
 *   node paper-name.mjs "近代中国接受日本文化" --dir D:\DSH\papers\2026 --touch
 *   node paper-name.mjs "题目" --json
 *
 * 参数：
 *   --type <文体>   论文|综述|短评|开题|报告|书评|译文|审稿意见（默认 论文）
 *   --dir <目录>    目标目录，用于探测已存在的版本号（默认当前目录）
 *   --date <YYYYMMDD> 指定首次成稿日（默认今天）
 *   --touch         按算出的名字创建文件骨架
 *   --json          输出 JSON
 */

import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const TYPES = ['论文', '综述', '短评', '开题', '报告', '书评', '译文', '审稿意见']

const TYPE_HINT = TYPES.join('、')

/** 把一个标题压成能当文件名的主题词：去书名号与标点，保留汉字与字母数字 */
export function slugify(title) {
  return String(title ?? '')
    .replace(/《/g, '')
    .replace(/》/g, '')
    .replace(/[^\p{Script=Han}A-Za-z0-9]+/gu, '')
    .slice(0, 12)
}

function ymd(date) {
  const d = date instanceof Date ? date : new Date(date)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`
}

/**
 * 生成论文文件名。
 * @param {{ title: string, type?: string, date?: Date|string, version?: number, ext?: string }} options
 */
export function buildPaperName(options = {}) {
  const { title, type = '论文', date = new Date(), version = 1, ext = 'md' } = options
  const slug = slugify(title)
  if (!slug) throw new Error('标题里没有可用于命名的字：请给出至少一个汉字或字母')
  if (!TYPES.includes(type)) throw new Error(`未知文体「${type}」，只能是：${TYPE_HINT}`)
  if (!Number.isInteger(version) || version < 1) throw new Error(`版本号必须是正整数，收到 ${version}`)
  return `${ymd(date)}-${slug}-${type}-v${version}.${ext}`
}

/** 在目录里找同题材的最大版本号，返回下一个可用版本 */
export function nextVersion(dir, options = {}) {
  const { title, type = '论文', date = new Date(), ext = 'md' } = options
  const stem = buildPaperName({ title, type, date, version: 1, ext }).replace(/-v1\.[^.]+$/, '')
  const suffix = new RegExp(`^${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-v(\\d+)\\.[^.]+$`)
  let max = 0
  if (existsSync(dir)) {
    for (const name of readdirSync(dir)) {
      const m = suffix.exec(name)
      if (m) max = Math.max(max, Number(m[1]))
    }
  }
  return max + 1
}

/** 建一份带骨架的空稿，避免「新建文件」这一步被跳过 */
export function paperSkeleton(title) {
  return `# ${title}\n\n**摘要**\n\n**关键词**\n\n## 一、问题的提出\n\n## 二、\n\n## 参考文献\n\n## 注释\n\n[^1]: \n`
}

function parseArgs(argv) {
  const opts = { title: '', type: '论文', dir: process.cwd(), date: undefined, touch: false, json: false, help: false }
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (a === '--type') opts.type = argv[++i]
    else if (a === '--dir') opts.dir = argv[++i]
    else if (a === '--date') opts.date = argv[++i]
    else if (a === '--touch') opts.touch = true
    else if (a === '--json') opts.json = true
    else if (a === '--help' || a === '-h') opts.help = true
    else if (a.startsWith('--')) throw new Error(`未知参数：${a}`)
    else opts.title = opts.title ? `${opts.title} ${a}` : a
  }
  return opts
}

function usage() {
  console.log(`论文文件命名器
用法：node paper-name.mjs "标题" [--type ${TYPES[0]}] [--dir <目录>] [--date YYYYMMDD] [--touch] [--json]
文体：${TYPE_HINT}
规则：YYYYMMDD-主题-文体-vN.md；同题材已存在则版本号自动 +1。`)
}

function main() {
  let opts
  try {
    opts = parseArgs(process.argv.slice(2))
  } catch (error) {
    console.error(`✗ ${error.message}`)
    process.exitCode = 2
    return
  }
  if (opts.help || !opts.title) {
    usage()
    return
  }

  let name
  try {
    const date = opts.date ? new Date(`${opts.date.slice(0, 4)}-${opts.date.slice(4, 6)}-${opts.date.slice(6, 8)}`) : new Date()
    const version = nextVersion(opts.dir, { title: opts.title, type: opts.type, date })
    name = buildPaperName({ title: opts.title, type: opts.type, date, version })
  } catch (error) {
    console.error(`✗ ${error.message}`)
    process.exitCode = 2
    return
  }

  const target = join(resolve(opts.dir), name)
  if (opts.touch) {
    mkdirSync(resolve(opts.dir), { recursive: true })
    if (existsSync(target)) {
      console.error(`✗ 文件已存在，未覆盖：${target}`)
      process.exitCode = 1
      return
    }
    writeFileSync(target, paperSkeleton(opts.title), 'utf8')
  }

  if (opts.json) {
    console.log(JSON.stringify({ name, path: target, touched: opts.touch }, null, 2))
  } else {
    console.log(name)
    if (opts.touch) console.log(`已创建：${target}`)
  }
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (invokedDirectly) main()

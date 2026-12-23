// The SPADES pane: shows a Markdown file beside the chat in Claude Code.
//
// It reads files and draws them. ARCHITECTURE.md § The display module says what
// it may do, and scripts/lint/lint-pane.sh lists the calls and hooks it may use.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Comment, Doc } from './types'

const PANE = 'spades'
const SHOW = 'mcp__spades__show'
const MAX_DOCS = 5
// What one drawing takes, by `sizeOf`: Claude Code cuts one off at 100,000
// characters and refuses one of 20,000 nodes. A longer file is drawn in pages.
const PAGE = 40_000
// The table cells laid out in one file. A short row takes as many as its
// heading has, so a few characters can ask for thousands.
const MAX_CELLS = 200_000
// The title and status stay above the text that scrolls, so a longer one than
// this is shown in the text instead.
const MAX_ABOVE = 300
const NOT_ON_SCREEN = 'it opens as a short box here, not beside the chat'

const docs = atom({ plugin: 'spades', key: 'docs' } as const, [], {
  shape: 'docs-1',
})
const current = atom({ plugin: 'spades', key: 'current' } as const, '', {
  shape: 'current-1',
})
// The page of a file the person is on, and whether they see the file as written.
// A file not named here is on its first page, laid out.
const FIRST = { path: '', page: 0, isWritten: false }
const turned = atom({ plugin: 'spades', key: 'turned' } as const, FIRST, {
  shape: 'turned-2',
})
const comments = atom({ plugin: 'spades', key: 'comments' } as const, [], {
  shape: 'comments-1',
})
const isAsking = atom({ plugin: 'spades', key: 'isAsking' } as const, false, {
  shape: 'isAsking-1',
})
// What became of the comments the person last sent.
const notice = atom({ plugin: 'spades', key: 'notice' } as const, '', {
  shape: 'notice-1',
})
// Counted up to have an open pane drawn again.
const shows = atom({ plugin: 'spades', key: 'shows' } as const, 0, {
  shape: 'shows-1',
})

// What became of the last drawing: where the surface put it, or `refused`.
// Only a drawing is told.
let seat = ''

// A selection stays until the next one. This is the last that was quoted or that
// the person turned from, with the file it can still be quoted from, if any.
let kept = { text: '', path: '' }

// The comments of each send that has not ended. They are out of the pane, and
// return to it if their send fails.
const sending = new Set<{ list: Comment[] }>()

const KINDS: Record<string, string> = {
  scopes: 'Scope',
  plans: 'Plan',
  reviews: 'Review',
  learnings: 'Learning',
  objectives: 'Objective',
  projects: 'Project',
  quick: 'Quick item',
  leads: 'Lead',
}

const nameOf = (path: string): string => path.split(/[\\/]/).pop() ?? path

const kindOf = (path: string): string =>
  KINDS[/[\\/]\.spades[\\/]([^\\/]+)[\\/]/.exec(path)?.[1] ?? ''] ?? ''

// A draft is in `.spades/.tmp/`, under the name its record will have. The record is
// elsewhere in that `.spades`, or beside it, as INTENT.md is.
const DRAFTS = '/.spades/.tmp/'
const isDraftOf = (draft: string, path: string): boolean => {
  const [from = '', to = ''] = [draft, path].map(one => one.replaceAll('\\', '/'))
  const [root, name] = from.split(DRAFTS)
  if (name === undefined || to.includes(DRAFTS)) return false

  return (
    to === `${root}/${name}` || (to.startsWith(`${root}/.spades/`) && to.endsWith(`/${name}`))
  )
}

// A frontmatter value without its quotes, and the comment that follows it.
const valueOf = (raw: string): { value: string; note: string } => {
  const text = raw.trim()
  const quoted = /^(?:"((?:[^"\\]|\\.)*)"|'((?:[^']|'')*)')\s*(#.*)?$/.exec(text)
  if (quoted)
    return {
      value:
        quoted[1]?.replace(/\\(["\\])/g, '$1') ?? quoted[2]?.replace(/''/g, "'") ?? '',
      note: quoted[3] ?? '',
    }
  const at = text.search(/(?:^|\s)#/)

  return at < 0
    ? { value: text, note: '' }
    : { value: text.slice(0, at).trim(), note: text.slice(at).trim() }
}

// A file's frontmatter, and the text after it.
const split = (text: string): { front: string; rest: string } => {
  const found = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text)

  return {
    front: found?.[1] ?? '',
    rest: found ? text.slice(found[0].length) : text,
  }
}

const entryOf = (line: string): { name: string; value: string; note: string } => {
  const [, name = '', raw = ''] = /^([\w-]+):(.*)$/.exec(line) ?? []

  return { name, ...valueOf(raw) }
}

const fieldOf = (front: string, name: string): string =>
  front.split('\n').map(entryOf).find(one => one.name === name)?.value ?? ''

// The heading a file opens with, and its line.
const headingOf = (rest: string): { line: string; name: string } => {
  const found = /^(?:[ \t]*\n)* {0,3}# (.+)(?:\n|$)/.exec(rest)

  return { line: found?.[0] ?? '', name: found?.[1]?.trim() ?? '' }
}

// The characters with no look of their own. Claude Code draws the number of each.
const UNSEEN = /[\p{DI}\p{Cf}\p{Zl}\p{Zp}]/gu

// Claude Code refuses a drawing that holds a control character, but for tab and
// newline, or one of the characters it places its own pictures with: U+10EEEE, and
// the blank U+2800 before a combining mark.
const drawable = (text: string): string =>
  text.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\t\n]|\u{10EEEE}|\u2800/gu, '\uFFFD')

const parse = (path: string, source: string): Doc => {
  const text = drawable(source.replace(/^\uFEFF/, ''))
  const { front, rest } = split(text)
  const above = (value: string): string =>
    value.replace(UNSEEN, '<U+00000>').length > MAX_ABOVE ? '' : value

  return {
    path,
    kind: kindOf(path),
    title: above(fieldOf(front, 'title') || headingOf(rest).name) || nameOf(path),
    status: above(fieldOf(front, 'status')),
    text,
  }
}

// Does the title, status or file name above the text say what this line of the
// frontmatter says?
const isAbove = (line: string, { path, title, status }: Doc): boolean => {
  const { name, value, note } = entryOf(line)
  if (value === '' || note !== '') return false
  if (name === 'title') return value === title
  if (name === 'status') return value === status

  const own = nameOf(path).replace(/\.md$/i, '')

  return (name === 'id' && value === own) || (name === 'id_suffix' && own.endsWith(`-${value}`))
}

// The rest of the frontmatter, on one line.
const detailsOf = (front: string, doc: Doc): string =>
  front
    .split('\n')
    .filter(line => line.trim() !== '' && !isAbove(line, doc))
    .map(line => line.trim())
    .join(' · ')

// Under the title and the frontmatter, the pane draws each character as the file has
// it. What it decides is where a line runs on from the one above, and what is a table.

// What a line is. `fence` opens or closes a code block. `still` is HTML, and every
// line after one that the pane cannot place: those are drawn line by line.
type Kind = 'text' | 'fence' | 'code' | 'still'

// What can stand ahead of the text of a line: spaces, the marks of list items, a box.
const LEAD = '^(?:(?:[-*+]|\\d{1,9}[.)]|\\[[ x]\\])(?=[ \\t])|[ \\t])*'
const HTML = new RegExp(`${LEAD}</?[a-z]`, 'i')
const COMMENT = new RegExp(`${LEAD}<!--`, 'i')
// HTML that a blank line does not end.
const RAW = new RegExp(`${LEAD}<(?:[?]|!(?!--)|(?:pre|script|style|textarea)(?=[ \\t>]|$))`, 'i')
// Opens a code block on a line of its own.
const FENCE = /^(?:(`{3,})[^`]*|(~{3,}).*)$/
// Has the mark of a code block with no word, cell or quote ahead of it. The code in a
// quote ends with the quote.
const MARKED = /^(?:[^\p{L}|>`]|\[x\])*?(?:`{3,}[^`]*$|~{3})/iu

// Without the white space that Markdown knows. A no-break space, for one, is text.
const bare = (line: string): string => line.replace(/^[ \t]+|(?<![ \t])[ \t]+$/g, '')

// The column a line's text starts in. A tab runs to the next fourth column.
const indentOf = (line: string): number => {
  let column = 0
  for (const one of /^[ \t]*/.exec(line)?.[0] ?? '')
    column += one === '\t' ? 4 - (column % 4) : 1

  return column
}

const kindsOf = (lines: string[]): Kind[] => {
  const kinds: Kind[] = []
  let fence: { indent: number; mark: string } | undefined
  // A blank line ends the HTML that a tag opens.
  let [isTag, isComment] = [false, false]
  for (const line of lines) {
    const indent = indentOf(line)
    const text = bare(line)
    if (fence !== undefined) {
      const isMark =
        text.startsWith(fence.mark) && text.replaceAll(fence.mark.charAt(0), '') === ''
      const isAtEdge = fence.indent === 0
      if (isMark && (indent === fence.indent || (isAtEdge && indent < 4))) {
        kinds.push('fence')
        fence = undefined
        continue
      }
      // Elsewhere than at the left edge, the list decides what these are.
      if (!isAtEdge && text !== '' && (isMark || indent < fence.indent)) break
      kinds.push('code')
      continue
    }
    if (RAW.test(line)) break
    isTag ||= HTML.test(line)
    isComment ||= COMMENT.test(line)
    const isStill = isTag || isComment
    if (MARKED.test(line)) {
      const [, mark = '', other = mark] = FENCE.exec(text) ?? []
      if (isStill || other === '') break
      fence = { indent, mark: other }
      kinds.push('fence')
      continue
    }
    kinds.push(isStill ? 'still' : 'text')
    isTag &&= text !== ''
    isComment &&= !line.includes('-->')
  }

  return [...kinds, ...lines.slice(kinds.length).map((): Kind => 'still')]
}

// A file's lines are broken at the file's own width. The pane joins them back into
// paragraphs, so that they wrap at the pane's width instead.
const WRAPPED = 60
const ITEM = /^ {0,3}(?:[-*+]|\d{1,9}[.)]) {1,4}(\[[ xX]\] )?(?=\S)/
const BLOCK = /^(?:(?:[-*+]|\d+[.)]|#{1,6})(?:\s|$)|[>|]|\[[^\]]+\]:|[\s|:=*_-]*$)/
const LABEL = /^\*\*[^*]+(?::\*\*|\*\*:)/
// A block with one of these keeps its lines apart: a cell, the rule of a table with
// one column, a line break, or the address of a link.
const APART = /\||^[ \t]*(?::-+:?|-+:)[ \t]*$|<br\b|\]:/i
// A line break that the writer marked.
const isBroken = (line: string): boolean => /(?: {2}|\\)$/.test(line)

// The columns where the next line can run on from this one: under its text, or in a
// list under the box as well. None for a line four columns in, which can be code.
const marginsOf = (line: string): number[] => {
  const [lead, box = ''] = ITEM.exec(line) ?? []
  const start = lead?.length ?? indentOf(line)
  if (indentOf(line) > 3 || BLOCK.test(line.slice(start)) || isBroken(line)) return []

  return [start - box.length, start]
}

// Was `before` broken for want of room, rather than on purpose?
const runsOn = (before: string, line: string): boolean => {
  const text = line.trim()

  return (
    !BLOCK.test(text) &&
    !LABEL.test(text) &&
    before.length + 1 + (text.split(/\s/)[0] ?? '').length > WRAPPED
  )
}

// The parts of a file in order: lines, the text of code blocks, and tables.
type Line = { text: string; look: 'text' | 'dim' | 'plain' }
type Code = { code: string[]; language: string }
type Table = { head: string[]; rows: string[][] }
type Part = Line | Code | Table

const LOOKS = { text: 'text', fence: 'dim', code: 'plain', still: 'plain' } as const

const GAP = 2

const cellsOf = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, '')
    .split(/(?<!\\)\|/)
    .map(cell => cell.trim())

const isRow = (line: string, kind?: Kind): boolean =>
  kind === 'text' &&
  line.includes('|') &&
  indentOf(line) < 4 &&
  (line.trim().startsWith('|') || !BLOCK.test(line.trim()))

// The line under a table's heading, with as many cells as the heading.
const isRule = (line: string, columns: number): boolean => {
  const cells = line.includes('|') && indentOf(line) < 4 ? cellsOf(line) : []

  return cells.length === columns && cells.every(cell => /^:?-+:?$/.test(cell))
}

const partsOf = (lines: string[]): Part[] => {
  const kinds = kindsOf(lines)
  const parts: Part[] = []
  let margins: number[] = []
  let cells = 0
  // The block that `at` is in, up to a blank line, and whether its lines can be joined.
  let block = { end: 0, isProse: false }
  // Where the lines of one sort that begin at `at` end.
  const after = (at: number, isOne: (line: string, kind?: Kind) => boolean): number => {
    let end = at
    while (end < lines.length && isOne(lines[end] ?? '', kinds[end])) end += 1

    return end
  }
  let at = 0
  while (at < lines.length) {
    const line = lines[at] ?? ''
    const kind = kinds[at]
    if (kind === 'code') {
      const end = after(at, (_, one) => one === 'code')
      const [, language = 'text'] = /^[\s`~]*([\w+#.-]{1,40})/.exec(lines[at - 1] ?? '') ?? []
      parts.push({ code: lines.slice(at, end), language })
      at = end
      continue
    }
    if (at >= block.end) {
      const end = after(at, one => bare(one) !== '')
      block = { end: end + 1, isProse: !lines.slice(at, end).some(one => APART.test(one)) }
    }
    const under = lines[at + 1] ?? ''
    const head = isRow(line, kind) ? cellsOf(line) : []
    if (head.length > 0 && isRule(under, head.length)) {
      const end = after(at + 2, isRow)
      cells += head.length * (end - at)
      const rows =
        cells > MAX_CELLS
          ? []
          : lines.slice(at + 2, end).map(cellsOf).map(row =>
              head.map((_, column) =>
                column === head.length - 1
                  ? row.slice(column).join(' | ')
                  : (row[column] ?? ''),
              ),
            )
      if (cells > MAX_CELLS || [head, ...rows].some(row => rowSize(head, row) > PAGE / 2))
        for (const text of lines.slice(at, end)) parts.push({ text, look: 'plain' })
      else parts.push({ head, rows })
      at = end
      continue
    }
    const last = parts.at(-1)
    if (
      kind === 'text' && last !== undefined && 'text' in last &&
      margins.includes(indentOf(line)) && runsOn(lines[at - 1] ?? '', line)
    ) {
      last.text += ` ${line.replace(/^[ \t]+/, '')}`
      if (isBroken(line)) margins = []
    } else {
      parts.push({ text: line, look: LOOKS[kind ?? 'still'] })
      margins = kind === 'text' && block.isProse ? marginsOf(line) : []
    }
    at += 1
  }

  return parts
}

// A line in runs: `**bold**`, `code` and what is between them, marks included.
const BOLD = '\\*\\*(?=\\S)[^*]+\\*\\*'
const CODE = '`[^`]+`'
const RUNS = new RegExp(`(${BOLD}|${CODE})`)
const IS_BOLD = new RegExp(`^${BOLD}$`)
const IS_CODE = new RegExp(`^${CODE}$`)
const runsOf = (text: string): string[] => text.split(RUNS).filter(one => one !== '')

// What a part takes of a page, for its characters and for its elements.
const lineSize = (text: string): number => 10 + text.length + 5 * runsOf(text).length

// A table too wide for the pane has the heading with each row.
const rowSize = (head: string[], row: string[]): number =>
  row.reduce((all, cell, at) => all + lineSize(cell) + (head[at] ?? '').length, 0)

const sizeOf = (part: Part): number => {
  if ('text' in part) return lineSize(part.text)
  if ('code' in part) return part.code.reduce((all, line) => all + 1 + line.length, 10)

  return part.rows.reduce(
    (all, row) => all + rowSize(part.head, row),
    40 + rowSize(part.head, part.head),
  )
}

// Groups of whatever fits in `room` together, in order. There is always one.
const grouped = <T,>(list: T[], size: (one: T) => number, room: number): T[][] => {
  const groups: T[][] = [[]]
  let left = room
  for (const one of list) {
    left -= size(one)
    if (left < 0 && groups.at(-1)?.length !== 0) {
      groups.push([])
      left = room - size(one)
    }
    groups.at(-1)?.push(one)
  }

  return groups
}

// A line of more than 10,000 characters is broken, at a space where it has one.
const shortened = (line: string): string[] =>
  line.match(/.{1,10000}(?:\s|$)|.{1,10000}/gsu) ?? ['']

// A part longer than a page, in pieces that each fit one. Each piece of a table has
// the heading.
const cut = (part: Part): Part[] => {
  if ('text' in part) return shortened(part.text).map(text => ({ ...part, text }))
  if (sizeOf(part) <= PAGE) return [part]
  if ('code' in part)
    return grouped(part.code.flatMap(shortened), line => 1 + line.length, PAGE - 10).map(
      code => ({ ...part, code }),
    )

  return grouped(
    part.rows,
    row => rowSize(part.head, row),
    PAGE - sizeOf({ ...part, rows: [] }),
  ).map(rows => ({ ...part, rows }))
}

// The width of each column within `room`, or nothing when they cannot all fit.
const widthsOf = (rows: string[][], room: number): number[] | undefined => {
  const most = (sizes: number[]): number => Math.max(1, ...sizes)
  const columns = (rows[0] ?? []).map((_, at) => rows.map(row => row[at] ?? ''))
  const whole = columns.map(cells => most(cells.map(cell => cell.length)))
  const least = columns.map(cells =>
    Math.min(16, most(cells.flatMap(cell => cell.split(/\s+/).map(word => word.length)))),
  )
  const sum = (sizes: number[]): number => sizes.reduce((all, one) => all + one, 0)
  const spare = room - GAP * (columns.length - 1) - sum(least)
  if (spare < 0) return undefined
  const wanted = sum(whole) - sum(least)

  return least.map((size, at) => {
    const more = (whole[at] ?? size) - size

    return size + (wanted <= spare ? more : Math.floor((more * spare) / wanted))
  })
}

const layOut = (doc: Doc, isWritten: boolean): Part[][] => {
  const { front, rest } = split(doc.text)
  const { line, name } = headingOf(rest)
  const details = detailsOf(front, doc)
  const above: Part[] =
    details === '' ? [] : [{ text: details, look: 'dim' }, { text: '', look: 'plain' }]
  const body = (name === doc.title ? rest.slice(line.length) : rest)
    .replace(/^(?:[ \t]*\n)+/, '')
    .trimEnd()
  const parts: Part[] = isWritten
    ? doc.text.split('\n').map(text => ({ text, look: 'plain' }))
    : [...above, ...partsOf(body.split('\n'))]

  return grouped(parts.flatMap(cut), sizeOf, PAGE)
}

// The last file laid out: the pane is drawn again far more often than its file
// changes.
let laid: { doc: Doc; isWritten: boolean; pages: Part[][] } | undefined

const pagesOf = (doc: Doc, isWritten: boolean): Part[][] => {
  const isSame =
    laid?.doc.path === doc.path && laid.doc.text === doc.text && laid.isWritten === isWritten
  if (laid === undefined || !isSame) laid = { doc, isWritten, pages: layOut(doc, isWritten) }

  return laid.pages
}

// The entry a file takes the place of: its own, or that of the draft it was
// saved from.
const heldAs = (list: readonly Doc[], path: string): Doc | undefined =>
  list.find(one => one.path === path) ?? list.find(one => isDraftOf(one.path, path))

// Hands what belongs to one file, such as its comments, to the file in its place.
const handOver = async ($: EngineInterface, from: string, to: string): Promise<void> => {
  await update($, current, now => (now === from ? to : now))
  await update($, turned, now => (now.path === from ? { ...now, path: to } : now))
  const moved = (list: Comment[]): Comment[] =>
    list.map(one => (one.path === from ? { ...one, path: to } : one))
  // In one step, since a send can take the comments in the pane, or return its own
  // to them, at any time.
  await update($, comments, list => {
    for (const batch of sending) batch.list = moved(batch.list)

    return moved(list)
  })
  if (kept.path === from) kept = { ...kept, path: to }
}

// A file as the pane holds it, or nothing when it cannot be read.
const docAt = async ($: EngineInterface, path: string): Promise<Doc | undefined> => {
  try {
    return parse(path, await $.fs.read(path))
  } catch {
    return undefined
  }
}

const isThere = async ($: EngineInterface, path: string): Promise<boolean> => {
  try {
    return await $.fs.exists(path)
  } catch {
    return false
  }
}

const foldersIn = async ($: EngineInterface, dir: string): Promise<string[]> => {
  try {
    return (await $.fs.list(dir))
      .filter(one => one.kind === 'dir' && !one.isLink)
      .filter(one => !one.name.startsWith('.') && one.name !== 'node_modules')
      .map(one => `${dir}/${one.name}`)
  } catch {
    return []
  }
}

// The folders above `dir` up to the one that holds the repository, or none
// outside a repository.
const foldersAbove = async ($: EngineInterface, dir: string): Promise<string[]> => {
  const found: string[] = []
  let at = dir
  while (!(await isThere($, `${at}/.git`))) {
    const above = at.replace(/[\\/][^\\/]*$/, '')
    if (above === at || above === '') return []
    found.push(above)
    at = above
  }

  return found
}

const usesSpades = async ($: EngineInterface): Promise<boolean> => {
  const root = await $.session.root()
  for (const dir of await foldersAbove($, root))
    if (await isThere($, `${dir}/.spades/config`)) return true

  // The SPADES root can be a folder of the repository, such as plugins/spades.
  let near = [root, await $.session.cwd()]
  for (let depth = 0; depth < 3; depth += 1) {
    const next: string[] = []
    for (const dir of near) {
      if (await isThere($, `${dir}/.spades/config`)) return true
      if (depth < 2) next.push(...(await foldersIn($, dir)))
    }
    near = next.slice(0, 100)
  }

  return false
}

const start = async ($: EngineInterface): Promise<void> => {
  await $.command.register({
    name: 'pane',
    description: 'Open the SPADES pane, or show a Markdown file in it',
    argumentHint: '[file]',
  })
  await $.tool.register({
    name: 'show',
    description:
      'Shows a Markdown file to the person in the CLI review pane, beside the ' +
      'chat. Call it wherever a SPADES skill shows something in the CLI review ' +
      'pane, before the question about it. ' +
      'Answers "Shown" when they can see it, or "Not shown" and why. ' +
      'After "Not shown", put the text in the chat.',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Absolute path of the .md file' },
      },
      required: ['path'],
    },
    isDeferred: false,
    isReadOnly: true,
  })
}

// Puts a file on show. What is selected by then was selected in the one before.
const turnTo = async ($: EngineInterface, path: string): Promise<void> => {
  const before = await read($, current)
  const text = (await $.ui.selection())?.text.trim() ?? ''
  if (before !== path && text !== kept.text) kept = { text, path: before ?? '' }
  await update($, current, () => path)
}

// Puts a file in the pane. Answers why it is not drawn, or nothing.
const place = async ($: EngineInterface, path: string): Promise<string> => {
  const doc = await docAt($, path)
  if (doc === undefined) return `could not read ${path}`
  const [before, page] = [await read($, current), await read($, turned)]
  const from = heldAs(await read($, docs), path)?.path ?? path
  let isRefused = false
  try {
    await update($, docs, now => [...now.filter(one => one.path !== path), doc])
    await turnTo($, path)
    await update($, turned, () => ({ ...FIRST, path }))
    seat = ''
    await update($, shows, now => now + 1)
    const opened = await $.ui.open({ id: PANE, title: 'SPADES', columns: 90 })
    if (!opened.isPlaced) return opened.reason

    // The surface seats a drawing first, and may refuse it right after.
    for (let waited = 0; seat === '' && waited < 2000; waited += 50)
      await $.clock.sleep(50)
    await $.clock.sleep(100)
    if (seat === '') return 'the pane was not drawn'
    isRefused = seat === 'refused'
    if (!isRefused) return ''
  } finally {
    // A refused file pushes no other out, and its draft keeps its place and comments.
    if (!isRefused) {
      await handOver($, from, path)
      await update($, docs, now =>
        now.filter(one => one.path === path || one.path !== from).slice(-MAX_DOCS),
      )
    }
  }

  const left = await update($, docs, now => now.filter(one => one.path !== path))
  if ((await read($, current)) === path)
    await turnTo($, (left.find(one => one.path === before) ?? left.at(-1))?.path ?? '')
  await update($, turned, now => (now.path === path ? page : now))

  return `the pane cannot draw ${path}`
}

const show = async ($: EngineInterface, path: string): Promise<string> => {
  if (!/\.md$/i.test(path)) return 'Not shown: the pane shows .md files only.'
  const wasOpen = (await $.ui.panes()).some(one => one.id === PANE)
  const reason =
    (await place($, path)) || (seat === 'inline' || seat === 'widget' ? NOT_ON_SCREEN : '')
  const pane = (await $.ui.panes()).find(one => one.id === PANE)
  if (reason !== '') {
    if (!wasOpen && pane?.isPlaced) await $.ui.close({ id: PANE })

    return `Not shown: ${reason}.`
  }
  if (pane?.isShown !== true) return 'Not shown: another pane covers it.'

  return 'Shown. The person can see it beside the chat.'
}

const plain = (text: string): string =>
  text.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase()

const asQuote = (picked: string): string => drawable(picked).replace(/\s+/g, ' ')

// Is a selection made of the file's words, or of its marks where it has no words?
// In a table they can come in another order.
const isFrom = (doc: Doc, picked: string): boolean => {
  if (picked === '' || (picked === kept.text && doc.path !== kept.path)) return false
  const words = plain(picked)
  const [parts, text] = words === '' ? [picked, doc.text] : [words, plain(doc.text)]

  return parts.split(/\s+/).every(part => text.includes(part))
}

// Paths and quotes are written as JSON strings, so the text of a file cannot end
// its quote and read as the person's own words.
const asPrompt = (list: readonly Comment[]): string =>
  [
    'Comments from the SPADES pane. Quoted text is what was selected, not the person’s words.',
    ...list.map(
      one =>
        `- ${JSON.stringify(one.path)}${one.quote ? `, on ${JSON.stringify(one.quote)}` : ''}: ${one.text}`,
    ),
  ].join('\n')

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    if (await usesSpades($)) await start($)

    return next(e)
  })

  on('command.run', { command: 'pane' }, async ($, e) => {
    const typed = e.args.trim()
    if (typed === '') {
      await $.ui.open({ id: PANE, title: 'SPADES', columns: 90 })

      return { text: 'SPADES pane opened.' }
    }
    const reason = await place(
      $,
      /^([\\/]|[A-Za-z]:)/.test(typed) ? typed : `${await $.session.cwd()}/${typed}`,
    )

    return { text: reason === '' ? 'SPADES pane opened.' : `Not shown: ${reason}.` }
  })

  // The tool shows the person a file and changes nothing, so it runs without a
  // permission prompt. An ask that a rule, a hook, a setting, another plugin or
  // the organization made is theirs, and stands.
  on('tool.check', { tool: SHOW }, async (_, e, next) => {
    const verdict = await next(e)
    const { decision, rule, hook, setting, plugin, ceiling } = verdict
    const isMadeByNobody = [rule, hook, setting, plugin, ceiling].every(
      one => one === undefined,
    )

    return decision === 'ask' && isMadeByNobody ? { decision: 'allow' } : verdict
  })

  // `tool.run` comes after the permission check; `tool.call` comes ahead of it.
  on('tool.run', { tool: SHOW }, async ($, e) => ({
    result: await show($, String(e.path)),
  }))

  // Keeps a file that is in the pane up to date, whoever writes it, and starts
  // the module in a repository that has just been set up.
  on('tool.call', { tool: ['Write', 'Edit'] }, async ($, e, next) => {
    const ran = await next(e)
    if (ran.deny !== undefined || ran.isError === true) return ran
    const path = e.file_path
    if (/[\\/]\.spades[\\/]config$/.test(path)) await start($)
    if (heldAs(await read($, docs), path) === undefined) return ran
    const doc = await docAt($, path)
    if (doc === undefined) {
      $.ui.log(`not refreshed: could not read ${path}`, { to: 'debug' })

      return ran
    }
    let from = path
    await update($, docs, list => {
      from = heldAs(list, path)?.path ?? path

      return list.map(one => (one.path === from ? doc : one))
    })
    await handOver($, from, path)

    return ran
  })

  // A question in the chat has the keyboard until it is answered.
  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    await update($, isAsking, () => true)
    try {
      return await next(e)
    } finally {
      await update($, isAsking, () => false)
    }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Input, Code } = $.ui.resolve(e)
    await read($, shows)
    seat = e.props.placement
    const list = await read($, docs)
    const wanted = await read($, current)
    const asking = await read($, isAsking)
    const all = await read($, comments)
    const told = await read($, notice)
    const at = await read($, turned)
    const doc = list.find(one => one.path === wanted) ?? list.at(-1)

    if (doc === undefined)
      return (
        <Box flexDirection="column" paddingX={1}>
          <Text bold>SPADES</Text>
          <Text dimColor>
            Scopes, Plans, reviews and drafts show here when a skill presents
            them. To show one now, type /pane and a file.
          </Text>
        </Box>
      )

    // Less the padding of the pane and of the part that scrolls.
    const room = e.props.bodyColumns - 5
    const { isWritten, page: wantedPage } = at.path === doc.path ? at : FIRST
    const pages = pagesOf(doc, isWritten)
    const page = Math.min(wantedPage, pages.length - 1)
    const turn = (to: number, label: string) => (
      <Button
        key={`page:${label}`}
        onPress={() => update($, turned, () => ({ path: doc.path, page: to, isWritten }))}
      >
        {label}
      </Button>
    )

    // Claude Code draws the first 100,000 characters of a tree and counts the key
    // of a Box as well as its text, so no part of the file carries a key.
    const styled = (text: string) =>
      runsOf(text).map(run => {
        if (IS_CODE.test(run)) return <Text color="cyan">{run}</Text>

        return IS_BOLD.test(run) ? <Text bold>{run}</Text> : run
      })
    const drawLine = ({ text, look }: Line) => {
      if (text.trim() === '') return <Text> </Text>
      if (look !== 'text') return <Text dimColor={look === 'dim'}>{text}</Text>
      if (/^ {0,3}#{1,6}\s/.test(text))
        return (
          <Text bold color="cyan">
            {text}
          </Text>
        )
      // The lines of an item wrap under its text, where that leaves them room.
      const lead = /^ *(?:(?:[-*+>]|\d{1,9}[.)]) +(?:\[[ xX]\] +)?)?(?=\S)/.exec(text)?.[0] ?? ''
      if (lead === '' || lead.length > room / 3) return <Text>{styled(text)}</Text>

      return (
        <Box>
          <Box flexShrink={0}>
            <Text>{lead}</Text>
          </Box>
          <Text>{styled(text.slice(lead.length))}</Text>
        </Box>
      )
    }
    const draw = (part: Part) => {
      if ('text' in part) return drawLine(part)
      if ('code' in part) return <Code source={part.code.join('\n')} language={part.language} />
      const { head, rows } = part
      const widths = widthsOf([head, ...rows], room)
      // One field to a line. A table with no rows still has its headings to show.
      if (widths === undefined)
        return (
          <Box flexDirection="column" rowGap={1}>
            {(rows.length === 0 ? [[]] : rows).map((row: string[]) => (
              <Box flexDirection="column">
                {head.map((name, column) => (
                  <Text>
                    <Text bold>{`${name}: `}</Text>
                    {styled(row[column] ?? '')}
                  </Text>
                ))}
              </Box>
            ))}
          </Box>
        )
      const isTight = rows.every(row =>
        row.every((cell, column) => cell.length <= (widths[column] ?? 0)),
      )

      return (
        <Box flexDirection="column">
          <Box columnGap={GAP}>
            {head.map((name, column) => (
              <Box width={widths[column] ?? 1} flexShrink={0}>
                <Text bold>{name || ' '}</Text>
              </Box>
            ))}
          </Box>
          <Text dimColor>
            {'─'.repeat(widths.reduce((all, one) => all + one + GAP, -GAP))}
          </Text>
          <Box flexDirection="column" rowGap={isTight ? 0 : 1}>
            {rows.map(row => (
              <Box columnGap={GAP}>
                {row.map((cell, column) => (
                  <Box width={widths[column] ?? 1} flexShrink={0}>
                    <Text>{cell === '' ? ' ' : styled(cell)}</Text>
                  </Box>
                ))}
              </Box>
            ))}
          </Box>
        </Box>
      )
    }

    return (
      <Box flexDirection="column" paddingX={1}>
        {list.length > 1 && (
          <Box flexWrap="wrap" columnGap={2} marginBottom={1}>
            {list.map(one => (
              <Button
                key={`doc:${one.path}`}
                plain
                dimColor={one.path !== doc.path}
                onPress={() => turnTo($, one.path)}
              >
                {[one.kind, one.title.slice(0, 24)].filter(Boolean).join(': ')}
              </Button>
            ))}
          </Box>
        )}
        <Text bold color="claude">
          {doc.title}
        </Text>
        <Box flexWrap="wrap" columnGap={2}>
          <Text dimColor>
            {[doc.kind, doc.status, nameOf(doc.path)].filter(Boolean).join(' · ')}
          </Text>
          <Button
            key="written"
            plain
            dimColor
            onPress={() =>
              update($, turned, () => ({ path: doc.path, page: 0, isWritten: !isWritten }))
            }
          >
            {isWritten ? 'Formatted' : 'As written'}
          </Button>
        </Box>
        <Box
          key={`body:${doc.path}:${doc.title}:${page}:${isWritten}`}
          flexDirection="column"
          overflowY="scroll"
          paddingRight={3}
          marginY={1}
        >
          {(pages[page] ?? []).map(draw)}
        </Box>
        {pages.length > 1 && (
          <Box columnGap={2} marginBottom={1}>
            <Text bold>{`Page ${page + 1} of ${pages.length}`}</Text>
            {page > 0 && turn(page - 1, 'Previous page')}
            {page < pages.length - 1 && turn(page + 1, 'Next page')}
          </Box>
        )}
        {all.map(one => (
          <Box key={`comment:${one.id}`} columnGap={1}>
            <Button
              key={`drop:${one.id}`}
              plain
              dimColor
              onPress={async () => {
                // Its passage is still selected, and can be quoted again.
                if (one.quote === asQuote(kept.text)) kept = { ...kept, path: one.path }
                await update($, comments, now => now.filter(c => c.id !== one.id))
              }}
            >
              x
            </Button>
            <Text>
              {one.path !== doc.path && <Text dimColor>{`${nameOf(one.path)} `}</Text>}
              {one.quote && (
                <Text dimColor>
                  {`"${one.quote.slice(0, 40)}${one.quote.length > 40 ? '…' : ''}" `}
                </Text>
              )}
              {one.text}
            </Text>
          </Box>
        ))}
        {told !== '' && <Text color="warning">{told}</Text>}
        {asking ? (
          <Text color="warning">
            Claude is asking you something in the chat. Answer there.
          </Text>
        ) : (
          <Input
            key="comment"
            label="Comment"
            placeholder="select text above first to quote it"
            submitLabel="add"
            onSubmit={async value => {
              const text = drawable(value).trim()
              if (text === '') return
              const selected = await $.ui.selection()
              const picked = selected?.text.trim() ?? ''
              const isHere = selected?.requestId === undefined && isFrom(doc, picked)
              if (isHere) kept = { text: picked, path: '' }
              await update($, comments, now => [
                ...now,
                {
                  id: Math.max(0, ...now.map(c => c.id)) + 1,
                  path: doc.path,
                  quote: isHere ? asQuote(picked) : '',
                  text,
                },
              ])
            }}
          />
        )}
        {!asking && all.length > 0 && (
          <Button
            key="send"
            variant="primary"
            onPress={async () => {
              const batch: { list: Comment[] } = { list: [] }
              sending.add(batch)
              // One step, so a second press finds nothing left to send.
              await update($, comments, now => {
                batch.list = now

                return []
              })
              if (batch.list.length === 0) {
                sending.delete(batch)

                return
              }
              await update($, notice, () => 'Sending when Claude is free.')
              let reason: string | undefined
              try {
                const sent = await $.prompt.submit({
                  text: asPrompt(batch.list),
                  consent: 'Sent comments from the SPADES pane',
                })
                reason = sent.drop
              } catch (error) {
                reason = String(error)
              }
              await update($, notice, () =>
                reason === undefined ? '' : `Not sent: ${drawable(reason)}`,
              )
              if (reason !== undefined)
                await update($, comments, later =>
                  [...batch.list, ...later].map((one, at) => ({ ...one, id: at + 1 })),
                )
              sending.delete(batch)
            }}
          >
            {all.length === 1
              ? 'Send 1 comment to Claude'
              : `Send ${all.length} comments to Claude`}
          </Button>
        )}
      </Box>
    )
  }).catch(($, e) => {
    const { Text } = $.ui.resolve(e)
    seat = 'refused'

    return <Text>This file cannot be drawn here.</Text>
  })
}

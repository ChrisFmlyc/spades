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

const isDraft = (path: string): boolean => /[\\/]\.spades[\\/]\.tmp[\\/]/.test(path)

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

const parse = (path: string, source: string): Doc => {
  // Claude Code refuses a drawing that holds a control character, but for tab and
  // newline, or one of the characters it places its own pictures with: U+10EEEE,
  // and the blank U+2800 before a combining mark.
  const text = source
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[^\P{Cc}\t\n]|\u{10EEEE}|\u2800/gu, '\uFFFD')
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

// The rest of the frontmatter. A line that is more than a name and a value
// stays as written.
const detailsOf = (front: string, doc: Doc): string =>
  front
    .split('\n')
    .filter(line => line.trim() !== '' && !isAbove(line, doc))
    .map(line => {
      const { name, value, note } = entryOf(line)

      return value === '' || note !== ''
        ? line.trim()
        : `${name.replace(/_/g, ' ')}: ${value}`
    })
    .join(' · ')

// What a line of a file is: text, one of HTML, or one of a code block. The pane
// draws a block at the left edge itself: `open`, `code` and `close`. Claude Code's
// Markdown draws the others, `inner`.
type Kind = 'text' | 'html' | 'open' | 'code' | 'close' | 'inner'

const LIST_MARK = '(?:[-*+]|\\d{1,9}[.)])[ \\t]+'
const START = `^[\\s>]*(?:${LIST_MARK})*`
const FENCE = '(`{3,}(?=[^`]*$)|~{3,})'
const FENCED = new RegExp(`^([ \\t]*)${FENCE}`)
const TAG = new RegExp(`${START}</?[a-z]`, 'i')
const COMMENT = new RegExp(`${START}<!--`)
// Markdown readers differ on where these end: a code block on the line of a list
// item, HTML that can hold a blank line, and the title of a link's address when
// it is not all on the address's line.
const TITLE = '(?:"[^"]*"|\'[^\']*\'|\\([^()]*\\))'
const UNSURE = new RegExp(
  `^[\\s>]*(?:${LIST_MARK})+(?:\\[[ x]\\][ \\t]+)?${FENCE}|${START}(?:` +
    '<(?:[?]|!(?!--)|(?:pre|script|style|textarea)(?=[\\s>]|$))' +
    `|\\[[^\\]]*\\]:(?=[ \\t]*$|.*["'(])(?![ \\t]*[^\\s"'(]+[ \\t]+${TITLE}[ \\t]*$))`,
  'i',
)
const isBlank = (line: string): boolean => /^[ \t]*$/.test(line)
// Four spaces in, a line can be code.
const isDeep = (line: string): boolean => /^(?: {4}| {0,3}\t)/.test(line)

// Is a code block with this margin in a list item for every reader? The text of the
// item starts at most three columns before it, and nothing above ends the item.
const isInItem = (lines: string[], at: number, margin: string): boolean => {
  let least = margin.length
  for (const line of lines.slice(Math.max(0, at - 500), at).toReversed()) {
    const text = /^ *(?:[-*+]|\d{1,9}[.)]) {1,4}(?=\S)/.exec(line)?.[0].length
    if (text !== undefined && text <= least) return margin.length < text + 4
    if (!isBlank(line)) least = Math.min(least, line.search(/[^ ]/))
    if (least === 0) return false
  }

  return false
}

// What each line is, or nothing where Markdown readers may differ on it. Such a
// file is drawn as written, since Markdown does not draw every sign of a text as
// the file has it.
const kindsOf = (lines: string[]): Kind[] | undefined => {
  const kinds: Kind[] = []
  let fence: { margin: string; mark: string } | undefined
  let [isTag, isComment] = [false, false]
  for (const [at, line] of lines.entries()) {
    // The name of a link's address, begun on a line above.
    if (/^[^[]*\]:/.test(line)) return undefined
    if (fence !== undefined) {
      const { margin, mark } = fence
      const run = line.trim()
      const looksClosed = run.startsWith(mark) && /^[`~]+$/.test(run)
      const isClosed =
        looksClosed &&
        run.replaceAll(mark.charAt(0), '') === '' &&
        /\S *$/.test(line) &&
        (margin === '' ? !isDeep(line) : line.startsWith(margin + mark))
      // At the left edge, a mark four spaces in is code. Elsewhere it depends on
      // the list, as does a line that stands left of the block.
      if (looksClosed && !isClosed && (margin !== '' || !isDeep(line))) return undefined
      if (!isBlank(line) && !line.startsWith(margin)) return undefined
      kinds.push(margin !== '' ? 'inner' : isClosed ? 'close' : 'code')
      if (isClosed) fence = undefined
      continue
    }
    if (isComment) {
      kinds.push('html')
      isComment = !line.includes('-->')
      if (FENCED.test(line)) return undefined
      continue
    }
    if (UNSURE.test(line)) return undefined
    if (lines[at - 1]?.includes(']:') === true && /^[\s>]*["'(]/.test(line)) return undefined
    const isNote = COMMENT.test(line)
    isComment = isNote && !line.includes('-->')
    // A list or a tag that a comment began in can end it early.
    if (isComment && (isTag || !line.startsWith('<'))) return undefined
    isTag ||= TAG.test(line)
    const [, margin = '', mark = ''] = FENCED.exec(line) ?? []
    if (mark !== '') {
      if (isTag || (isDeep(line) && !isInItem(lines, at, margin))) return undefined
      fence = { margin, mark }
      kinds.push(margin === '' ? 'open' : 'inner')
      continue
    }
    kinds.push(isTag || isNote ? 'html' : 'text')
    isTag &&= !isBlank(line)
  }

  return kinds
}

const withBox = (line: string): string =>
  line
    .replace(/^( {0,3})[-*] \[ \] /, '$1- ☐ ')
    .replace(/^( {0,3})[-*] \[[xX]\] /, '$1- ☑ ')

// The parts of a file in order: text, code blocks, and tables. Claude Code draws
// a table for the whole window's width, so the pane draws its own.
type Prose = { text: string; look: 'markdown' | 'dim' | 'plain' }
// `info` is what follows the mark that opens a code block, such as `sh`.
// `isMore` is on a piece of a longer part, after the first.
type Code = { info: string; code: string[]; isMore?: boolean }
type Table = { head: string[]; rows: string[][]; isMore?: boolean }
type Part = Prose | Code | Table

const GAP = 2

const cellsOf = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, '')
    .split(/(?<!\\)\|/)
    .map(cell => cell.trim().replace(/\\\|/g, '|'))

// The line under a table's heading, with as many cells as the heading.
const isRule = (line: string, columns: number): boolean => {
  const cells = line.includes('|') ? cellsOf(line) : []

  return cells.length === columns && cells.every(cell => /^:?-+:?$/.test(cell))
}

// Would Markdown draw a sign of this line another way, or leave a part of it out?
// It draws `+ x` as `- x`, and leaves out the cells a row has beyond its heading.
// HTML four spaces in is code to some readers.
const PLUS = new RegExp(`${START}[+](?:\\s|$)`)
const isAltered = (line: string): boolean =>
  PLUS.test(line) ||
  (isDeep(line) && (TAG.test(line) || COMMENT.test(line))) ||
  (/^[\s>|:-]*$/.test(line) && line.includes('-') && /[|:]/.test(line))

// A file's lines are broken at the file's own width. The pane joins them back
// into paragraphs, so that they wrap at the pane's width instead.
const WRAPPED = 60
const startsBlock = (line: string): boolean =>
  /^(?:[-*+]\s|\d+[.)]\s|#{1,6}\s|[>|<]|\[[^\]]+\]:|\*\*[^*]+(?::\*\*|\*\*:)|[\s|:=*_-]*$)/.test(
    line.trim(),
  )

// May the line after this one belong to its paragraph? Not after a heading, a
// quote, HTML, a line that can be code or a line break the writer marked.
const isOpenEnded = (line: string): boolean =>
  !isBlank(line) &&
  !isDeep(line) &&
  !/^\s*(?:#{1,6}\s|[>|<]|(?:[-*+]|\d+[.)])(?: {5}|\s*\t))|(?: {2}|\\)$/.test(line)

// Was `before` broken for want of room, rather than on purpose? The next line then
// stands under its text, or under what follows a box.
const TEXT_START = new RegExp(`(${START})(\\[[ x]\\] +)?`, 'i')
const runsOn = (before: string, line: string): boolean => {
  const [above, below] = [before, line].map(one => one.replaceAll('\t', '    '))
  const [, lead = '', box = ''] = TEXT_START.exec(above ?? '') ?? []
  const past = (below ?? '').search(/\S/) - lead.length

  return (
    !startsBlock(line) &&
    past >= 0 &&
    past < Math.max(4, box.length + 1) &&
    before.length + 1 + (line.trim().split(/\s/)[0] ?? '').length > WRAPPED
  )
}

// Does a block start at this line whatever stands above it?
const startsApart = (line: string, before: string): boolean =>
  /^(?:[-*+]|#{1,6})[ \t]/.test(line) || (/^\S/.test(line) && isBlank(before))

// Text is parted into its blocks, so that a page can end after any of them.
const partsOf = (lines: string[], kinds: Kind[]): Part[] => {
  const parts: Part[] = []
  let text: string[] = []
  let from = 0
  let cells = 0
  let isOpen = false
  let rowsEnd = 0
  // Where the lines off the left edge end, and the last code block among them.
  let list = { end: 0, code: -1 }
  const addText = (to: number): void => {
    const whole = lines.slice(from, to)
    const isPlain =
      whole.some((line, at) => kinds[from + at] !== 'inner' && isAltered(line)) ||
      text.join('\n').length >= PAGE
    if (text.length > 0)
      parts.push(
        isPlain
          ? { text: whole.join('\n').replace(/^(?:[ \t]*\n)+/, '').trimEnd(), look: 'plain' }
          : { text: text.join('\n'), look: 'markdown' },
      )
    text = []
    from = to
  }
  // Where the lines of one kind that begin at `at` end.
  const after = (at: number, isOne: (line: string, kind?: Kind) => boolean): number => {
    let end = at
    while (end < lines.length && isOne(lines[end] ?? '', kinds[end])) end += 1

    return end
  }
  const isRow = (line: string, kind?: Kind): boolean =>
    kind === 'text' && line.includes('|') && !isDeep(line)
  let at = 0
  while (at < lines.length) {
    const line = lines[at] ?? ''
    if (kinds[at] === 'open') {
      const end = after(at + 1, (_, kind) => kind === 'code')
      const code = lines.slice(at + 1, end)
      const info = line.replace(/^(`+|~+)/, '').trim()
      addText(at)
      // Long words after the mark go into the block, where they can be cut.
      parts.push(info.length > 200 ? { info: '', code: [info, ...code] } : { info, code })
      isOpen = false
      at = kinds[end] === 'close' ? end + 1 : end
      from = at
      continue
    }
    const under = lines[at + 1] ?? ''
    const head = at >= rowsEnd && isRow(line, kinds[at]) ? cellsOf(line) : []
    const isHeaded =
      head.length > 0 && isRow(under, kinds[at + 1]) && isRule(under, head.length)
    const end = isHeaded ? after(at + 2, isRow) : at
    if (isHeaded) rowsEnd = end
    if (isHeaded && at >= list.end) {
      const listEnd = after(at, one => !/^\S/.test(one))
      list = { end: listEnd, code: kinds.lastIndexOf('inner', listEnd) }
    }
    // Other text right under a table is a row of it to some readers. And a table
    // ends the list it is in, so not where a code block of the list follows.
    const isTable =
      isHeaded &&
      (end >= lines.length || kinds[end] === 'open' ||
        /^ *$/.test(lines[end] ?? '') || startsApart(lines[end] ?? '', 'a row')) &&
      (/^\S/.test(line) || list.code < at)
    if (!isTable) {
      const isText = kinds[at] === 'text'
      if (isText && isOpen && runsOn(lines[at - 1] ?? '', line)) {
        text.push(`${text.pop()} ${line.trim()}`)
        isOpen = !/(?: {2}|\\)$/.test(line)
      } else {
        if (isText && startsApart(line, lines[at - 1] ?? '')) addText(at)
        text.push(isText ? withBox(line) : line)
        isOpen = isText && isOpenEnded(line)
      }
      at += 1
      continue
    }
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
    addText(at)
    if (cells > MAX_CELLS || [head, ...rows].some(row => rowSize(head, row) > PAGE / 2))
      // As written.
      parts.push({ info: '', code: lines.slice(at, end) })
    else parts.push({ head, rows })
    isOpen = false
    at = end
    from = at
  }
  addText(at)

  return parts
}

// What a row takes of a page. In a table too wide for the pane, the heading is
// drawn again with each row.
const rowSize = (head: string[], row: string[]): number =>
  row.reduce((all, cell, at) => all + 10 + cell.length + (head[at] ?? '').length, 0)

const sizeOf = (part: Part): number => {
  if ('text' in part) return 1 + part.text.length
  if ('code' in part)
    return part.code.reduce((all, line) => all + 1 + line.length, 10 + part.info.length)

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

// Lines that fit `room` together. A line of more than 10,000 characters is
// broken at a space where it has one.
const groupedLines = (lines: string[], room: number): string[][] =>
  grouped(
    lines.flatMap(line => line.match(/.{1,10000}(?:\s|$)|.{1,10000}/gsu) ?? ['']),
    line => line.length + 1,
    room,
  )

// A part longer than a page, in pieces that each fit one. Each piece of a table
// keeps the heading.
const cut = (part: Part): Part[] => {
  if (sizeOf(part) <= PAGE) return [part]
  if ('text' in part)
    return groupedLines(part.text.split('\n'), PAGE - 1).map(some => ({
      ...part,
      text: some.join('\n'),
    }))
  if ('code' in part)
    return groupedLines(part.code, PAGE - sizeOf({ ...part, code: [] })).map((code, at) => ({
      ...part,
      code,
      isMore: at > 0,
    }))

  return grouped(
    part.rows,
    row => rowSize(part.head, row),
    PAGE - sizeOf({ ...part, rows: [] }),
  ).map((rows, at) => ({ ...part, rows, isMore: at > 0 }))
}

// Does a cell open with the mark of a list, a quote, a heading, a rule or a code
// block? Markdown would draw that instead of the mark.
const opensBlock = (cell: string): boolean =>
  /^(?:>|(?:#{1,6}|[-+*]|\d+[.)])(?=\s|$)|([-*_])(?:\s*\1){2,}\s*$|~{3}|`{3}[^`]*$)/.test(cell)

// A cell as wide as it is drawn: by Markdown, or as written.
const drawn = (cell: string): string =>
  opensBlock(cell) ? cell : cell.replace(/[`*]/g, '')

// Text that Markdown draws as written.
const literal = (text: string): string => text.replace(/[!-/:-@[-`{-~]/g, '\\$&')

// The width of each column within `room`, or nothing when they cannot all fit.
const widthsOf = (rows: string[][], room: number): number[] | undefined => {
  const most = (sizes: number[]): number => Math.max(1, ...sizes)
  const columns = (rows[0] ?? []).map((name, at) => [
    name,
    ...rows.slice(1).map(row => drawn(row[at] ?? '')),
  ])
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

// What the pane draws, piece by piece, with nothing left to decide. A table too
// wide for the pane is a list with one field to a line.
type Piece =
  | Prose
  | Code
  | { list: { name: string; cell: string }[][]; isMore?: boolean }
  | (Table & { widths: number[] })

const pieceOf = (part: Part, room: number): Piece => {
  if ('text' in part || 'code' in part) return part
  const { head, rows, isMore } = part
  const widths = widthsOf([head, ...rows], room)
  if (widths !== undefined) return { ...part, widths }

  // A table with no rows still has its headings to show.
  return {
    list: (rows.length === 0 ? [[]] : rows).map((row: string[]) =>
      head.map((name, column) => ({ name, cell: row[column] ?? '' })),
    ),
    isMore,
  }
}

// The text of a piece in the file's order, less what is drawn again.
const textOf = (piece: Piece): string[] => {
  if ('text' in piece) return [piece.text]
  if ('code' in piece)
    return [...(piece.isMore ? [] : [piece.info]), ...piece.code]
  const [names, cells] =
    'rows' in piece
      ? [piece.head, piece.rows.flat()]
      : [(piece.list[0] ?? []).map(one => one.name), piece.list.flat().map(one => one.cell)]

  return [...(piece.isMore ? [] : names), ...cells]
}

// Text without its spacing and the marks that the pane may draw another way.
const bare = (lines: string[]): string =>
  lines.join('\n').replace(/\[[ xX]\]|[\s☐☑·|\\:*`~"'_-]/g, '')

// Do the pieces hold the text of the file, all of it and in its order?
const isWhole = (doc: Doc, pieces: Piece[]): boolean => {
  const { front, rest } = split(doc.text)
  const { line, name } = headingOf(rest)

  return (
    bare([
      ...front.split('\n').filter(one => !isAbove(one, doc)),
      name === doc.title ? rest.slice(line.length) : rest,
    ]) === bare(pieces.flatMap(textOf))
  )
}

// The blocks of a text in one piece again, less blank ones.
const joined = (parts: Part[]): Part[] => {
  const all: Part[] = []
  for (const part of parts) {
    const last = all.at(-1)
    const isOne =
      last !== undefined && 'text' in last && last.look === 'markdown' &&
      'text' in part && part.look === 'markdown'
    if (isOne) all.splice(-1, 1, { ...last, text: `${last.text}\n${part.text}` })
    else all.push(part)
  }

  return all.filter(part => !('text' in part) || part.text.trim() !== '')
}

const paged = (parts: Part[], room: number): Piece[][] =>
  grouped(parts.flatMap(cut), sizeOf, PAGE).map(page =>
    joined(page).map(part => pieceOf(part, room)),
  )

const written = (doc: Doc, room: number): Piece[][] =>
  paged([{ text: doc.text, look: 'plain' }], room)

// The pages as laid out, or the file as written when they leave a part of it out.
export const checked = (doc: Doc, pages: Piece[][], room: number): Piece[][] =>
  isWhole(doc, pages.flat()) ? pages : written(doc, room)

type Layout = { pages: Piece[][]; isLaidOut: boolean }

const layOut = (doc: Doc, room: number, isWritten: boolean): Layout => {
  const { front, rest } = split(doc.text)
  const { line, name } = headingOf(rest)
  const body = (name === doc.title ? rest.slice(line.length) : rest)
    .replace(/^(?:[ \t]*\n)+/, '')
    .trimEnd()
    .split('\n')
  const kinds = kindsOf(body)
  if (isWritten || kinds === undefined) return { pages: written(doc, room), isLaidOut: false }
  const details = detailsOf(front, doc)
  const above: Part[] = details === '' ? [] : [{ text: details, look: 'dim' }]

  const laidOut = paged([...above, ...partsOf(body, kinds)], room)
  const pages = checked(doc, laidOut, room)

  return { pages, isLaidOut: pages === laidOut }
}

// The last file laid out: the pane is drawn again far more often than its file
// or its width changes.
let laid: (Layout & { doc: Doc; room: number; isWritten: boolean }) | undefined

const layoutOf = (doc: Doc, room: number, isWritten: boolean): Layout => {
  const isSame =
    laid?.doc.path === doc.path && laid.doc.text === doc.text &&
    laid.room === room && laid.isWritten === isWritten
  if (laid === undefined || !isSame)
    laid = { doc, room, isWritten, ...layOut(doc, room, isWritten) }

  return laid
}

// The entry a file takes the place of: its own, or that of the draft it was
// saved from.
const heldAs = (list: readonly Doc[], path: string): Doc | undefined =>
  list.find(one => one.path === path) ??
  list.find(one => isDraft(one.path) && nameOf(one.path) === nameOf(path))

// Reads a file into the pane. Answers why it could not, or nothing.
const load = async ($: EngineInterface, path: string): Promise<string> => {
  let doc: Doc
  try {
    doc = parse(path, await $.fs.read(path))
  } catch {
    return `could not read ${path}`
  }
  const old = heldAs(await read($, docs), path)?.path
  await update($, docs, list =>
    old === undefined
      ? [...list, doc].slice(-MAX_DOCS)
      : list.map(one => (one.path === old ? doc : one)),
  )
  await update($, current, now => (now === old ? path : now))
  await update($, turned, now => (now.path === old ? { ...now, path } : now))
  await update($, comments, list =>
    list.map(one => (one.path === old ? { ...one, path } : one)),
  )
  if (kept.path === old) kept = { ...kept, path }

  return ''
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
  const before = await read($, current)
  const reason = await load($, path)
  if (reason !== '') return reason
  await update($, docs, list => [
    ...list.filter(one => one.path !== path),
    ...list.filter(one => one.path === path),
  ])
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
  if (seat !== 'refused') return ''
  await update($, docs, list => list.filter(one => one.path !== path))
  await update($, current, () => before)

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

const asQuote = (picked: string): string => picked.replace(/\s+/g, ' ')

// Is a selection made of the file's words? The pane may draw them in another
// order, in a wide table for one, and numbers a list by itself.
const isFrom = (doc: Doc, picked: string): boolean => {
  const [words, text] = [plain(picked), plain(doc.text)]
  if (words === '' || (picked === kept.text && doc.path !== kept.path)) return false

  return words.split(' ').every(word => text.includes(word) || /^\d+$/.test(word))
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
    const reason = await load($, path)
    if (reason !== '') $.ui.log(`not refreshed: ${reason}`, { to: 'debug' })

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
    const { Box, Text, Button, Input, Markdown, Code } = $.ui.resolve(e)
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
    const { isWritten, page: wantedPage } = at.path === doc.path ? at : FIRST
    const { pages, isLaidOut } = layoutOf(doc, e.props.bodyColumns - 5, isWritten)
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
    const draw = (piece: Piece) => {
      if ('text' in piece)
        return piece.look === 'markdown' ? (
          <Markdown text={piece.text} />
        ) : (
          <Box marginBottom={1}>
            <Text dimColor={piece.look === 'dim'}>{piece.text}</Text>
          </Box>
        )
      if ('code' in piece)
        return (
          <Box flexDirection="column" marginBottom={1}>
            {piece.info !== '' && !piece.isMore && <Text dimColor>{piece.info}</Text>}
            <Code
              source={piece.code.join('\n')}
              language={/^[\w+#.-]+/.exec(piece.info)?.[0] ?? 'text'}
            />
          </Box>
        )
      if ('list' in piece)
        return (
          <Box flexDirection="column" rowGap={1} marginY={1}>
            {piece.list.map(row => (
              <Markdown
                text={row
                  .map(({ name, cell }) => `- **${literal(name)}:** ${cell}`)
                  .join('\n')}
              />
            ))}
          </Box>
        )
      const { head, rows, widths } = piece
      const isTight = rows.every(row =>
        row.every((cell, column) => drawn(cell).length <= (widths[column] ?? 0)),
      )

      return (
        <Box flexDirection="column" marginY={1}>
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
                    {cell === '' || opensBlock(cell) ? (
                      <Text>{cell || ' '}</Text>
                    ) : (
                      <Markdown text={cell} />
                    )}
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
          {isWritten || isLaidOut ? (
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
          ) : (
            <Text dimColor>shown as written</Text>
          )}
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
                if (one.quote === asQuote(kept.text)) kept = { text: '', path: '' }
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
              const text = value.trim()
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
              const now = await read($, comments)
              if (now.length === 0) return
              await update($, comments, () => [])
              await update($, notice, () => 'Sending when Claude is free.')
              let reason: string | undefined
              try {
                const sent = await $.prompt.submit({
                  text: asPrompt(now),
                  consent: 'Sent comments from the SPADES pane',
                })
                reason = sent.drop
              } catch (error) {
                reason = String(error)
              }
              await update($, notice, () =>
                reason === undefined ? '' : `Not sent: ${reason}`,
              )
              if (reason === undefined) return
              await update($, comments, later =>
                [...now, ...later].map((one, at) => ({ ...one, id: at + 1 })),
              )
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

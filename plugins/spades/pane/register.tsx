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
// A drawing holds 100,000 characters, and a table counts for about twice its
// text.
const MAX_BODY = 50_000
const NOT_ON_SCREEN = 'it opens as a short box here, not beside the chat'

const docs = atom({ plugin: 'spades', key: 'docs' } as const, [], {
  shape: 'docs-1',
})
const current = atom({ plugin: 'spades', key: 'current' } as const, '', {
  shape: 'current-1',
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

const fieldOf = (front: string, name: string): string => {
  const value = (new RegExp(`^${name}:(.*)$`, 'm').exec(front)?.[1] ?? '').trim()
  const quoted = /^(["'])(.*?)\1(?:\s+#.*)?$/.exec(value)
  if (quoted) return (quoted[2] ?? '').replace(/\\(["\\])/g, '$1')
  const note = value.search(/(?:^|\s)#/)

  return (note < 0 ? value : value.slice(0, note)).trim()
}

// Shown elsewhere in the pane, or of no use to a reader.
const NOT_DETAILS = ['id', 'id_suffix', 'title', 'status', 'created']

const detailsOf = (front: string): string =>
  [...front.matchAll(/^([a-z_]+):/gm)]
    .map(found => found[1] ?? '')
    .filter(name => !NOT_DETAILS.includes(name) && fieldOf(front, name) !== '')
    .map(name => `${name.replace(/_/g, ' ')}: ${fieldOf(front, name)}`)
    .join(' · ')

// The code block still open after `line`, as the mark that opened it.
const fenceAfter = (fence: string, line: string): string => {
  const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1] ?? ''
  if (fence === '') return mark

  return mark.startsWith(fence) && line.trim() === mark ? '' : fence
}

const withBoxes = (body: string): string => {
  let fence = ''

  return body
    .split('\n')
    .map(line => {
      fence = fenceAfter(fence, line)

      return fence === ''
        ? line
            .replace(/^([ \t]*)[-*] \[ \] /, '$1- ☐ ')
            .replace(/^([ \t]*)[-*] \[[xX]\] /, '$1- ☑ ')
        : line
    })
    .join('\n')
}

const parse = (path: string, source: string): Doc => {
  // A drawing with a control character in it is refused, but for tab and newline.
  const text = source.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\t\n]/gu, '\uFFFD')
  const found = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text)
  const front = found?.[1] ?? ''
  const rest = found ? text.slice(found[0].length) : text
  const heading = /^\s*# (.+)(?:\n|$)/.exec(rest)
  const body = withBoxes(heading ? rest.slice(heading[0].length) : rest).trim()

  return {
    path,
    kind: kindOf(path),
    title: fieldOf(front, 'title') || heading?.[1]?.trim() || nameOf(path),
    status: fieldOf(front, 'status'),
    details: detailsOf(front),
    body:
      body.length > MAX_BODY
        ? `${body.slice(0, MAX_BODY)}\n\n*The rest is in ${path}.*`
        : body,
  }
}

// The body in order: Markdown as written, and each table as its rows. Claude
// Code draws a table for the whole window's width, so the pane draws its own.
type Part = { text: string } | { rows: string[][] }

const GAP = 2
const cellsOf = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, '')
    .split(/(?<!\\)\|/)
    .map(cell => cell.trim().replace(/\\\|/g, '|'))

const isRule = (line: string): boolean =>
  line.includes('|') && cellsOf(line).every(cell => /^:?-+:?$/.test(cell))

const partsOf = (body: string): Part[] => {
  const lines = body.split('\n')
  const parts: Part[] = []
  let text: string[] = []
  let fence = ''
  for (let at = 0; at < lines.length; at += 1) {
    const line = lines[at] ?? ''
    fence = fenceAfter(fence, line)
    if (fence !== '' || !line.includes('|') || !isRule(lines[at + 1] ?? '')) {
      text.push(line)
      continue
    }
    const head = cellsOf(line)
    const rows = [head]
    for (at += 2; (lines[at] ?? '').includes('|'); at += 1) {
      const cells = cellsOf(lines[at] ?? '')
      rows.push(head.map((_, column) => cells[column] ?? ''))
    }
    at -= 1
    parts.push({ text: text.join('\n') }, { rows })
    text = []
  }

  return [...parts, { text: text.join('\n') }].filter(
    part => 'rows' in part || part.text.trim() !== '',
  )
}

const drawn = (cell: string): string => cell.replace(/[`*]/g, '')

// The width of each column within `room`, or nothing when they cannot all fit.
const widthsOf = (rows: string[][], room: number): number[] | undefined => {
  const most = (sizes: number[]): number => Math.max(1, ...sizes)
  const columns = (rows[0] ?? []).map((_, at) => rows.map(row => drawn(row[at] ?? '')))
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

// The entry a file takes the place of: its own, or that of the draft it was
// saved from.
const heldAs = (list: readonly Doc[], path: string): Doc | undefined =>
  list.find(one => one.path === path) ??
  list.find(one => isDraft(one.path) && nameOf(one.path) === nameOf(path))

const load = async ($: EngineInterface, path: string): Promise<void> => {
  const doc = parse(path, await $.fs.read(path))
  const old = heldAs(await read($, docs), path)?.path
  await update($, docs, list =>
    old === undefined
      ? [...list, doc].slice(-MAX_DOCS)
      : list.map(one => (one.path === old ? doc : one)),
  )
  await update($, current, now => (now === old ? path : now))
  await update($, comments, list =>
    list.map(one => (one.path === old ? { ...one, path } : one)),
  )
}

const hasConfig = async ($: EngineInterface, dir: string): Promise<boolean> => {
  try {
    return await $.fs.exists(`${dir}/.spades/config`)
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

const foldersAbove = (dir: string): string[] => {
  const above = dir.replace(/[\\/][^\\/]*$/, '')

  return above === dir || above === '' ? [] : [above, ...foldersAbove(above)]
}

const usesSpades = async ($: EngineInterface): Promise<boolean> => {
  const root = await $.session.root()
  for (const dir of foldersAbove(root)) if (await hasConfig($, dir)) return true

  // The SPADES root can be a folder of the repository, such as plugins/spades.
  let near = [root, await $.session.cwd()]
  for (let depth = 0; depth < 3; depth += 1) {
    const next: string[] = []
    for (const dir of near) {
      if (await hasConfig($, dir)) return true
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

// Puts a file in the pane. Answers why it is not drawn, or nothing.
const place = async ($: EngineInterface, path: string): Promise<string> => {
  const before = await read($, current)
  try {
    await load($, path)
  } catch {
    return `could not read ${path}`
  }
  await update($, docs, list => [
    ...list.filter(one => one.path !== path),
    ...list.filter(one => one.path === path),
  ])
  await update($, current, () => path)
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

// Paths and quotes are written as JSON strings, so the text of a file cannot end
// its quote and read as the person's own words.
const asPrompt = (list: readonly Comment[]): string =>
  [
    'Comments from the SPADES pane. Quoted text is from the file.',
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
    try {
      await load($, path)
    } catch (error) {
      $.ui.log(`could not refresh ${path}: ${String(error)}`, { to: 'debug' })
    }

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
    const { Box, Text, Button, Input, Markdown } = $.ui.resolve(e)
    await read($, shows)
    seat = e.props.placement
    const list = await read($, docs)
    const wanted = await read($, current)
    const asking = await read($, isAsking)
    const all = await read($, comments)
    const told = await read($, notice)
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
    const table = (rows: string[][], key: string) => {
      const [head = [], ...rest] = rows
      const widths = widthsOf(rows, room)
      if (widths === undefined)
        return (
          <Box key={key} flexDirection="column" rowGap={1} marginY={1}>
            {rest.map((row, at) => (
              <Markdown
                key={`${key}:${at}`}
                text={head
                  .map((name, column) => `- **${name}:** ${row[column] ?? ''}`)
                  .join('\n')}
              />
            ))}
          </Box>
        )
      const isTight = rest.every(row =>
        row.every((cell, column) => drawn(cell).length <= (widths[column] ?? 0)),
      )

      return (
        <Box key={key} flexDirection="column" marginY={1}>
          <Box columnGap={GAP}>
            {head.map((name, column) => (
              <Box key={`${key}:head:${column}`} width={widths[column] ?? 1} flexShrink={0}>
                <Text bold>{drawn(name) || ' '}</Text>
              </Box>
            ))}
          </Box>
          <Text dimColor>
            {'─'.repeat(widths.reduce((all, one) => all + one + GAP, -GAP))}
          </Text>
          <Box flexDirection="column" rowGap={isTight ? 0 : 1}>
            {rest.map((row, at) => (
              <Box key={`${key}:${at}`} columnGap={GAP}>
                {row.map((cell, column) => (
                  <Box
                    key={`${key}:${at}:${column}`}
                    width={widths[column] ?? 1}
                    flexShrink={0}
                  >
                    {cell === '' ? <Text> </Text> : <Markdown text={cell} />}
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
                onPress={() => update($, current, () => one.path)}
              >
                {[one.kind, one.title.slice(0, 24)].filter(Boolean).join(': ')}
              </Button>
            ))}
          </Box>
        )}
        <Text bold color="claude">
          {doc.title}
        </Text>
        <Text dimColor>
          {[doc.kind, doc.status, nameOf(doc.path)].filter(Boolean).join(' · ')}
        </Text>
        {doc.details !== '' && <Text dimColor>{doc.details}</Text>}
        <Box
          key={`body:${doc.path}:${doc.title}`}
          flexDirection="column"
          overflowY="scroll"
          paddingRight={3}
          marginY={1}
        >
          {partsOf(doc.body).map((part, at) =>
            'rows' in part ? (
              table(part.rows, `table:${at}`)
            ) : (
              <Markdown key={`text:${at}`} text={part.text} />
            ),
          )}
        </Box>
        {all.map(one => (
          <Box key={`comment:${one.id}`} columnGap={1}>
            <Button
              key={`drop:${one.id}`}
              plain
              dimColor
              onPress={() =>
                update($, comments, now => now.filter(c => c.id !== one.id))
              }
            >
              x
            </Button>
            <Text maxLines={2}>
              {one.path !== doc.path && <Text dimColor>{`${nameOf(one.path)} `}</Text>}
              {one.quote && (
                <Text dimColor>{`"${one.quote.slice(0, 40)}" `}</Text>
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
              const picked = (await $.ui.selection())?.text.trim() ?? ''
              const isHere =
                picked !== '' && plain(doc.body).includes(plain(picked))
              await update($, comments, now => [
                ...now,
                {
                  id: Math.max(0, ...now.map(c => c.id)) + 1,
                  path: doc.path,
                  quote: isHere ? picked.replace(/\s+/g, ' ') : '',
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

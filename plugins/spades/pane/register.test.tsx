import { expect, mock, test } from 'claude-code/testing'

const SHOW = 'mcp__spades__show'
const SCOPE = '/repo/.spades/scopes/S-demo.md'
const DRAFT = '/repo/.spades/.tmp/S-demo.md'
const TEXT = `---
id: S-demo
title: "Demo scope"
status: scoped   # set by /spades:plan
priority: high
deliverable_type: code
strategy_link:
created: 2026-12-22
---

# Demo scope

## Statement of Intent

Long text belongs **beside** the chat.

- [ ] first
- [x] second

<!-- a note to the agent -->
`
const pane = (placement: 'dock' | 'inline' = 'dock') =>
  ({
    plugin: 'spades',
    component: 'Pane',
    requestId: 'spades',
    surface: 'terminal',
    props: {
      title: 'SPADES',
      isFocused: false,
      bodyColumns: 70,
      placement,
      scroll: { offset: 0, bodyRows: 40 },
      view: {},
    },
  }) as const

// The engine under the module: a surface that draws the pane where told, and
// the files given. Returns what the module asked of it.
const engine = (
  $: any,
  on: any,
  { files = {}, seat = 'dock', reason = '', isShown = true, onAsk }: any = {},
) => {
  const seen = { opened: 0, closed: 0, sent: [] as string[], tools: [] as string[] }
  let isOpen = false
  const held: Record<string, string> = files
  mock.clock(on)
  on('ui.open', async () => {
    seen.opened += 1
    if (reason !== '') return { value: { isPlaced: false, reason } }
    isOpen = true
    await (await $.ui.mount(pane(seat))).unmount()

    return { value: { isPlaced: true } }
  })
  on('ui.close', () => {
    seen.closed += 1
    isOpen = false

    return { value: undefined }
  })
  on('ui.panes', () => ({
    value: isOpen
      ? [{ id: 'spades', title: 'SPADES', isShown, isFocused: false, isPlaced: true }]
      : [],
  }))
  on('ui.log', () => ({ value: undefined }))
  on('fs.exists', (_: any, e: any) => ({ value: e.path in held }))
  on('fs.list', (_: any, e: any) => {
    const under = `${e.path ?? '/repo'}/`
    const names = new Set(
      Object.keys(held)
        .filter(path => path.startsWith(under))
        .map(path => path.slice(under.length))
        .filter(path => path.includes('/'))
        .map(path => path.split('/')[0]),
    )

    return {
      value: [...names].map(name => ({
        name, kind: 'dir', size: 0, mtimeMs: 0, isLink: false,
      })),
    }
  })
  on('fs.read', (_: any, e: any) => {
    const text = held[e.path]
    if (text === undefined) throw new Error('missing')

    return { value: text }
  })
  on('session.root', () => ({ value: '/repo' }))
  on('session.cwd', () => ({ value: '/repo' }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'pane' } }))
  on('tool.register', (_: any, e: any) => {
    seen.tools.push(e.name)

    return { value: { tool: SHOW } }
  })
  on('prompt.submit', (_: any, e: any) => {
    seen.sent.push(e.text)

    return { text: e.text }
  })
  on('tool.call', async (_: any, e: any) => {
    if (e.tool === 'AskUserQuestion') await onAsk?.()

    return { result: {} }
  })

  return { seen, held }
}

const show = async ($: any, path: string): Promise<string> =>
  (await $.tool.call({ tool: SHOW, path })).result

const runPane = async ($: any, args: string): Promise<string> =>
  (await $.command.run({ command: 'pane', args })).text

const words = async ($: any, text: RegExp): Promise<string | undefined> => {
  const ui = await $.ui.mount(pane())
  const found = await ui.find({ type: 'Text', text })
  await ui.unmount()

  return found?.text
}

test('show puts a file in the pane and says it is shown', async ($, on) => {
  const { seen } = engine($, on, { files: { [SCOPE]: TEXT } })

  expect(await show($, SCOPE)).toMatch(/^Shown\./)
  expect(seen.opened).toBe(1)
  expect(await words($, /^Demo scope$/)).toBe('Demo scope')
  expect(await words($, /scoped/)).toBe('Scope · scoped · S-demo.md')
  expect(await words($, /priority/)).toBe('priority: high · deliverable type: code')

  const ui = await $.ui.mount(pane())
  const body = JSON.stringify(await ui.find({ type: 'Markdown' }))
  expect(body).toMatch(/☐ first/)
  expect(body).toMatch(/☑ second/)
  expect(/a note to the agent|id: S-demo/.test(body)).toBe(false)
  await ui.unmount()
})

test('show says why when the window has no room', async ($, on) => {
  engine($, on, {
    files: { [SCOPE]: TEXT },
    reason: 'unasked below 144 columns (120 now)',
  })

  expect(await show($, SCOPE)).toBe(
    'Not shown: unasked below 144 columns (120 now).',
  )
})

test('a short box above the prompt is not shown, and is closed', async ($, on) => {
  const { seen } = engine($, on, { files: { [SCOPE]: TEXT }, seat: 'inline' })

  expect(await show($, SCOPE)).toMatch(/^Not shown: .*short box/)
  expect(seen.closed).toBe(1)
})

test('a short box the person opened stays open', async ($, on) => {
  const { seen } = engine($, on, { files: { [SCOPE]: TEXT }, seat: 'inline' })

  await runPane($, '')
  expect(await show($, SCOPE)).toMatch(/^Not shown: .*short box/)
  expect(seen.closed).toBe(0)
})

test('show says so when another pane covers it', async ($, on) => {
  engine($, on, { files: { [SCOPE]: TEXT }, isShown: false })

  expect(await show($, SCOPE)).toMatch(/^Not shown: another pane/)
})

test('show refuses a missing file and a file that is not Markdown', async ($, on) => {
  const { seen } = engine($, on, { files: { '/repo/.env': 'A=1' } })

  expect(await show($, '/repo/none.md')).toMatch(/^Not shown: could not read/)
  expect(await show($, '/repo/.env')).toMatch(/^Not shown: .*\.md files only/)
  expect(seen.opened).toBe(0)
})

test('show runs without a prompt, and a rule the person wrote decides', async ($, on) => {
  engine($, on)
  let verdict: any = { decision: 'ask' }
  on('tool.check', () => verdict)
  const check = async (tool: string) =>
    (await $.tool.check({ tool, input: { path: SCOPE } })).decision

  expect(await check(SHOW)).toBe('allow')
  expect(await check('Bash')).toBe('ask')
  verdict = { decision: 'ask', rule: SHOW }
  expect(await check(SHOW)).toBe('ask')
  verdict = { decision: 'deny', rule: SHOW }
  expect(await check(SHOW)).toBe('deny')
})

test('the tool is there once a repository is set up', async ($, on) => {
  const { seen } = engine($, on)

  await $.tool.call({ tool: 'Write', file_path: '/repo/config', content: '' })
  expect(seen.tools.length).toBe(0)
  await $.tool.call({
    tool: 'Write', file_path: '/repo/.spades/config', content: 'backend: local',
  })
  expect(seen.tools.join()).toBe('show')
})

test('the tool is there only in a repository that uses SPADES', async ($, on) => {
  const { seen, held } = engine($, on, { files: { '/repo/src/a/b.ts': '' } })
  const begin = () =>
    $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })

  await begin()
  expect(seen.tools.length).toBe(0)

  held['/repo/plugins/spades/.spades/config'] = 'backend: local'
  await begin()
  expect(seen.tools.join()).toBe('show')
})

test('writing a record opens nothing and refreshes a file already there', async ($, on) => {
  const { seen, held } = engine($, on, { files: { [SCOPE]: TEXT } })
  const write = (path: string) =>
    $.tool.call({ tool: 'Write', file_path: path, content: '' })

  await write(SCOPE)
  expect(seen.opened).toBe(0)

  await show($, SCOPE)
  held[SCOPE] = TEXT.replace('Demo scope"', 'Renamed scope"')
  await write(SCOPE)
  expect(await words($, /^Renamed scope$/)).toBe('Renamed scope')
})

test('a record saved from its draft takes the draft’s place', async ($, on) => {
  const { held } = engine($, on, { files: { [DRAFT]: TEXT } })

  await show($, DRAFT)
  expect(await words($, /S-demo\.md/)).toBe('scoped · S-demo.md')
  held[SCOPE] = TEXT
  await $.tool.call({ tool: 'Write', file_path: SCOPE, content: TEXT })
  expect(await words($, /S-demo\.md/)).toBe('Scope · scoped · S-demo.md')
})

test('the last five files are tabs', async ($, on) => {
  const paths = [1, 2, 3, 4, 5, 6].map(n => `/repo/.spades/plans/P-${n}.md`)
  engine($, on, {
    files: Object.fromEntries(paths.map((path, i) => [path, `# Plan ${i + 1}\n`])),
  })
  for (const path of paths) await show($, path)

  const ui = await $.ui.mount(pane())
  expect(await ui.find({ key: `doc:${paths[0]}` })).toBe(undefined)
  await ui.press({ key: `doc:${paths[1]}` })
  await ui.unmount()
  expect(await words($, /P-2\.md/)).toBe('Plan · P-2.md')
})

test('a comment quotes the selection and is sent to Claude', async ($, on) => {
  const { seen } = engine($, on, { files: { [SCOPE]: TEXT } })
  on('ui.selection', () => ({ value: { text: 'text belongs beside the' } }))
  await show($, SCOPE)

  const ui = await $.ui.mount(pane())
  await ui.input({ key: 'comment', text: 'say which chat' })
  await ui.press({ key: 'send' })
  await ui.unmount()
  expect(seen.sent.length).toBe(1)
  expect(seen.sent[0]).toMatch(
    /S-demo\.md, on "text belongs beside the": say which chat/,
  )
  const after = await $.ui.mount(pane())
  expect(await after.find({ key: 'send' })).toBe(undefined)
  await after.unmount()
})

test('while a question waits, the pane sends the person to the chat', async ($, on) => {
  let during: string | undefined
  let hasField = true
  engine($, on, {
    files: { [SCOPE]: TEXT },
    onAsk: async () => {
      during = await words($, /Answer there/)
      const ui = await $.ui.mount(pane())
      hasField = (await ui.find({ key: 'comment' })) !== undefined
      await ui.unmount()
    },
  })
  await show($, SCOPE)
  await $.tool.call({ tool: 'AskUserQuestion', questions: [] } as any)

  expect(during).toMatch(/Answer there/)
  expect(hasField).toBe(false)
  expect(await words($, /Answer there/)).toBe(undefined)
})

test('/pane opens the pane, shows a file, and reports a missing one', async ($, on) => {
  const { seen } = engine($, on, { files: { [SCOPE]: TEXT } })
  const run = (args: string) => runPane($, args)

  expect(await run('')).toBe('SPADES pane opened.')
  expect(await words($, /type \/pane and a file/)).toMatch(/Scopes, Plans/)
  expect(await run('.spades/scopes/S-demo.md')).toBe('SPADES pane opened.')
  expect(await words($, /^Demo scope$/)).toBe('Demo scope')
  expect(await run('none.md')).toBe('Could not read /repo/none.md.')
  expect(seen.opened).toBe(2)
})

const draw = async ($: any, on: any, body: string) => {
  engine($, on, { files: { [SCOPE]: `# Demo\n\n${body}\n` } })
  await show($, SCOPE)
  const ui = await $.ui.mount(pane())
  const texts = (await ui.findAll({ type: 'Text' })).map((one: any) => one.text)
  const marks = (await ui.findAll({ type: 'Markdown' })).map((one: any) => one.text)
  await ui.unmount()

  return { texts, marks }
}

test('a table is laid out within the pane', async ($, on) => {
  const long = 'word '.repeat(30).trim()
  const { texts, marks } = await draw(
    $,
    on,
    `Before\n\n| # | Check | Notes |\n|---|:---:|---|\n| 1 | \`a \\| b\` | ${long} |\n| 2 | ${long} | |\n\nAfter`,
  )

  expect(texts).toContain('Check')
  expect(marks).toEqual(['Before\n', '1', '`a | b`', long, '2', long, '\nAfter'])
  const rule = texts.find((one: string) => /^─+$/.test(one)) ?? ''
  expect(rule.length > 40 && rule.length <= 65).toBe(true)
})

test('a table with too many columns is drawn one field to a line', async ($, on) => {
  const row = (cell: string) => `|${` ${cell} |`.repeat(8)}`
  const { marks } = await draw(
    $,
    on,
    [row('Heading12345'), row('---'), row('value')].join('\n'),
  )

  expect(marks.length).toBe(1)
  expect(marks[0]).toMatch(/^- \*\*Heading12345:\*\* value\n/)
})

test('a table in a code block stays as written', async ($, on) => {
  const code = '```markdown\n| a | b |\n|---|---|\n| 1 | 2 |\n```'
  const { marks } = await draw($, on, code)

  expect(marks).toEqual([code])
})

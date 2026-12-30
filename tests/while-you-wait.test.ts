import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'
import type { Engine } from 'claude-code/testing'

import { QUESTIONS } from '../hooks/questions'

const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const
const props = {
  hasSurvey: false,
  isCollapsed: false,
  isWorking: true,
  maxRows: 12,
  bodyColumns: 80,
  scroll: { offset: 0, bodyRows: 12 },
  view: {},
}
const BAND = { plugin: 'darnit', component: 'AbovePrompt', requestId: 'darnit', props } as const

function engine(on: On) {
  mock.store(on)
  on('command.register', () => ({ value: { command: 'while-you-wait' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('ui.toast', () => ({ value: undefined }))
}

async function begin($: Engine) {
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.turn.start({ text: 'hi', turnId: 't1' })
}

type Ui = { find: (q: { type?: string; key?: string; text?: string | RegExp }) => Promise<{ key: string | undefined; text: string } | undefined> }

/** Which question is on screen, read off its field's key. */
async function onScreen(ui: Ui & { findAll: (q: { type: string }) => Promise<{ key: string | undefined }[]> }) {
  const [field] = await ui.findAll({ type: 'Input' })
  return Number(field?.key?.replace('typed-', ''))
}

test('there are 40 questions, all different, in his voice', () => {
  expect(QUESTIONS.length).toBe(40)
  expect(new Set(QUESTIONS.map(q => q.ask)).size).toBe(40)
  for (const { ask, taps, typed } of QUESTIONS) {
    expect(taps.length >= 2 && taps.length <= 3, ask).toBe(true)
    expect(new Set(taps.map(([label]) => label)).size, ask).toBe(taps.length)
    for (const line of [ask, typed, ...taps.flat()]) {
      expect(line, line).toBe(line.toLowerCase())
      expect(line.includes('\n') || line.includes('!') || line.length > 80, line).toBe(false)
    }
  }
})

for (const surface of SURFACES) {
  test(`a tap gets a reaction and a brain cell on ${surface}`, async ($, on) => {
    engine(on)
    await begin($)
    const ui = await $.ui.mount({ ...BAND, surface })
    const at = await onScreen(ui)
    const question = QUESTIONS[at]!
    expect(await ui.find({ type: 'Text', text: question.ask })).toBeDefined()

    await ui.press({ key: `tap-${at}-0` })
    expect(await ui.find({ type: 'Text', text: question.taps[0]![1] })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: '+1 (yours. total: 1)' })).toBeDefined()

    await ui.press({ key: 'next' })
    const then = await onScreen(ui)
    expect(then === at).toBe(false)
    await ui.unmount()
  })
}

test('typing works: free text, a tap spelled out, skip, and nothing', async ($, on) => {
  engine(on)
  await begin($)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  let at = await onScreen(ui)
  await ui.input({ key: `typed-${at}`, text: '   ' })
  expect(await onScreen(ui)).toBe(at)
  await ui.input({ key: `typed-${at}`, text: 'my uncle Gary' })
  expect(await ui.find({ type: 'Text', text: QUESTIONS[at]!.typed })).toBeDefined()

  await ui.press({ key: 'next' })
  at = await onScreen(ui)
  const [label, reaction] = QUESTIONS[at]!.taps[1]!
  await ui.input({ key: `typed-${at}`, text: ` ${label.toUpperCase()}. ` })
  expect(await ui.find({ type: 'Text', text: reaction })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: 'total: 2)' })).toBeDefined()

  await ui.press({ key: 'next' })
  at = await onScreen(ui)
  await ui.input({ key: `typed-${at}`, text: 'Skip' })
  expect(await ui.find({ type: 'Text', text: 'same.' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '+0 (yours. total: 2)' })).toBeDefined()
  await ui.unmount()
})

test('all 40 come up before one repeats', async ($, on) => {
  engine(on)
  await begin($)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const seen = new Set<number>()
  for (let i = 0; i < 40; i++) {
    seen.add(await onScreen(ui))
    await ui.press({ key: 'skip' })
    await ui.press({ key: 'next' })
  }
  expect(seen.size).toBe(40)
  expect(Number.isNaN(await onScreen(ui))).toBe(false)
  await ui.unmount()
})

test('he leaves when Claude finishes and brings a new question next time', async ($, on) => {
  engine(on)
  await begin($)
  let ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const at = await onScreen(ui)
  await ui.press({ key: `tap-${at}-0` })
  await ui.unmount()

  ui = await $.ui.mount({ ...BAND, props: { ...props, isWorking: false }, surface: 'terminal' })
  expect(await ui.find({ text: /darnit/ })).toBeUndefined()
  await ui.unmount()

  await $.turn.start({ text: 'sub', turnId: 't2', agentId: 'a1' })
  ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await ui.find({ key: 'next' })).toBeDefined()
  await ui.unmount()

  await $.turn.start({ text: 'again', turnId: 't3' })
  ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect((await onScreen(ui)) === at).toBe(false)
  await ui.unmount()
})

test('off by button or command, stays off, comes back', async ($, on) => {
  engine(on)
  await begin($)
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'off' })
  expect(await ui.find({ text: /darnit/ })).toBeUndefined()
  await $.turn.start({ text: 'hi', turnId: 't2' })
  expect(await ui.find({ text: /darnit/ })).toBeUndefined()

  const run = (args: string) =>
    $.command.run({ command: 'while-you-wait', args } as Parameters<typeof $.command.run>[0])
  await run('on')
  expect(await ui.find({ text: /darnit:/ })).toBeDefined()
  await run('')
  expect(await ui.find({ text: /darnit/ })).toBeUndefined()
  const wrong = await run('maybe')
  expect(JSON.stringify(wrong)).toContain('on or /while-you-wait off')
  await ui.unmount()
})

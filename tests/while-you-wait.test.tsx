import { expect, mock, test } from 'claude-code/testing'
import type { JsonValue, On } from 'claude-code'
import type { Engine } from 'claude-code/testing'

import { QUESTIONS } from '../hooks/questions'
import { WORDS } from '../hooks/words'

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

function engine(on: On, stored: Record<string, JsonValue> = {}) {
  mock.store(on, stored)
  on('command.register', () => ({ value: { command: 'while-you-wait' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('skill.prompt', (_, e) => ({ text: e.text }))
  on('ui.render', { component: 'Spinner' }, ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>{e.props.word}</Text>
  })
  on('ui.toast', () => ({ value: undefined }))
}

const run = ($: Engine, command: string, args: string) =>
  $.command.run({ command, args } as Parameters<typeof $.command.run>[0])

async function begin($: Engine) {
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await run($, 'while-you-wait', 'on')
  await $.turn.start({ text: 'hi', turnId: 't1' })
}

/** The word a surface's spinner ends up drawing. */
async function spinner($: Engine, surface: 'terminal' | 'desktop' | 'vscode') {
  const ui = await $.ui.mount({
    plugin: 'darnit',
    component: 'Spinner',
    requestId: 'main',
    surface,
    props: { word: 'Sauteing', message: null, suffix: '…', mode: 'thinking' },
  })
  const drawn = await ui.find({ type: 'Text' })
  await ui.unmount()

  return drawn?.text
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

  await run($, 'while-you-wait', 'on')
  expect(await ui.find({ text: /darnit:/ })).toBeDefined()
  await run($, 'while-you-wait', '')
  expect(await ui.find({ text: /darnit/ })).toBeUndefined()
  const wrong = await run($, 'while-you-wait', 'maybe')
  expect(JSON.stringify(wrong)).toContain('on or /while-you-wait off')
  await ui.unmount()
})

test('the panel is off until they turn it on, and on sticks', async ($, on) => {
  engine(on)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.turn.start({ text: 'hi', turnId: 't1' })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await ui.find({ text: /darnit/ })).toBeUndefined()

  await run($, 'while-you-wait', 'on')
  expect(await ui.find({ text: /darnit:/ })).toBeDefined()
  await $.turn.start({ text: 'hi', turnId: 't2' })
  expect(await ui.find({ text: /darnit:/ })).toBeDefined()
  await ui.unmount()
})

test('a choice stored by an earlier session is read', async ($, on) => {
  engine(on, { 'while-you-wait.on': true, 'words.off': true })
  await $.turn.start({ text: 'hi', turnId: 't1' })
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await ui.find({ text: /darnit:/ })).toBeDefined()
  await ui.unmount()
  expect(await spinner($, 'terminal')).toBe('Sauteing')
})

test('one loading word a turn, all 12 before a repeat, terminal only', async ($, on) => {
  engine(on)
  expect(WORDS.length).toBe(12)
  for (let pass = 0; pass < 2; pass++) {
    const seen = new Set<string | undefined>()
    for (let i = 0; i < 12; i++) {
      await $.turn.start({ text: 'hi', turnId: `t${pass}-${i}` })
      const drawn = await spinner($, 'terminal')
      await $.turn.start({ text: 'sub', turnId: `s${pass}-${i}`, agentId: 'a1' })
      expect(await spinner($, 'terminal')).toBe(drawn)
      seen.add(drawn)
    }
    expect([...seen].sort()).toEqual([...WORDS].sort())
  }
  expect(await spinner($, 'desktop')).toBe('Sauteing')
  expect(await spinner($, 'vscode')).toBe('Sauteing')
})

test('the words and the panel have separate switches', async ($, on) => {
  engine(on)
  await begin($)
  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })

  await run($, 'darnit-words', 'off')
  expect(await spinner($, 'terminal')).toBe('Sauteing')
  await $.turn.start({ text: 'hi', turnId: 't2' })
  expect(await spinner($, 'terminal')).toBe('Sauteing')
  expect(await ui.find({ text: /darnit:/ })).toBeDefined()

  await run($, 'darnit-words', 'on')
  await run($, 'while-you-wait', 'off')
  await $.turn.start({ text: 'hi', turnId: 't3' })
  expect(WORDS.includes((await spinner($, 'terminal')) ?? '')).toBe(true)
  expect(await ui.find({ text: /darnit/ })).toBeUndefined()
  await ui.unmount()
})

const askDarnit = async ($: Engine, answer: string) => {
  const { text } = await $.skill.prompt({
    skill: 'darnit:darnit',
    pluginName: 'darnit',
    text: 'SKILL',
  })
  await $.turn.complete({ answer, durationMs: 1, isAborted: false, turnId: 't', reason: 'answer' })

  return text
}

test('/darnit mentions the panel until it has been shown once', async ($, on) => {
  engine(on)
  // A serious question: Claude left the mention out, so it is still owed.
  expect(await askDarnit($, 'call a doctor')).toContain('/while-you-wait on')
  expect(await askDarnit($, 'no. to let him: `/while-you-wait on`')).toContain('/while-you-wait on')
  expect(await askDarnit($, 'no')).toBe('SKILL')
})

test('/darnit says nothing to someone who already found the panel', async ($, on) => {
  engine(on)
  await run($, 'while-you-wait', 'off')
  expect(await askDarnit($, 'no')).toBe('SKILL')
})

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Round } from '../types'
import { QUESTIONS } from './questions'
import { WORDS } from './words'

const PANEL = 'while-you-wait'
const WORDS_COMMAND = 'darnit-words'
// Kept across sessions. The panel is off until someone turns it on; the
// loading words are on until someone turns them off.
const PANEL_ON_KEY = 'while-you-wait.on'
const WORDS_OFF_KEY = 'words.off'
/** The words still to come, so none repeats across sessions either. */
const WORDS_DECK_KEY = 'words.deck'
const MENTIONED_KEY = 'while-you-wait.mentioned'

const MENTION = `*darnit also asks silly questions while Claude works. to let him: \`/${PANEL} on\`*`
const MENTION_NOTE = `

## This time only

If you reply with Turn 1's wrong answer, add this as the last line, after "take a guess", word for word:

${MENTION}

Leave it out if you skip the bit or the question is empty. Never bring it up again.
`
const SKIPS = ['skip', 'idk', "i don't know", 'i dont know', 'just tell me', 'pass']

const round = atom(
  { plugin: 'darnit', key: 'round' } as const,
  { deck: [], reaction: null, cells: 0 },
  { shape: 'round-1' },
)
const isPanelOn = atom({ plugin: 'darnit', key: 'isPanelOn' } as const, false)
/** This turn's loading word; null leaves Claude Code's own. */
const word = atom({ plugin: 'darnit', key: 'word' } as const, null)

function shuffled(count: number): number[] {
  const deck = Array.from({ length: count }, (_, index) => index)
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const held = deck[i]!
    deck[i] = deck[j]!
    deck[j] = held
  }

  return deck
}

/** The next question, from a new shuffle once all of them have been asked. */
function advance(now: Round): Round {
  const rest = now.deck.slice(1)

  return { ...now, deck: rest.length > 0 ? rest : shuffled(QUESTIONS.length), reaction: null }
}

function plain(text: string): string {
  return text.trim().toLowerCase().replace(/’/g, "'").replace(/[.!?]+$/, '')
}

/** `asked` is the question on screen when they answered: a second tap on it is ignored. */
function answer($: EngineInterface, asked: number, text: string) {
  const said = plain(text)
  const question = QUESTIONS[asked]
  if (said === '' || question === undefined) {
    return
  }

  const isSkip = SKIPS.includes(said)
  const tap = question.taps.find(([label]) => label === said)
  const line = isSkip ? 'same.' : (tap?.[1] ?? question.typed)
  const cells: 0 | 1 = isSkip ? 0 : 1

  return update(
    $,
    round,
    now =>
      now.reaction !== null || now.deck[0] !== asked
        ? now
        : { ...now, reaction: { line, cells }, cells: now.cells + cells },
    // The total belongs to the conversation, so a resume brings it back.
    { lasts: 'transcript' },
  )
}

async function setPanel($: EngineInterface, on: boolean) {
  await $.store.set(PANEL_ON_KEY, on)
  await update($, isPanelOn, () => on)
}

/** The next loading word, from a new shuffle once all of them have been used. */
async function drawWord($: EngineInterface): Promise<string | null> {
  if ((await $.store.get(WORDS_OFF_KEY)) === true) {
    return null
  }

  const stored = await $.store.get(WORDS_DECK_KEY)
  // An edited list can be shorter than the one this was shuffled from.
  const left = (Array.isArray(stored) ? stored : []).filter(
    (index): index is number => typeof index === 'number' && WORDS[index] !== undefined,
  )
  const [drawn, ...rest] = left.length > 0 ? left : shuffled(WORDS.length)
  await $.store.set(WORDS_DECK_KEY, rest)

  return drawn === undefined ? null : (WORDS[drawn] ?? null)
}

/** What `on`, `off` or nothing (a toggle) asks for; undefined for anything else. */
function wanted(args: string, isOnNow: boolean): boolean | undefined {
  const asked = plain(args)

  return asked === '' ? !isOnNow : asked === 'on' ? true : asked === 'off' ? false : undefined
}

export const register: Register = on => {
  // Set while a /darnit turn has been asked to mention the panel.
  let isMentionDue = false

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: PANEL,
      description: "Turn darnit's questions while Claude works on or off",
      argumentHint: '[on|off]',
      immediate: true,
    })
    await $.command.register({
      name: WORDS_COMMAND,
      description: "Turn darnit's loading words on or off",
      argumentHint: '[on|off]',
      immediate: true,
    })

    return next(e)
  })

  on('command.run', { command: PANEL }, async ($, e) => {
    const isOn = wanted(e.args, await read($, isPanelOn))
    if (isOn === undefined) {
      return { text: `Use /${PANEL} on or /${PANEL} off.` }
    }

    await setPanel($, isOn)
    // They have found it: nothing left to mention.
    await $.store.set(MENTIONED_KEY, true)

    return {
      text: isOn
        ? 'darnit is on. he asks you things while Claude is working.'
        : `darnit is off while you wait. /${PANEL} on brings him back.`,
    }
  })

  on('command.run', { command: WORDS_COMMAND }, async ($, e) => {
    const isOn = wanted(e.args, (await $.store.get(WORDS_OFF_KEY)) !== true)
    if (isOn === undefined) {
      return { text: `Use /${WORDS_COMMAND} on or /${WORDS_COMMAND} off.` }
    }

    await $.store.set(WORDS_OFF_KEY, !isOn)
    if (!isOn) {
      await update($, word, () => null)
    }

    return {
      text: isOn
        ? "darnit's loading words are on, from your next message. terminal only."
        : `darnit's loading words are off. /${WORDS_COMMAND} on brings them back.`,
    }
  })

  on('skill.prompt', { skill: ['darnit:darnit', 'darnit'] }, async ($, e, next) => {
    if (e.pluginName !== 'darnit' || (await $.store.get(MENTIONED_KEY)) === true) {
      return next(e)
    }

    isMentionDue = true

    return next({ ...e, text: e.text + MENTION_NOTE })
  })

  on('turn.complete', async ($, e, next) => {
    // Only a mention they were shown counts: a serious question skips it.
    if (e.agentId === undefined && isMentionDue) {
      isMentionDue = false
      if (e.answer.includes(`/${PANEL} on`)) {
        await $.store.set(MENTIONED_KEY, true)
      }
    }

    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      const drawn = await drawWord($)
      await update($, word, () => drawn)
      // Another session may have changed it since.
      const isOn = (await $.store.get(PANEL_ON_KEY)) === true
      await update($, isPanelOn, () => isOn)
      await update($, round, now =>
        now.deck.length === 0 || now.reaction !== null ? advance(now) : now,
      )
    }

    return next(e)
  })

  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    // The desktop's word says what Claude is doing, so it stays.
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const drawn = await read($, word)

    return next(drawn === null ? e : { ...e, props: { ...e.props, word: drawn } })
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!e.props.isWorking || e.props.hasSurvey || !(await read($, isPanelOn))) {
      return next(e)
    }

    const { deck, reaction, cells } = await read($, round)
    const asked = deck[0]
    const question = asked === undefined ? undefined : QUESTIONS[asked]
    if (asked === undefined || question === undefined) {
      return next(e)
    }

    const { Box, Button, Input, Text } = $.ui.resolve(e)
    const off = (
      <Button
        key="off"
        plain
        dimColor
        label="turn off"
        onPress={async () => {
          await setPanel($, false)
          $.ui.toast(`darnit is off. /${PANEL} on brings him back.`)
        }}
      />
    )

    if (reaction !== null) {
      return (
        <Box flexDirection="column">
          <Text>
            <Text bold>darnit:</Text> {reaction.line}
          </Text>
          <Box flexWrap="wrap" columnGap={2}>
            <Text>
              🧠 +{reaction.cells} (yours. total: {cells})
            </Text>
            <Button
              key="next"
              hotkey="1"
              plain
              label="ask me another"
              onPress={() =>
                update($, round, now => (now.reaction === null ? now : advance(now)))
              }
            />
            {off}
          </Box>
        </Box>
      )
    }

    return (
      <Box flexDirection="column">
        <Text>
          <Text bold>darnit:</Text> {question.ask}
        </Text>
        <Box flexWrap="wrap" columnGap={2}>
          {question.taps.map(([label], index) => (
            <Button
              key={`tap-${asked}-${index}`}
              hotkey={String(index + 1)}
              plain
              label={label}
              onPress={() => answer($, asked, label)}
            />
          ))}
          <Button key="skip" plain dimColor label="skip" onPress={() => answer($, asked, 'skip')} />
          {off}
        </Box>
        <Input
          key={`typed-${asked}`}
          placeholder="or type an answer"
          submitLabel="answer"
          onSubmit={text => answer($, asked, text)}
        />
      </Box>
    )
  })
}

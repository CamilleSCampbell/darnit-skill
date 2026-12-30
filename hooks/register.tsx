import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Round } from '../types'
import { QUESTIONS } from './questions'

const COMMAND = 'while-you-wait'
// Kept across sessions, so off stays off.
const OFF_KEY = 'while-you-wait.off'
const SKIPS = ['skip', 'idk', "i don't know", 'i dont know', 'just tell me', 'pass']

const round = atom(
  { plugin: 'darnit', key: 'round' } as const,
  { deck: [], reaction: null, cells: 0 },
  { shape: 'round-1' },
)
const isOff = atom({ plugin: 'darnit', key: 'isOff' } as const, false)

function shuffled(): number[] {
  const deck = QUESTIONS.map((_, index) => index)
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

  return { ...now, deck: rest.length > 0 ? rest : shuffled(), reaction: null }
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

async function turn($: EngineInterface, off: boolean) {
  await $.store.set(OFF_KEY, off)
  await update($, isOff, () => off)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: COMMAND,
      description: "Turn darnit's questions while Claude works on or off",
      argumentHint: '[on|off]',
      immediate: true,
    })

    return next(e)
  })

  on('command.run', { command: COMMAND }, async ($, e) => {
    const asked = plain(e.args)
    if (asked !== '' && asked !== 'on' && asked !== 'off') {
      return { text: `Use /${COMMAND} on or /${COMMAND} off.` }
    }

    const off = asked === '' ? !(await read($, isOff)) : asked === 'off'
    await turn($, off)

    return {
      text: off
        ? `darnit is off while you wait. /${COMMAND} on brings him back.`
        : 'darnit is on. he asks you things while Claude is working.',
    }
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      // Another session may have turned him off since.
      const off = (await $.store.get(OFF_KEY)) === true
      await update($, isOff, () => off)
      await update($, round, now =>
        now.deck.length === 0 || now.reaction !== null ? advance(now) : now,
      )
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (!e.props.isWorking || e.props.hasSurvey || (await read($, isOff))) {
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
          await turn($, true)
          $.ui.toast(`darnit is off. /${COMMAND} on brings him back.`)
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

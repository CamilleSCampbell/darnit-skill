# /darnit

**The AI tool that makes you think first.**

darnit is an AI agent who does everything wrong. Ask him something in Claude Code and he
answers first, very confidently. You correct him. You earn a brain cell. Then you get the
real answer.

```
> /darnit why does my loop run twice

darnit: it runs twice because the first time it wasn't sure.

your turn. where does this function get called from?
take a guess, or say "skip"

> oh, i call it on load and again on click

darnit: that's what i said.

🧠 +1 brain cell (yours. total: 1)

Right. It's called on line 4 and again inside the click handler on line 19...
```

They say AI is rotting your brain. darnit can't, because he has nothing to offer.

## Install

```
claude plugin marketplace add CamilleSCampbell/darnit-skill
claude plugin install darnit@darnit
```

Then start Claude Code and type `/darnit` and a question.

## While you wait

While Claude is working, darnit asks you something. Tap an answer, press its number, or type
your own.

```
darnit: is cereal a soup?
1: yes  2: no  3: a cold stew  skip  turn off

darnit: thank you. my soup has a toy in it.
🧠 +1 (yours. total: 1)
```

He leaves when Claude finishes. There are 40 questions, and none repeats until you've seen
them all.

To turn him off, press **turn off** in the panel or type `/while-you-wait off`. He stays off
in new sessions until you type `/while-you-wait on`. `/darnit` works either way.

The questions are in [one file](hooks/questions.ts), written ahead of time. Answering never
calls Claude, and your answers aren't saved or sent anywhere. The brain cells here are
counted separately from the ones `/darnit` gives you.

## Rules he follows

- **You earn a brain cell for trying**, even if you're wrong. You never lose one.
- **He can't touch your code.** Editing files and running commands are switched off while he's answering.
- **The real answer is real.** It's your own Claude, and if your guess was off it tells you.
- **He sits out the serious stuff**, like health, safety or production being down.
- **Say "skip"** and you just get the answer.

## What it costs

No account, no server, no tracking. `/darnit` is [one text file](skills/darnit/SKILL.md), run by the Claude you already use. The waiting questions run on your machine and use no tokens.

## License

The code is [MIT](LICENSE). The darnit name, character and artwork aren't included.

---

Made by [darnit.ai](https://darnit.ai). A parody, not affiliated with Anthropic.

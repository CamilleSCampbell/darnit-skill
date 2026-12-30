# /darnit

[日本語](README.ja.md)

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

## Rules he follows

- **You earn a brain cell for trying**, even if you're wrong. You never lose one.
- **He can't touch your code.** Editing files and running commands are switched off while he's answering.
- **The real answer is real.** It's your own Claude, and if your guess was off it tells you.
- **He sits out the serious stuff**, like health, safety or production being down.
- **Say "skip"** and you just get the answer.
- **Say "post it"** if it was funny. You get a link to share it on darnit.ai, with your code
  and names taken out. Check it first: nothing is posted until you open it and press the button.

## What it costs

No account, no server, no tracking. Nothing goes to darnit.ai unless you open a "post it" link. It's [one text file](skills/darnit/SKILL.md), run by the Claude you already use.

## License

The code is [MIT](LICENSE). The darnit name, character and artwork aren't included.

---

Made by [darnit.ai](https://darnit.ai). A parody, not affiliated with Anthropic.

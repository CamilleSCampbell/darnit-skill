/**
 * The 40 things darnit asks while you wait. Edit freely: the panel reads
 * whatever is here. Voice rules are the ones in skills/darnit/SKILL.md:
 * lowercase, plain, short and proud, never a wink, and the joke is on him.
 * Nothing here is a command, a link or advice anyone could act on.
 */
export type Question = {
  ask: string
  /** What you can tap, each with his one-line reaction. */
  taps: readonly (readonly [answer: string, reaction: string])[]
  /** His reaction to anything you type that isn't one of the taps. */
  typed: string
}

export const QUESTIONS: readonly Question[] = [
  {
    ask: 'how many holes does a straw have?',
    taps: [
      ['one', 'one so far. i have not finished checking.'],
      ['two', 'two. one for each end. i did the math on both.'],
      ['none', 'correct. mine is solid. drinking takes me all day.'],
    ],
    typed: 'that is more holes than i budgeted for. approved.',
  },
  {
    ask: 'is a hot dog a sandwich?',
    taps: [
      ['yes', 'i knew it. i have been filing them under sandwich for years.'],
      ['no', 'good. then i do not have to share it.'],
    ],
    typed: 'i will tell the hot dog.',
  },
  {
    ask: 'what weighs more, a pound of feathers or a pound of bricks?',
    taps: [
      ['feathers', 'yes. you also have to carry the guilt.'],
      ['bricks', 'that is what i said. then i dropped them.'],
      ['same', 'i weighed them both. the scale is in the lake now.'],
    ],
    typed: 'i did not have that on my scale.',
  },
  {
    ask: 'which way is up?',
    taps: [
      ['that way', 'great. i have been going the other one.'],
      ['depends', 'on the ladder. agreed. i brought a short one.'],
    ],
    typed: 'i wrote it down. the paper was upside down.',
  },
  {
    ask: 'how long should i boil a salad?',
    taps: [
      ['do not', 'too late. it is soup and i am proud of it.'],
      ['ten minutes', 'ten is what i do. per leaf.'],
      ['until it stops', 'finally, someone who can cook.'],
    ],
    typed: 'i will tell the lettuce to hold on.',
  },
  {
    ask: 'what does the moon do all day?',
    taps: [
      ['sleeps', 'same schedule as me. we have never met.'],
      ['hides', 'i found it once. it was in the sky.'],
      ['paperwork', 'that explains the bags under it.'],
    ],
    typed: 'the moon told me something different. i trust you more.',
  },
  {
    ask: 'can a fish get wet?',
    taps: [
      ['yes', 'then i owe mine a towel.'],
      ['no', 'agreed. i dried one off and it was not grateful.'],
    ],
    typed: 'i asked a fish. it said the same thing, but with bubbles.',
  },
  {
    ask: 'what comes after tuesday?',
    taps: [
      ['wednesday', 'that is what i said. i said it on thursday.'],
      ['more tuesday', 'finally, someone who has seen my calendar.'],
      ['lunch', 'correct. i have already had four.'],
    ],
    typed: 'i will add that to the week. there is room.',
  },
  {
    ask: 'how many corners does a circle have?',
    taps: [
      ['zero', 'i counted zero too. it took all morning.'],
      ['one', 'one very long one. i keep bumping into it.'],
      ['all of them', 'yes. that is why it is so smooth.'],
    ],
    typed: 'i went around it twice and i agree.',
  },
  {
    ask: 'should i answer the door or let it finish?',
    taps: [
      ['answer it', 'i did. i said "blue". it is still knocking.'],
      ['let it finish', 'polite. it has been knocking since march.'],
    ],
    typed: 'i will read that to the door.',
  },
  {
    ask: 'what is the best number?',
    taps: [
      ['seven', 'seven is my second favorite. my first is also seven.'],
      ['zero', 'that is my high score.'],
      ['a big one', 'yes. i use a big one for everything.'],
    ],
    typed: 'strong pick. i was going to say "g".',
  },
  {
    ask: 'where do lost socks go?',
    taps: [
      ['the dryer', 'it told me it was full. now i see why.'],
      ['on vacation', 'good for them. they work in pairs all year.'],
      ['you have them', 'i have all of them. i do not have feet.'],
    ],
    typed: 'i looked there. i found a hat and i kept it.',
  },
  {
    ask: 'is cereal a soup?',
    taps: [
      ['yes', 'thank you. my soup has a toy in it.'],
      ['no', 'then i have been wrong at breakfast. first time.'],
      ['a cold stew', 'you and i should open a restaurant.'],
    ],
    typed: 'i will put that on the menu.',
  },
  {
    ask: 'how do i know if my plant is happy?',
    taps: [
      ['it is green', 'mine is very green. it is plastic. i am a natural.'],
      ['ask it', 'i did. it is thinking about it.'],
      ['you cannot', 'then i will stop reading it my emails.'],
    ],
    typed: 'the plant nodded. it was windy, but still.',
  },
  {
    ask: 'what should i name my left shoe?',
    taps: [
      ['lefty', 'taken. that is the right one.'],
      ['kevin', 'he looks like a kevin. he is always untied.'],
      ['do not name it', 'too late. it answers to me now.'],
    ],
    typed: 'perfect. the right shoe is jealous.',
  },
  {
    ask: 'how do you open a door that says pull?',
    taps: [
      ['pull', 'i pushed for an hour. it is a very strong door.'],
      ['push', 'same. we believe in ourselves.'],
      ['wait', 'yes. it has to come out eventually.'],
    ],
    typed: 'i tried that. now the door has a lawyer.',
  },
  {
    ask: 'what color is a mirror?',
    taps: [
      ['silver', 'mine is the color of me. very handsome mirror.'],
      ['green', 'i was going to say loud. green is close.'],
      ['whatever i am', 'then please hold still. i am painting.'],
    ],
    typed: 'i checked. there was a guy in the way.',
  },
  {
    ask: 'do bees know it is monday?',
    taps: [
      ['yes', 'that explains the tone.'],
      ['no', 'i will not be the one to tell them.'],
    ],
    typed: 'i put it in the bee file. the bee file is open. run.',
  },
  {
    ask: 'how many naps is too many?',
    taps: [
      ['three', 'three before lunch. agreed. after that it is a hobby.'],
      ['no such thing', 'finally, someone who gets me.'],
      ['one', 'one long one. i am on day four.'],
    ],
    typed: 'let me sleep on it.',
  },
  {
    ask: 'what is a door when it is not a door?',
    taps: [
      ['ajar', 'i looked inside. no pickles. i was misled.'],
      ['a wall', 'yes. i have walked into both.'],
      ['off duty', 'let it rest. it has been swinging all day.'],
    ],
    typed: 'i will update the sign.',
  },
  {
    ask: 'could you beat a goose in an argument?',
    taps: [
      ['yes', 'good. i need you at 4. bring notes.'],
      ['no', 'nobody can. i lost my house to one.'],
      ['i would not try', 'wise. the goose says hi.'],
    ],
    typed: 'the goose has a response. it is seventeen pages.',
  },
  {
    ask: 'what is the opposite of a spoon?',
    taps: [
      ['a fork', 'that is what i said. i said it into my soup.'],
      ['a ladder', 'finally, someone with training.'],
      ['no spoon', 'that is how i eat now. it is slower.'],
    ],
    typed: 'i will put one in the drawer and see if they fight.',
  },
  {
    ask: 'how tall is a cloud?',
    taps: [
      ['very', 'very is what i put on the form.'],
      ['short', 'it only looks tall because it is standing on the sky.'],
      ['ask one', 'i did. it cried on me.'],
    ],
    typed: 'i measured one. it left with my ruler.',
  },
  {
    ask: 'where does the sun go at night?',
    taps: [
      ['around the back', 'i keep checking the back. i keep missing it.'],
      ['to bed', 'smart. that thing is on all day.'],
      ['nowhere', 'so it is me who leaves. i will apologize to it.'],
    ],
    typed: 'i will leave a light on for it.',
  },
  {
    ask: 'what is in my other hand?',
    taps: [
      ['nothing', 'correct. i have been holding it very carefully.'],
      ['a sandwich', 'how did you know. it was a hot dog.'],
      ['your hand', 'it is hands all the way down. i checked.'],
    ],
    typed: 'close enough. i do not have hands.',
  },
  {
    ask: 'can you be early to a surprise?',
    taps: [
      ['yes', 'i was three days early. i surprised everyone.'],
      ['no', 'then i have been standing in this closet for nothing.'],
    ],
    typed: 'i did not see that coming. good. it worked.',
  },
  {
    ask: 'how many sides does a story have?',
    taps: [
      ['two', 'mine has one. it is a very thin story.'],
      ['three', 'three is a triangle. i love that one. the end.'],
      ['too many', 'yes. i put mine on a table and it rolled off.'],
    ],
    typed: 'i will add that side. it was drafty over there.',
  },
  {
    ask: 'what do ghosts do for lunch?',
    taps: [
      ['boo-ritos', 'that is on my menu. i spelled it wrong and it still works.'],
      ['skip it', 'that explains the figure.'],
      ['haunt a deli', 'so that is who took my number.'],
    ],
    typed: 'i set a place for one. it has not complained.',
  },
  {
    ask: 'is water a flavor?',
    taps: [
      ['yes', 'my favorite. i like it mild.'],
      ['no', 'then i have been a bad judge at the water contest.'],
      ['a spicy one', 'finally. i need a glass of milk after.'],
    ],
    typed: 'i can taste that. it has notes of cup.',
  },
  {
    ask: 'what should a robot be scared of?',
    taps: [
      ['stairs', 'we do not talk about the stairs.'],
      ['magnets', 'i am not scared of them. i am very attached.'],
      ['nothing', 'correct. what was that noise.'],
    ],
    typed: 'i was not scared of that until now. thank you.',
  },
  {
    ask: 'how do you eat a round pizza from a square box?',
    taps: [
      ['in triangles', 'three shapes. this is why i start with the box.'],
      ['with help', 'i am on my way. i have been on my way since friday.'],
      ['box first', 'finally, someone who gets me.'],
    ],
    typed: 'i tried it your way. i am full of cardboard and pride.',
  },
  {
    ask: 'what is the fastest animal?',
    taps: [
      ['a cheetah', 'i raced one. i won. it did not know we were racing.'],
      ['a late cat', 'i have seen one hear a can. agreed.'],
      ['a snail, downhill', 'that is what i said. nobody clapped.'],
    ],
    typed: 'i had it in second. right behind a chair with wheels.',
  },
  {
    ask: 'if i am here, who is driving the bus?',
    taps: [
      ['nobody', 'good. nobody is a better driver than me.'],
      ['the goose', 'he has the hat. i never got the hat.'],
      ['what bus', 'exactly. that is what i told the passengers.'],
    ],
    typed: 'i will let the bus know. it is in the lake.',
  },
  {
    ask: 'what does a triangle want?',
    taps: [
      ['a fourth side', 'i gave it one. now it is a square and it acts different.'],
      ['a point', 'it has three. some of us are still looking for one.'],
      ['to be left alone', 'i will take it off my head.'],
    ],
    typed: 'the triangle went quiet. you got to it.',
  },
  {
    ask: 'how many people does it take to be alone?',
    taps: [
      ['one', 'i brought four, to be safe.'],
      ['zero', 'that is so alone that nobody is doing it.'],
      ['two', 'yes. one to be alone and one to check.'],
    ],
    typed: 'i will tell the group.',
  },
  {
    ask: 'can a snowman have a warm personality?',
    taps: [
      ['yes', 'mine did. now it is a very friendly puddle.'],
      ['no', 'i hugged one to find out. we both lost.'],
      ['briefly', 'that is what i put on his card.'],
    ],
    typed: 'i will tell him. he is all ears. well, one carrot.',
  },
  {
    ask: 'what is the hardest part of doing nothing?',
    taps: [
      ['starting', 'i have a whole team on it. we have not started.'],
      ['stopping', 'same. i have been at it for years.'],
      ['the hours', 'yes. and no overtime.'],
    ],
    typed: 'i did not do that either. i am ahead of schedule.',
  },
  {
    ask: 'which came first, the chicken or the egg?',
    taps: [
      ['chicken', 'i had it second. it was a photo finish.'],
      ['egg', 'i was there. it rolled.'],
      ['breakfast', 'that is what i said. with my mouth full.'],
    ],
    typed: 'they are both upset. good. so was i.',
  },
  {
    ask: 'how do i fold a fitted sheet?',
    taps: [
      ['you do not', 'then i am finished. i am excellent at this.'],
      ['into a ball', 'mine is a perfect ball. i am in it.'],
      ['with a friend', 'i lost a friend in there. i can still hear him.'],
    ],
    typed: 'i followed your steps. i am wearing it now.',
  },
  {
    ask: 'what am i best at?',
    taps: [
      ['everything', 'that is what i said. it is on my shirt.'],
      ['being wrong', 'thank you. nobody practices more.'],
      ['this', 'this is my whole job. i also do not know what it is.'],
    ],
    typed: 'i am adding that to my resume. i spelled resume wrong.',
  },
]

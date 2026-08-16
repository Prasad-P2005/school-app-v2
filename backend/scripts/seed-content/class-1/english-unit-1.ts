import { md, q, type SeedChapter } from '../types.js';

/**
 * Class 1 English, Unit 1 — the ten lessons 1.1 to 1.10 of My English Book One.
 *
 * The poems, dialogues, word lists and activity instructions here are the
 * textbook's own, transcribed as supplied. Treat them as source text: reword the
 * surrounding notes freely, but leave the verses and the numbered activities
 * alone so a child following the book sees the same words.
 *
 * Fill-in blanks are written with escaped underscores (\_\_\_). Bare underscore
 * runs get parsed as Markdown emphasis and silently eat the text between them.
 */
export const englishUnit1: SeedChapter = {
  title: 'Unit 1: My First Day at School',
  description:
    'Songs, rhymes and picture talk for the very first days of Grade One — the alphabet, first words, colours, families, names and the daily routine.',
  topics: [
    {
      title: '1.1 My First Day',
      explanation: md`## Let us sing

> See me skip\
> See me run\
> I am going to school like everyone.\
> See me walk\
> See me grin\
> When the bell rings, I go in.\
> See me jump\
> See me play\
> I am in Grade One!\
> Hip hip hurray!

## Activities

1. Listen and sing.
2. Look and say.

## Let us talk about it
- How do **you** come to school — do you walk, skip or run?
- What happens when the **bell** rings?
- Say it out loud with a big smile: *I am in Grade One!*`,
      estimatedDuration: 8,
      // No images: the placeholder art added nothing under a lesson that already
      // opens with its own video.
      videoUrl: 'local:my-first-day',
      // Each step is one line of the poem turned into something the child does.
      // The textbook's own "Listen and sing. Look and say." stays first; the rest
      // are the verbs the verse already uses — skip, run, walk, grin, jump.
      activities: [
        'Listen and sing the song.',
        'Skip to school the way the song says.',
        'Walk to the door and give a big grin.',
        'Jump up and say: I am in Grade One!',
      ],
    },
    {
      title: '1.2 Clap your hands.',
      explanation: md`## Let us sing and do

> Clap your hands when I say one,\
> Clap your hands and jump up once.\
> Nod your head when I say two,\
> Nod your head and buckle your shoe.\
> Stamp your foot when I say three,\
> Stamp your foot and touch your knee.\
> Bend over when I say four,\
> Bend over and touch the floor.\
> Turn around when I say five,\
> Turn around and let us dive.

## Activities

1. Listen and sing.
2. Sing the poem again by changing the following actions.
3. Look and say.

## Say the number, do the action

| I say | You do |
|:-----:|:-------|
| one | clap your hands |
| two | nod your head |
| three | stamp your foot |
| four | bend over |
| five | turn around |

> Now change the actions and sing again. For **one** you may wave, for **two** you may hop. Make your own new song!`,
      estimatedDuration: 8,
      images: [{ caption: 'Actions for one, two, three, four and five' }],
      activities: [
        'Listen and sing the song.',
        'Clap your hands when I say one.',
        'Stamp your foot when I say three.',
        'Turn around when I say five.',
        'Sing the poem again with your own new actions.',
      ],
    },
    {
      title: '1.3 I know my alphabet.',
      explanation: md`## Look, say and trace.

The English alphabet has **26 letters**. Every letter has a **capital letter** and a **small letter**. They are a pair. **We go together.**

| Capital | Small | Capital | Small | Capital | Small |
|:-------:|:-----:|:-------:|:-----:|:-------:|:-----:|
| A | a | J | j | S | s |
| B | b | K | k | T | t |
| C | c | L | l | U | u |
| D | d | M | m | V | v |
| E | e | N | n | W | w |
| F | f | O | o | X | x |
| G | g | P | p | Y | y |
| H | h | Q | q | Z | z |
| I | i | R | r | | |

## Activity

1. Look, say and trace.

Trace each letter slowly. Start at the top. Say the letter aloud as your pencil moves.

### For the teacher
Show the letter cards one by one. Children hold up the **matching** small letter card and say the **sound** the letter makes — *a* as in apple, *b* as in ball, *c* as in cat.

> Sing the alphabet song every day. Soon you will know all 26 letters by heart.`,
      estimatedDuration: 10,
      images: [{ caption: 'Capital and small letters, A a to Z z' }],
      activities: [
        'Sing the alphabet song from A to Z.',
        'Trace the capital letter A with your finger.',
        'Say the sound: a for apple, b for ball, c for cat.',
        'Write your own name in capital letters.',
      ],
    },
    {
      title: '1.4 Let us read.',
      explanation: md`## Little words

Read these two-letter words aloud. They are small, but we use them every day.

| | |
|:--|:--|
| am an | as at |
| be he | me we |
| if in | is it |
| of on | or |
| go no | so |
| by my | |
| up us | |

## Building words with sounds

Add a letter in front and a new word is born.

| Sound | Words |
|:------|:------|
| \_\_ en | hen, pen, ten, den |
| \_\_ an | can, fan, man, pan |
| \_\_ in | pin, win, bin, tin |
| \_\_ op | top, mop, hop, pop |
| \_\_ un | sun, fun, run, bun |

## Activities

2. Read and make words. Write the words in your notebook. For example : can, fan, man.
3. Circle the correct letter. Write the word in the box.
4. Break down the following words as shown below.

| Word | Break it up |
|:-----|:------------|
| man | m — an |
| mango | man — go |
| pencil | pen — cil |
| basket | bas — ket |

> Say the sounds first, then push them together. **c — a — t** becomes **cat**!`,
      estimatedDuration: 10,
      images: [{ caption: 'Making words: c + an = can' }],
      activities: [
        'Read the little words aloud: am, an, as, at.',
        'Say the sounds and push them together: c — a — t makes cat.',
        'Find four words that end with an.',
        'Break down the word mango into two parts.',
        'Write three of your new words in your notebook.',
      ],
    },
    {
      title: '1.5 Fun with Special Letters',
      explanation: md`## Vowels and consonants

The letters in **red** colour are **vowels** and the letters in **blue** colour are **consonants**.

There are only **five vowels**:

> **a  e  i  o  u**

All the other 21 letters are **consonants**. Every word needs at least one vowel — vowels are the letters that make a word sing.

## Activities

1. Look, listen and repeat.
2. Circle the special letter in each word.
3. Write the missing special letter.

## Look and listen

| Word | The vowel in it |
|:-----|:---------------:|
| b**a**ll | a |
| d**o**g | o |
| c**u**p | u |
| **i**ce | i |
| tr**ee** | e |
| **o**nion | o |
| z**e**bra | e |
| **u**mbrella | u |

## Write the missing special letter

| Word | Answer |
|:-----|:------:|
| s \_\_ n | sun |
| c \_\_ t | cat |
| f \_\_ sh | fish |
| \_\_ gg | egg |
| \_\_ wl | owl |

> Five little vowels — **a, e, i, o, u**. Say them every morning!`,
      estimatedDuration: 9,
      images: [{ caption: 'Vowels in red, consonants in blue' }],
      activities: [
        'Say the five vowels aloud: a, e, i, o, u.',
        'Circle the special letter in ball, dog and cup.',
        'Write the missing special letter: s __ n.',
        'Point to one thing near you whose name starts with a vowel.',
      ],
    },
    {
      title: '1.6 The Rainbow',
      explanation: md`## Let us sing

> Rainbow, rainbow,\
> In the sky.\
> Peeping out,\
> As the clouds go by.\
> Red, Orange, Yellow,\
> Green and Blue,\
> There is Indigo\
> and Violet too!

## Activities

1. Listen, sing and discuss.
2. Look and read.
3. Listen and write.
4. Fill in the blanks.
6. Write **a**, **an** or **the** in the proper place.

## The seven colours, in order

1. Red
2. Orange
3. Yellow
4. Green
5. Blue
6. Indigo
7. Violet

## Using a, an and the

We say **an** before a word that begins with a vowel sound, and **a** before the others. We say **the** when everyone knows which one we mean.

| a | an | the |
|:--|:---|:----|
| a train | an igloo | the moon |
| a boat | an egg | the sky |

> There is only one moon and one sky, so we say **the** moon and **the** sky.`,
      estimatedDuration: 9,
      images: [{ caption: 'A rainbow peeping out of the clouds' }],
      activities: [
        'Listen and sing the rainbow song.',
        'Say the seven colours in order.',
        'Point to something red in the room.',
        'Colour a rainbow in your notebook.',
        'Write a, an or the in the proper place.',
      ],
    },
    {
      title: '1.7 Meet my family.',
      explanation: md`## Harsh is visiting Priya's house.

> **Harsh:** Hello Priya!\
> **Priya:** Meet my mother. Meet my father.\
> **Harsh:** Hello Kaki! Hello Kaka!\
> **Priya's parents:** Hello! Nice to meet you, Harsh.\
> **Priya:** Meet my Aaji and Ajoba.\
> **Harsh:** Namaste Aaji and Ajoba!\
> **Aaji and Ajoba:** Namaste Harsh! God bless you.

## Words we use at home

| Word | Who it means |
|:-----|:-------------|
| Aaji | grandmother |
| Ajoba | grandfather |
| Kaka | uncle |
| Kaki | aunt |

## Polite words

We say **Namaste** or **Hello** when we meet someone. We say **Thank you** when someone helps us.

- **What will you say if elders say “Thank you” to you?**\
  You are welcome.
- **What will you say if your friend says “Thank you” to you?**\
  It is my pleasure.

> Kind words cost nothing, but they make everyone happy.`,
      estimatedDuration: 8,
      images: [{ caption: 'Harsh meets Priya’s family' }],
      // This lesson had no activities at all, so the dialogue was a page of text
      // with nothing to do. The steps are drawn from the conversation itself.
      activities: [
        'Read the talk between Harsh and Priya aloud.',
        'Say Namaste the way Harsh greets Aaji and Ajoba.',
        'Tell me who Kaki means in your family.',
        'Smile and say thank you to someone who helps you today.',
        'Act it out with a friend: one is Harsh, one is Priya.',
      ],
    },
    {
      title: '1.8 Let us know each other.',
      explanation: md`## The animals say hello

> Hello, I am Bunny, the rabbit. I hop all over.\
> Hi, I am Lucy, the cat. I love to eat fish.\
> Hey, I am Scooby, the dog. I guard houses.\
> I am Minky, the monkey. I swing on trees.\
> I am Sheru, the tiger. I am the national animal of India.\
> I am Bambi, the deer. I run fast.

## The children say hello

> I am Leena. I live in Nashik. I study in Grade Two.\
> I am Saba. I live in Mumbai. I study in Grade One.\
> I am Sayli. I live in Palghar.\
> I am Mohit. I live in Nagpur.\
> I am Nimish. I live in Pune.

## Activity

Introduce yourself using the following questions.

1. What is your name?
2. Where do you live?
3. Which games do you like to play?

### For the teacher
**Onion Ring activity.** Children stand in two circles, one inside the other, facing a partner. Each pair introduces themselves. The outer ring then moves one step to the right, and everyone meets a new friend.

> Stand tall, look at your friend, and say it clearly: **I am \_\_\_ . I live in \_\_\_ .**`,
      estimatedDuration: 8,
      images: [{ caption: 'Animals introducing themselves' }],
      activities: [
        'Read what each animal says.',
        'Hop like Bunny the rabbit.',
        'Swing your arms like Minky the monkey.',
        'Tell me the name of our national animal.',
        'Introduce yourself: Hello, I am ...',
      ],
    },
    {
      title: '1.9 Everybody has a name.',
      explanation: md`## Let us sing

> Everybody has a name,\
> Some are different, some are same.\
> Some are short, some are long,\
> All are right, none are wrong.\
> I like my name, it is special to me.\
> It is exactly who I want to be!

## Activities

1. Read the names.
2. Listen and sing.
3. Complete the following.

| | |
|:--|:--|
| My name is | \_\_\_ |
| My mother's name is | \_\_\_ |
| My father's name is | \_\_\_ |
| My friend's name is | \_\_\_ |

## Remember
A name always begins with a **capital letter** — Riya, Aarav, Saba, Mohit.

> Every name is right. Every name is special. Your name is **yours**.`,
      estimatedDuration: 7,
      images: [{ caption: 'Name cards with capital letters' }],
      activities: [
        'Listen and sing the name song.',
        'Read the names aloud.',
        'Say your own name clearly and loudly.',
        'Tell me your mother’s name and your father’s name.',
        'Write your name. Start with a capital letter.',
      ],
    },
    {
      title: '1.10 My Daily Routine',
      explanation: md`## My day, from morning to night

Look at the pictures and say what the child is doing. Then tell the class about **your** day.

## Help box

> bath, get up, teeth, hair, school, breakfast, study, uniform, play, park, bed, family

## Fill in the blanks.

I \_\_\_ at 7.00 am. I brush my \_\_\_ . I take a \_\_\_ and comb my \_\_\_ . Then, I have my \_\_\_ . I wear my \_\_\_ . I walk to the \_\_\_ . In school, I \_\_\_ and \_\_\_ . In the evening, I play with my friends in the \_\_\_ . Later I complete my homework and have dinner with my \_\_\_ . I go to \_\_\_ early.

## Words that tell the time of day

| Time | What I do |
|:-----|:----------|
| Morning | get up, brush, bath, breakfast, school |
| Afternoon | lunch, study |
| Evening | play in the park, homework |
| Night | dinner, go to bed |

> A good day starts early and ends early. **Early to bed, early to rise!**`,
      estimatedDuration: 9,
      images: [{ caption: 'A child’s day from morning to night' }],
      activities: [
        'Brush your teeth the way you do each morning.',
        'Say the four parts of the day: morning, afternoon, evening, night.',
        'Fill in the blanks using the help box.',
        'Tell the class about your own day.',
      ],
    },
  ],
  test: {
    title: 'Unit 1: My First Day at School — Quick Test',
    questions: [
      q('In the poem “My First Day”, which grade is the child in?', 'The poem ends with “I am in Grade One! Hip hip hurray!”', '*Grade One', 'Grade Two', 'Grade Three', 'Grade Four'),
      q('In “Clap your hands”, what do we do when the poet says three?', 'The poem says: Stamp your foot when I say three.', 'Clap your hands', 'Nod your head', '*Stamp your foot', 'Turn around'),
      q('How many vowels are there in the English alphabet?', 'The vowels are a, e, i, o and u — five in all.', 'Three', 'Four', '*Five', 'Six'),
      q('Which of these letters is a vowel?', 'E is one of the five vowels. B, K and M are consonants.', 'B', '*E', 'K', 'M'),
      q('Put the sounds together: c — a — t makes', 'Say each sound and push them together to read the word cat.', 'cap', '*cat', 'can', 'car'),
      q('Which one is written correctly?', 'We use an before a vowel sound, so it is an egg.', 'a egg', '*an egg', 'an boat', 'a igloo'),
      q('In “The Rainbow”, which colour comes just after Green?', 'The poem says: Red, Orange, Yellow, Green and Blue.', 'Yellow', '*Blue', 'Indigo', 'Violet'),
      q('What will you say if an elder says “Thank you” to you?', 'The polite answer to an elder is: You are welcome.', 'Hello', '*You are welcome', 'Good bye', 'Please'),
      q('In the lesson, Priya calls her grandmother', 'Aaji means grandmother and Ajoba means grandfather.', '*Aaji', 'Ajoba', 'Kaki', 'Kaka'),
      q('Which of these do we do at night?', 'Dinner and bed come at night; the others happen in the morning.', 'Have breakfast', 'Wear the uniform', '*Go to bed', 'Walk to school'),
    ],
  },
  practice: {
    title: 'Practice: All About My First Day',
    instructions:
      'Sing “My First Day” and “Clap your hands” at home and do all the actions. Then write your name, your mother’s name, your father’s name and your friend’s name in your notebook, each beginning with a capital letter. Finally, draw a rainbow and colour it in the right order — red, orange, yellow, green, blue, indigo, violet — and tell your family one thing you do every morning.',
  },
};

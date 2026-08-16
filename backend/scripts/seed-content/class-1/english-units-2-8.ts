import { md, q, type SeedChapter } from '../types.js';

/**
 * Class 1 English, Units 2–8 (Balbharati style).
 *
 * Each unit keeps the same shape so the app's chapter screen feels predictable
 * to a six-year-old and to whoever is sitting beside them:
 * - one **poem / story** topic to read aloud,
 * - one **vocabulary** topic that names the things in the theme,
 * - one **language-skill** topic (a different skill every unit: doing words,
 *   describing words, naming words, asking words, one/many, position words,
 *   rhyming words).
 *
 * Authoring notes (see `../types.ts` for the rules):
 * - The app turns every `## ` heading into a new page, so a topic reads as a
 *   short run of pages rather than one wall of text. Keep two to four pages per
 *   topic and no page much past 600 characters. `### ` does NOT split, so use it
 *   for anything that should share a page with the block above it.
 * - Every topic carries four or five `activities`. Each string must open with
 *   one of the app's known verbs (Listen, Sing, Say, Tell, Act, Read, Look,
 *   Find, Circle, Trace, Write, Fill, Complete, Draw, Colour, Point, Touch,
 *   Count, Match, Sort, Group, Clap, Jump, Brush, Stand, Smile, …) because the
 *   verb is what picks the picture beside the step.
 * - Explanations use the `md` tag (String.raw). Never write a backtick or the
 *   two-character sequence `${` inside one.
 * - markdown-it runs with `breaks: false`, so verse lines end with a single
 *   trailing backslash (CommonMark hard break) and sit inside a blockquote.
 * - Blanks are written with escaped underscores so markdown does not read them
 *   as emphasis.
 * - No LaTeX anywhere — this is Class 1 English.
 * - Poems are original verse or traditional public-domain nursery rhymes;
 *   the stories are Aesop/Panchatantra folk tales retold in plain words.
 */
export const englishUnits2To8: SeedChapter[] = [
  // ---------------------------------------------------------------------------
  // Unit 2 — my body, my senses, and doing words (verbs).
  // ---------------------------------------------------------------------------
  {
    title: 'Unit 2: All About Me',
    description: 'Name the parts of your body, meet your five senses, and learn the doing words that tell what you can do.',
    topics: [
      {
        title: '2.1 Ten Little Fingers',
        explanation: md`## Ten Little Fingers

Look at your hand. Count your fingers. One, two, three, four, five!

Now count the other hand. Five more. Ten in all!

## Say it aloud

Do the actions as you say this rhyme.

> Ten little fingers, ten little toes,\
> Two little ears and one little nose.\
> Two bright eyes and one wide smile,\
> This is me, and I like my style.

## Words to learn

- **fingers** — I count on my fingers.
- **toes** — My toes are on my feet.
- **ears** — I hear with my ears.
- **nose** — I smell with my nose.
- **eyes** — I see with my eyes.
- **hair** — My hair is black and soft.

## Try this

Point to each part as you name it. Riya points to her nose. Aarav points to his toes. Now go faster!

> **Remember:** You have two eyes, two ears, two hands and one nose.`,
        estimatedDuration: 8,
        // Four beats, four pages: count the fingers, say the rhyme, learn the
        // words, then play the pointing game. Every step names a body part the
        // rhyme itself uses.
        activities: [
          'Count your ten fingers out loud.',
          'Say the rhyme and do the actions.',
          'Point to your nose, then to your toes.',
          'Touch your two ears, then your one nose.',
          'Draw your hand and count the fingers in the picture.',
        ],
      },
      {
        title: '2.2 My Five Senses',
        explanation: md`## My Five Senses

I have five senses. They tell me about the world around me.

| Sense | Body part | What I do |
| --- | --- | --- |
| See | eyes | I see a red ball. |
| Hear | ears | I hear the school bell. |
| Smell | nose | I smell hot poha. |
| Taste | tongue | I taste a sweet mango. |
| Touch | hands | I touch soft cotton. |

## Sense words

- Sweet like a **mango**.
- Sour like a **lemon**.
- Soft like **cotton**.
- Hard like a **stone**.
- Loud like a **drum**.

## Fill in the blank

1. I see with my \_\_\_.
2. I hear with my \_\_\_.
3. I taste with my \_\_\_.

Say your answers aloud to a friend. Then close your eyes for one minute. Which sense is helping you now?`,
        estimatedDuration: 7,
        images: [
          { caption: 'A child pointing to eyes, ears, nose, tongue and hands — the five senses.' },
          { caption: 'A mango for sweet, a lemon for sour and a piece of cotton for soft.' },
        ],
        activities: [
          'Point to your eyes, ears, nose, tongue and hands.',
          'Say the five senses: see, hear, smell, taste, touch.',
          'Touch something soft and something hard.',
          'Fill in the blank: I taste with my ___.',
          'Tell a friend one sound you can hear right now.',
        ],
      },
      {
        title: '2.3 Doing Words',
        explanation: md`## Doing Words

Some words tell us what we **do**. We call them doing words.

Run. Jump. Clap. Sing. Eat. Sleep. Read. Draw.

## Doing words in sentences

- Riya **runs** in the park.
- Aarav **claps** his hands.
- Saba **sings** a song.
- Mohit **eats** a banana.
- Aaji **reads** a big book.

The dark word in each line is the doing word. It tells us what the person does.

## Find the doing word

1. I **hop** on one leg.
2. The baby **sleeps**.
3. We **write** in our notebooks.

## Your turn

Pick a doing word. Do not say it — act it out! Can your friend guess? Doing words are fun, because you can show them.`,
        estimatedDuration: 6,
        // A grammar lesson a child can only learn by doing: each step is one of
        // the doing words already listed in the topic.
        activities: [
          'Run in place when I say the word run.',
          'Jump three times and say: I jump.',
          'Clap your hands the way Aarav does.',
          'Circle the doing word: The baby sleeps.',
          'Act out a doing word and let your friend guess it.',
        ],
      },
    ],
    test: {
      title: 'Unit 2: All About Me — Quick Test',
      questions: [
        q(
          'Which body part do you use to smell?',
          'We smell with our nose.',
          'Ears',
          '*Nose',
          'Eyes',
          'Hands',
        ),
        q(
          'How many fingers do you have on both hands together?',
          'Five fingers on each hand make ten in all.',
          'Five',
          'Eight',
          '*Ten',
          'Twelve',
        ),
        q(
          'Which one of these is a doing word?',
          'Jump tells us what a person does, so it is a doing word.',
          'Nose',
          '*Jump',
          'Soft',
          'Table',
        ),
        q(
          'Riya tastes a sweet mango. Which sense is she using?',
          'We taste food with our tongue.',
          'Hearing',
          'Seeing',
          '*Taste',
          'Touch',
        ),
      ],
    },
    practice: {
      title: 'Draw Me and My Senses',
      instructions:
        'Draw a big picture of yourself in your notebook and label your eyes, ears, nose, hands and feet. Beside the picture, write one thing you like to see, one you like to hear and one you like to taste. Then act out three doing words for your family and let them guess each one.',
    },
  },

  // ---------------------------------------------------------------------------
  // Unit 3 — colours, shapes, sizes, and describing words (adjectives).
  // ---------------------------------------------------------------------------
  {
    title: 'Unit 3: Colours, Shapes and Sizes',
    description: 'Name the colours you see, find shapes in everyday things, and use describing words like big, small, long and short.',
    topics: [
      {
        title: '3.1 A Song of Colours',
        explanation: md`## A Song of Colours

The world is full of colours. Look around and find them!

> Red is the rose in Aaji's pot,\
> Yellow is the sun so hot.\
> Green is the leaf upon the tree,\
> Blue is the sky above me.

> White is the moon that shines at night,\
> Black is the crow on the wall below.\
> Orange is the mango, sweet and bright,\
> These are the colours that I know.

## Colour words

- **red** — a rose, a tomato, a bindi
- **yellow** — the sun, a banana, haldi
- **green** — a leaf, a parrot, a chilli
- **blue** — the sky, the sea
- **white** — milk, chalk, a cloud
- **black** — a crow, my hair
- **brown** — mud, a chapati
- **orange** — a mango, a marigold

## Say it

Riya has a **red** bag. Aarav has a **blue** bag. What colour is your bag? Say the sentence aloud: "My bag is \_\_\_ ."`,
        estimatedDuration: 8,
        // The two verses stay on one page: they are one song, and together they
        // are still well under the page limit. The word list and the sentence
        // practice become their own pages.
        activities: [
          'Sing the colour song with your friends.',
          'Find one red thing and one green thing in the room.',
          'Point to something blue near you.',
          'Colour a leaf green and the sun yellow.',
          'Say the sentence: My bag is ...',
        ],
      },
      {
        title: '3.2 Shapes All Around Me',
        explanation: md`## Shapes All Around Me

Every thing has a shape. Let us learn four shapes.

| Shape | It looks like |
| --- | --- |
| Circle | a chapati, a coin, a wheel |
| Square | a window, a hanky, a biscuit |
| Triangle | a samosa, a slice of watermelon, a roof |
| Rectangle | a door, a book, a ten rupee note |

## What to remember

- A **circle** is round. It has no corners.
- A **square** has four sides. All four sides are the same.
- A **triangle** has three sides and three corners.
- A **rectangle** has four sides. Two sides are long and two sides are short.

## Look and find

Look around your room. Find one circle. Find one square. Saba found a circle — the clock on the wall! What did you find?`,
        estimatedDuration: 7,
        images: [
          { caption: 'A circle, a square, a triangle and a rectangle drawn beside a coin, a hanky, a samosa and a door.' },
        ],
        activities: [
          'Draw a circle, a square, a triangle and a rectangle.',
          'Count the sides of a triangle.',
          'Trace the shape of a door with your finger.',
          'Find one round thing in your room.',
          'Match a samosa, a coin and a hanky to their shapes.',
        ],
      },
      {
        title: '3.3 Describing Words',
        explanation: md`## Describing Words

Some words tell us **how** a thing looks or feels. They are called describing words.

## Big and small

- The elephant is **big**. The ant is **small**.
- A bus is **big**. A cycle is **small**.

### Long and short

- A snake is **long**. A pencil stub is **short**.
- Saba has **long** hair. Mohit has **short** hair.

## More describing words

| Word | Word that means the opposite |
| --- | --- |
| tall | short |
| hot | cold |
| soft | hard |
| new | old |

Colour words are describing words too. A **red** ball. A **green** leaf. A **big red** ball!

## Fill in the blank

1. The elephant is \_\_\_ .
2. Tea is \_\_\_ and ice is \_\_\_ .`,
        estimatedDuration: 6,
        // "Long and short" stays a level-3 heading so it shares a page with
        // "Big and small" — the two pairs are one idea, and splitting them would
        // leave two very thin pages.
        activities: [
          'Say which is big and which is small: an elephant or an ant.',
          'Find one long thing and one short thing near you.',
          'Touch something hot and something cold.',
          'Draw a tall tree beside a short plant.',
          'Fill in the blank: Tea is ___ and ice is ___.',
        ],
      },
    ],
    test: {
      title: 'Unit 3: Colours, Shapes and Sizes — Quick Test',
      questions: [
        q(
          'Which shape is round and has no corners?',
          'A circle is round all the way, so it has no corners.',
          'Square',
          'Triangle',
          '*Circle',
          'Rectangle',
        ),
        q(
          'What colour is a leaf on a tree?',
          'Leaves on a tree are green.',
          'Blue',
          '*Green',
          'Black',
          'White',
        ),
        q(
          'Which one of these is a describing word?',
          'Small tells us how a thing looks, so it is a describing word.',
          'Run',
          'Mango',
          '*Small',
          'Sing',
        ),
        q(
          'A samosa looks most like which shape?',
          'A samosa has three sides and three corners, like a triangle.',
          'Circle',
          'Square',
          '*Triangle',
          'Rectangle',
        ),
      ],
    },
    practice: {
      title: 'Colour and Shape Hunt',
      instructions:
        'Walk around your home and find one red thing, one green thing and one blue thing, then draw all three in your notebook. Next to each drawing, write its shape — circle, square, triangle or rectangle. Finish by telling someone at home which thing is the biggest and which is the smallest.',
    },
  },

  // ---------------------------------------------------------------------------
  // Unit 4 — animals, birds, their sounds, and naming words (nouns).
  // ---------------------------------------------------------------------------
  {
    title: 'Unit 4: Animals and Birds',
    description: 'Meet pets, farm animals, wild animals and birds, learn the sounds they make, and find naming words in sentences.',
    topics: [
      {
        title: '4.1 The Animals Sing',
        explanation: md`## The Animals Sing

Animals cannot talk like us. They make sounds. Let us sing them!

> A cow in the field says moo, moo, moo,\
> A dog at the gate says bow, bow, bow.\
> A cat on the mat says meow, meow, meow,\
> A crow on the tree says caw, caw, caw.

> A hen in the yard says cluck, cluck, cluck,\
> A duck in the pond says quack, quack, quack.\
> A goat by the wall says maa, maa, maa,\
> And the lion in the jungle says ROAR!

## Who says what?

| Animal | Sound |
| --- | --- |
| cow | moo |
| dog | bow bow |
| cat | meow |
| crow | caw |
| hen | cluck |
| duck | quack |
| lion | roar |
| elephant | trumpet |

## Let us play

Make the sounds with your friends. One child makes a sound, the others guess the animal.`,
        estimatedDuration: 7,
        // "Let us play" is a new heading, inserted only to lift the guessing game
        // off the end of the sound table and give it a page of its own.
        activities: [
          'Sing the animal song and make each sound.',
          'Say moo like the cow and caw like the crow.',
          'Match the animal to its sound: duck, hen, lion.',
          'Act like a lion and give one big roar.',
          'Tell me which animal says quack.',
        ],
      },
      {
        title: '4.2 Pets, Wild Animals and Birds',
        explanation: md`## Pets, Wild Animals and Birds

### Pets

Pets live with us at home. We feed them and care for them.

dog, cat, rabbit, fish, parrot

Riya has a small brown dog. She gives him food and water every day.

## Farm animals

Farm animals live near a village. They help the farmer.

cow, buffalo, goat, hen, horse

The cow gives us milk. The hen gives us eggs.

## Wild animals

Wild animals live in the jungle. We see them in a zoo.

lion, tiger, elephant, monkey, deer, bear

The lion is the king of the jungle. The tiger is our national animal.

## Birds

Birds have two wings, two legs and a beak. Most birds can fly. They build nests.

crow, sparrow, pigeon, peacock, parrot, koel

The peacock is our national bird. It dances when the rain comes.

> **Be kind:** Keep a bowl of water outside in summer. Birds get thirsty too.`,
        estimatedDuration: 9,
        images: [
          { caption: 'Pets at home — a dog, a cat and a parrot.' },
          { caption: 'Wild animals in the jungle — a lion, an elephant and a monkey.' },
        ],
        // "Pets" stays at level 3 so it shares the opening page with the topic
        // title; the other three groups each get a page, one group at a time.
        activities: [
          'Tell me the name of one pet you know.',
          'Group these animals: cow, lion, dog, tiger.',
          'Say the name of our national animal and our national bird.',
          'Draw a bird with two wings, two legs and a beak.',
          'Look outside and find one bird.',
        ],
      },
      {
        title: '4.3 Naming Words',
        explanation: md`## Naming Words

Every person, animal, place and thing has a name. These names are called **naming words**.

| Kind | Naming words |
| --- | --- |
| People | Riya, Aarav, Aaji, teacher |
| Animals | cow, dog, tiger, crow |
| Places | school, park, market, home |
| Things | ball, book, spoon, bag |

## Naming words in sentences

- **Saba** has a **cat**.
- The **cow** is in the **field**.
- My **bag** is on the **bench**.

## Naming words and doing words

Look at this sentence: The dog runs.

- *dog* is the naming word. It tells us **who**.
- *runs* is the doing word. It tells us **what he does**.

## Find the naming word

1. The peacock dances.
2. Mohit reads a book.
3. The bird sits on the tree.`,
        estimatedDuration: 6,
        activities: [
          'Find the naming word: The peacock dances.',
          'Say three naming words for things in your bag.',
          'Circle the naming word: Mohit reads a book.',
          'Sort these into people and animals: Aaji, cow, teacher, crow.',
          'Write the name of your school.',
        ],
      },
    ],
    test: {
      title: 'Unit 4: Animals and Birds — Quick Test',
      questions: [
        q(
          'Which animal says moo?',
          'The cow says moo.',
          'Dog',
          'Cat',
          '*Cow',
          'Duck',
        ),
        q(
          'Which one of these is a wild animal?',
          'The tiger lives in the jungle, so it is a wild animal.',
          'Dog',
          'Hen',
          '*Tiger',
          'Rabbit',
        ),
        q(
          'Which bird is our national bird?',
          'The peacock is our national bird and it dances when the rain comes.',
          'Crow',
          '*Peacock',
          'Pigeon',
          'Sparrow',
        ),
        q(
          'Which one of these is a naming word?',
          'Book is the name of a thing, so it is a naming word.',
          '*Book',
          'Jump',
          'Sing',
          'Run',
        ),
      ],
    },
    practice: {
      title: 'My Favourite Animal',
      instructions:
        'Draw your favourite animal in your notebook and write its name below the picture. Write the sound it makes and whether it is a pet, a farm animal or a wild animal. Then ask someone at home which animal they liked best when they were your age, and tell them about yours.',
    },
  },

  // ---------------------------------------------------------------------------
  // Unit 5 — food, health habits, and asking words (question words).
  // ---------------------------------------------------------------------------
  {
    title: 'Unit 5: Good Food, Good Habits',
    description: 'Name fruits and vegetables, learn about your three meals and clean habits, and ask questions in a polite way.',
    topics: [
      {
        title: '5.1 Wash Your Hands',
        explanation: md`## Wash Your Hands

Before you eat, wash your hands. Germs are tiny. We cannot see them, but soap and water wash them away.

> Wash your hands before you eat,\
> Rub them well and keep them neat.\
> Water, soap and one, two, three,\
> Clean hands smiling back at me.

## My good habits

1. I wash my hands before and after I eat.
2. I brush my teeth two times a day — in the morning and at night.
3. I have a bath every day.
4. I cut my nails and keep them clean.
5. I drink lots of water.
6. I sleep early and wake up early.

## Say it aloud

I am clean. I am healthy. I am happy.

> **Did you know?** Rub your hands with soap while you count slowly to twenty. That is how long good washing takes.`,
        estimatedDuration: 7,
        // There is no "Wash" verb in the picture set, so the hand-washing step
        // is framed as the counting the lesson itself asks for.
        activities: [
          'Say the rhyme and rub your hands as you say it.',
          'Count slowly to twenty while you wash your hands with soap.',
          'Brush your teeth the way you do at night.',
          'Read the six good habits aloud.',
          'Draw yourself washing your hands at the tap.',
        ],
      },
      {
        title: '5.2 Good Food on My Plate',
        explanation: md`## Good Food on My Plate

Good food makes us strong. Let us name what we eat.

### Fruits

mango, banana, apple, guava, orange, grapes, papaya

The mango is the king of fruits. It is sweet and yellow. Aarav buys two bananas for ten rupees.

## Vegetables

potato, tomato, brinjal, lady finger, spinach, carrot, onion

Green vegetables make our body strong. Spinach is very good for us.

## My three meals

| Meal | When we eat it | What we may eat |
| --- | --- | --- |
| Breakfast | in the morning | poha, idli and milk |
| Lunch | in the afternoon | rice, dal and roti |
| Dinner | at night | chapati and sabzi |

## Sometimes food

Sweets and chips taste nice, but we eat them only sometimes. Fruit is a better snack every day.

### Fill in the blank

1. We eat breakfast in the \_\_\_ .
2. The mango is the king of \_\_\_ .`,
        estimatedDuration: 8,
        images: [
          { caption: 'A thali with roti, dal, rice and vegetables, with a bowl of fruit beside it.' },
        ],
        // "Fruits" and the two blanks stay at level 3: the fruits share the
        // opening page with the topic title, and the blanks are the check at the
        // foot of the "sometimes food" page rather than a page on their own.
        activities: [
          'Say the names of three fruits you like.',
          'Sort these into fruits and vegetables: mango, potato, guava, carrot.',
          'Draw your favourite vegetable and colour it.',
          'Count how many things are on your plate at lunch.',
          'Fill in the blank: We eat breakfast in the ___.',
        ],
      },
      {
        title: '5.3 Asking Words',
        explanation: md`## Asking Words

When we want to know something, we ask a question. A question ends with a **question mark** — this sign: ?

| Asking word | We ask about | Example |
| --- | --- | --- |
| What | a thing | What is in your tiffin? |
| Who | a person | Who cooked the food? |
| Where | a place | Where is my plate? |
| When | a time | When do we eat lunch? |

## Ask and answer

- **What** is in your tiffin? — Two chapatis and a banana.
- **Who** cooked the food? — My Aaji cooked it.
- **Where** is my plate? — It is on the table.
- **When** do we eat lunch? — At one o'clock.

## Polite words

Good words make everyone happy.

- Say **please** when you ask. "Please pass the water."
- Say **thank you** when you get something. "Thank you, Aaji."
- Say **sorry** when you make a mistake.
- Say **excuse me** when you want to go past someone.

## Your turn

Ask a friend three questions about food. Begin each one with an asking word.`,
        estimatedDuration: 7,
        // "Ask" is not one of the picture verbs, so the questioning steps are
        // phrased as saying and writing the question instead.
        activities: [
          'Read the four asking words aloud: what, who, where, when.',
          'Say a question that begins with What.',
          'Match each asking word to a thing, a person, a place or a time.',
          'Smile and say please when you want the water.',
          'Write a question mark at the end of your question.',
        ],
      },
    ],
    test: {
      title: 'Unit 5: Good Food, Good Habits — Quick Test',
      questions: [
        q(
          'Which meal do we eat in the morning?',
          'The meal we eat in the morning is called breakfast.',
          '*Breakfast',
          'Lunch',
          'Dinner',
          'Snack',
        ),
        q(
          'Which one of these is a vegetable?',
          'A carrot grows in the ground and is a vegetable.',
          'Mango',
          '*Carrot',
          'Guava',
          'Grapes',
        ),
        q(
          'What should you always do before you eat?',
          'Washing hands with soap and water washes the germs away.',
          'Watch television',
          'Run outside',
          '*Wash your hands',
          'Sleep for a while',
        ),
        q(
          'Which asking word do we use for a person?',
          'Who asks about a person, as in Who cooked the food?',
          'What',
          'Where',
          'When',
          '*Who',
        ),
      ],
    },
    practice: {
      title: 'My Tiffin Chart',
      instructions:
        'In your notebook, draw your tiffin box and the food you brought to school today, then write the name of each item. Draw one fruit and one vegetable beside it and colour them. Ask someone at home what they ate for breakfast, and say thank you when they answer.',
    },
  },

  // ---------------------------------------------------------------------------
  // Unit 6 — number words, days, months, and one/many (plurals with -s).
  // ---------------------------------------------------------------------------
  {
    title: 'Unit 6: Numbers, Days and Months',
    description: 'Say the number words from one to twenty, learn the days of the week and the months of the year, and change one thing into many.',
    topics: [
      {
        title: '6.1 One, Two, Buckle My Shoe',
        explanation: md`## One, Two, Buckle My Shoe

Here is an old counting rhyme. Clap as you say it.

> One, two, buckle my shoe,\
> Three, four, knock at the door,\
> Five, six, pick up sticks,\
> Seven, eight, lay them straight,\
> Nine, ten, a big fat hen.

## Number words: one to ten

| Number | Word |
| --- | --- |
| 1 | one |
| 2 | two |
| 3 | three |
| 4 | four |
| 5 | five |
| 6 | six |
| 7 | seven |
| 8 | eight |
| 9 | nine |
| 10 | ten |

## Number words: eleven to twenty

| Number | Word |
| --- | --- |
| 11 | eleven |
| 12 | twelve |
| 13 | thirteen |
| 14 | fourteen |
| 15 | fifteen |
| 16 | sixteen |
| 17 | seventeen |
| 18 | eighteen |
| 19 | nineteen |
| 20 | twenty |

## Use the words

- Riya has **three** pencils.
- There are **five** mangoes in the basket.
- Aarav is **six** years old.`,
        estimatedDuration: 8,
        activities: [
          'Clap as you say the counting rhyme.',
          'Count from one to twenty out loud.',
          'Say the number word for 7 and for 12.',
          'Find five things in the room and count them.',
          'Write the number words one to five in your notebook.',
        ],
      },
      {
        title: '6.2 Days and Months',
        explanation: md`## Days and Months

### Seven days make one week

1. Monday
2. Tuesday
3. Wednesday
4. Thursday
5. Friday
6. Saturday
7. Sunday

We go to school from Monday to Saturday. Sunday is a holiday.

- Today is Monday.
- Tomorrow is Tuesday.
- Yesterday was Sunday.

## Twelve months make one year

January, February, March, April, May, June, July, August, September, October, November, December.

- The hot summer comes in April and May.
- The monsoon rain comes in June and July.
- Diwali comes in October or November.

## My birthday

Riya says, "My birthday is in March." Aarav says, "My birthday is in August."

When is your birthday? Say it like this: "My birthday is in \_\_\_ ."`,
        estimatedDuration: 7,
        images: [
          { caption: 'A calendar page showing the seven days of the week with a birthday marked by a star.' },
        ],
        // The days list stays with the topic title on page one: seven short
        // lines and the today/tomorrow sentences are a single small beat.
        activities: [
          'Say the seven days of the week in order.',
          'Tell me which day is a holiday.',
          'Count the twelve months on your fingers.',
          'Complete the sentence: My birthday is in ...',
          'Write the month of your birthday.',
        ],
      },
      {
        title: '6.3 One and Many',
        explanation: md`## One and Many

One book. Many books.

When we talk about more than one thing, we add the letter **s** at the end of the naming word.

| One | Many |
| --- | --- |
| cat | cats |
| bag | bags |
| pen | pens |
| star | stars |
| bird | birds |
| apple | apples |

## In sentences

- I have one **pencil**. Saba has five **pencils**.
- One **cow** is in the field. Three **cows** are in the field.
- I can see one **star**. I can see many **stars**.

## Fill in the blank

1. One ball, two \_\_\_ .
2. One flower, six \_\_\_ .
3. One boy, ten \_\_\_ .

> **A little secret:** Not every word takes an s. One man becomes many men. One child becomes many children. We will learn more of these later.`,
        estimatedDuration: 6,
        activities: [
          'Say the many word for cat, bag and pen.',
          'Count the pencils on your desk and say one pencil or many pencils.',
          'Find two things in the room and say their many word.',
          'Fill in the blank: One ball, two ___.',
          'Write the many word for star.',
        ],
      },
    ],
    test: {
      title: 'Unit 6: Numbers, Days and Months — Quick Test',
      questions: [
        q(
          'How many days are there in one week?',
          'A week has seven days, from Monday to Sunday.',
          'Five',
          'Six',
          '*Seven',
          'Ten',
        ),
        q(
          'Which day comes just after Monday?',
          'Tuesday comes right after Monday.',
          'Sunday',
          '*Tuesday',
          'Friday',
          'Wednesday',
        ),
        q(
          'What is the many word for star?',
          'We add s to star to make stars.',
          'Star',
          'Starr',
          '*Stars',
          'Staring',
        ),
        q(
          'How many months are there in one year?',
          'A year has twelve months, from January to December.',
          'Seven',
          'Ten',
          '*Twelve',
          'Twenty',
        ),
      ],
    },
    practice: {
      title: 'My Week Chart',
      instructions:
        'Make a chart in your notebook with the seven days of the week written one below the other. Beside each day, draw one thing you do on that day, such as school, play or a bath. Then count the people in your house and write the number word for them, like four or five.',
    },
  },

  // ---------------------------------------------------------------------------
  // Unit 7 — weather, sky, plants, and position words (prepositions).
  // ---------------------------------------------------------------------------
  {
    title: 'Unit 7: The World Around Me',
    description: 'Talk about weather and seasons, look at the sun, moon and stars, name trees and flowers, and use words that tell where a thing is.',
    topics: [
      {
        title: '7.1 Rain, Rain, Go Away',
        explanation: md`## Rain, Rain, Go Away

Here is an old rhyme for a rainy day.

> Rain, rain, go away,\
> Come again another day.\
> Little Aarav wants to play,\
> Rain, rain, go away.

## Weather words

- **sunny** — The sun is bright. We wear a cap.
- **rainy** — It is raining. We take an umbrella.
- **cloudy** — Grey clouds cover the sky.
- **windy** — The wind blows. Kites fly high.
- **hot** — We drink cool water.
- **cold** — We wear a sweater.

## Three seasons

| Season | Months | What we do |
| --- | --- | --- |
| Summer | March to June | We drink lemon water and eat mangoes. |
| Monsoon | June to September | We use an umbrella and a raincoat. |
| Winter | November to February | We wear a sweater and a cap. |

## Talk about it

Look outside your window. Is it sunny, rainy, cloudy or windy today? Say one sentence: "Today it is \_\_\_ ."`,
        estimatedDuration: 8,
        activities: [
          'Say the rain rhyme out loud.',
          'Look out of the window and name the weather today.',
          'Point to something that keeps you dry in the rain.',
          'Match the season to the clothes: summer, monsoon, winter.',
          'Draw the sun, a cloud and rain.',
        ],
      },
      {
        title: '7.2 The Sky and the Garden',
        explanation: md`## The Sky and the Garden

### Up in the sky

The **sun** comes up in the morning. It gives us light and heat. It goes down in the evening.

The **moon** shines at night. Some nights it is a big round ball. Some nights it is a thin curve.

The **stars** are tiny lights far, far away.

> Twinkle, twinkle, little star,\
> How I wonder what you are.

## In the garden

A tree has **roots**, a **trunk**, **branches** and **leaves**. The roots stay under the ground.

Trees near us: mango tree, neem tree, banyan tree, coconut tree.

Trees give us shade, fruit, wood and clean air. We must not break their branches.

## Flowers

Flowers near us: rose, marigold, jasmine, lotus.

The **lotus** is our national flower. It grows in water.

> **Be kind:** Water a plant today. A plant is alive, just like you.`,
        estimatedDuration: 9,
        images: [
          { caption: 'The sun rising over a village, and the moon with stars in the night sky.' },
          { caption: 'A mango tree with its roots under the ground, its trunk, branches and leaves.' },
        ],
        // "Flowers" is a new heading: the garden page carried the tree and the
        // flowers together, which was the one page over length in this unit.
        activities: [
          'Look at the moon tonight and tell me its shape.',
          'Sing Twinkle, twinkle, little star.',
          'Draw a tree with roots, a trunk, branches and leaves.',
          'Point to the roots in your drawing.',
          'Say the name of our national flower.',
        ],
      },
      {
        title: '7.3 Where Is It?',
        explanation: md`## Where Is It?

Some words tell us **where** a thing is. They are called position words.

| Position word | Example |
| --- | --- |
| in | The pencil is **in** the box. |
| on | The cat is **on** the mat. |
| under | The ball is **under** the chair. |
| near | The tree is **near** the gate. |
| above | The bird is **above** the roof. |
| behind | Mohit hides **behind** the door. |
| between | Riya sits **between** Saba and Mohit. |

## Look at the picture in your mind

A mango tree stands **near** the house. A crow sits **on** a branch. A dog sleeps **under** the tree. A nest is **in** the branches. The sun is **above** everything.

## Your turn

Put your pencil **on** your book. Now put it **under** your book. Now hold it **near** your nose. Say each sentence aloud as you do it.`,
        estimatedDuration: 6,
        activities: [
          'Point to something under your chair.',
          'Say where your bag is: on, in or under.',
          'Find something behind you and name it.',
          'Stand between two friends and say: I am between them.',
          'Draw a cat on a mat and a ball under a chair.',
        ],
      },
    ],
    test: {
      title: 'Unit 7: The World Around Me — Quick Test',
      questions: [
        q(
          'Which season brings a lot of rain?',
          'The monsoon is the rainy season, from June to September.',
          'Summer',
          '*Monsoon',
          'Winter',
          'Spring',
        ),
        q(
          'What do we see in the sky at night?',
          'The moon and the stars shine in the night sky.',
          'The sun',
          '*The moon and the stars',
          'A rainbow',
          'A kite',
        ),
        q(
          'The ball is under the chair. Which word tells us where the ball is?',
          'Under is the position word, and it tells us where the ball is.',
          'Ball',
          'Chair',
          '*Under',
          'The',
        ),
        q(
          'Which part of a tree stays under the ground?',
          'The roots of a tree stay under the ground.',
          'Leaves',
          'Branches',
          '*Roots',
          'Flowers',
        ),
      ],
    },
    practice: {
      title: 'My Weather Diary',
      instructions:
        'For three days, draw the weather in your notebook — a sun, a cloud or rain — and write one word under each drawing. On the last page, draw a tree and label its roots, trunk, branches and leaves. Then ask someone at home which season they like best and why.',
    },
  },

  // ---------------------------------------------------------------------------
  // Unit 8 — two folk tales retold, plus rhyming words and retelling.
  // ---------------------------------------------------------------------------
  {
    title: 'Unit 8: Story Time',
    description: 'Read two old stories about a clever crow and a kind dove, play with rhyming words, and learn to tell a story in your own words.',
    topics: [
      {
        title: '8.1 The Thirsty Crow',
        explanation: md`## The Thirsty Crow

It was a hot summer day. A crow was very thirsty. He flew here and there. He looked for water everywhere.

At last he saw a pot. There was a little water in it. The crow was happy!

## The pot is deep

But the pot was deep. The water was far down. The crow put his beak in. He could not reach the water. He tried again. He still could not reach it. Now he was sad.

Then the crow saw some small stones near the pot. He had an idea!

## Plop, plop, plop

He picked up one stone. He dropped it in the pot. Plop! He picked up another stone. Plop! Then another. Plop, plop, plop!

Slowly the water came up. Up and up it came, near the top of the pot.

Now the crow could drink. He drank the cool water. Then he flew away, happy.

> **The lesson:** Do not give up. Think, and you will find a way.

## New words

thirsty, pot, deep, stone, idea, slowly

### Think about it

1. Why was the crow sad at first?
2. What did the crow put in the pot?
3. Was the crow clever? Why do you think so?`,
        estimatedDuration: 9,
        images: [
          { caption: 'A crow dropping small stones into a clay pot so the water rises to the top.' },
        ],
        // The story ran to about 730 characters with no heading inside it, so it
        // is cut at the two turns the tale already has — the problem, then the
        // idea. Both new headings are the story's own words.
        activities: [
          'Read the story of the thirsty crow aloud.',
          'Count the stones as you say plop, plop, plop.',
          'Act out the crow dropping a stone into the pot.',
          'Draw the crow and the pot with the stones inside.',
          'Tell the story again in your own words.',
        ],
      },
      {
        title: '8.2 The Ant and the Dove',
        explanation: md`## The Ant and the Dove

One morning a little ant went to the river. She wanted a drink of water.

The ant walked on a wet stone. Her foot slipped. Splash! She fell into the water.

"Help! Help!" cried the little ant. The water pulled her along.

## The dove helps the ant

A dove was sitting on a tree near the river. She heard the tiny cry. She looked down and saw the ant.

The dove picked a leaf from the tree. She dropped it into the water. The leaf floated near the ant.

The ant climbed on to the leaf. The leaf carried her to the bank. The ant was safe!

"Thank you, dove," said the ant. "You saved my life."

## The ant helps the dove

Some days later, a man came to the river with a big net. He saw the dove on the tree. He opened his net quietly.

The little ant saw him. She ran fast and bit his foot.

"Ouch!" cried the man. The dove heard the noise. She flew away, high and safe.

> **The lesson:** A good deed is never wasted. Help others, and they will help you.

### New words

river, slipped, floated, leaf, bank, safe`,
        estimatedDuration: 9,
        // Same treatment as the crow: three pages on the story's own turns —
        // the ant falls in, the dove helps, the ant repays. The new words stay
        // at level 3 so they close the last page instead of opening a fourth.
        activities: [
          'Read the story of the ant and the dove aloud.',
          'Act out the ant slipping into the water.',
          'Say thank you the way the ant said it to the dove.',
          'Tell what the ant did when the man came with his net.',
          'Draw the ant sitting on the leaf in the river.',
        ],
      },
      {
        title: '8.3 Rhyming Words and Retelling',
        explanation: md`## Rhyming Words

Words that end with the same sound are called **rhyming words**. They sound alike.

| Word | Rhyming words |
| --- | --- |
| cat | hat, mat, bat, rat |
| sun | fun, run, bun |
| tree | bee, see, me |
| day | play, say, way |
| pot | hot, dot, cot |

## A little rhyme

> A fat cat sat upon a mat,\
> He wore a hat and that was that!

Say it fast. Say it slow. Can you hear cat, sat, mat, hat and that?

## Find the rhyme

1. Which word rhymes with **star** — car or cup?
2. Which word rhymes with **ball** — bell or tall?

## Telling a Story Again

When you tell a story again, remember three things.

1. **Who** is in the story?
2. **What** happened first?
3. **What** happened at the end?

Try it with The Thirsty Crow. Begin like this: "One hot day, a crow was very thirsty..."

Use your voice. Speak softly for the little ant. Speak loudly for the man who cried "Ouch!"`,
        estimatedDuration: 7,
        // This topic already had two pages, from its two level-2 headings. The
        // rhyme and the rhyme quiz are now pages too, so the retelling half is
        // not buried under the word work.
        activities: [
          'Say three words that rhyme with cat.',
          'Read the little rhyme fast, then slow.',
          'Circle the word that rhymes with star: car or cup.',
          'Write two words that rhyme with sun.',
          'Tell The Thirsty Crow story in your own words.',
        ],
      },
    ],
    test: {
      title: 'Unit 8: Story Time — Quick Test',
      questions: [
        q(
          'Why did the crow drop stones into the pot?',
          'The stones made the water come up so the crow could reach it.',
          'To play a game',
          '*So the water would come up',
          'To break the pot',
          'To make a nest',
        ),
        q(
          'Who helped the ant when she fell into the river?',
          'A dove dropped a leaf into the water and saved the ant.',
          'A crow',
          'A fish',
          '*A dove',
          'A man',
        ),
        q(
          'Which word rhymes with cat?',
          'Hat ends with the same sound as cat, so the two words rhyme.',
          'Cup',
          '*Hat',
          'Cot',
          'Car',
        ),
        q(
          'What do we learn from the story of the ant and the dove?',
          'A good deed is never wasted, so helping others brings help back to you.',
          'Never go near a river',
          'Ants are stronger than doves',
          '*If you help others, they will help you',
          'Doves can carry leaves',
        ),
      ],
    },
    practice: {
      title: 'Tell a Story at Home',
      instructions:
        'Choose the crow story or the dove story and tell it to someone at home in your own words. Then draw your favourite part of the story in your notebook and write one sentence under the picture. Finish by writing three words that rhyme with cat.',
    },
  },
];

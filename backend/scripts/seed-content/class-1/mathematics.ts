import { md, q, type SeedChapter } from '../types.js';

export const mathematicsChapters: SeedChapter[] = [
  {
    title: 'Numbers Around Us',
    description: 'Numbers are everywhere around us, and we learn to count, write and name them from 1 to 20.',
    topics: [
      {
        title: 'Numbers Are Everywhere',
        estimatedDuration: 6,
        explanation: md`## Numbers Are All Around Us
Look around you. Numbers are hiding everywhere!

- Riya has **2** eyes and **2** ears.
- An auto rickshaw has **3** wheels.
- One hand has **5** fingers.
- A week has **7** days.

### We count to know how many
When we want to know **how many**, we count. Touch each thing one time and say the number out loud.

> One, two, three, \
> four, five, six, \
> counting mangoes is a happy trick!

### Count with Aarav
Aarav puts his marbles in a line. He counts: 1, 2, 3, 4, 5, 6.
Aarav has **6** marbles.

### Three rules of good counting
1. Say one number for one thing.
2. Do not skip any thing.
3. Do not count the same thing twice.

**The last number you say tells you how many there are.**
`,
      },
      {
        title: 'Writing 1 to 20 and Their Names',
        estimatedDuration: 8,
        explanation: md`## Numbers and Their Names
Every number has a shape we write and a name we say.

| Number | Name | Number | Name |
|---|---|---|---|
| 1 | one | 11 | eleven |
| 2 | two | 12 | twelve |
| 3 | three | 13 | thirteen |
| 4 | four | 14 | fourteen |
| 5 | five | 15 | fifteen |
| 6 | six | 16 | sixteen |
| 7 | seven | 17 | seventeen |
| 8 | eight | 18 | eighteen |
| 9 | nine | 19 | nineteen |
| 10 | ten | 20 | twenty |

### Say them in order
1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20.

Saba says them like a song every morning. Soon you will too!

### Your turn
Fill in the missing numbers in your notebook:

- 1, 2, \_\_\_, 4, 5, \_\_\_, 7
- 12, 13, \_\_\_, 15, \_\_\_, 17

**Tip:** write each number slowly. Start from the top and keep it neat.
`,
        images: [{ caption: 'A number chart from 1 to 20 with the number name written under each number.' }],
      },
    ],
    test: {
      title: 'Numbers Around Us — Quick Test',
      questions: [
        q(
          'How many fingers are there on one hand?',
          'Count them: 1, 2, 3, 4, 5 — one hand has five fingers.',
          '4',
          '*5',
          '6',
          '10',
        ),
        q(
          'Which number comes just after 9?',
          'When we count 8, 9, the next number we say is 10.',
          '8',
          '*10',
          '11',
          '7',
        ),
        q(
          'What is the number name for 12?',
          '12 is written in words as twelve.',
          'Two',
          'Twenty',
          '*Twelve',
          'Ten',
        ),
        q(
          'Saba writes the number seventeen. Which number is it?',
          'Seventeen is written as 17.',
          '7',
          '*17',
          '70',
          '71',
        ),
      ],
    },
    practice: {
      title: 'Count Ten Things at Home',
      instructions:
        'Walk around your home with a grown-up and find ten things you can count, like spoons, slippers and windows. Count each one out loud and say the last number clearly. Then write the numbers in your notebook.',
    },
  },
  {
    title: 'Counting Numbers',
    description: 'We count all the way to 100, count in tens, and learn which number comes before, after and between.',
    topics: [
      {
        title: 'Counting to 100 in Tens',
        estimatedDuration: 8,
        explanation: md`## Counting Big Numbers
You can already count to 20. Now let us go further — all the way to **100**!

### Count in tens
Counting in tens is quick and fun. Say them out loud:

**10, 20, 30, 40, 50, 60, 70, 80, 90, 100**

| Tens | Number | Name |
|---|---|---|
| 1 ten | 10 | ten |
| 2 tens | 20 | twenty |
| 3 tens | 30 | thirty |
| 4 tens | 40 | forty |
| 5 tens | 50 | fifty |
| 6 tens | 60 | sixty |
| 7 tens | 70 | seventy |
| 8 tens | 80 | eighty |
| 9 tens | 90 | ninety |
| 10 tens | 100 | one hundred |

### Bundles of ten
Saba ties her sticks into bundles of ten. She has 3 bundles.
She counts 10, 20, 30. Saba has **30** sticks.

Mohit has 5 bundles. He counts 10, 20, 30, 40, 50. Mohit has **50** sticks.

### Your turn
Fill in the missing numbers:

- 10, 20, \_\_\_, 40, 50, \_\_\_, 70
- 60, 70, 80, \_\_\_, 100
`,
        images: [{ caption: 'Bundles of ten sticks tied with thread, counted as 10, 20, 30 up to 100.' }],
      },
      {
        title: 'Before, After, Between and Comparing',
        estimatedDuration: 7,
        explanation: md`## Which Number Comes Next?
Numbers stand in a line, like children in the school assembly.

### Before, after and between
- The number **after 6** is **7**. It comes next.
- The number **before 6** is **5**. It came just now.
- The number **between 6 and 8** is **7**. It sits in the middle.

| Before | Number | After |
|---|---|---|
| 4 | 5 | 6 |
| 9 | 10 | 11 |
| 13 | 14 | 15 |
| 19 | 20 | 21 |

### More and less
Riya has 8 mangoes. Mohit has 5 mangoes.

- 8 is **more** than 5, so Riya has more mangoes.
- 5 is **less** than 8, so Mohit has fewer mangoes.

We can write it in a short way:

- 8 > 5 means 8 is more than 5.
- 5 < 8 means 5 is less than 8.
- 10 > 6 means 10 is more than 6.

**Tip:** the open mouth of the sign always eats the bigger number!
`,
      },
    ],
    test: {
      title: 'Counting Numbers — Quick Test',
      questions: [
        q(
          'Which number comes just before 8?',
          'We count 6, 7, 8 — so 7 comes just before 8.',
          '9',
          '*7',
          '6',
          '10',
        ),
        q(
          'Which number comes between 14 and 16?',
          'We count 14, 15, 16 — so 15 sits in the middle.',
          '13',
          '*15',
          '17',
          '18',
        ),
        q(
          'Count in tens: 10, 20, 30, and then?',
          'Counting in tens goes 10, 20, 30, 40.',
          '35',
          '*40',
          '31',
          '50',
        ),
        q(
          'Riya has 9 bangles and Mohit has 6 bangles. Who has more bangles?',
          '9 is more than 6, so Riya has more.',
          '*Riya',
          'Mohit',
          'Both have the same',
          'Nobody',
        ),
      ],
    },
    practice: {
      title: 'Bundles of Ten',
      instructions:
        'Collect fifty small sticks or bottle caps and tie them into bundles of ten. Count the bundles out loud: 10, 20, 30, 40, 50. Then ask a friend which number comes just before 30 and just after 30.',
    },
  },
  {
    title: 'Shapes Around Us',
    description: 'We spot flat shapes and solid shapes in the things we use every day.',
    topics: [
      {
        title: 'Flat Shapes We Can Draw',
        estimatedDuration: 7,
        explanation: md`## Flat Shapes
Some shapes are flat. We can draw them on paper or on a slate.

| Shape | Sides | Corners | We see it in |
|---|---|---|---|
| Circle | no straight sides | 0 | chapati, bangle, wheel |
| Triangle | 3 | 3 | samosa, slice of watermelon, road sign |
| Square | 4 equal sides | 4 | carrom board, chess board |
| Rectangle | 4 sides, 2 long and 2 short | 4 | door, blackboard, notebook |

### Look closely
- A **circle** is round. It has no corner at all.
- A **triangle** has 3 straight sides and 3 pointed corners.
- A **square** has 4 sides and all of them are the same length.
- A **rectangle** has 4 sides too, but two sides are long and two are short.

### Riya draws
Riya draws a house. The wall is a **square**, the roof is a **triangle**, the door is a **rectangle** and the sun is a **circle**.

Try drawing the same house in your notebook.
`,
      },
      {
        title: 'Solid Shapes We Can Hold',
        estimatedDuration: 7,
        explanation: md`## Solid Shapes
Some shapes are not flat. We can hold them in our hands.

| Solid | It looks like | What it can do |
|---|---|---|
| Ball | football, laddoo, orange | rolls all around |
| Box | matchbox, gift box, brick | stacks up, does not roll |
| Can | biscuit tin, drum, milk tin | rolls and also stacks |
| Cone | ice cream cone, birthday cap, funnel | rolls around its point |

### Roll it or stack it?
Aarav puts his toys on the floor and gives them a push.

- The **ball** rolls away fast. It has no flat face.
- The **box** does not roll. It has flat faces and sharp corners.
- The **can** rolls when it lies down, and stands still when it sits up.
- The **cone** has a round flat face at the bottom and a point on top.

**Remember:** flat shapes are drawn, solid shapes are held.
`,
        images: [
          { caption: 'Everyday solid shapes: a ball, a matchbox, a biscuit tin and an ice cream cone.' },
          { caption: 'Flat shapes drawn on a slate: a circle, a triangle, a square and a rectangle.' },
        ],
      },
    ],
    test: {
      title: 'Shapes Around Us — Quick Test',
      questions: [
        q(
          'A chapati is most like which flat shape?',
          'A chapati is round with no corners, just like a circle.',
          '*Circle',
          'Square',
          'Triangle',
          'Rectangle',
        ),
        q(
          'How many corners does a triangle have?',
          'A triangle has 3 straight sides and 3 corners.',
          '2',
          '*3',
          '4',
          '5',
        ),
        q(
          'A football is most like which solid shape?',
          'A football is round and rolls away, so it is like a ball.',
          'Box',
          '*Ball',
          'Cone',
          'Can',
        ),
        q(
          'Which solid shape has a round face at the bottom and a point on top?',
          'A cone is round at the bottom and pointed at the top, like an ice cream cone.',
          'Ball',
          'Box',
          '*Cone',
          'Can',
        ),
      ],
    },
    practice: {
      title: 'Shape Hunt at Home',
      instructions:
        'Hunt around your home for one circle, one triangle, one square and one rectangle, and draw each one in your notebook. Then find a ball, a box, a can and a cone and give each one a gentle push. Tell your family which ones rolled and which ones did not.',
    },
  },
  {
    title: 'Addition',
    description: 'Adding means putting things together, and we do it with the plus sign up to 20.',
    topics: [
      {
        title: 'Putting Things Together',
        estimatedDuration: 8,
        explanation: md`## Addition Means Putting Together
When we put two groups together, we **add**.

Aarav has 3 marbles. Saba gives him 2 more marbles.
3 marbles and 2 marbles make 5 marbles.

We write it like this: **3 + 2 = 5**

### Two new signs
- **+** is the **plus** sign. It says "put together".
- **=** is the **equal to** sign. It says "is the same as".

### Add on your fingers
Let us do **4 + 5**:

1. Show 4 fingers on one hand.
2. Show 5 fingers on the other hand.
3. Count them all: 1, 2, 3, 4, 5, 6, 7, 8, 9.

So **4 + 5 = 9**.

### Friends of ten
These pairs are best friends. They always make 10.

| Sum | Answer |
|---|---|
| 1 + 9 | 10 |
| 2 + 8 | 10 |
| 3 + 7 | 10 |
| 4 + 6 | 10 |
| 5 + 5 | 10 |

Learn them by heart. They help you add very fast!
`,
      },
      {
        title: 'Number Line, Zero and Addition Stories',
        estimatedDuration: 8,
        explanation: md`## Adding on a Number Line
A number line is a road of numbers.

> 0 1 2 3 4 5 6 7 8 9 10

To add **6 + 3**, stand on **6** and hop forward 3 steps: 7, 8, 9.
You land on **9**. So **6 + 3 = 9**.

To add **12 + 5**, stand on 12 and hop 5 steps: 13, 14, 15, 16, 17.
So **12 + 5 = 17**.

### Adding zero
Zero means nothing at all. When we add zero, nothing changes.

- 7 + 0 = 7
- 0 + 12 = 12
- 20 + 0 = 20

### Addition stories
1. Riya picks 8 flowers. Her mother gives her 4 more.
   **8 + 4 = 12**. Riya has 12 flowers.
2. Mohit has 10 marbles and wins 6 more.
   **10 + 6 = 16**. Mohit has 16 marbles.
3. Saba counts 9 red bangles and 9 green bangles.
   **9 + 9 = 18**. Saba has 18 bangles.

### Your turn
Write the answers in your notebook:

- 5 + 4 = \_\_\_
- 11 + 7 = \_\_\_
- 13 + 0 = \_\_\_
`,
        images: [{ caption: 'A number line from 0 to 20 showing three hops forward from 6 to land on 9.' }],
      },
    ],
    test: {
      title: 'Addition — Quick Test',
      questions: [
        q(
          'What is 6 + 3?',
          'Start at 6 and count on 3 more: 7, 8, 9.',
          '8',
          '*9',
          '10',
          '63',
        ),
        q(
          'Aarav has 7 marbles. Mohit gives him 5 more. How many marbles does Aarav have now?',
          '7 + 5 = 12 marbles in all.',
          '11',
          '*12',
          '13',
          '2',
        ),
        q(
          'What is 8 + 0?',
          'Adding zero adds nothing, so the answer stays 8.',
          '0',
          '*8',
          '9',
          '80',
        ),
        q(
          'Which sign do we use to put two numbers together?',
          'The plus sign + means put together.',
          '*The plus sign +',
          'The minus sign −',
          'The equal sign =',
          'The rupee sign ₹',
        ),
      ],
    },
    practice: {
      title: 'Bottle Cap Addition',
      instructions:
        'Take some bottle caps and make two heaps, one of 7 caps and one of 5 caps. Push the heaps together, count them all and write the sum in your notebook: 7 + 5 = 12. Now make two new heaps and write that sum too.',
    },
  },
  {
    title: 'Subtraction',
    description: 'Subtraction means taking away, and we use the minus sign to find how many are left.',
    topics: [
      {
        title: 'Taking Away with the Minus Sign',
        estimatedDuration: 8,
        explanation: md`## Subtraction Means Taking Away
When some things go away, we **subtract**.

Saba has 7 laddoos. She eats 4 laddoos.
7 laddoos take away 4 laddoos leaves 3 laddoos.

We write it like this: **7 − 4 = 3**

The sign **−** is the **minus** sign. It says "take away".

### Do it with your hands
Let us do **9 − 2**:

1. Hold up 9 bottle caps.
2. Take away 2 of them.
3. Count what is left: 1, 2, 3, 4, 5, 6, 7.

So **9 − 2 = 7**.

### Plus and minus are different
| Sign | Name | It means | Example |
|---|---|---|---|
| + | plus | put together | 5 + 3 = 8 |
| − | minus | take away | 5 − 3 = 2 |

The answer of a subtraction is always smaller than the number we started with.
`,
        images: [{ caption: 'Seven laddoos on a plate with four of them being taken away, leaving three.' }],
      },
      {
        title: 'Counting Back, Zero and Subtraction Stories',
        estimatedDuration: 7,
        explanation: md`## Counting Back
For subtraction we hop **backwards** on the number line.

To do **12 − 3**, stand on 12 and hop back 3 steps: 11, 10, 9.
You land on **9**. So **12 − 3 = 9**.

To do **15 − 5**, stand on 15 and hop back 5 steps: 14, 13, 12, 11, 10.
So **15 − 5 = 10**.

### Taking away zero
If nothing goes away, the number stays the same.

- 8 − 0 = 8
- 15 − 0 = 15

### Taking away all of them
If everything goes away, nothing is left.

- 6 − 6 = 0
- 20 − 20 = 0

### Subtraction stories
1. Aarav had 15 marbles and lost 5 of them.
   **15 − 5 = 10**. He has 10 marbles left.
2. A bus had 20 children. At the school 10 got down.
   **20 − 10 = 10**. There are 10 children in the bus.
3. Riya had 11 bindis and used 4 of them.
   **11 − 4 = 7**. She has 7 bindis left.

### Your turn
Write the answers in your notebook:

- 10 − 6 = \_\_\_
- 14 − 2 = \_\_\_
- 9 − 0 = \_\_\_
`,
      },
    ],
    test: {
      title: 'Subtraction — Quick Test',
      questions: [
        q(
          'What is 9 − 4?',
          'Count back from 9 four times: 8, 7, 6, 5.',
          '4',
          '*5',
          '6',
          '13',
        ),
        q(
          'Saba had 12 laddoos. She ate 3 of them. How many laddoos are left?',
          '12 − 3 = 9 laddoos are left.',
          '8',
          '*9',
          '15',
          '10',
        ),
        q(
          'What is 7 − 0?',
          'Taking away zero takes away nothing, so 7 stays 7.',
          '0',
          '*7',
          '6',
          '70',
        ),
        q(
          'Riya has 10 bangles. She gives all 10 to her sister. How many bangles are left with Riya?',
          'When all of them go away nothing is left: 10 − 10 = 0.',
          '10',
          '1',
          '*0',
          '20',
        ),
      ],
    },
    practice: {
      title: 'The Take Away Game',
      instructions:
        'Put 15 marbles or bottle caps in a bowl and ask someone at home to take away a few. Count how many are left and write the sum in your notebook, like 15 − 5 = 10. Play the game three times and read out each answer.',
    },
  },
  {
    title: 'Patterns',
    description: 'Patterns repeat again and again, in colours, shapes, sounds and even numbers.',
    topics: [
      {
        title: 'Colour, Shape and Sound Patterns',
        estimatedDuration: 6,
        explanation: md`## What Is a Pattern?
A pattern is something that happens **again and again** in the same order.

### Colour patterns
Riya threads beads: red, green, red, green, red, green.
The red and green keep taking turns. That is a pattern!

What comes next after red, green, red, green, red? The answer is **green**.

### Shape patterns
Look at this line of shapes: circle, square, circle, square, circle.
The next shape is a **square**.

### Sound and action patterns
Patterns can be heard too. Try this with your friends:

- clap, stamp, clap, stamp, clap, \_\_\_ (the answer is stamp)
- clap, clap, jump, clap, clap, \_\_\_ (the answer is jump)

### Patterns all around
- The border of a saree
- A rangoli at the door
- The tiles on the floor
- Bangles of two colours on your arm

### How to find what comes next
1. Look for the part that repeats.
2. Say the pattern out loud from the start.
3. Keep going and you will hear the next one!
`,
        images: [{ caption: 'A rangoli border with a red flower and a yellow leaf repeating again and again.' }],
      },
      {
        title: 'Number Patterns',
        estimatedDuration: 7,
        explanation: md`## Numbers Make Patterns Too
Numbers can also follow a rule and make a pattern.

### Adding two each time
2, 4, 6, 8, 10, 12, 14

Each number is 2 more than the one before it. After 14 comes **16**.

### Adding two, starting at one
1, 3, 5, 7, 9, 11

After 11 comes **13**.

### More number patterns
| Pattern | Rule | Next number |
|---|---|---|
| 2, 4, 6, 8 | add 2 | 10 |
| 5, 10, 15, 20 | add 5 | 25 |
| 10, 20, 30, 40 | add 10 | 50 |
| 20, 19, 18, 17 | take away 1 | 16 |

### Mohit skip counts
Mohit hops on the floor tiles and counts 5, 10, 15, 20. He is adding 5 every hop.
His next hop lands on **25**.

### Your turn
Write the next number:

- 6, 8, 10, 12, \_\_\_
- 30, 40, 50, \_\_\_
`,
      },
    ],
    test: {
      title: 'Patterns — Quick Test',
      questions: [
        q(
          'Red, blue, red, blue, red — which colour comes next?',
          'Red and blue keep taking turns, so blue comes next.',
          'Red',
          '*Blue',
          'Green',
          'Yellow',
        ),
        q(
          'What comes next: 2, 4, 6, 8?',
          'The rule is add 2, and 8 + 2 = 10.',
          '9',
          '*10',
          '11',
          '12',
        ),
        q(
          'What comes next: 5, 10, 15, 20?',
          'The rule is add 5, and 20 + 5 = 25.',
          '21',
          '*25',
          '30',
          '24',
        ),
        q(
          'In the sound pattern clap, stamp, clap, stamp, what comes after the second stamp?',
          'Clap and stamp keep taking turns, so a clap comes next.',
          '*Clap',
          'Stamp',
          'Jump',
          'Sing',
        ),
      ],
    },
    practice: {
      title: 'Make Your Own Pattern',
      instructions:
        'Use bangles, buttons or coloured chalk to make a pattern that repeats, like red, green, red, green. Ask a friend to say what comes next in your pattern. Then draw the pattern in your notebook and colour it.',
    },
  },
  {
    title: 'Measurement',
    description: 'We compare things as long or short, heavy or light, and measure with hand spans and footsteps.',
    topics: [
      {
        title: 'Long, Short and Tall',
        estimatedDuration: 7,
        explanation: md`## Long and Short
When two things lie down side by side, we can see which one is **longer** and which one is **shorter**.

- A broom is **longer** than a pencil.
- A pencil is **shorter** than a broom.

### Tall and short
When things stand up, we say **taller** and **shorter**.

- A coconut tree is **taller** than a tulsi plant.
- Aarav is **shorter** than his father.

| Pair | Longer or taller | Shorter |
|---|---|---|
| Broom and pencil | broom | pencil |
| Bus and cycle | bus | cycle |
| Coconut tree and tulsi plant | coconut tree | tulsi plant |

### Measuring with hand spans
Open your hand wide. The space from your thumb to your little finger is one **hand span**.

Riya measures her desk. It is **6 hand spans** long.
Aarav measures the same desk. He gets **7 hand spans**.

Both children are right! The hand of Aarav is smaller, so he needs more spans.

### Measuring with footsteps
Mohit walks across the classroom, heel to toe. It takes **12 footsteps**.
The verandah takes **20 footsteps**, so the verandah is longer.

**Remember:** always start measuring from the very edge, with no gaps.
`,
      },
      {
        title: 'Heavy, Light and How Much It Holds',
        estimatedDuration: 6,
        explanation: md`## Heavy and Light
Lift a thing in your hand. Does it press down hard, or does it feel like a feather?

- A watermelon is **heavy**.
- A lemon is **light**.
- A school bag full of books is **heavy**.
- An empty school bag is **light**.

### The balance
On a balance, the **heavier** thing goes **down** and the **lighter** thing goes **up**.

| On the balance | Goes down | Goes up |
|---|---|---|
| Watermelon and lemon | watermelon | lemon |
| Brick and feather | brick | feather |
| Full water bottle and empty bottle | full bottle | empty bottle |

### Holds more, holds less
Some pots can hold a lot of water. Some hold only a little.

- A bucket **holds more** than a mug.
- A mug **holds more** than a spoon.
- A spoon **holds less** than a mug.

Saba fills the bucket using her mug. It takes **10 mugs** of water to fill the bucket.
So the bucket holds much more than the mug.

**Try it:** pour water from a small glass into a big jug and count how many glasses it takes.
`,
        images: [{ caption: 'A balance with a watermelon going down on one side and a lemon going up on the other.' }],
      },
    ],
    test: {
      title: 'Measurement — Quick Test',
      questions: [
        q(
          'Which one is taller, a coconut tree or a tulsi plant?',
          'A coconut tree stands much higher, so it is taller.',
          'Tulsi plant',
          '*Coconut tree',
          'Both are the same',
          'We cannot say',
        ),
        q(
          'Riya measures two tables with her hand span. One is 8 hand spans long and the other is 6 hand spans long. Which table is longer?',
          '8 hand spans is more than 6 hand spans, so that table is longer.',
          '*The table of 8 hand spans',
          'The table of 6 hand spans',
          'Both are the same',
          'We cannot say',
        ),
        q(
          'Which one is heavier, a watermelon or a lemon?',
          'A watermelon is big and heavy, while a lemon is small and light.',
          'Lemon',
          '*Watermelon',
          'Both are the same',
          'We cannot say',
        ),
        q(
          'Which one holds more water, a bucket or a mug?',
          'A bucket is much bigger, so it holds more water than a mug.',
          'Mug',
          '*Bucket',
          'Both hold the same',
          'We cannot say',
        ),
      ],
    },
    practice: {
      title: 'Measure with Your Hand Spans',
      instructions:
        'Measure your table, your bed and your school bag with your hand spans and count each one. Write down which thing is the longest and which is the shortest. Then ask a grown-up to measure the same things and see who needed more spans.',
    },
  },
  {
    title: 'Time',
    description: 'We learn about day and night, the parts of a day, the days of the week and reading o’clock on a clock.',
    topics: [
      {
        title: 'Day, Night and the Parts of a Day',
        estimatedDuration: 6,
        explanation: md`## Day and Night
The sun gives us light in the **day**. When the sun goes away it is **night**, and we see the moon and the stars.

### The parts of a day
| Part of the day | We see | Riya does |
|---|---|---|
| Morning | the sun rising | brushes her teeth and goes to school |
| Afternoon | the sun high above | eats her lunch and comes home |
| Evening | the sun going down | plays outside and does her homework |
| Night | the moon and the stars | eats dinner and sleeps |

### Words that tell time
- **Today** is the day going on right now.
- **Yesterday** was the day before today.
- **Tomorrow** is the day after today.

Saba says, "Yesterday I ate mangoes. Today I am at school. Tomorrow is a holiday."

### Some things take longer
- Blinking your eyes takes a very short time.
- Eating your lunch takes a longer time.
- Sleeping at night takes the longest time of all.
`,
      },
      {
        title: 'Days of the Week and the Clock',
        estimatedDuration: 8,
        explanation: md`## The Seven Days
A week has **7** days. They come in the same order every time.

| Number | Day |
|---|---|
| 1 | Sunday |
| 2 | Monday |
| 3 | Tuesday |
| 4 | Wednesday |
| 5 | Thursday |
| 6 | Friday |
| 7 | Saturday |

> Sunday, Monday, Tuesday too, \
> Wednesday, Thursday, just for you, \
> Friday, Saturday, that makes seven, \
> a whole week for me and you!

Monday comes just after Sunday. Wednesday comes just before Thursday.

## Reading a Clock
A clock has numbers from 1 to 12 and two hands.

- The **short hand** is the **hour hand**. It tells us the hour.
- The **long hand** is the **minute hand**. It moves faster.

### The o'clock time
When the **long hand points at 12**, we say **o'clock**. Then the short hand tells us which hour it is.

| Short hand at | Long hand at | We say |
|---|---|---|
| 3 | 12 | 3 o'clock |
| 6 | 12 | 6 o'clock |
| 9 | 12 | 9 o'clock |
| 12 | 12 | 12 o'clock |

Mohit reaches school at 8 o'clock. His school gets over at 1 o'clock.
`,
        images: [{ caption: 'A clock face with the long hand pointing at 12 and the short hand pointing at 3.' }],
      },
    ],
    test: {
      title: 'Time — Quick Test',
      questions: [
        q(
          'When do we see the moon and the stars?',
          'The moon and the stars come out at night.',
          'In the morning',
          'In the afternoon',
          '*At night',
          'At lunch time',
        ),
        q(
          'How many days are there in one week?',
          'A week has seven days, from Sunday to Saturday.',
          '5',
          '6',
          '*7',
          '10',
        ),
        q(
          'Which day comes just after Monday?',
          'The days go Sunday, Monday, Tuesday, so Tuesday is next.',
          'Sunday',
          '*Tuesday',
          'Wednesday',
          'Saturday',
        ),
        q(
          'The long hand points at 12 and the short hand points at 4. What is the time?',
          'When the long hand is at 12, the short hand tells the hour, so it is 4 o’clock.',
          '12 o’clock',
          '*4 o’clock',
          '8 o’clock',
          '5 o’clock',
        ),
      ],
    },
    practice: {
      title: 'My Day Chart',
      instructions:
        'Draw three boxes in your notebook and label them morning, afternoon and evening. In each box draw one thing you do at that time of the day. Then look at a clock at home and tell your family what the time is.',
    },
  },
  {
    title: 'Money',
    description: 'We learn our Indian coins and notes and use them to count small amounts and buy things.',
    topics: [
      {
        title: 'Our Coins and Notes',
        estimatedDuration: 6,
        explanation: md`## Money We Use
We buy things with **money**. Money in India is counted in **rupees**.

The sign for rupee is **₹**. So five rupees is written as **₹5**.

| Money | It is a | We write it as |
|---|---|---|
| One rupee | coin | ₹1 |
| Two rupees | coin | ₹2 |
| Five rupees | coin | ₹5 |
| Ten rupees | coin or note | ₹10 |
| Twenty rupees | note | ₹20 |

### Coins and notes
- **Coins** are round and made of metal. They make a sound when they fall.
- **Notes** are made of paper. They can be folded and kept in a purse.

### Which is worth more?
- ₹5 is more than ₹2.
- ₹20 is more than ₹10.
- ₹1 is the smallest coin here.

Saba keeps her coins in a small tin. She has one ₹5 coin, one ₹2 coin and one ₹1 coin.

**Care tip:** keep money safely and never put a coin in your mouth.
`,
        images: [{ caption: 'Indian coins of 1, 2, 5 and 10 rupees kept next to a 20 rupee note.' }],
      },
      {
        title: 'Counting Money and Buying Things',
        estimatedDuration: 8,
        explanation: md`## Counting Money
To find how much money we have, we add the coins together.

- One ₹5 coin and one ₹2 coin: 5 + 2 = 7, so that is **₹7**.
- One ₹10 note, one ₹5 coin and one ₹1 coin: 10 + 5 + 1 = 16, so that is **₹16**.
- Two ₹2 coins and one ₹5 coin: 2 + 2 + 5 = 9, so that is **₹9**.

### Many ways to make ₹10
| Way | Coins or notes |
|---|---|
| 1 | one ₹10 coin |
| 2 | two ₹5 coins |
| 3 | five ₹2 coins |
| 4 | one ₹5 coin, two ₹2 coins and one ₹1 coin |

Check the last one: 5 + 2 + 2 + 1 = 10. It works!

### Buying and paying
Riya goes to the shop.

- A pencil costs **₹5**.
- An eraser costs **₹3**.
- Together they cost 5 + 3 = **₹8**.

Riya gives the shopkeeper a ₹10 note.
The shopkeeper gives back 10 − 8 = **₹2**.

### Your turn
- One ₹2 coin and one ₹1 coin make ₹\_\_\_
- A toffee costs ₹2. Two toffees cost ₹\_\_\_
`,
      },
    ],
    test: {
      title: 'Money — Quick Test',
      questions: [
        q(
          'Saba has one ₹5 coin and one ₹2 coin. How much money does she have?',
          '5 + 2 = 7, so Saba has ₹7.',
          '₹3',
          '*₹7',
          '₹10',
          '₹52',
        ),
        q(
          'How many ₹2 coins make ₹10?',
          'Count in twos: 2, 4, 6, 8, 10 — that is five coins.',
          '2',
          '4',
          '*5',
          '10',
        ),
        q(
          'A pencil costs ₹5. Mohit pays with a ₹10 note. How much money does he get back?',
          '10 − 5 = 5, so Mohit gets ₹5 back.',
          '₹2',
          '*₹5',
          '₹10',
          '₹15',
        ),
        q(
          'Riya has two ₹10 notes. How much money is that?',
          '10 + 10 = 20, so Riya has ₹20.',
          '₹10',
          '*₹20',
          '₹12',
          '₹100',
        ),
      ],
    },
    practice: {
      title: 'Play Shop at Home',
      instructions:
        'Make paper coins of ₹1, ₹2, ₹5 and ₹10 and put price tags on a few toys at home. Take turns to be the shopkeeper and the buyer, and pay with the right coins. The next time you go to a real shop, ask the shopkeeper how much a pencil costs.',
    },
  },
  {
    title: 'Data Handling',
    description: 'We sort things into groups, count them and read a simple picture graph.',
    topics: [
      {
        title: 'Sorting and Grouping',
        estimatedDuration: 6,
        explanation: md`## Putting Things Together
**Sorting** means putting the same kind of things in one group.

Riya empties her button box on the floor. The buttons are all mixed up.
She puts all the red ones together, all the blue ones together and all the green ones together.

| Group | How many |
|---|---|
| Red buttons | 5 |
| Blue buttons | 3 |
| Green buttons | 2 |

Riya has 5 + 3 + 2 = **10** buttons in all.

### We can sort in many ways
- By **colour**: red things, blue things, green things
- By **size**: big things and small things
- By **shape**: round things and square things
- By **kind**: marbles, bottle caps and buttons

### Sorting at home
- Spoons go in one box and forks in another.
- Socks are kept in pairs of the same colour.
- Books go on the shelf and toys go in the basket.

Sorting makes it easy to count and easy to find things again.
`,
      },
      {
        title: 'Reading a Picture Graph',
        estimatedDuration: 7,
        explanation: md`## Counting with Pictures
Class 1 A was asked, "Which fruit do you like best?"
Each child drew one dot next to the fruit they chose.

| Fruit | Dots | How many |
|---|---|---|
| Mango | ● ● ● ● ● ● | 6 |
| Banana | ● ● ● ● | 4 |
| Apple | ● ● ● | 3 |

This picture is called a **picture graph**. One dot stands for **one child**.

### What does the graph tell us?
- **Mango** has the most dots, so most children like mango. Its row is the longest.
- **Apple** has the fewest dots, so the least number of children like apple.
- Mango has 6 and banana has 4, so 6 − 4 = **2** more children like mango than banana.
- Banana and apple together: 4 + 3 = **7** children.
- In all, 6 + 4 + 3 = **13** children answered.

### How to read any picture graph
1. Read the name of each row.
2. Count the pictures in that row.
3. Compare the rows to see which is the most and which is the least.

**Remember:** the longest row always has the most.
`,
        images: [{ caption: 'A picture graph of favourite fruits: six mangoes, four bananas and three apples.' }],
      },
    ],
    test: {
      title: 'Data Handling — Quick Test',
      questions: [
        q(
          'In the fruit graph, 6 children like mango, 4 like banana and 3 like apple. Which fruit do the most children like?',
          '6 is the biggest number, so mango is liked by the most children.',
          '*Mango',
          'Banana',
          'Apple',
          'All are the same',
        ),
        q(
          '6 children like mango and 4 children like banana. How many more children like mango?',
          '6 − 4 = 2, so 2 more children like mango.',
          '1',
          '*2',
          '3',
          '10',
        ),
        q(
          'Riya puts all the red buttons in one heap and all the blue buttons in another heap. What is she doing?',
          'Putting the same kind of things together is called sorting.',
          '*Sorting',
          'Adding',
          'Measuring',
          'Drawing',
        ),
        q(
          '3 children like apple and 4 children like banana. How many children like apple and banana together?',
          '3 + 4 = 7 children in all.',
          '6',
          '*7',
          '1',
          '12',
        ),
      ],
    },
    practice: {
      title: 'Sort Your Button Box',
      instructions:
        'Ask for a box of buttons, bottle caps or old bangles at home and sort them into groups by colour. Count each group and write the numbers in your notebook. Then draw one dot for each thing in a row and see which row is the longest.',
    },
  },
];

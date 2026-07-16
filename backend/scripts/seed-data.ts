import 'dotenv/config';
import { randomUUID } from 'node:crypto';

import { db } from '../src/db/index.js';
import { pool } from '../src/config/db.js';
import { logger } from '../src/config/logger.js';
import {
  chapters,
  options,
  practices,
  questions,
  standards,
  studentProfiles,
  subjects,
  tests,
  topicImages,
  topics,
} from '../src/db/schema/index.js';

/**
 * Seeds sample content (standards -> subjects -> chapters -> topics/tests/
 * practices) so the app has something to show in development.
 *
 * Re-running always RESETS content: it clears the content tables and student
 * standard selections, then inserts a fresh tree. Auth tables (user/session/
 * account/verification) and admins are never touched.
 *
 * Content notes for authors:
 * - Topic `explanation` is rendered by the app's RichContent WebView, which runs
 *   markdown-it + KaTeX. So it supports **Markdown** (headings, lists, tables,
 *   bold, blockquotes) AND **LaTeX** — inline `$…$` / `\(…\)` and display
 *   `$$…$$` / `\[…\]`. Write explanations as real mini-lessons.
 * - Test questions/options/explanations render as PLAIN React Native text (no
 *   Markdown, no KaTeX). Use readable Unicode math there (×, ÷, ², √, ≥, ½, π, °),
 *   never `$…$`.
 * - Explanations are authored with the `md` tag (String.raw) so LaTeX backslashes
 *   survive verbatim. Because it is still a template literal, never write the
 *   two-character sequence `${` inside an explanation (it would interpolate).
 */

// String.raw tag: keeps LaTeX backslashes (\frac, \times, \sqrt, …) literal so we
// don't have to double every backslash. Used for topic explanations.
const md = String.raw;

type SeedOption = { text: string; correct?: boolean };
type SeedQuestion = { question: string; explanation?: string; options: SeedOption[] };
type SeedImage = { caption?: string };
type SeedTopic = {
  title: string;
  explanation: string;
  estimatedDuration: number; // minutes
  images?: SeedImage[];
};
type SeedChapter = {
  title: string;
  description?: string;
  topics: SeedTopic[];
  test: { title: string; questions: SeedQuestion[] };
  practice: { title: string; instructions?: string };
};
type SeedSubject = { name: string; chapters: SeedChapter[] };
type SeedStandard = { name: string; subjects: SeedSubject[] };

const img = (text: string): string => `https://placehold.co/800x450?text=${encodeURIComponent(text)}`;

// A small helper to keep test definitions compact: options marked with `*` are correct.
const q = (question: string, explanation: string, ...opts: string[]): SeedQuestion => ({
  question,
  explanation,
  options: opts.map((o) => (o.startsWith('*') ? { text: o.slice(1).trim(), correct: true } : { text: o })),
});

const content: SeedStandard[] = [
  {
    name: 'Class 6',
    subjects: [
      {
        name: 'Mathematics',
        chapters: [
          {
            title: 'Knowing Our Numbers',
            description:
              'Reading, writing, comparing, ordering and estimating large numbers, and understanding place value in the Indian and International systems.',
            topics: [
              {
                title: 'Comparing and Ordering Numbers',
                explanation: md`## Comparing numbers

Every number is built from **digits** (0–9), and the *position* of a digit decides its value. To compare two numbers we use two simple rules.

**Rule 1 — Count the digits.** A number with more digits is always greater. A five-digit number beats *any* four-digit number, whatever the digits are:

$$
9{,}999 \; < \; 10{,}000
$$

**Rule 2 — Same number of digits? Compare from the left.** Look at the leftmost digit first; the larger one wins. If they are equal, move one place to the right and compare again.

For example, to compare $4{,}73{,}205$ and $4{,}73{,}512$ the first three digits $(4,\,7,\,3)$ match, but in the hundreds place $5 > 2$, so:

$$
4{,}73{,}512 \; > \; 4{,}73{,}205
$$

### Ascending and descending order
- **Ascending** order means smallest to largest.
- **Descending** order means largest to smallest.

Written in ascending order, the numbers $58{,}764,\ 4{,}321,\ 1{,}00{,}000$ and $9{,}999$ become:

$$
4{,}321 \; < \; 9{,}999 \; < \; 58{,}764 \; < \; 1{,}00{,}000
$$`,
                estimatedDuration: 14,
                images: [{ caption: 'Comparing place values digit by digit' }, { caption: 'Ascending vs descending order' }],
              },
              {
                title: 'Place Value and Estimation',
                explanation: md`## Place value

The **place value** of a digit is the value it holds because of its position. In the Indian system we group digits as ones, tens, hundreds, thousands, lakhs and crores.

Take the number $4{,}73{,}205$. Reading each digit with its place:

| Digit | Place | Place value |
|:-----:|:------|:-----------:|
| 4 | Lakhs | $4{,}00{,}000$ |
| 7 | Ten thousands | $70{,}000$ |
| 3 | Thousands | $3{,}000$ |
| 2 | Hundreds | $200$ |
| 0 | Tens | $0$ |
| 5 | Ones | $5$ |

Adding the place values gives back the number:

$$
4{,}00{,}000 + 70{,}000 + 3{,}000 + 200 + 5 = 4{,}73{,}205
$$

## Estimation

Estimation replaces a number with a nearby round number, which makes mental maths quick. To round to the nearest thousand, look at the **hundreds digit**: if it is $5$ or more, round up; otherwise round down.

$$
4{,}876 \;\longrightarrow\; 5{,}000 \qquad 4{,}231 \;\longrightarrow\; 4{,}000
$$

> Rule of thumb: **5 and above, round up; 4 and below, round down.**`,
                estimatedDuration: 15,
              },
            ],
            test: {
              title: 'Knowing Our Numbers — Quick Test',
              questions: [
                q('Which of these is the largest number?', 'It has the most digits (6), so it is the greatest — a 6-digit number beats any 5-digit number.', '4,321', '9,999', '*1,00,000', '58,764'),
                q('The place value of 7 in 4,73,205 is:', '7 sits in the ten-thousands place, so its value is 7 × 10,000 = 70,000.', '7', '700', '*70,000', '7,000'),
                q('Rounding 4,876 to the nearest thousand gives:', 'The hundreds digit is 8 (5 or more), so we round up: 4,876 → 5,000.', '4,000', '*5,000', '4,800', '4,900'),
                q('Which list is in correct ascending order?', 'Ascending means smallest to largest: 4,321 < 9,999 < 58,764 < 1,00,000.', '9,999; 4,321; 58,764; 1,00,000', '*4,321; 9,999; 58,764; 1,00,000', '1,00,000; 58,764; 9,999; 4,321', '4,321; 58,764; 9,999; 1,00,000'),
              ],
            },
            practice: {
              title: 'Practice: Ordering and Estimation',
              instructions:
                'Arrange five given sets of numbers in both ascending and descending order. Then round each number to the nearest ten, hundred and thousand, and write which digit you checked to decide.',
            },
          },
          {
            title: 'Whole Numbers',
            description: 'The number line, and the properties that make whole numbers easy to add and multiply.',
            topics: [
              {
                title: 'The Number Line',
                explanation: md`## Whole numbers on a line

The **whole numbers** are $0, 1, 2, 3, 4, \ldots$ — the counting numbers together with $0$. They never end, so there is no *largest* whole number, but the **smallest whole number is $0$**.

We can picture them as equally spaced points on a **number line**:

$$
0 \;\; 1 \;\; 2 \;\; 3 \;\; 4 \;\; 5 \;\; 6 \;\; 7 \;\; 8 \;\; \longrightarrow
$$

Every whole number has a **successor** (the next number) and, except for $0$, a **predecessor** (the one before it).

### Moving on the line
- Moving **right** means **adding**. Starting at $3$ and jumping $4$ steps right lands on $7$, so $3 + 4 = 7$.
- Moving **left** means **subtracting**. From $7$, jumping $2$ steps left lands on $5$, so $7 - 2 = 5$.

$$
3 \xrightarrow{\;+4\;} 7 \xrightarrow{\;-2\;} 5
$$`,
                estimatedDuration: 12,
                images: [{ caption: 'Jumps on the number line' }],
              },
              {
                title: 'Properties of Whole Numbers',
                explanation: md`## Handy properties

Whole numbers obey rules that let us rearrange and regroup calculations.

**Commutative property** — order does not matter for addition and multiplication:

$$
a + b = b + a \qquad a \times b = b \times a
$$

**Associative property** — grouping does not matter:

$$
(a + b) + c = a + (b + c)
$$

**Identity elements** — $0$ is the *additive identity* and $1$ is the *multiplicative identity*:

$$
a + 0 = a \qquad a \times 1 = a
$$

**Distributive property** — multiplication spreads over addition, which makes mental maths fast:

$$
7 \times 105 = 7 \times (100 + 5) = 700 + 35 = 735
$$

> Note: subtraction and division are **not** commutative — $8 - 5 \neq 5 - 8$.`,
                estimatedDuration: 14,
              },
            ],
            test: {
              title: 'Whole Numbers — Quick Test',
              questions: [
                q('The smallest whole number is:', 'Whole numbers begin at 0, so 0 is the smallest.', '*0', '1', '-1', 'There is none'),
                q('Which property is shown by 5 + 8 = 8 + 5?', 'Swapping the order without changing the result is the commutative property.', 'Associative', '*Commutative', 'Distributive', 'Identity'),
                q('The multiplicative identity is:', 'Any number multiplied by 1 stays the same, so 1 is the multiplicative identity.', '0', '*1', '10', '-1'),
                q('Using the distributive property, 6 × 102 equals:', '6 × 102 = 6 × (100 + 2) = 600 + 12 = 612.', '608', '*612', '620', '602'),
              ],
            },
            practice: {
              title: 'Practice: Number Line Jumps',
              instructions:
                'Draw a number line to 20. Show three additions and three subtractions as jumps. Then verify the commutative and distributive properties with two examples each.',
            },
          },
          {
            title: 'Playing with Numbers',
            description: 'Factors, multiples, prime and composite numbers, divisibility rules, and finding HCF and LCM.',
            topics: [
              {
                title: 'Factors, Multiples and Primes',
                explanation: md`## Factors and multiples

A **factor** of a number divides it exactly, leaving **no remainder**. A **multiple** is what you get by multiplying a number by a counting number.

For $12$, the factors are:

$$
1,\; 2,\; 3,\; 4,\; 6,\; 12
$$

and the first few multiples are $12, 24, 36, 48, \ldots$ Notice that **$1$ is a factor of every number**, and **every number is a factor and a multiple of itself**.

## Prime and composite numbers
- A **prime number** has *exactly two* factors: $1$ and itself. For example $7$ has only $1$ and $7$.
- A **composite number** has *more than two* factors. For example $9$ has $1, 3, 9$.
- $1$ is **neither** prime nor composite — it has only one factor.

The primes below $20$ are:

$$
2,\; 3,\; 5,\; 7,\; 11,\; 13,\; 17,\; 19
$$

> $2$ is the only **even prime** — every other even number is divisible by $2$, so it has $2$ as an extra factor.`,
                estimatedDuration: 13,
                images: [{ caption: 'Primes and composites up to 20' }],
              },
              {
                title: 'HCF and LCM',
                explanation: md`## Highest Common Factor (HCF)

The **HCF** of two numbers is the *largest* number that divides both. One reliable method is **prime factorisation**: take the primes that appear in *both* numbers.

$$
12 = 2 \times 2 \times 3 \qquad 18 = 2 \times 3 \times 3
$$

The common primes are one $2$ and one $3$, so:

$$
\text{HCF}(12, 18) = 2 \times 3 = 6
$$

## Lowest Common Multiple (LCM)

The **LCM** is the *smallest* number that both numbers divide into. Take every prime to its **highest** power seen in either number:

$$
\text{LCM}(12, 18) = 2^2 \times 3^2 = 4 \times 9 = 36
$$

A useful check links the two together:

$$
\text{HCF} \times \text{LCM} = \text{product of the two numbers}
$$

Here $6 \times 36 = 216 = 12 \times 18$. ✔`,
                estimatedDuration: 15,
              },
            ],
            test: {
              title: 'Playing with Numbers — Quick Test',
              questions: [
                q('Which of these is a prime number?', '7 has exactly two factors, 1 and 7, so it is prime.', '*7', '9', '15', '21'),
                q('The HCF of 12 and 18 is:', 'Common factors of 12 and 18 are 1, 2, 3, 6; the highest is 6.', '3', '*6', '9', '12'),
                q('Which number is a multiple of 4?', '28 = 4 × 7, so 28 is a multiple of 4.', '14', '22', '*28', '30'),
                q('The LCM of 4 and 6 is:', 'Multiples of 4: 4, 8, 12…; of 6: 6, 12…; the smallest common one is 12.', '2', '*12', '18', '24'),
              ],
            },
            practice: {
              title: 'Practice: Prime Factorisation',
              instructions:
                'Write the prime factorisation of 24, 36 and 60. Use the factorisations to find the HCF and LCM of each pair, and confirm that HCF × LCM equals the product of the two numbers.',
            },
          },
        ],
      },
      {
        name: 'Science',
        chapters: [
          {
            title: 'Food: Where Does It Come From?',
            description: 'The plant and animal sources of our food, and the different plant parts we eat.',
            topics: [
              {
                title: 'Sources of Food',
                explanation: md`## Where does our food come from?

Everything we eat can be traced back to **plants** or **animals** — the two great sources of food.

**From plants** we get grains (rice, wheat), pulses (dal), fruits, vegetables, sugar, and oils.

**From animals** we get milk, eggs, meat, fish and honey. Honey is special: it is made by **bees** from the nectar of flowers, so it links plants and animals together.

### Herbivores, carnivores and omnivores
Animals are grouped by what they eat:
- **Herbivores** eat only plants — cow, goat, deer.
- **Carnivores** eat other animals — lion, tiger.
- **Omnivores** eat both — humans, crow, bear.

> Many foods are a *mixture* of ingredients. A bowl of *khichdi*, for instance, combines rice and dal (plants) with ghee (an animal product).`,
                estimatedDuration: 11,
                images: [{ caption: 'Food from plants and animals' }],
              },
              {
                title: 'Plant Parts We Eat',
                explanation: md`## Eating different parts of a plant

We do not eat the *whole* plant — for different vegetables we eat different **parts**.

| Plant part | Examples |
|:-----------|:---------|
| **Root** | Carrot, radish, beetroot |
| **Stem** | Potato, ginger, sugarcane |
| **Leaf** | Spinach, cabbage, coriander |
| **Flower** | Cauliflower, broccoli |
| **Fruit** | Mango, tomato, brinjal |
| **Seed** | Rice, wheat, peas, mustard |

Some plants surprise us: in a **mustard** plant we eat the seeds *and* the leaves (as saag). A **sprouted** seed, such as a soaked and germinating gram, is also eaten — and is very nutritious.

> Try it: next time you eat a meal, name the plant part of each vegetable on your plate.`,
                estimatedDuration: 11,
              },
            ],
            test: {
              title: 'Food Sources — Quick Test',
              questions: [
                q('Which of these is an animal product?', 'Honey is made by bees, so it is an animal product.', 'Wheat', '*Honey', 'Rice', 'Spinach'),
                q('The carrot we eat is which plant part?', 'A carrot is the root of the plant.', '*Root', 'Stem', 'Leaf', 'Flower'),
                q('Cauliflower is an example of which plant part?', 'The white part of cauliflower is the flower.', 'Root', 'Seed', '*Flower', 'Leaf'),
                q('An animal that eats only plants is called a:', 'Plant-only eaters such as cows and deer are herbivores.', 'Carnivore', '*Herbivore', 'Omnivore', 'Predator'),
              ],
            },
            practice: {
              title: 'Practice: Sort the Foods',
              instructions:
                'List ten food items from your kitchen. For each, write whether it comes from a plant or an animal, and if it is a plant, name the part (root, stem, leaf, flower, fruit or seed).',
            },
          },
          {
            title: 'Components of Food',
            description: 'The nutrients in our food, what each does, and the idea of a balanced diet.',
            topics: [
              {
                title: 'Nutrients and Their Roles',
                explanation: md`## The nutrients in food

Food is made of substances called **nutrients**, each with its own job.

- **Carbohydrates** — the body's main *energy* source (rice, potato, sugar).
- **Fats** — give energy too, storing it for later (butter, oil, nuts).
- **Proteins** — the *body-building* nutrient for growth and repair (dal, eggs, milk).
- **Vitamins and minerals** — needed in small amounts to keep us healthy and fight disease.
- **Roughage** (dietary fibre) — not a nutrient, but it helps digestion.
- **Water** — carries nutrients and removes waste.

### Simple tests for nutrients
- **Starch test:** a drop of iodine turns blue-black if starch is present.
- **Protein test:** copper sulphate and caustic soda turn the food violet.
- **Fat test:** rub the food on paper — an oily, translucent patch means fat.`,
                estimatedDuration: 13,
              },
              {
                title: 'Balanced Diet and Deficiency Diseases',
                explanation: md`## A balanced diet

A **balanced diet** contains all the nutrients — carbohydrates, fats, proteins, vitamins, minerals, roughage and water — in the *right amounts* for a healthy body.

If a nutrient is missing for a long time, the body develops a **deficiency disease**.

| Missing nutrient | Deficiency disease |
|:-----------------|:-------------------|
| Vitamin A | Poor vision, night blindness |
| Vitamin C | Scurvy (bleeding gums) |
| Vitamin D | Rickets (weak, bent bones) |
| Iron | Anaemia (weakness, tiredness) |
| Iodine | Goitre (swelling of the neck) |

> Eating too much energy-rich food without exercise can lead to **obesity**, so *balance* matters as much as variety.`,
                estimatedDuration: 12,
              },
            ],
            test: {
              title: 'Components of Food — Quick Test',
              questions: [
                q('Which nutrient is the body’s main source of energy?', 'Carbohydrates are the chief energy-giving nutrient.', '*Carbohydrates', 'Proteins', 'Vitamins', 'Water'),
                q('Scurvy is caused by the deficiency of:', 'Scurvy results from a lack of vitamin C.', 'Vitamin A', '*Vitamin C', 'Iron', 'Calcium'),
                q('Which food is a good source of protein?', 'Pulses (dal) are rich in proteins, the body-building nutrient.', 'Sugar', 'Butter', '*Pulses', 'Rice'),
                q('A drop of iodine on food turns blue-black. This shows the presence of:', 'The iodine test detects starch, a carbohydrate.', 'Protein', 'Fat', '*Starch', 'Vitamin C'),
              ],
            },
            practice: {
              title: 'Practice: Plan a Balanced Meal',
              instructions:
                'Design a full day of meals (breakfast, lunch and dinner) that together include every nutrient group. Next to each dish, note which nutrient it mainly provides.',
            },
          },
          {
            title: 'Fibre to Fabric',
            description: 'Natural fibres from plants, and how fibre becomes yarn and then fabric.',
            topics: [
              {
                title: 'Plant Fibres',
                explanation: md`## Fibres from plants

The thin, thread-like strands that fabrics are made from are called **fibres**. Fibres are either **natural** (from plants or animals) or **synthetic** (made in factories, like nylon and polyester).

Two important **plant fibres** are:
- **Cotton** — grown in fields with black soil and warm weather. The fibres come from the fluffy **cotton bolls** that burst open when ripe.
- **Jute** — obtained from the **stem** of the jute plant, grown in the rainy season. It is used for sacks, ropes and mats.

### Wool and silk (for comparison)
Not all natural fibres come from plants — **wool** comes from the fleece of sheep, and **silk** from the cocoon of the silkworm. These are **animal fibres**.`,
                estimatedDuration: 10,
                images: [{ caption: 'Cotton bolls and jute stems' }],
              },
              {
                title: 'From Fibre to Fabric',
                explanation: md`## Making fabric

Turning loose fibre into cloth takes two main steps.

**1. Spinning — fibre to yarn.** The fibres are drawn out and twisted together into a long thread called **yarn**. Simple tools like the *takli* (hand spindle) and the *charkha* (spinning wheel) do this; factories use large spinning machines.

**2. Weaving or knitting — yarn to fabric.**
- **Weaving** interlaces *two* sets of yarn at right angles on a **loom**.
- **Knitting** uses a *single* yarn looped repeatedly (as in socks and sweaters).

$$
\text{fibre} \;\longrightarrow\; \text{yarn} \;\longrightarrow\; \text{fabric}
$$

> History note: cotton and other fabrics have been made in India for thousands of years — evidence goes back to the ancient cities of the Indus Valley.`,
                estimatedDuration: 10,
              },
            ],
            test: {
              title: 'Fibre to Fabric — Quick Test',
              questions: [
                q('Which of these is a plant fibre?', 'Cotton is obtained from the cotton plant.', 'Wool', 'Silk', '*Cotton', 'Nylon'),
                q('The process of making yarn from fibre is called:', 'Twisting fibres into yarn is called spinning.', 'Weaving', '*Spinning', 'Knitting', 'Dyeing'),
                q('Jute fibre is obtained from the plant’s:', 'Jute comes from the stem of the jute plant.', 'Root', '*Stem', 'Seed', 'Flower'),
                q('Interlacing two sets of yarn on a loom is called:', 'Weaving interlaces two sets of yarn at right angles.', '*Weaving', 'Spinning', 'Knitting', 'Sewing'),
              ],
            },
            practice: {
              title: 'Practice: Fibre Detective',
              instructions:
                'Read the labels on five clothes at home. Record each fabric and classify it as a natural fibre (cotton, jute, wool, silk) or a synthetic fibre (nylon, polyester). Note which was most common.',
            },
          },
        ],
      },
      {
        name: 'English',
        chapters: [
          {
            title: "Who Did Patrick's Homework?",
            description: 'A funny story about a boy, a tiny elf, and who really did the homework.',
            topics: [
              {
                title: 'The Story',
                explanation: md`## The story

**Patrick** never did his homework. *"Too boring,"* he said, and he played with his cat instead. He copied answers and made excuses, and his teachers warned that he would fail.

One day Patrick rescued a tiny **elf** from his cat. To thank him, the elf had to grant one wish. Patrick wished for the elf to do all his homework until the end of the term.

But the elf did not know grammar, spelling or maths! So he made Patrick **read to him**, **spell the words out**, and **check the sums**. Night after night, Patrick helped — and without realising it, he was learning everything himself.

> By the end of term Patrick was top of the class. Everyone thought the elf was magic. But really, **Patrick had done the work all along.**`,
                estimatedDuration: 12,
                images: [{ caption: 'Patrick and the little elf' }],
              },
              {
                title: 'Words and Meanings',
                explanation: md`## New words from the lesson

The story uses lively words to describe the elf and Patrick's efforts. Here are a few, with their meanings:

| Word | Meaning |
|:-----|:--------|
| **muttered** | spoke in a low, unclear voice |
| **vanished** | disappeared suddenly |
| **dictionary** | a book that lists words and their meanings |
| **groaned** | made a deep sound of dislike or effort |
| **wobble** | to move unsteadily from side to side |

### Using them in sentences
- Patrick **groaned** when he saw the pile of homework.
- The elf **vanished** the moment the term ended.
- Patrick reached for the **dictionary** to check a spelling.

> Tip: keep a small notebook of new words with a sentence for each — it is the best way to remember them.`,
                estimatedDuration: 8,
              },
            ],
            test: {
              title: "Who Did Patrick's Homework? — Quick Test",
              questions: [
                q('Who actually learned to do the homework by the end?', 'While helping the elf, Patrick ended up doing and learning the work himself.', '*Patrick', 'The elf', 'Patrick’s teacher', 'Patrick’s cat'),
                q('What did Patrick rescue from the cat?', 'He saved a tiny elf, who then had to grant a wish.', 'A mouse', '*An elf', 'A bird', 'A fairy'),
                q('What did the elf promise Patrick?', 'In return for being freed, the elf granted one wish.', 'A gold coin', '*To grant a wish', 'A new book', 'A holiday'),
                q('“Vanished” in the story means:', 'To vanish is to disappear suddenly.', 'Appeared', 'Shouted', '*Disappeared', 'Waited'),
              ],
            },
            practice: {
              title: 'Practice: Retell the Story',
              instructions:
                'In one paragraph, retell the story in your own words. In a second paragraph, explain how Patrick changed from the beginning to the end, and what lesson he learned.',
            },
          },
          {
            title: 'How the Dog Found Himself a Master',
            description: 'A fable about a dog searching for the strongest master of all.',
            topics: [
              {
                title: 'The Fable',
                explanation: md`## The fable

Long ago, dogs lived wild in the forest with the **wolves**. One clever dog grew tired of hunger and cold, and decided to serve a **strong master** who could protect him.

He first joined the **wolf**, but the wolf feared the **bear**. So the dog followed the bear — until the bear ran from the **lion**. The dog then served the lion, the mightiest beast of all…

…until, one day, even the lion trembled at the sight of **man**. So the dog went to man, who fed him and gave him shelter. The dog realised man was the strongest of all, and he has stayed loyally by man's side **ever since**.`,
                estimatedDuration: 11,
              },
              {
                title: 'The Moral',
                explanation: md`## What the fable teaches

Fables are short stories, often about animals, that carry a **moral** — a lesson about how to live.

The dog kept leaving one master for a stronger one. But his search only ended when he found **friendship and loyalty** with man, not simply more power.

> **Moral:** Loyalty and true friendship are worth more than endlessly chasing after strength or power.

### Think about it
- Why did the dog keep changing masters?
- What finally made him *stop* searching?
- Can you name another story where loyalty is rewarded?`,
                estimatedDuration: 7,
              },
            ],
            test: {
              title: 'How the Dog Found Himself a Master — Quick Test',
              questions: [
                q('Whom did the dog finally choose as his master?', 'The dog decided man was the strongest and stayed loyally with him.', 'The bear', 'The lion', '*Man', 'The wolf'),
                q('Why did the dog leave the wolves?', 'He wanted a strong master who could protect him from hunger and cold.', 'He was bored', '*He wanted a strong master', 'He was lost', 'He was afraid of water'),
                q('The animal the dog served just before the lion was the:', 'He left the bear because the bear feared the lion.', 'Fox', '*Bear', 'Elephant', 'Tiger'),
                q('The moral of the fable is about:', 'The fable teaches the value of loyalty and friendship.', 'Being the strongest', '*Loyalty and friendship', 'Living alone', 'Winning fights'),
              ],
            },
            practice: {
              title: 'Practice: Fable Values',
              instructions:
                'Write the moral of the fable in one sentence. Then describe, in a short paragraph, a real time when loyalty or friendship mattered to you or someone you know.',
            },
          },
          {
            title: "Taro's Reward",
            description: 'A gentle Japanese tale about a hardworking son and a magic waterfall.',
            topics: [
              {
                title: 'The Tale',
                explanation: md`## The tale

**Taro** was a poor woodcutter who lived with his old father on a cold mountain. His father's dearest wish was a cup of warm *sake* (a Japanese drink), but Taro could not afford it.

One day, chasing a rabbit, Taro heard the rush of a **waterfall**. Thirsty, he cupped his hands and drank — and the water tasted like the finest sake! Overjoyed, he carried it home for his father.

But when a greedy neighbour and others tried the same waterfall, it gave them only **plain, cold water**. The magic worked **only for Taro**, because of his love and devotion. Hearing the story, the **emperor** rewarded Taro and renamed the waterfall in his honour.`,
                estimatedDuration: 11,
              },
              {
                title: 'Values in the Story',
                explanation: md`## The values Taro shows

This tale is loved because of the **qualities** Taro lives by:

- **Hard work** — he cuts wood from dawn, never complaining.
- **Love for his parents** — his first thought is his father's happiness.
- **Honesty** — he tells the truth about the waterfall, even when others doubt him.
- **Humility** — he takes no credit and asks for no reward.

> The magic waterfall is really a symbol: it rewards **goodness of heart**. The greedy neighbours taste only water because they seek the reward, not the good deed.

### Compare the characters
| Taro | The greedy neighbours |
|:-----|:----------------------|
| Works hard, thinks of his father | Want easy magic for themselves |
| Rewarded with sake and honour | Get only plain water |`,
                estimatedDuration: 8,
              },
            ],
            test: {
              title: "Taro's Reward — Quick Test",
              questions: [
                q('What did the magic waterfall give Taro?', 'For Taro, the waterfall’s water turned into sake for his father.', 'Gold', '*Sake', 'Rice', 'Only cold water'),
                q('Taro worked hard mainly to help his:', 'His chief wish was to please his old father.', 'Brother', '*Father', 'Neighbour', 'Emperor'),
                q('Who finally rewarded Taro?', 'The emperor honoured Taro for his devotion and renamed the waterfall.', 'A merchant', 'A wizard', '*The emperor', 'A farmer'),
                q('The greedy neighbours found that the waterfall gave them:', 'The magic worked only for Taro; others got plain, cold water.', 'Sake', 'Gold', '*Plain water', 'Nothing at all'),
              ],
            },
            practice: {
              title: 'Practice: A Good Deed',
              instructions:
                'Describe a kind or helpful act you did for your family. Explain what you did, why you did it, and how it made you and them feel. Aim for one clear paragraph.',
            },
          },
        ],
      },
    ],
  },
  {
    name: 'Class 7',
    subjects: [
      {
        name: 'Mathematics',
        chapters: [
          {
            title: 'Integers',
            description: 'Positive and negative whole numbers, the number line, and the rules for all four operations.',
            topics: [
              {
                title: 'Integers and the Number Line',
                explanation: md`## What are integers?

The **integers** extend the whole numbers to the left of zero. They are:

$$
\ldots,\; -3,\; -2,\; -1,\; 0,\; 1,\; 2,\; 3,\; \ldots
$$

Positive integers sit to the **right** of $0$ and negative integers to the **left**:

$$
-3 \;\; -2 \;\; -1 \;\; 0 \;\; 1 \;\; 2 \;\; 3
$$

### Adding on the number line
- To add a **positive** integer, move **right**.
- To add a **negative** integer, move **left**.

Starting at $-6$ and adding $+4$ means four steps right, landing on $-2$:

$$
(-6) + (+4) = -2
$$

### Additive inverse
Every integer has an **additive inverse** — the number that brings it back to $0$:

$$
7 + (-7) = 0 \qquad \text{so the inverse of } 7 \text{ is } -7
$$`,
                estimatedDuration: 14,
                images: [{ caption: 'Positive and negative integers on a number line' }],
              },
              {
                title: 'Multiplication and Division of Integers',
                explanation: md`## The sign rules

When we multiply or divide integers, the **signs** follow a neat pattern:

$$
(+)\times(+) = (+) \qquad (-)\times(-) = (+)
$$
$$
(+)\times(-) = (-) \qquad (-)\times(+) = (-)
$$

In words: **same signs give a positive result; different signs give a negative result.** The same rule works for division.

### Worked examples
$$
(-5)\times(-3) = +15 \qquad (-20)\div(+4) = -5
$$

$$
(+6)\times(-7) = -42 \qquad (-36)\div(-9) = +4
$$

> A quick check for a *string* of multiplications: count the negative signs. An **even** number of negatives gives a positive answer; an **odd** number gives a negative answer.`,
                estimatedDuration: 15,
              },
            ],
            test: {
              title: 'Integers — Quick Test',
              questions: [
                q('The value of (−6) + (+4) is:', 'Starting at −6 and moving 4 steps right lands on −2.', '−10', '*−2', '2', '10'),
                q('The product (−5) × (−3) equals:', 'Same signs give a positive product: 5 × 3 = 15.', '−15', '*15', '−8', '8'),
                q('Which integer is the additive inverse of 7?', 'Because 7 + (−7) = 0, the additive inverse of 7 is −7.', '0', '1', '*−7', '7'),
                q('The value of (−36) ÷ (+9) is:', 'Different signs give a negative result: 36 ÷ 9 = 4, so the answer is −4.', '4', '*−4', '−45', '27'),
              ],
            },
            practice: {
              title: 'Practice: Sign Rules',
              instructions:
                'Solve ten mixed problems covering addition, subtraction, multiplication and division of integers. For each, state the sign rule you used before writing the answer.',
            },
          },
          {
            title: 'Fractions and Decimals',
            description: 'Multiplying and dividing fractions, and doing arithmetic with decimal numbers.',
            topics: [
              {
                title: 'Multiplying and Dividing Fractions',
                explanation: md`## Multiplying fractions

To multiply fractions, multiply the **numerators** together and the **denominators** together, then simplify:

$$
\frac{1}{2} \times \frac{3}{4} = \frac{1 \times 3}{2 \times 4} = \frac{3}{8}
$$

The word **"of"** also means multiply. So *half of a plate of six rotis* is:

$$
\frac{1}{2} \times 6 = 3
$$

## Dividing fractions

To divide by a fraction, multiply by its **reciprocal** (flip it upside down):

$$
\frac{3}{4} \div \frac{2}{5} = \frac{3}{4} \times \frac{5}{2} = \frac{15}{8} = 1\frac{7}{8}
$$

> Remember the phrase **"keep, change, flip"**: keep the first fraction, change $\div$ to $\times$, and flip the second.`,
                estimatedDuration: 13,
              },
              {
                title: 'Operations on Decimals',
                explanation: md`## Working with decimals

A **decimal** is just another way of writing a fraction whose denominator is $10, 100, 1000, \ldots$

$$
\frac{3}{4} = 0.75 \qquad \frac{7}{10} = 0.7
$$

### Multiplying by powers of ten
Multiplying by $10$ shifts the decimal point **one place right**; by $100$, two places; and so on:

$$
0.6 \times 10 = 6 \qquad 0.6 \times 100 = 60
$$

Dividing shifts it **left**:

$$
45.0 \div 10 = 4.5
$$

### Multiplying two decimals
Multiply as whole numbers, then place the point so the answer has as many decimal places as both factors combined:

$$
0.3 \times 0.2 = 0.06
$$

(one place + one place = two places).`,
                estimatedDuration: 13,
              },
            ],
            test: {
              title: 'Fractions and Decimals — Quick Test',
              questions: [
                q('The product of ½ and ¾ is:', 'Multiply across the top and bottom: (1 × 3) / (2 × 4) = 3/8.', '4/6', '*3/8', '3/6', '1/8'),
                q('0.6 × 10 equals:', 'Multiplying by 10 shifts the decimal point one place to the right.', '0.06', '0.6', '*6', '60'),
                q('Which decimal equals ¾?', 'Dividing 3 by 4 gives 0.75.', '0.34', '*0.75', '0.43', '0.075'),
                q('¾ ÷ ½ equals:', 'Divide by flipping the second fraction: 3/4 × 2/1 = 6/4 = 1½.', '3/8', '*1½', '¼', '2'),
              ],
            },
            practice: {
              title: 'Practice: Fraction & Decimal Mix',
              instructions:
                'Convert five fractions to decimals and five decimals to fractions. Then solve three word problems that involve finding a fraction "of" a quantity.',
            },
          },
          {
            title: 'Simple Equations',
            description: 'Turning statements into equations and solving them by keeping both sides balanced.',
            topics: [
              {
                title: 'Setting Up Equations',
                explanation: md`## From words to equations

An **equation** is a statement that two things are equal, joined by an $=$ sign. We use a **variable** (a letter such as $x$ or $n$) to stand for the unknown.

| Statement | Equation |
|:----------|:--------:|
| Five more than a number is 9 | $n + 5 = 9$ |
| Twice a number is 14 | $2x = 14$ |
| A number divided by 3 is 4 | $\dfrac{y}{3} = 4$ |

Think of an equation as a **balance scale**: the left side always weighs exactly the same as the right side.

$$
x + 5 \;=\; 12
$$

Whatever we do to one pan, we must do to the other to keep it balanced.`,
                estimatedDuration: 12,
              },
              {
                title: 'Solving Equations',
                explanation: md`## Solving step by step

To **solve** an equation, we get the variable alone on one side by doing the *same* operation to both sides.

**Example 1** — undo the addition by subtracting $5$ from both sides:

$$
x + 5 = 12 \;\Rightarrow\; x + 5 - 5 = 12 - 5 \;\Rightarrow\; x = 7
$$

**Example 2** — undo the multiplication by dividing both sides by $3$:

$$
3y = 21 \;\Rightarrow\; \frac{3y}{3} = \frac{21}{3} \;\Rightarrow\; y = 7
$$

### Always check your answer
Put the value back into the original equation:

$$
3 \times 7 = 21 \;\checkmark
$$

> Golden rule: **whatever you do to one side, do to the other.**`,
                estimatedDuration: 14,
              },
            ],
            test: {
              title: 'Simple Equations — Quick Test',
              questions: [
                q('If x + 5 = 12, then x equals:', 'Subtract 5 from both sides: x = 12 − 5 = 7.', '5', '*7', '12', '17'),
                q('If 3y = 21, then y equals:', 'Divide both sides by 3: y = 21 ÷ 3 = 7.', '3', '6', '*7', '18'),
                q('The equation for “five more than a number is 9” is:', 'A number is n, five more is n + 5, which equals 9.', '5n = 9', '*n + 5 = 9', 'n − 5 = 9', '9n = 5'),
                q('If x ÷ 4 = 3, then x equals:', 'Multiply both sides by 4: x = 3 × 4 = 12.', '¾', '7', '*12', '1'),
              ],
            },
            practice: {
              title: 'Practice: Word to Equation',
              instructions:
                'Translate six word statements into equations using a variable. Solve each equation, and check every answer by substituting it back into the original statement.',
            },
          },
        ],
      },
      {
        name: 'Science',
        chapters: [
          {
            title: 'Nutrition in Plants',
            description: 'How green plants make their own food, and the different modes of nutrition in plants.',
            topics: [
              {
                title: 'Photosynthesis',
                explanation: md`## How plants make food

Green plants are **autotrophs** — they make their own food. This process is called **photosynthesis**, meaning "building with light".

It happens mainly in the **leaves**, which contain a green pigment called **chlorophyll** that traps sunlight. Using this energy, the leaf combines **carbon dioxide** (from the air, taken in through tiny pores called *stomata*) with **water** (from the roots) to make **glucose** and release **oxygen**.

The word equation is:

$$
\text{carbon dioxide} + \text{water} \;\xrightarrow{\text{sunlight, chlorophyll}}\; \text{glucose} + \text{oxygen}
$$

and in symbols:

$$
6\,CO_2 + 6\,H_2O \;\longrightarrow\; C_6H_{12}O_6 + 6\,O_2
$$

> Because plants release the oxygen we breathe and use up carbon dioxide, they are rightly called the *lungs of the planet*.`,
                estimatedDuration: 15,
                images: [{ caption: 'The process of photosynthesis in a leaf' }],
              },
              {
                title: 'Modes of Nutrition',
                explanation: md`## Different ways plants feed

Not every plant makes all its own food. Plants are grouped by how they get nutrition.

- **Autotrophs** — make their own food by photosynthesis (most green plants).
- **Heterotrophs** — depend on others for food.

Among heterotrophs:
- **Parasites** take food from a living host. The *Cuscuta* (dodder), a yellow, leafless climber, wraps around other plants and draws their food.
- **Insectivorous plants** such as the *pitcher plant* trap and digest insects to get **nitrogen**, because they grow in poor soil.
- **Saprotrophs**, like many **fungi**, feed on dead and decaying matter.

Some partnerships help both sides: in **lichens**, a fungus and an alga live together — the alga makes food and the fungus provides shelter and water. This is called **symbiosis**.`,
                estimatedDuration: 12,
              },
            ],
            test: {
              title: 'Nutrition in Plants — Quick Test',
              questions: [
                q('The green pigment that traps sunlight is:', 'Chlorophyll captures light energy for photosynthesis.', '*Chlorophyll', 'Haemoglobin', 'Starch', 'Chlorine'),
                q('Photosynthesis mainly takes place in the:', 'Leaves are the food factories of the plant.', 'Roots', '*Leaves', 'Stem', 'Flowers'),
                q('Which gas do plants take in for photosynthesis?', 'Plants absorb carbon dioxide and release oxygen.', 'Oxygen', '*Carbon dioxide', 'Nitrogen', 'Hydrogen'),
                q('Cuscuta (dodder) is an example of a:', 'Cuscuta takes food from a living host, so it is a parasite.', 'Autotroph', '*Parasite', 'Saprotroph', 'Insectivore'),
              ],
            },
            practice: {
              title: 'Practice: Leaf Experiment',
              instructions:
                'Describe, step by step, an experiment to show that sunlight is needed for photosynthesis (using a leaf partly covered with black paper and the iodine starch test). State clearly what you expect to observe and why.',
            },
          },
          {
            title: 'Nutrition in Animals',
            description: 'How animals take in and digest food, from the human digestive system to ruminants.',
            topics: [
              {
                title: 'The Human Digestive System',
                explanation: md`## The journey of food

Animals cannot make their own food, so they must eat and then **digest** it — break it into simple substances the body can absorb.

In humans, food travels along the **alimentary canal**:

$$
\text{mouth} \to \text{food pipe} \to \text{stomach} \to \text{small intestine} \to \text{large intestine}
$$

- **Mouth:** teeth chew the food and **saliva** begins digesting starch.
- **Food pipe (oesophagus):** pushes food down to the stomach.
- **Stomach:** churns food with digestive juices and acid.
- **Small intestine:** digestion is completed and **nutrients are absorbed** into the blood — this is where most absorption happens.
- **Large intestine:** absorbs water; the leftover waste is removed.

Glands like the **liver** (which makes bile) and the **pancreas** add juices that help digestion.`,
                estimatedDuration: 15,
              },
              {
                title: 'Digestion in Ruminants',
                explanation: md`## How cows chew the cud

Grass-eating animals such as cows, buffaloes and goats are called **ruminants**. Grass is hard to digest because it contains **cellulose**.

Ruminants have a clever solution:
1. They quickly swallow grass into a large stomach chamber called the **rumen**, where it is partly digested and softened into **cud**.
2. Later, resting in the shade, they bring the cud back up to the mouth and **chew it again** slowly. This is called **rumination**, or "chewing the cud".

Tiny microorganisms in the rumen help break down the cellulose — something the human body cannot do.

> This is why you often see cattle sitting calmly and moving their jaws even when they are not eating fresh grass.`,
                estimatedDuration: 11,
              },
            ],
            test: {
              title: 'Nutrition in Animals — Quick Test',
              questions: [
                q('Most absorption of digested food happens in the:', 'The small intestine absorbs nutrients into the blood.', 'Stomach', '*Small intestine', 'Mouth', 'Large intestine'),
                q('The partly digested food that ruminants chew again is called:', 'This softened food brought back to the mouth is the cud.', 'Saliva', '*Cud', 'Bile', 'Enzyme'),
                q('Digestion of food begins in the:', 'Teeth and saliva start digestion in the mouth.', '*Mouth', 'Stomach', 'Liver', 'Intestine'),
                q('Bile, which helps digestion, is made by the:', 'The liver produces bile, stored in the gall bladder.', 'Pancreas', '*Liver', 'Stomach', 'Kidney'),
              ],
            },
            practice: {
              title: 'Practice: Label the System',
              instructions:
                'Draw the human digestive system and label the mouth, food pipe, stomach, small intestine and large intestine. Beside each label, write one line on what that part does.',
            },
          },
          {
            title: 'Heat',
            description: 'Temperature and thermometers, and the three ways heat travels.',
            topics: [
              {
                title: 'Temperature and Thermometers',
                explanation: md`## Measuring hotness

**Heat** is a form of energy that flows from a hotter object to a cooler one. **Temperature** measures *how hot or cold* an object is, and we measure it with a **thermometer**.

A clinical thermometer reads body temperature in degrees Celsius (°C). Normal human body temperature is about:

$$
37\,^{\circ}\text{C}
$$

Some useful reference points on the Celsius scale:

| Situation | Temperature |
|:----------|:-----------:|
| Ice melts | 0 °C |
| Healthy body | 37 °C |
| Water boils | 100 °C |

> Safety tip: read a clinical thermometer at eye level, and never let the temperature rise near 100 °C — that is the boiling point of water, far too hot for the body.`,
                estimatedDuration: 11,
              },
              {
                title: 'Transfer of Heat',
                explanation: md`## Three ways heat moves

Heat travels from a hotter place to a cooler place in **three** ways.

- **Conduction** — heat passes through a **solid** without the solid moving. Hold a metal spoon in hot tea and the handle soon warms up. Metals are good **conductors**; wood and plastic are **insulators**.
- **Convection** — heat moves through **liquids and gases** as the warm fluid rises and cooler fluid sinks, setting up a current. This is how water boils in a pan and how sea breezes form.
- **Radiation** — heat travels as rays that need **no medium** at all. This is how the Sun's heat reaches us across empty space, and how you feel warmth in front of a fire.

$$
\text{Sun} \;\xrightarrow{\text{radiation}}\; \text{Earth}
$$

> Dark, dull surfaces absorb radiation better than light, shiny ones — which is why we prefer light-coloured clothes in summer.`,
                estimatedDuration: 13,
              },
            ],
            test: {
              title: 'Heat — Quick Test',
              questions: [
                q('Heat transfer through a solid, such as a metal spoon, happens mainly by:', 'In solids, heat moves by conduction.', '*Conduction', 'Convection', 'Radiation', 'Reflection'),
                q('The normal temperature of a healthy human body is about:', 'Normal body temperature is close to 37 °C.', '0 °C', '*37 °C', '100 °C', '50 °C'),
                q('Heat from the Sun reaches the Earth by:', 'It crosses empty space as radiation, needing no medium.', 'Conduction', 'Convection', '*Radiation', 'Boiling'),
                q('Which of these is the best conductor of heat?', 'Metals like copper conduct heat well; wood and plastic are insulators.', 'Wood', 'Plastic', '*Copper', 'Air'),
              ],
            },
            practice: {
              title: 'Practice: Hot or Cold',
              instructions:
                'Find two everyday examples each of conduction, convection and radiation. Write one sentence explaining how heat travels in each example.',
            },
          },
        ],
      },
      {
        name: 'English',
        chapters: [
          {
            title: 'Three Questions',
            description: 'A king searches for the answers to three questions that will make him wise.',
            topics: [
              {
                title: 'The Story',
                explanation: md`## The story

A powerful **king** believed he could never fail if he always knew three things:
1. the **right time** to begin anything,
2. the **right people** to listen to, and
3. the **most important thing** to do.

He offered a reward to anyone who could answer, but the many replies from scholars all disagreed. So the king disguised himself and visited a wise old **hermit** in the forest.

While he waited, the king helped the hermit dig, and then bandaged a wounded stranger who arrived. The stranger turned out to be an **enemy** who had meant to kill him — but, moved by the king's kindness, he became a friend instead.

Through these very events, the hermit gently showed the king the answers he had been seeking.`,
                estimatedDuration: 12,
                images: [{ caption: 'The king and the wise hermit' }],
              },
              {
                title: 'The Theme',
                explanation: md`## The three answers

The hermit's reply is the heart of the story:

> - The **most important time** is *now* — the present is the only moment we can act.
> - The **most important person** is the one you are *with* at this moment.
> - The **most important thing** is to *do good* to the person beside you.

### Why the answers make sense
- The king was saved because he acted **now**, helping the hermit and the wounded man.
- The most important person turned out to be the very stranger he chose to help.
- His single act of goodness turned an enemy into a friend.

This story by **Leo Tolstoy** teaches that wisdom is found not in grand plans, but in doing good in the present moment.`,
                estimatedDuration: 8,
              },
            ],
            test: {
              title: 'Three Questions — Quick Test',
              questions: [
                q('According to the story, the most important time is:', 'The present moment — “now” — is the only time we can act.', '*Now', 'Tomorrow', 'Yesterday', 'Next year'),
                q('Whom did the king go to for answers?', 'He sought out a wise hermit living in the forest.', 'A soldier', '*A hermit', 'A merchant', 'A teacher'),
                q('The most important person, says the hermit, is the one who:', 'It is the person you are with at the present moment.', 'is the richest', '*is with you now', 'is the oldest', 'is a king'),
                q('The wounded stranger the king helped turned out to be his:', 'The stranger was an enemy who then became a friend.', 'brother', '*enemy', 'servant', 'guard'),
              ],
            },
            practice: {
              title: 'Practice: Your Three Answers',
              instructions:
                'Write your own answer to each of the king’s three questions, giving a reason for each. Then say which of the hermit’s three answers you find most useful in daily life, and why.',
            },
          },
          {
            title: 'The Squirrel',
            description: 'A short, playful poem that paints a lively picture of a squirrel.',
            topics: [
              {
                title: 'The Poem',
                explanation: md`## The poem

*The Squirrel* is a tiny poem by **Mildred Bowers Armstrong** that captures the busy, teasing nature of a squirrel in just a few lines:

> He wore a question mark for tail,\
> An overcoat of gray,\
> He sat up straight to eat a nut.\
> He liked to tease and play.

The poet watches the squirrel dart around a **tree**, running up and down and hiding from anyone who comes near. In so few words, the poem makes us *see* the little animal clearly.`,
                estimatedDuration: 9,
              },
              {
                title: 'Imagery and Rhyme',
                explanation: md`## Pictures made of words

Poets use **imagery** — word-pictures — to help us see, hear or feel what they describe.

- The squirrel's curled-up **tail** is compared to a **question mark** (?). This is a *metaphor*, and a wonderfully exact one.
- Its grey fur becomes an **"overcoat of gray"**, as if the squirrel were dressed for the cold.

### Rhyme
Look at the line-ends: *gray* and *play* **rhyme**, giving the poem a light, musical bounce that matches the squirrel's playful movements.

> Try it yourself: what everyday object could stand for a cat's tail, or an elephant's trunk?`,
                estimatedDuration: 7,
              },
            ],
            test: {
              title: 'The Squirrel — Quick Test',
              questions: [
                q('The squirrel’s tail is compared to a:', 'Its curled-up tail looks like a question mark.', 'Comma', '*Question mark', 'Full stop', 'Ribbon'),
                q('The squirrel moves around the:', 'It runs up, down and around the tree.', 'House', '*Tree', 'River', 'Fence'),
                q('The poem is mainly about the squirrel’s:', 'It describes the squirrel’s playful, teasing movements.', 'Sadness', '*Playfulness', 'Illness', 'Sleep'),
                q('“He wore an overcoat of gray” describes the squirrel’s:', 'The grey overcoat is an image for its grey fur.', 'nut', '*fur', 'nest', 'tail'),
              ],
            },
            practice: {
              title: 'Practice: Describe an Animal',
              instructions:
                'Write four lines describing an animal you like. Use at least one comparison (a metaphor or simile) and try to make the last words of two lines rhyme.',
            },
          },
          {
            title: 'A Gift of Chappals',
            description: 'A warm, gently funny story set in a South Indian home.',
            topics: [
              {
                title: 'The Story',
                explanation: md`## The story

**Mridu** visits her aunt's home in Chennai and meets her cousins **Ravi** and **Meena**, and a new kitten they have found. While the children play, a poor, blind **beggar** comes by, singing for alms.

Feeling sorry for him, and noticing his bare feet, the children quietly give away an old pair of **chappals** (sandals) that belong to Ravi's music teacher, Rukku Manni's brother-in-law. The gift is kind — but it soon causes gentle confusion at home when the missing chappals are searched for!

The tale ends with warmth and humour, and no one is really scolded, because the act came from a good heart.`,
                estimatedDuration: 12,
              },
              {
                title: 'The Characters',
                explanation: md`## Who's who in the story

Part of the charm of this story is its lively, believable **characters**.

| Character | What they are like |
|:----------|:-------------------|
| **Mridu** | Kind, gentle and observant; notices the beggar's bare feet |
| **Ravi** | Talkative, imaginative and full of tall tales |
| **Meena** | Ravi's spirited sister |
| **Rukku Manni** | The children's aunt, warm but firm |

Ravi's imagination drives much of the fun — he invents grand stories about the kitten and the household. The differences between the calm Mridu and the chatty Ravi make their scenes lively.

> Theme: everyday **kindness** and the small, funny troubles it can innocently cause.`,
                estimatedDuration: 8,
              },
            ],
            test: {
              title: 'A Gift of Chappals — Quick Test',
              questions: [
                q('What did the children give away to the beggar?', 'They quietly gave away an old pair of chappals.', 'Food', '*Chappals', 'Money', 'A shirt'),
                q('The main visiting girl in the story is named:', 'Mridu is the central character who visits her cousins.', '*Mridu', 'Meena', 'Lakshmi', 'Rukku'),
                q('Ravi is best described as:', 'Ravi is talkative and full of imagination and tall tales.', 'Silent', '*Talkative', 'Angry', 'Lazy'),
                q('The story is set in a home in:', 'It takes place in a South Indian household in Chennai.', 'Delhi', '*Chennai', 'Mumbai', 'Kolkata'),
              ],
            },
            practice: {
              title: 'Practice: An Act of Kindness',
              instructions:
                'Narrate, in one paragraph, a small act of kindness you saw or did. Describe what happened, how people reacted, and what you felt afterwards.',
            },
          },
        ],
      },
    ],
  },
  {
    name: 'Class 8',
    subjects: [
      {
        name: 'Mathematics',
        chapters: [
          {
            title: 'Rational Numbers',
            description: 'Numbers that can be written as a ratio of integers, and their properties on the number line.',
            topics: [
              {
                title: 'Rational Numbers and Their Properties',
                explanation: md`## What is a rational number?

A **rational number** is any number that can be written as a fraction $\dfrac{p}{q}$, where $p$ and $q$ are integers and $q \neq 0$.

$$
\frac{-3}{5}, \quad \frac{7}{2}, \quad 4 \; \left(=\frac{4}{1}\right), \quad 0.75 \; \left(=\frac{3}{4}\right)
$$

Numbers like $\sqrt{2}$ and $\pi$ are **not** rational — they cannot be written as such a fraction.

## Properties
Rational numbers are **closed** under addition, subtraction and multiplication (the result is always rational), and they are **commutative** and **associative** for addition and multiplication.

They also have special elements:

$$
a + 0 = a \quad (\text{0 is the additive identity})
$$
$$
a \times 1 = a \quad (\text{1 is the multiplicative identity})
$$

Every rational number $\dfrac{p}{q}$ has an **additive inverse** $-\dfrac{p}{q}$ and, if it is non-zero, a **reciprocal** $\dfrac{q}{p}$.`,
                estimatedDuration: 14,
                images: [{ caption: 'Rational numbers between two fractions' }],
              },
              {
                title: 'Representing on the Number Line',
                explanation: md`## Placing rationals on the line

Any rational number can be shown on the **number line**. To mark $\dfrac{3}{4}$, divide the segment between $0$ and $1$ into **four** equal parts and count **three** of them.

Negative rationals lie to the left of $0$. To mark $-\dfrac{5}{4}$, go past $-1$ by one more quarter.

### Numbers between numbers
A remarkable fact: **between any two rational numbers there are infinitely many more**. A quick way to find one is to take their *average*:

$$
\text{between } 0 \text{ and } 1: \quad \frac{0 + 1}{2} = \frac{1}{2}
$$
$$
\text{between } \frac{1}{2} \text{ and } 1: \quad \frac{\frac{1}{2} + 1}{2} = \frac{3}{4}
$$

We can keep taking averages forever, so the rationals are **densely** packed along the line.`,
                estimatedDuration: 13,
              },
            ],
            test: {
              title: 'Rational Numbers — Quick Test',
              questions: [
                q('Which of these is a rational number?', '−3/5 is a ratio of two integers, so it is rational; √2, π and √7 are not.', '*−3/5', '√2', 'π', '√7'),
                q('The additive identity for rational numbers is:', 'Adding 0 leaves any number unchanged, so 0 is the additive identity.', '*0', '1', '−1', '½'),
                q('A rational number that lies between 0 and 1 is:', '½ sits exactly halfway between 0 and 1.', '2', '*½', '−1', '5/4'),
                q('The reciprocal of 3/4 is:', 'The reciprocal flips the fraction: 3/4 becomes 4/3.', '−3/4', '*4/3', '3/4', '1'),
              ],
            },
            practice: {
              title: 'Practice: Between Two Numbers',
              instructions:
                'For three given pairs of rational numbers, find at least two rational numbers that lie between them (using the average method). Then place all of them accurately on a number line.',
            },
          },
          {
            title: 'Linear Equations in One Variable',
            description: 'Solving equations where the variable appears to the first power, and using them for real problems.',
            topics: [
              {
                title: 'Solving Linear Equations',
                explanation: md`## Linear equations

A **linear equation in one variable** contains a single variable raised only to the **first power** — no squares or higher. Solving it means finding the value of the variable that makes both sides equal.

**Basic method** — do the same operation to both sides until the variable is alone:

$$
2x - 3 = 7 \;\Rightarrow\; 2x = 10 \;\Rightarrow\; x = 5
$$

**Variable on both sides** — collect the variable terms on one side and the numbers on the other:

$$
3x + 4 = x + 10
$$
$$
3x - x = 10 - 4 \;\Rightarrow\; 2x = 6 \;\Rightarrow\; x = 3
$$

### Check
Substitute back into the original equation:

$$
3(3) + 4 = 13 \quad \text{and} \quad 3 + 10 = 13 \;\checkmark
$$`,
                estimatedDuration: 14,
              },
              {
                title: 'Word Problems',
                explanation: md`## Turning problems into equations

Many real situations become easy once we write them as a **linear equation**. The steps are always the same:

1. **Choose a variable** for the unknown, say $x$.
2. **Translate** the words into an equation.
3. **Solve** the equation.
4. **Check** the answer against the problem.

**Example.** *A number increased by 8 gives 20. Find the number.*

$$
x + 8 = 20 \;\Rightarrow\; x = 12
$$

**Example (ages).** *Ravi is 3 years older than Sita. Together they are 27. How old is Sita?*

$$
x + (x + 3) = 27 \;\Rightarrow\; 2x + 3 = 27 \;\Rightarrow\; x = 12
$$

So Sita is $12$ and Ravi is $15$. Their ages add to $27$. ✔`,
                estimatedDuration: 15,
              },
            ],
            test: {
              title: 'Linear Equations — Quick Test',
              questions: [
                q('If 2x − 3 = 7, then x equals:', 'Add 3 to both sides to get 2x = 10, then divide by 2: x = 5.', '2', '*5', '7', '10'),
                q('The solution of x/4 = 3 is:', 'Multiply both sides by 4: x = 3 × 4 = 12.', '¾', '7', '*12', '1'),
                q('A number increased by 8 gives 20. The number is:', 'The equation is n + 8 = 20, so n = 20 − 8 = 12.', '8', '*12', '20', '28'),
                q('If 3x + 4 = x + 10, then x equals:', 'Bring variables together: 2x = 6, so x = 3.', '2', '*3', '5', '7'),
              ],
            },
            practice: {
              title: 'Practice: Model and Solve',
              instructions:
                'Form a linear equation for four word problems (about ages, money and mixtures). Solve each equation, and verify your answer by substituting it back into the story.',
            },
          },
          {
            title: 'Squares and Square Roots',
            description: 'Perfect squares, their patterns, and how to find square roots.',
            topics: [
              {
                title: 'Squares and Perfect Squares',
                explanation: md`## Squaring a number

The **square** of a number is that number multiplied by itself:

$$
5^2 = 5 \times 5 = 25 \qquad 12^2 = 144
$$

A number like $25$ or $144$, which is the square of a whole number, is called a **perfect square**. The first few are:

$$
1,\; 4,\; 9,\; 16,\; 25,\; 36,\; 49,\; 64,\; 81,\; 100
$$

### Patterns worth knowing
- A perfect square never ends in $2, 3, 7$ or $8$.
- The squares of odd numbers are odd; the squares of even numbers are even.
- The difference between consecutive squares grows by odd numbers:

$$
1,\; 4,\; 9,\; 16 \;\longrightarrow\; \text{differences } 3,\, 5,\, 7
$$

So $n^2 = 1 + 3 + 5 + \cdots$ (the first $n$ odd numbers).`,
                estimatedDuration: 13,
                images: [{ caption: 'Perfect squares as arrays of dots' }],
              },
              {
                title: 'Finding Square Roots',
                explanation: md`## The square root

The **square root** undoes squaring. It is written with the radical sign $\sqrt{\phantom{x}}$:

$$
\sqrt{25} = 5 \quad \text{because} \quad 5^2 = 25
$$

### By prime factorisation
Break the number into prime factors, pair them up, and take one from each pair:

$$
144 = 2 \times 2 \times 2 \times 2 \times 3 \times 3
$$
$$
\sqrt{144} = 2 \times 2 \times 3 = 12
$$

### Estimating a root
If a number is not a perfect square, we estimate between two known roots. Since $\sqrt{49} = 7$ and $\sqrt{64} = 8$:

$$
7 < \sqrt{50} < 8
$$

so $\sqrt{50}$ is a little more than $7$.`,
                estimatedDuration: 14,
              },
            ],
            test: {
              title: 'Squares and Square Roots — Quick Test',
              questions: [
                q('The value of 12² is:', '12 × 12 = 144.', '124', '*144', '122', '154'),
                q('The square root of 81 is:', '9 × 9 = 81, so √81 = 9.', '8', '*9', '18', '40'),
                q('Which of these numbers is a perfect square?', '36 = 6 × 6 is a perfect square; a perfect square cannot end in 2, 3, 7 or 8.', '18', '27', '*36', '48'),
                q('√50 lies between which two whole numbers?', 'Since √49 = 7 and √64 = 8, √50 is between 7 and 8.', '5 and 6', '6 and 7', '*7 and 8', '8 and 9'),
              ],
            },
            practice: {
              title: 'Practice: Squares and Roots',
              instructions:
                'List the perfect squares from 1 to 400. Then use prime factorisation to find the square roots of 196, 324 and 400, showing your pairing of factors.',
            },
          },
        ],
      },
      {
        name: 'Science',
        chapters: [
          {
            title: 'Crop Production and Management',
            description: 'The steps of farming from preparing the soil to storing the harvest.',
            topics: [
              {
                title: 'Agricultural Practices',
                explanation: md`## Growing a crop, step by step

Producing a crop follows a sequence of **agricultural practices**:

1. **Preparation of soil** — loosening and turning the soil (*ploughing* or *tilling*) so roots breathe and grow.
2. **Sowing** — placing good-quality seeds in the soil, by hand or with a *seed drill*.
3. **Adding manure and fertilisers** — replacing nutrients the soil has lost (*manuring*).
4. **Irrigation** — supplying water at the right times.
5. **Protecting from weeds** — removing unwanted plants (*weeding*).
6. **Harvesting** — cutting and gathering the ripe crop.
7. **Storage** — keeping the grain safe, dry and pest-free.

### Kharif and Rabi crops
- **Kharif crops** are sown in the rainy season (June–September) — paddy, maize, cotton.
- **Rabi crops** grow in winter (October–March) — wheat, gram, mustard.`,
                estimatedDuration: 14,
                images: [{ caption: 'The steps of crop production' }],
              },
              {
                title: 'Irrigation and Storage',
                explanation: md`## Watering the fields

Supplying water to crops is called **irrigation**. Traditional methods lift water using cattle or hand pumps, while modern methods save water:

- **Sprinkler system** — sprays water like rain, good for uneven land and sandy soil.
- **Drip system** — delivers water **drop by drop** right at the roots, wasting almost none. This is the most water-efficient method.

## Keeping the harvest safe

Freshly harvested grain has moisture, so it must be **dried** in the sun before storage; otherwise **microorganisms and pests** spoil it. Farmers store grain in *granaries* and *silos*, and large amounts are kept in huge buffer stocks with dried neem leaves or other protection.

> Golden rule of storage: **dry grain, clean space, no pests.**`,
                estimatedDuration: 12,
              },
            ],
            test: {
              title: 'Crop Production — Quick Test',
              questions: [
                q('Loosening and turning of the soil is called:', 'This first step of preparing the soil is ploughing (tilling).', '*Ploughing', 'Harvesting', 'Threshing', 'Winnowing'),
                q('Supplying water to crops is known as:', 'Watering the crops is called irrigation.', 'Manuring', '*Irrigation', 'Sowing', 'Weeding'),
                q('Which method of irrigation saves the most water?', 'Drip irrigation delivers water drop by drop to the roots, wasting very little.', 'Flood', 'Sprinkler', '*Drip', 'Canal'),
                q('Wheat and gram, sown in winter, are examples of:', 'Winter-season crops (October–March) are called rabi crops.', 'Kharif crops', '*Rabi crops', 'Weeds', 'Fibre crops'),
              ],
            },
            practice: {
              title: 'Practice: From Seed to Harvest',
              instructions:
                'List the seven steps of crop production in the correct order. Beside each, write one line explaining why that step matters for a healthy harvest.',
            },
          },
          {
            title: 'Microorganisms: Friend and Foe',
            description: 'The tiny living things all around us — the ones that help and the ones that harm.',
            topics: [
              {
                title: 'The World of Microorganisms',
                explanation: md`## Life too small to see

**Microorganisms** (or microbes) are living things so small they can only be seen through a **microscope**. They live almost everywhere — in soil, water, air, and inside our bodies.

They fall into five main groups:

| Group | Example |
|:------|:--------|
| **Bacteria** | *Lactobacillus* (makes curd) |
| **Fungi** | Bread mould, yeast |
| **Protozoa** | *Amoeba*, *Plasmodium* |
| **Algae** | *Chlamydomonas*, *Spirogyra* |
| **Viruses** | Cold and flu viruses |

**Viruses** are unusual — they only come alive and reproduce *inside* a living host cell.

> Microbes may be tiny, but they carry out huge jobs, from making our food to decaying dead matter and returning nutrients to the soil.`,
                estimatedDuration: 12,
              },
              {
                title: 'Useful and Harmful Microbes',
                explanation: md`## Friends and foes

Some microorganisms are our **friends**:
- **Bacteria** turn milk into **curd** and help make cheese.
- **Yeast** is used in **baking** (making bread rise) and in brewing.
- Microbes are used to make **medicines** such as **antibiotics** (for example, penicillin).
- In the soil, they **decompose** waste and **fix nitrogen** for plants.

Others are **foes** that cause disease. Disease-causing microbes are called **pathogens**:

| Disease | Caused by |
|:--------|:----------|
| Tuberculosis, cholera | Bacteria |
| Malaria | Protozoan (*Plasmodium*) |
| Common cold, flu | Viruses |

Many diseases spread through air, water, food or carriers like the **mosquito**. Good hygiene, clean water and **vaccination** keep these foes away.`,
                estimatedDuration: 13,
              },
            ],
            test: {
              title: 'Microorganisms — Quick Test',
              questions: [
                q('Curd is formed from milk by the action of:', 'Bacteria (Lactobacillus) turn milk into curd.', '*Bacteria', 'Viruses', 'Algae', 'Protozoa'),
                q('Which microorganism causes malaria?', 'Malaria is caused by a protozoan called Plasmodium, spread by mosquitoes.', 'Bacteria', 'Fungi', '*Protozoa', 'Algae'),
                q('Microorganisms are studied with the help of a:', 'They are too small to see and need a microscope.', 'Telescope', '*Microscope', 'Periscope', 'Magnifying glass only'),
                q('Yeast is used mainly in:', 'Yeast makes bread dough rise during baking.', 'Making curd', '*Baking bread', 'Curing malaria', 'Fixing nitrogen'),
              ],
            },
            practice: {
              title: 'Practice: Friend or Foe',
              instructions:
                'Make a two-column table headed “Useful” and “Harmful”. Sort at least eight microorganisms or their effects into the correct column, and write one line explaining each.',
            },
          },
          {
            title: 'Force and Pressure',
            description: 'Pushes and pulls, the kinds of forces, and how pressure depends on area.',
            topics: [
              {
                title: 'Forces: Push and Pull',
                explanation: md`## What is a force?

A **force** is simply a **push or a pull** on an object. We cannot see a force, but we see what it *does*: a force can

- **move** a stationary object,
- **stop** or **slow** a moving one,
- **change the direction** of motion, and
- **change the shape** of an object (like squashing dough).

### Contact and non-contact forces
- **Contact forces** act only by touching:
  - **Muscular force** — used to lift, push or pull.
  - **Friction** — opposes motion between two surfaces.
- **Non-contact forces** act from a distance:
  - **Gravitational force** — pulls everything towards the Earth.
  - **Magnetic force** and **electrostatic force**.

When two forces act on an object, the **net force** decides the result. Equal and opposite forces cancel out.`,
                estimatedDuration: 12,
              },
              {
                title: 'Pressure',
                explanation: md`## Force spread over area

**Pressure** is the force acting on a unit **area** of a surface:

$$
\text{Pressure} = \frac{\text{Force}}{\text{Area}}
$$

For the *same* force, a **smaller area** gives a **greater pressure**. This one idea explains many everyday things:

- A **sharp knife** cuts easily because its thin edge presses a large force onto a tiny area.
- A **camel's broad feet** spread its weight over a large area, lowering the pressure so it does not sink into sand.
- **Nails and pins** are pointed so they slip into wood or paper.

### Pressure in fluids
Liquids and gases (fluids) also exert pressure — in **all directions**. The deeper you go in water, the greater the pressure. The air around us presses on everything too; this is called **atmospheric pressure**.`,
                estimatedDuration: 12,
              },
            ],
            test: {
              title: 'Force and Pressure — Quick Test',
              questions: [
                q('A force is best described as a:', 'A force is a push or a pull acting on an object.', '*Push or pull', 'Colour', 'Sound', 'Smell'),
                q('Gravity is an example of a:', 'Gravity acts without any contact, so it is a non-contact force.', 'Contact force', '*Non-contact force', 'Muscular force', 'Frictional force'),
                q('For the same force, pressure is greater when the area is:', 'Pressure = force ÷ area, so a smaller area gives a larger pressure.', 'Larger', '*Smaller', 'Zero', 'Unchanged'),
                q('A camel’s broad feet help it walk on sand because they:', 'Broad feet spread the weight over more area, reducing the pressure.', 'increase the pressure', '*reduce the pressure', 'add more force', 'remove friction'),
              ],
            },
            practice: {
              title: 'Practice: Pressure Around Us',
              instructions:
                'Using the idea that pressure = force ÷ area, explain in your own words why a sharp knife cuts better than a blunt one, why school bags have wide straps, and why a camel has broad feet.',
            },
          },
        ],
      },
      {
        name: 'English',
        chapters: [
          {
            title: 'The Best Christmas Present in the World',
            description: 'A moving story of a wartime truce and the human longing for peace.',
            topics: [
              {
                title: 'The Story',
                explanation: md`## The story

The narrator buys a battered old **writing desk** at a junk shop. Repairing it, he finds a secret drawer holding a **faded letter** dated 1914, written by an officer named **Jim Macpherson** to his wife Connie.

The letter describes an extraordinary event: on **Christmas Day, 1914**, during the First World War, the guns fell silent. A German soldier called out *"Happy Christmas!"*, and enemy soldiers climbed out of their trenches to shake hands, share food, and even play a game of **football** together in No Man's Land — the **Christmas truce**.

Moved by the letter, the narrator traces the address. There he finds an old, confused lady named **Connie Macpherson**, now over a hundred years old. He gently gives her back the letter as *"the best Christmas present in the world."*`,
                estimatedDuration: 13,
                images: [{ caption: 'The 1914 Christmas truce' }],
              },
              {
                title: 'The Theme of Peace',
                explanation: md`## Why the story matters

At its heart, the story shows the deep human wish for **peace**, strong enough to shine through even in the middle of a terrible war.

Key ideas to notice:
- **Shared humanity** — the "enemies" discover they are ordinary men who miss their families, just like each other.
- **Kindness endures** — the narrator's small act of returning the letter brings joy to a lonely old woman.
- **Memory** — the letter keeps a precious moment alive for a hundred years.

> The title has a double meaning: the football match and truce were one "best present" of peace in 1914, and the *returned letter* is another, given to Connie in the present day.

This story by **Michael Morpurgo** reminds us that compassion can cross even the deepest divides.`,
                estimatedDuration: 8,
              },
            ],
            test: {
              title: 'The Best Christmas Present — Quick Test',
              questions: [
                q('During the Christmas truce, the enemy soldiers chose to:', 'They stopped fighting and celebrated together, even playing football.', 'Keep fighting', '*Celebrate together', 'Run away', 'Sleep'),
                q('The old letter in the story was found hidden inside an old:', 'The narrator found it in a secret drawer of a writing desk.', 'Book', '*Desk', 'Box of toys', 'Coat'),
                q('The main message of the story is about:', 'The story highlights the human longing for peace, even during war.', 'War', '*Peace', 'Money', 'Travel'),
                q('The letter in the story was written in the year:', 'It describes the Christmas truce of 1914, during the First World War.', '1918', '*1914', '1945', '1939'),
              ],
            },
            practice: {
              title: 'Practice: A Letter of Peace',
              instructions:
                'Imagine you are a soldier who took part in the Christmas truce. Write a short letter to your family (one or two paragraphs) describing what happened and how it made you feel.',
            },
          },
          {
            title: 'The Tsunami',
            description: 'True stories of courage and survival during the 2004 Indian Ocean tsunami.',
            topics: [
              {
                title: 'Survival Stories',
                explanation: md`## Real stories from a real disaster

On **26 December 2004**, a powerful undersea earthquake triggered a **tsunami** — a series of giant sea waves — that struck the coasts around the Indian Ocean, including India, Sri Lanka, Indonesia and Thailand.

The chapter shares true accounts of survival:
- **Ignesious**, on Katchall island, lost much of his family but survived.
- **Sanjeev**, a policeman, saved his wife and others but tragically lost his own life helping them.
- On a beach in Thailand, a ten-year-old English girl, **Tilly Smith**, remembered a **geography lesson** about tsunamis. Seeing the sea behave strangely — bubbling and receding — she warned her parents, who helped clear the beach and **saved dozens of lives**.

Animals, too, sensed danger early and fled to higher ground before the waves arrived.`,
                estimatedDuration: 12,
              },
              {
                title: "Nature's Fury",
                explanation: md`## Power, courage and preparation

The tsunami reveals both the **immense power of nature** and the **courage of ordinary people** in a crisis.

Two lessons stand out:
- **Knowledge saves lives.** Tilly Smith's school lesson let her recognise the warning signs — the sea drawing back suddenly. Understanding a hazard is the first defence against it.
- **Calm and quick thinking matter.** Those who acted early, warned others and moved to higher ground survived.

> Because of tragedies like this, countries now run **tsunami warning systems** and teach people what to do: move inland and to higher ground the moment the sea behaves strangely or an alert is given.

The chapter honours both the victims and the everyday heroes of that day.`,
                estimatedDuration: 9,
              },
            ],
            test: {
              title: 'The Tsunami — Quick Test',
              questions: [
                q('A tsunami is a series of huge:', 'A tsunami is made of giant sea waves, usually caused by an undersea earthquake.', 'Storms', '*Sea waves', 'Earthquakes', 'Fires'),
                q('Knowledge from her geography lesson helped Tilly Smith to:', 'She recognised the warning signs and warned others, saving many lives.', 'Swim faster', '*Warn others', 'Hide', 'Find food'),
                q('The tsunami described in the chapter struck in the year:', 'It refers to the Indian Ocean tsunami of December 2004.', '1999', '2001', '*2004', '2010'),
                q('Before the waves came, many animals were seen to:', 'Animals sensed the danger and fled to higher ground.', 'fall asleep', '*move to higher ground', 'jump into the sea', 'do nothing'),
              ],
            },
            practice: {
              title: 'Practice: Disaster Ready',
              instructions:
                'List the safety steps a person should follow during a natural disaster such as a tsunami or earthquake. Then explain, in a few sentences, why staying calm and acting quickly can save lives.',
            },
          },
          {
            title: 'Glimpses of the Past',
            description: "A picture-story tracing India's journey towards freedom.",
            topics: [
              {
                title: "India's Freedom Struggle",
                explanation: md`## A story told in pictures

*Glimpses of the Past* is unusual — it is a **picture-story**, told through a series of illustrations with captions, tracing India's path from **British rule** towards **independence**.

It shows how British policies hurt Indian farmers, weavers and rulers, and how growing anger united very different people in a shared desire for **freedom**. Ordinary citizens, thinkers and leaders all began to question injustice and to dream of self-rule (*swaraj*).

> Because it is a comic-strip style narrative, the pictures do as much storytelling as the words — a reminder that history can be shown as well as written.`,
                estimatedDuration: 13,
              },
              {
                title: 'Key Events',
                explanation: md`## Milestones on the road to freedom

The chapter highlights turning points in the long struggle:

| Year / Event | Why it mattered |
|:-------------|:----------------|
| **1757** | British power grows after the Battle of Plassey |
| **1857** | A great uprising against British rule — a major turning point |
| **Late 1800s** | Reformers and leaders unite people against injustice |
| **1947** | India finally wins independence |

The **revolt of 1857** is shown as a spark that stirred national feeling. Later, thinkers and leaders spread ideas of unity, education and self-respect that carried the movement forward.

> Theme: injustice, however powerful, can be resisted when people **stand together** for a common cause.`,
                estimatedDuration: 10,
              },
            ],
            test: {
              title: 'Glimpses of the Past — Quick Test',
              questions: [
                q('The chapter is presented mainly in the form of a:', 'It is a picture-story, told through illustrations with captions.', 'Poem', '*Picture-story', 'Letter', 'Play'),
                q('A major uprising against British rule took place in:', 'The revolt of 1857 was a turning point in the freedom struggle.', '*1857', '1757', '1947', '1900'),
                q('The chapter is chiefly about India’s struggle for:', 'It focuses on the fight for freedom from British rule.', 'Trade', '*Freedom', 'Land', 'Sport'),
                q('India finally won its independence in the year:', 'India became independent in 1947.', '1857', '1930', '*1947', '1950'),
              ],
            },
            practice: {
              title: 'Practice: Timeline',
              instructions:
                'Create a simple timeline of the key events in India’s freedom struggle mentioned in the chapter (from 1757 to 1947). For each event, add one line on why it was important.',
            },
          },
        ],
      },
    ],
  },
];

type Row = Record<string, unknown>;

const standardRows: Row[] = [];
const subjectRows: Row[] = [];
const chapterRows: Row[] = [];
const topicRows: Row[] = [];
const topicImageRows: Row[] = [];
const testRows: Row[] = [];
const questionRows: Row[] = [];
const optionRows: Row[] = [];
const practiceRows: Row[] = [];

content.forEach((std, sIdx) => {
  const standardId = randomUUID();
  standardRows.push({ id: standardId, name: std.name, order: sIdx + 1 });

  std.subjects.forEach((sub, subIdx) => {
    const subjectId = randomUUID();
    subjectRows.push({ id: subjectId, standardId, name: sub.name, order: subIdx + 1 });

    sub.chapters.forEach((ch, chIdx) => {
      const chapterId = randomUUID();
      chapterRows.push({ id: chapterId, subjectId, title: ch.title, description: ch.description ?? null, order: chIdx + 1 });

      ch.topics.forEach((tp, tpIdx) => {
        const topicId = randomUUID();
        topicRows.push({
          id: topicId,
          chapterId,
          title: tp.title,
          explanation: tp.explanation,
          estimatedDuration: tp.estimatedDuration,
          order: tpIdx + 1,
        });
        (tp.images ?? []).forEach((im, imIdx) => {
          topicImageRows.push({
            id: randomUUID(),
            topicId,
            imageUrl: img(tp.title),
            caption: im.caption ?? null,
            displayOrder: imIdx + 1,
          });
        });
      });

      const testId = randomUUID();
      testRows.push({ id: testId, chapterId, title: ch.test.title });
      ch.test.questions.forEach((question) => {
        const questionId = randomUUID();
        questionRows.push({ id: questionId, testId, question: question.question, explanation: question.explanation ?? null });
        question.options.forEach((op) => {
          optionRows.push({ id: randomUUID(), questionId, optionText: op.text, isCorrect: op.correct ?? false });
        });
      });

      practiceRows.push({ id: randomUUID(), chapterId, title: ch.practice.title, instructions: ch.practice.instructions ?? null });
    });
  });
});

async function main(): Promise<void> {
  await db.transaction(async (tx) => {
    // Reset content (children first) so re-running always produces a clean tree.
    // Student standard selections are cleared because standards.id is referenced
    // with onDelete: 'restrict'. Auth/user/admin tables are left untouched.
    await tx.delete(options);
    await tx.delete(questions);
    await tx.delete(tests);
    await tx.delete(topicImages);
    await tx.delete(topics);
    await tx.delete(practices);
    await tx.delete(chapters);
    await tx.delete(subjects);
    await tx.delete(studentProfiles);
    await tx.delete(standards);

    await tx.insert(standards).values(standardRows);
    await tx.insert(subjects).values(subjectRows);
    await tx.insert(chapters).values(chapterRows);
    await tx.insert(topics).values(topicRows);
    if (topicImageRows.length) await tx.insert(topicImages).values(topicImageRows);
    await tx.insert(tests).values(testRows);
    await tx.insert(questions).values(questionRows);
    await tx.insert(options).values(optionRows);
    await tx.insert(practices).values(practiceRows);
  });

  logger.info(
    {
      standards: standardRows.length,
      subjects: subjectRows.length,
      chapters: chapterRows.length,
      topics: topicRows.length,
      topicImages: topicImageRows.length,
      tests: testRows.length,
      questions: questionRows.length,
      options: optionRows.length,
      practices: practiceRows.length,
    },
    'Sample content seeded',
  );
}

try {
  await main();
} catch (error) {
  logger.error({ err: error }, 'Failed to seed sample content');
  await pool.end();
  process.exit(1);
}

await pool.end();

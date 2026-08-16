import { md, q, type SeedChapter } from '../types.js';

/**
 * Class 1 EVS — ten chapters of two topics each, from Myself out to Keeping
 * Clean and Safe.
 *
 * The app turns a topic into a run of pages: the explanation is split on every
 * `## ` heading (a `### ` does NOT split), then one page per activity. So the
 * `## ` headings below are page breaks, not decoration — each one starts a fresh
 * screen for a six-year-old. Two rules follow from that:
 *
 * - Keep a page short. Anything past roughly 600 characters is a wall of text on
 *   a phone. Where a lesson had four `### ` sections glued into one page, the
 *   subheadings were promoted to `## ` — same words, four readable pages.
 * - This subject leans on wide tables. A page should never be a bare grid, so
 *   every table page opens with a lead line. Where a table was long enough to
 *   fill a page on its own it is split across two pages by repeating the header
 *   row — no row is ever dropped.
 *
 * Fill-in blanks are written with escaped underscores (\_\_\_). Bare underscore
 * runs get parsed as Markdown emphasis and silently eat the text between them.
 */
export const evsChapters: SeedChapter[] = [
  {
    title: 'Myself',
    description: 'We learn about our own name, age and birthday, the parts of our body and the five senses that help us know the world.',
    topics: [
      {
        title: 'This Is Me',
        estimatedDuration: 6,
        // The name, age, birthday and "what makes me special" sections were four
        // `### ` blocks in one page. Age, birthday and special are now `## `; the
        // name section stays with the greeting so page one is not two lines long.
        explanation: md`## This Is Me
Hello! Let us talk about a very special person — **you**.

### My name
Every child has a **name**. Your family chose it for you when you were a baby.

- Riya
- Aarav
- Saba
- Mohit

When the teacher calls your name, you stand up and say, "Present, teacher."

## My age
Your **age** tells how many years old you are. Most children in Class 1 are **six** years old.
Every year you grow one year older, and a little taller too.

## My birthday
The day you were born comes back once every year. That day is your **birthday**.
Saba was born on 14 January. So 14 January is her birthday. Her Aaji makes sweet halwa for her on that day.

## What makes me special
No two children are exactly the same, and that is a lovely thing.

| Riya | Aarav |
|---|---|
| loves to sing | loves to run |
| has curly hair | has straight hair |
| likes yellow best | likes green best |

Some children run fast. Some draw well. Some are very kind and share their tiffin.

**You are special just the way you are.**
`,
        activities: [
          'Say your own name loudly and clearly.',
          'Stand up and say Present, teacher, when your name is called.',
          'Count on your fingers how many years old you are.',
          'Tell the class the date of your birthday.',
          'Draw yourself and show one thing you do well.',
        ],
      },
      {
        title: 'My Body and My Five Senses',
        estimatedDuration: 8,
        explanation: md`## The Parts of My Body
Your body helps you eat, play, learn and hug the people you love.

### From head to toe
- **Head** — it sits on top and has hair on it
- **Face** — with two eyes, two ears, one nose and one mouth
- **Neck** — it holds up your head
- **Two hands** — each hand has 5 fingers
- **Two legs** — each foot has 5 toes
- **Back and tummy**

Count with me: 2 eyes, 2 ears, 1 nose, 1 mouth, 2 hands, 2 legs.

## My Five Senses
We learn about the world with our **five senses**.

| Sense | Body part | It tells us about |
|---|---|---|
| Sight | eyes | a red hibiscus flower |
| Hearing | ears | the school bell |
| Smell | nose | hot roti in the kitchen |
| Taste | tongue | sweet, sour, salty and bitter |
| Touch | skin | soft, hard, hot and cold |

## Try it now
1. Shut your eyes. Can you hear a crow? That is **hearing**.
2. Hold a cold water bottle. That is **touch**.
3. Rub a tulsi leaf and smell it. That is **smell**.

> Two eyes to see, \
> two ears to hear, \
> one little nose \
> to smell what is near!

## Take care of your body
Wash your hands, brush your teeth, eat good food and sleep well. A happy body helps you learn.
`,
        images: [
          { caption: 'A smiling child with labels pointing to the head, eyes, ears, nose, mouth, hands and legs.' },
          { caption: 'Five pictures for the five senses: eyes, ears, a nose, a tongue and a hand.' },
        ],
        activities: [
          'Touch your head, your neck, your hands and your feet.',
          'Count your fingers, then count your toes.',
          'Listen with your eyes shut and say what you can hear.',
          'Point to the part of your body that smells hot roti.',
          'Brush your teeth to keep your body happy.',
        ],
      },
    ],
    test: {
      title: 'Myself — Quick Test',
      questions: [
        q(
          'Which part of the body do we use to hear the school bell?',
          'We hear sounds with our ears.',
          'Nose',
          '*Ears',
          'Eyes',
          'Hands',
        ),
        q(
          'How many senses do we have?',
          'Sight, hearing, smell, taste and touch make five senses.',
          'Three',
          'Four',
          '*Five',
          'Ten',
        ),
        q(
          'The day you were born comes back every year. What do we call that day?',
          'That special day is called your birthday.',
          'Holiday',
          '*Birthday',
          'Sunday',
          'School day',
        ),
        q(
          'Saba eats a laddoo and says it is sweet. Which sense is she using?',
          'We know sweet, sour and salty with our tongue, and that sense is taste.',
          'Smell',
          'Sight',
          '*Taste',
          'Hearing',
        ),
      ],
    },
    practice: {
      title: 'My Own Name Card',
      instructions:
        'Take a sheet of paper and write your full name on it in big letters, then draw a picture of yourself beside it. Ask an elder at home on which date you were born and write that date under your drawing. Show the card to your teacher and tell the class one thing that makes you special.',
    },
  },
  {
    title: 'My Family',
    description: 'We meet small families and big families, learn what each member does and how we help at home.',
    topics: [
      {
        title: 'Small Families and Big Families',
        estimatedDuration: 7,
        explanation: md`## Who Is in a Family?
A **family** is the people who live together and care for one another.

### A small family
Aarav lives with his mother, his father and his baby sister. There are four of them.
That is a **small family**.

## A big family
Riya lives with her mother, her father, her brother, her Aaji and her Ajoba. There are six of them.
That is a **big family**.

## Families are not all the same
- Some children live with their grandparents.
- Some children live with only their mother, or only their father.
- Some children live with an uncle and an aunt.

Every family is a good family. What matters is the love inside it.

## Names we use at home
In most homes we call each person by a loving word, not by their name.

| Person | We often call them |
|---|---|
| Mother | Aai, Mummy, Ammi |
| Father | Baba, Papa, Abbu |
| Grandmother | Aaji, Dadi, Nani |
| Grandfather | Ajoba, Dada, Nana |
| Elder sister | Tai, Didi |
| Elder brother | Dada, Bhaiya |

Ask at home what you call each person in your family. Different families use different words, and all of them are right.
`,
        images: [{ caption: 'A family photo with a mother, a father, two children, an Aaji and an Ajoba sitting together.' }],
        activities: [
          'Count the people who live in your home.',
          'Tell us whether yours is a small family or a big family.',
          'Say the word you use at home for your grandmother.',
          'Draw one person from your family and write their name.',
          'Introduce your family to a friend, one person at a time.',
        ],
      },
      {
        title: 'Helping at Home and Loving Our Elders',
        estimatedDuration: 7,
        // Already three well sized pages, so only the activities were added.
        explanation: md`## Everyone Does Something
In a family each person does some work. When all of us help, the work becomes light.

| Who | What they may do |
|---|---|
| Aai | goes to work, cooks the dal |
| Baba | goes to work, brings the vegetables |
| Aaji | tells stories, dries the papad |
| Ajoba | waters the tulsi, takes the children to the park |
| Elder sister | helps with homework |

Any grown-up in the family can cook, and any grown-up can go to work.

## Small Hands Can Help Too
You are six years old. You can help every single day.

1. Keep your shoes in the rack.
2. Put your plate in the sink after eating.
3. Fold your school uniform.
4. Water the tulsi plant.
5. Put your toys back in the basket.
6. Sit and play with your baby brother or sister.

## Loving Our Elders
- Say namaste or salaam when someone comes home.
- Listen quietly when Aaji is speaking.
- Say **please**, **thank you** and **sorry**.
- Sit with Ajoba and hear his stories.
- On Diwali, take the blessings of your elders.
- Never shout at anyone at home.

> Help a little, \
> smile a lot, \
> that makes the happiest \
> family we have got!
`,
        activities: [
          'Sort your toys back into the basket after playing.',
          'Act out how you fold your school uniform.',
          'Say please, thank you and sorry today at home.',
          'Tell one job that Aaji or Ajoba does every day.',
          'Listen quietly while an elder tells you a story.',
        ],
      },
    ],
    test: {
      title: 'My Family — Quick Test',
      questions: [
        q(
          'Riya lives with her mother, father, brother, Aaji and Ajoba. What kind of family is this?',
          'A family with grandparents and many members living together is a big family.',
          'A small family',
          '*A big family',
          'No family',
          'A school',
        ),
        q(
          'Which word do many children in India use for their grandmother?',
          'Aaji, Dadi and Nani are all words for grandmother.',
          '*Aaji',
          'Tai',
          'Baba',
          'Dada',
        ),
        q(
          'Which of these is a way a Class 1 child can help at home?',
          'Keeping your shoes in the rack is a small job you can do yourself.',
          'Cooking dal on the gas stove',
          '*Keeping your shoes in the rack',
          'Driving the auto rickshaw',
          'Carrying a very heavy bag',
        ),
        q(
          'Aaji gives Mohit a new box of crayons. What should Mohit say?',
          'We say thank you when someone gives us something.',
          'Nothing at all',
          'Give me more',
          '*Thank you, Aaji',
          'Go away',
        ),
      ],
    },
    practice: {
      title: 'My Family Drawing',
      instructions:
        'Draw all the people who live in your home, and write the name of each one below the drawing. Ask an elder to tell you one job that each person does every day and say those jobs out loud in class. Then choose one job you will do at home for a whole week.',
    },
  },
  {
    title: 'My School',
    description: 'We look at our classroom, the people who work in our school and the rules that keep everyone happy.',
    topics: [
      {
        title: 'My Classroom, My Teacher and My Friends',
        estimatedDuration: 7,
        explanation: md`## Welcome to My School
School is the place where we learn, play and make friends.

### My classroom
Our classroom has a blackboard, chalk and a duster. We sit on benches.
There is a chart of numbers on one wall and a chart of letters on another.
Our water bottles stand in a row near the door, and there is a big window that lets the sunlight in.

## My teacher
Our teacher teaches us to read, write, count and sing. She helps us when we cannot do something.
When we do good work she smiles and says, "Well done!"
If you do not understand something, raise one hand and ask. Asking is a smart thing to do.

## My friends
Riya, Aarav, Saba and Mohit sit near one another.

- They share their crayons.
- They play kho kho in the ground.
- They help a friend who has fallen down.
- They never call anyone a bad name.

## People who work in our school
Many people work together so that our school runs well.

| Person | What they do |
|---|---|
| Teacher | teaches us |
| Head teacher | looks after the whole school |
| Peon | rings the bell and brings the chalk |
| Cook | makes the mid day meal |
| Sweeper | keeps the school clean |

We say thank you to each one of them.
`,
        images: [{ caption: 'A Class 1 classroom with a blackboard, benches, a number chart and children raising their hands.' }],
        activities: [
          'Point to the blackboard and the window in your classroom.',
          'Count the benches in your row.',
          'Look at the number chart on the wall and read it aloud.',
          'Say good morning to your teacher tomorrow.',
          'Tell the names of three friends who sit near you.',
        ],
      },
      {
        title: 'Things in School and Our School Rules',
        estimatedDuration: 6,
        explanation: md`## Things We Use in School
Open your bag and look around your class. Every thing here has its own use.

| Thing | What we do with it |
|---|---|
| Slate and chalk | write and rub out |
| Notebook and pencil | write and draw |
| Eraser | rub out a mistake |
| Blackboard | the teacher writes on it |
| School bag | carry our books |
| Water bottle | drink water |
| Ball and rope | play in the ground |

Keep your things with care. Do not tear the pages of a book, and do not scribble on the desk.

## Our School Rules
Rules are not to trouble us. Rules keep everybody safe and happy.

1. Come to school on time.
2. Wear a clean uniform.
3. Stand in a line for the assembly.
4. Sit quietly and listen in class.
5. Raise your hand before you speak.
6. Throw waste only in the dustbin.
7. Walk on the stairs, do not run.
8. Wash your hands before the mid day meal.

## Good behaviour
- Wish your teacher, "Good morning, teacher."
- Say sorry if you hurt someone.
- Wait for your turn at the water tap.
- Share your things with a friend who has none.
- Never laugh at a friend who makes a mistake.

> Come on time, \
> stand in a line, \
> keep it clean, \
> and school is fine!
`,
        activities: [
          'Find your eraser and your pencil inside your school bag.',
          'Match each thing with its use: chalk, eraser, water bottle.',
          'Stand in a line the way you do for the assembly.',
          'Read the eight school rules aloud, one by one.',
          'Walk slowly on the stairs today, do not run.',
        ],
      },
    ],
    test: {
      title: 'My School — Quick Test',
      questions: [
        q(
          'Where should we throw a piece of waste paper in school?',
          'All waste goes into the dustbin, never on the floor.',
          'On the floor',
          'Out of the window',
          '*In the dustbin',
          'In the school bag',
        ),
        q(
          'What should we do before we speak in class?',
          'We raise one hand and wait for the teacher to call our name.',
          'Shout out loudly',
          '*Raise our hand',
          'Stand on the bench',
          'Run to the door',
        ),
        q(
          'Who rings the school bell and brings the chalk to the class?',
          'The peon rings the bell and helps the teachers with these things.',
          'The cook',
          'The head teacher',
          '*The peon',
          'The bus driver',
        ),
        q(
          'Aarav falls down while playing in the ground. What should a good friend do?',
          'A good friend helps at once and calls a grown-up for help.',
          'Laugh at him',
          'Walk away',
          '*Help him up and tell the teacher',
          'Take his ball',
        ),
      ],
    },
    practice: {
      title: 'My Classroom Picture',
      instructions:
        'Draw your classroom in your notebook with the blackboard, the benches, the window and your own place in it. Write down three school rules that you follow every day. Then tell a friend which rule you find the hardest to remember.',
    },
  },
  {
    title: 'My Home and Neighbourhood',
    description: 'We see the many kinds of houses people live in and the useful places that stand near our home.',
    topics: [
      {
        title: 'Kinds of Houses and the Rooms Inside',
        estimatedDuration: 7,
        // The five kinds of house filled a whole page on their own, so the table
        // carries on to a second page with its header row repeated.
        explanation: md`## A Home Keeps Us Safe
A house keeps us safe from the hot sun, the rain, the cold and from insects.

### Houses are of many kinds
| Kind of house | Made of | Where we see it |
|---|---|---|
| Hut | mud, bamboo and dry grass | in a village |
| Flat | bricks and cement, in a tall building | in a city |
| Bungalow | bricks and cement, with a garden | in a town or a city |

## More kinds of houses
Some homes can be folded and carried away, and some float on the water.

| Kind of house | Made of | Where we see it |
|---|---|---|
| Tent | cloth and poles | where people move from place to place |
| House boat | wood, floating on water | on a lake in Kashmir |

No house is better than another house. A home is happy when the people inside it care for one another.

## Rooms and their uses
Walk from room to room in your home and see what happens in each one.

| Room | What we do there |
|---|---|
| Kitchen | cook the food |
| Bedroom | sleep and rest |
| Living room | sit and talk with guests |
| Bathroom | bathe and wash |
| Verandah or balcony | dry the clothes and sit in the evening |

Some homes have only one room. The family cooks, eats and sleeps in that same room, and it is a real home too.

## Take care of your home
- Keep your slippers in their place.
- Put things back where they belong.
- Do not draw on the walls.
- Open the windows in the morning to let in fresh air and sunlight.
`,
        images: [{ caption: 'Four kinds of homes side by side: a village hut, a flat in a tall building, a bungalow and a house boat.' }],
        activities: [
          'Count the rooms in your home.',
          'Tell what your family does in the kitchen.',
          'Draw the house you live in.',
          'Sort your slippers and keep them in their place.',
          'Look out of a window and find what kind of houses you can see.',
        ],
      },
      {
        title: 'My Street and the Places Near My Home',
        estimatedDuration: 7,
        explanation: md`## Around My Home
The area around your home is your **neighbourhood**. The people who live near you are your **neighbours**.

### On my street
Riya walks down her street and sees so many things.

- A tall gulmohar tree
- An auto rickshaw waiting at the corner
- A street light
- A dustbin
- Children playing hopscotch
- The vegetable seller pushing her cart

## Places near my home
Many useful places stand close to our houses.

| Place | Why we go there |
|---|---|
| Shop | to buy rice, dal, soap and biscuits |
| Vegetable market | to buy tomatoes, bhindi and onions |
| Clinic | when we are unwell |
| Park | to play and to run |

## More places we go to
A little further down the road there are more places we need.

| Place | Why we go there |
|---|---|
| Post office | to post a letter |
| School | to learn |
| Bus stop | to catch a bus |
| Temple, mosque or church | to pray |

Near the home of Riya there is a temple, a mosque and a church. People go to different places to pray, and they all live together as good neighbours.

## Being a good neighbour
- Say namaste or salaam to the people you meet.
- Do not throw waste on the street.
- Help an old neighbour carry a light bag.
- Play without making too much noise.
- Share sweets with your neighbours on Diwali, Eid and Christmas.
`,
        activities: [
          'Look out of your door and name three things on your street.',
          'Tell where your family goes to buy vegetables.',
          'Draw the shop that is nearest to your home.',
          'Say namaste to a neighbour you meet today.',
          'Walk to the park with an elder and count the trees there.',
        ],
      },
    ],
    test: {
      title: 'My Home and Neighbourhood — Quick Test',
      questions: [
        q(
          'A house made of mud, bamboo and dry grass is called a',
          'A small village house of mud and grass is called a hut.',
          '*hut',
          'flat',
          'bungalow',
          'house boat',
        ),
        q(
          'In which room of the house is the food cooked?',
          'Food is cooked in the kitchen.',
          'Bedroom',
          '*Kitchen',
          'Bathroom',
          'Living room',
        ),
        q(
          'Where do we go when we are unwell?',
          'A doctor sees us at the clinic when we are unwell.',
          'To the park',
          'To the post office',
          '*To the clinic',
          'To the bus stop',
        ),
        q(
          'What do we call the people who live near our home?',
          'The people who live near us are our neighbours.',
          'Teachers',
          '*Neighbours',
          'Shopkeepers',
          'Strangers',
        ),
      ],
    },
    practice: {
      title: 'Draw My Street',
      instructions:
        'Stand at your door with an elder and look carefully at your street, then draw it in your notebook with the houses, the trees and the shops. Mark the place you like the most with a small star. Ask an elder the name of one neighbour you had not met before and say a polite namaste to them.',
    },
  },
  {
    title: 'Plants Around Us',
    description: 'We learn the parts of a plant, the different kinds of plants and how to care for our green friends.',
    topics: [
      {
        title: 'The Parts of a Plant',
        estimatedDuration: 8,
        explanation: md`## Green Friends Everywhere
Look outside. Plants grow in pots, in gardens, at the side of the road and in the fields.

## The parts of a plant
A plant has many parts, and each part has its own job to do.

| Part | Where it is | What it does |
|---|---|---|
| Root | under the soil | holds the plant tight and drinks water |
| Stem | above the soil | carries water up and holds the branches |
| Leaf | on the stem | makes food for the plant in the sunlight |
| Flower | on the plant | it is pretty, and a fruit grows from it |
| Fruit | comes after the flower | it holds the seeds inside |
| Seed | inside the fruit | a brand new plant grows from it |

## From a seed to a plant
1. Mohit puts a moong seed in wet soil.
2. In two days a tiny root goes down into the soil.
3. Then a small green shoot pushes up.
4. Soon two little leaves open out.

A plant needs **water**, **air**, **sunlight** and **soil** to grow well.

## Look and learn
Pick up a fallen leaf. It has a small stalk, a flat green part and thin lines called veins.
No two leaves are exactly the same, just like no two children are.

## Fill in the blanks
- The part of the plant under the soil is the \_\_\_
- Seeds are found inside the \_\_\_
`,
        activities: [
          'Point to the root, the stem and the leaf of a plant near you.',
          'Find a fallen leaf and trace its veins with your finger.',
          'Count the leaves on one small plant.',
          'Draw a plant with its root, stem, leaf, flower and fruit.',
          'Fill in the two blanks about the root and the seeds.',
        ],
      },
      {
        title: 'Kinds of Plants and How We Care for Them',
        estimatedDuration: 8,
        // Five kinds of plant in one table made a page nobody would read, so the
        // creeper and the climber move to a second page under the same header.
        explanation: md`## Big Plants and Small Plants
Plants are not all of one size. Look at how each kind grows.

| Kind | How it looks | Examples |
|---|---|---|
| Tree | very tall, with one thick hard stem called a trunk | mango, neem, banyan, coconut |
| Shrub | small and bushy, with many thin stems near the ground | tulsi, rose, hibiscus |
| Herb | small, with a soft green stem | coriander, mint, spinach |

## Plants that creep and climb
Some plants have a stem so soft that it cannot stand up by itself.

| Kind | How it looks | Examples |
|---|---|---|
| Creeper | soft stem that creeps along the ground | pumpkin, watermelon |
| Climber | soft stem that climbs up a stick or a wall | money plant, grape vine |

## What plants give us
- **Food** — mangoes, rice, dal and vegetables
- **Air to breathe** — the leaves give out the air we need
- **Shade** — sitting under a banyan tree is cool even in May
- **Wood** — for doors, chairs and pencils
- **Medicine** — tulsi and neem leaves
- **Beauty** — flowers for the puja and for the hair

## How to care for a plant
1. Water it every day, but do not pour too much.
2. Keep it where it gets sunlight.
3. Do not pluck leaves and flowers just for fun.
4. Do not carve or hammer nails into the bark of a tree.
5. Plant a small sapling in the monsoon and watch it grow with you.

> Water the plant, \
> keep it in the sun, \
> care for the green \
> and it will grow on!
`,
        images: [
          { caption: 'A plant with its root, stem, leaves, flower and fruit clearly labelled.' },
          { caption: 'A tall mango tree, a bushy tulsi shrub and a money plant climbing up a wall.' },
        ],
        activities: [
          'Look at a tree near your home and touch its thick trunk.',
          'Touch a money plant or another climber and see what it climbs on.',
          'Group these plants: mango, tulsi, mint, pumpkin.',
          'Say two things that plants give us.',
          'Draw the plant you like the best and colour it green.',
        ],
      },
    ],
    test: {
      title: 'Plants Around Us — Quick Test',
      questions: [
        q(
          'Which part of a plant stays under the soil and drinks water?',
          'The root holds the plant tight and takes water from the soil.',
          'Leaf',
          'Flower',
          '*Root',
          'Stem',
        ),
        q(
          'Where do we find the seeds of a plant?',
          'Seeds grow inside the fruit.',
          'Inside the root',
          '*Inside the fruit',
          'Inside the stem',
          'Under the leaf',
        ),
        q(
          'A mango plant is very tall and has one thick trunk. What do we call such a plant?',
          'A tall plant with one thick hard trunk is a tree.',
          'Shrub',
          'Herb',
          '*Tree',
          'Creeper',
        ),
        q(
          'Which of these does a plant need to grow?',
          'Plants need water, air, sunlight and soil.',
          'Chalk and paper',
          '*Water and sunlight',
          'Milk and sugar',
          'Chairs and tables',
        ),
      ],
    },
    practice: {
      title: 'My Leaf Book',
      instructions:
        'Collect five fallen leaves of different shapes and sizes from around your home, but do not pluck any from a plant. Stick them in your notebook and draw a line to show the stalk and the veins of each leaf. Ask an elder the name of each plant and write it beside the leaf.',
    },
  },
  {
    title: 'Animals Around Us',
    description: 'We meet pets, farm animals, wild animals and birds, and learn what they eat, where they live and how to be kind to them.',
    topics: [
      {
        title: 'Pets, Farm Animals, Wild Animals and Birds',
        estimatedDuration: 8,
        explanation: md`## Animals All Around
Some animals live with us. Some live in the forest. Some fly high in the sky.

### Pet animals
Pets live with people, and people look after them.

- **Dog** — it barks and keeps the house safe
- **Cat** — it says meow and loves warm corners
- **Parrot** and **pigeon** — some people keep birds
- **Fish** — kept in a tank or a bowl

A pet needs food, clean water, a place to sleep and a lot of love.

## Farm animals
The animals on a farm give us food, and some of them work for us.

| Animal | It gives us or does |
|---|---|
| Cow | milk |
| Buffalo | milk |
| Goat | milk |
| Hen | eggs |
| Bullock | pulls the cart and the plough |
| Sheep | wool for our sweaters |

The Ajoba of Mohit has a cow. Every morning Mohit gives her green grass and fresh water.

## Wild animals
Wild animals live in the forest and find their own food.
Lion, tiger, elephant, deer, monkey and bear are wild animals.
We may see them in a forest or in a zoo, but never at home.

## Birds around us
Crow, sparrow, pigeon, koel, peacock and parrot.
Birds have two wings, two legs, a beak and feathers. Most of them can fly.
The koel sings in the mango season and the peacock dances when the rain comes.
`,
        activities: [
          'Say the sound a dog makes and the sound a cat makes.',
          'Tell which farm animal gives us wool for our sweaters.',
          'Sort these animals into pets and wild ones: dog, tiger, cat, lion.',
          'Look out of the window and find one bird.',
          'Dance like a peacock when the rain comes.',
        ],
      },
      {
        title: 'What Animals Eat, Where They Live and Being Kind',
        estimatedDuration: 7,
        // Three pages already; the tables only needed a lead line so that a page
        // is never a bare grid.
        explanation: md`## What Do Animals Eat?
Every animal has its own kind of food.

| Animal | It eats |
|---|---|
| Cow and goat | grass and leaves |
| Elephant | leaves, grass and sugarcane |
| Lion and tiger | the flesh of other animals |
| Squirrel | fruits and nuts |
| Crow | almost anything it can find |

Animals that eat only plants are called **plant eaters**.
Animals that eat the flesh of other animals are called **flesh eaters**.
Some animals, like the crow, eat both.

## Where Do Animals Live?
Every animal has a home of its own.

| Animal | Its home |
|---|---|
| Bird | nest |
| Dog | kennel |
| Cow and buffalo | shed |
| Hen | coop |
| Horse | stable |
| Lion | den |
| Bee | hive |
| Rat | burrow |

A sparrow builds its nest with dry grass and small sticks. It works very hard, carrying one straw at a time.

## Be Kind to Animals
1. In summer, keep a bowl of water outside for the birds.
2. Never throw stones at a dog, a cat or a bird.
3. Do not pull the tail or the ears of any animal.
4. Do not take eggs or baby birds out of a nest.
5. Tell a grown-up if you see an animal that is hurt.

Animals feel pain and fear just as we do. Be gentle, and they will trust you.
`,
        images: [{ caption: 'Homes of animals: a nest on a branch, a kennel, a cow shed and a bee hive.' }],
        activities: [
          'Match each animal with its home: bird, dog, horse, bee.',
          'Group the animals into plant eaters and flesh eaters.',
          'Tell what a sparrow uses to build its nest.',
          'Fill a bowl with water and keep it outside for the birds.',
          'Draw the home of the animal you like the most.',
        ],
      },
    ],
    test: {
      title: 'Animals Around Us — Quick Test',
      questions: [
        q(
          'Which of these animals gives us milk?',
          'The cow, the buffalo and the goat all give us milk.',
          'Hen',
          '*Cow',
          'Crow',
          'Fish',
        ),
        q(
          'Where does a bird live?',
          'A bird builds a nest of dry grass and small sticks.',
          'In a kennel',
          'In a shed',
          '*In a nest',
          'In a burrow',
        ),
        q(
          'Which of these is a wild animal?',
          'A tiger lives in the forest and finds its own food, so it is a wild animal.',
          'Cow',
          'Dog',
          '*Tiger',
          'Hen',
        ),
        q(
          'It is a very hot summer day. What is the kind thing to do for the birds?',
          'Birds get thirsty in summer, so a bowl of water outside helps them.',
          'Chase them away',
          '*Keep a bowl of water outside',
          'Throw small stones at them',
          'Take their eggs from the nest',
        ),
      ],
    },
    practice: {
      title: 'Animal Watch',
      instructions:
        'Sit near a window or in the park for a few days and note down every animal and bird you see. Draw the two you liked the most and write what each one was doing. Then ask an elder to tell you what that animal eats and where it lives.',
    },
  },
  {
    title: 'Food We Eat',
    description: 'We find out where our food comes from, which foods keep us healthy and why we must never waste food.',
    topics: [
      {
        title: 'Where Our Food Comes From',
        estimatedDuration: 8,
        explanation: md`## Food Gives Us Energy
We eat food to grow tall, to run and play, and to stay well.

### Food from plants
| Part of the plant | Food we get |
|---|---|
| Seed | rice, wheat, dal, groundnut |
| Leaf | spinach, methi, coriander |
| Fruit | mango, banana, tomato, apple |
| Root | carrot, radish, beetroot |
| Stem | sugarcane, potato |
| Flower | cauliflower |

Roti and rice come from plants. So do dal, oil and sugar.

## Food from animals
- **Milk** from the cow, the buffalo and the goat
- **Curd, paneer, butter and ghee**, all made from milk
- **Eggs** from the hen
- **Honey** from the bees
- **Fish, chicken and meat**

## Different plates, all good
Some families eat only food that comes from plants. Some families eat eggs, fish or meat as well.
Both kinds of meals can be healthy. We never laugh at what anyone else eats.

## Who brings us our food?
The farmer grows it. The truck driver carries it to the town. The shopkeeper sells it.
Then someone at home cooks it. So many hands work before the food reaches your plate.
`,
        images: [{ caption: 'A steel thali with roti, dal, rice, a vegetable, salad and a small bowl of curd.' }],
        activities: [
          'Tell which part of the plant a carrot comes from.',
          'Sort your lunch into food from plants and food from animals.',
          'Count the different foods on your thali today.',
          'Say thank you to the person who cooked your meal.',
          'Draw your favourite fruit and colour it.',
        ],
      },
      {
        title: 'Meals of the Day, Healthy Food and Never Wasting',
        estimatedDuration: 8,
        explanation: md`## Meals of the Day
We eat at the same few times every day.

| Meal | When we eat it | What Riya may eat |
|---|---|---|
| Breakfast | in the morning | poha, idli or upma with milk |
| Lunch | in the afternoon | roti, dal, rice and a vegetable |
| Snack | in the evening | a banana and some chana |
| Dinner | at night | roti, a vegetable and curd |

Never leave home without breakfast. It gives you power for the whole morning at school.

## Healthy Food and Junk Food
Some food is for every day, and some food is only for now and then.

| Eat every day | Eat very rarely |
|---|---|
| roti, rice and dal | chips and wafers |
| fruits and vegetables | cold drinks |
| milk and curd | toffees and chocolate |
| groundnuts and chana | fried food from the road side |

Too much junk food gives us a tummy ache and spoils our teeth.
Sweets on Diwali are lovely, but they are a treat, not an everyday food.

## Good habits at meal time
1. Wash your hands before and after eating.
2. Chew slowly, and do not talk with food in your mouth.
3. Drink clean water.
4. Eat at the same time every day.

## Never waste food
A farmer worked hard in the hot sun to grow your rice, and someone at home worked hard to cook it.

- Take a small helping first, then take more if you are still hungry.
- Finish everything on your plate.
- Do not throw good food into the dustbin.

> Take what you need, \
> eat what you take, \
> waste not a grain \
> for the farmer’s sake!
`,
        activities: [
          'Say the four meals of the day in order.',
          'Group the foods into eat every day and eat very rarely.',
          'Count how many times you wash your hands today.',
          'Brush your teeth after you eat something sweet.',
          'Tell your family why we must never waste food.',
        ],
      },
    ],
    test: {
      title: 'Food We Eat — Quick Test',
      questions: [
        q(
          'Which of these foods comes from an animal?',
          'Milk comes from animals like the cow, the buffalo and the goat.',
          'Rice',
          '*Milk',
          'Mango',
          'Dal',
        ),
        q(
          'Which meal do we eat in the morning?',
          'The first meal of the day, eaten in the morning, is breakfast.',
          '*Breakfast',
          'Lunch',
          'Dinner',
          'Evening snack',
        ),
        q(
          'Which of these should we eat only very rarely?',
          'Chips are junk food, so we eat them only once in a while.',
          'Fruits',
          'Dal',
          '*Chips',
          'Curd',
        ),
        q(
          'Mohit takes a very big helping of rice and cannot finish it. What should he do next time?',
          'Taking a small helping first means no food is wasted.',
          'Throw the extra rice away',
          '*Take a small helping first and take more later',
          'Take an even bigger helping',
          'Stop eating rice for ever',
        ),
      ],
    },
    practice: {
      title: 'My Food Chart',
      instructions:
        'Draw four boxes in your notebook for breakfast, lunch, evening snack and dinner, and draw what you ate today in each box. Ask an elder whether each food came from a plant or from an animal and write it down. Then circle the one food on your chart that is the healthiest.',
    },
  },
  {
    title: 'Water',
    description: 'We learn where water comes from, all the ways we use it, and how to keep it clean and save every drop.',
    topics: [
      {
        title: 'Where We Get Water and How We Use It',
        estimatedDuration: 7,
        explanation: md`## Water Is Life
We cannot live without water. Every plant, every animal and every person needs it.

### Where does water come from?
- **Rain** — the biggest gift of all, it comes in the monsoon
- **Rivers** — like the Ganga, the Godavari and the Krishna
- **Lakes and ponds**
- **Wells and hand pumps**
- **Taps** at home, and the water tanker that comes to the street

The rain fills the rivers, the lakes and the wells. From there the water is cleaned and sent to our taps through long pipes.

## How we use water
We use water all day long, inside the house and outside it.

| At home | Outside our home |
|---|---|
| drinking | watering the plants |
| cooking | in the fields, for the crops |
| bathing | for animals to drink |
| washing clothes and vessels | in factories |
| cleaning the floor | for putting out a fire |

## Fun facts about water
Water has no colour, no smell and no taste of its own.
It takes the shape of whatever we pour it into. Pour it into a glass and it becomes glass shaped.
Water can be hot, warm, cold or even hard ice.
`,
        images: [{ caption: 'Children filling steel pots at a village hand pump while a cow drinks from a trough nearby.' }],
        activities: [
          'Count the taps in your home.',
          'Point to the place where the drinking water is kept.',
          'Tell three ways your family uses water every day.',
          'Look at water in a glass and say what shape it has taken.',
          'Draw the rain filling a river and a well.',
        ],
      },
      {
        title: 'Clean Water and Saving Water',
        estimatedDuration: 7,
        explanation: md`## Clean Water and Dirty Water
Look carefully at water before you drink it.

| Clean water | Dirty water |
|---|---|
| looks clear | looks muddy or green |
| has no smell | may smell bad |
| is safe to drink | can make us ill |
| comes from a covered pot or a filter | comes from a puddle or an open drain |

Dirty water gives us stomach pain and other illness. We must never drink it.

## How we make water safe
1. **Boil** the water and let it cool.
2. Use a **filter** at home.
3. Let muddy water stand for some time, then pour off the clear water slowly.
4. Keep the drinking water pot **covered**.
5. Take water out with a clean mug, never with dirty hands.

## Saving Water
Clean water is precious. In summer many villages and towns get very little of it.

- Close the tap while brushing your teeth.
- Take a bath with a bucket and a mug.
- Tell a grown-up at once if a tap is dripping.
- Use the water from washing vegetables for the plants.
- Do not play with the pipe or the tap.

> Turn off the tap, \
> save every drop, \
> water is precious, \
> the wasting must stop!
`,
        activities: [
          'Look at a glass of drinking water and say if it is clear.',
          'Turn off the tap while you brush your teeth.',
          'Listen for a dripping tap at home.',
          'Match clean water and dirty water with where each one comes from.',
          'Count the mugs of water you use for your bath.',
        ],
      },
    ],
    test: {
      title: 'Water — Quick Test',
      questions: [
        q(
          'Where does the water in our rivers, lakes and wells come from?',
          'The rain fills our rivers, lakes and wells.',
          'From the shop',
          '*From the rain',
          'From the fridge',
          'From the school',
        ),
        q(
          'What should we do to make water safe to drink at home?',
          'Boiling the water or using a filter makes it safe to drink.',
          'Add mud to it',
          'Leave it open on the road',
          '*Boil it or use a filter',
          'Mix it with pond water',
        ),
        q(
          'Saba is brushing her teeth. What should she do with the tap?',
          'Closing the tap while brushing saves a lot of water.',
          'Keep it open fully',
          '*Close it while brushing',
          'Break it',
          'Let it drip slowly',
        ),
        q(
          'Which of these water is safe to drink?',
          'Clear water from a covered pot is clean and safe to drink.',
          'Muddy water from a puddle',
          'Water from an open drain',
          '*Clear water from a covered pot',
          'Green water from a pond',
        ),
      ],
    },
    practice: {
      title: 'Water Watch at Home',
      instructions:
        'Walk around your home with a grown-up and count all the taps, and check whether any of them is dripping. Ask an elder where the water in your home comes from and how it is kept clean for drinking. Then write down three ways your family can save water and stick the list near the tap.',
    },
  },
  {
    title: 'Weather and Seasons',
    description: 'We watch the sky each day and learn about summer, the monsoon and winter and what we wear in each one.',
    topics: [
      {
        title: 'What Is the Weather Today?',
        estimatedDuration: 6,
        // Five kinds of weather in one three-column table was the whole page. The
        // windy and stormy rows now sit on their own page under the same header.
        explanation: md`## Look Up at the Sky
The **weather** is how the sky and the air feel today. It can change from one day to the next.

| Weather | What we see | What we do |
|---|---|---|
| Sunny | a bright sun and dark shadows | wear a cap and drink plenty of water |
| Cloudy | grey clouds and no strong sunlight | play outside, keep an umbrella near |
| Rainy | rain falling and puddles on the road | wear a raincoat and gumboots |

## More kinds of weather
On some days the air moves fast and the sky turns rough.

| Weather | What we see | What we do |
|---|---|---|
| Windy | leaves and dust flying, clothes flapping | hold your umbrella tight, fly a kite |
| Stormy | strong wind with rain and thunder | stay indoors and keep away from windows |

## Yesterday, today and tomorrow
Aarav says, "Yesterday it rained. Today the sun is out. Tomorrow it may rain again."
That is why we look at the sky every morning before we leave for school.

## The weather tells us what to do
- On a sunny day the clothes on the line dry very fast.
- On a rainy day we carry an umbrella and walk carefully.
- On a windy day a kite flies high above the terrace.
- After the rain we sometimes see a rainbow of many colours.
`,
        images: [{ caption: 'Four small pictures of the sky: a sunny day, a cloudy day, a rainy day and a windy day.' }],
        activities: [
          'Look at the sky and say what the weather is today.',
          'Point to the shadows on a sunny day.',
          'Tell what you wear on a rainy day.',
          'Match the weather with what we do: sunny, rainy, windy.',
          'Draw the sky you saw this morning.',
        ],
      },
      {
        title: 'Our Three Seasons and What We Wear',
        estimatedDuration: 8,
        // Summer, monsoon and winter were three `### ` blocks stuck behind the
        // table on one long page. Promoting them gives one season per page.
        explanation: md`## Three Seasons in India
A **season** stays for many months. In India we have three main seasons.

| Season | Months | How it feels | What we wear |
|---|---|---|---|
| Summer | March to May | very hot and dry | thin cotton clothes, a cap, slippers |
| Monsoon | June to September | rainy and wet | a raincoat, gumboots, an umbrella |
| Winter | November to February | cold, with misty mornings | a sweater, socks, a muffler, a shawl |

## Summer
The sun is very strong and the days are long. Drink a lot of water and do not stay long in the hot sun.
We eat mangoes and watermelon and drink cold buttermilk. Riya sits under the neem tree at noon.

## Monsoon
The rain fills the wells, the lakes and the fields. The farmer sows his seeds and everything turns green.
Frogs croak at night and the wet earth smells lovely.
But we must not play in dirty rain water, and we must never stand under a tree in a storm.

## Winter
The nights are long and the mornings are misty. Aaji makes hot soup and Ajoba wears his warm cap.
We eat groundnuts and gajak and sit in the gentle morning sun.

Every season brings something good with it. Which season do you like the best?
`,
        activities: [
          'Say the names of our three seasons.',
          'Sort these clothes by season: a raincoat, a cap, a muffler.',
          'Act out how you feel on a very hot summer day.',
          'Draw yourself in your winter sweater and socks.',
          'Tell which season you like the best.',
        ],
      },
    ],
    test: {
      title: 'Weather and Seasons — Quick Test',
      questions: [
        q(
          'Which season brings us a lot of rain?',
          'The monsoon is the rainy season, from June to September.',
          'Summer',
          '*Monsoon',
          'Winter',
          'None of them',
        ),
        q(
          'What do we wear on a rainy day?',
          'A raincoat and gumboots keep us dry in the rain.',
          'A sweater and a muffler',
          '*A raincoat and gumboots',
          'A cap and dark glasses',
          'A shawl and socks',
        ),
        q(
          'In which season do we wear a sweater and a muffler?',
          'We wear warm clothes in winter because it is cold.',
          'Summer',
          'Monsoon',
          '*Winter',
          'All seasons',
        ),
        q(
          'Saba wears a cap and drinks a lot of water because the sun is very strong. Which season is it?',
          'The sun is strongest and the days are hottest in summer.',
          '*Summer',
          'Monsoon',
          'Winter',
          'A rainy day',
        ),
      ],
    },
    practice: {
      title: 'My Weather Chart',
      instructions:
        'Look at the sky at the same time every morning for five days and draw what you see in a small box for each day. Write sunny, cloudy, rainy or windy under each box. Then tell your class which kind of weather came the most times that week.',
    },
  },
  {
    title: 'Keeping Clean and Safe',
    description: 'We build good habits of cleanliness at home and school, and learn simple rules that keep us safe every day.',
    topics: [
      {
        title: 'Keeping Myself and My Home Clean',
        estimatedDuration: 7,
        explanation: md`## A Clean Body Is a Happy Body
Germs are tiny living things. They are far too small for our eyes to see, and they can make us ill.
Soap and clean water wash them away.

## Every day habits
These are the small jobs that keep you clean from morning to night.

| Habit | When we do it |
|---|---|
| Bathe with soap | every morning |
| Brush the teeth | after getting up and before sleeping |
| Wash hands with soap | before eating, after the toilet, after playing |
| Cut the nails | once a week |
| Comb the hair | every morning |
| Wear clean clothes | every day |

## How to wash your hands well
1. Wet both hands.
2. Rub soap on the palms, the back of the hands, between the fingers and under the nails.
3. Keep rubbing while you sing a short song.
4. Wash all the soap off with clean water.
5. Wipe them on a clean cloth.

## Cover a cough
When you cough or sneeze, cover your mouth and nose with your arm or a handkerchief.
That keeps your friends well too.

## A Clean Home and a Clean Street
- Throw waste only in the **dustbin**, never on the road.
- Wet waste like fruit peel goes in one bin, and dry waste like paper and plastic in another.
- Do not let water stand in old tyres and pots, because mosquitoes grow in still water.
- Sweep your room and keep your things in their place.
- Keep the toilet clean and flush it after use.
`,
        activities: [
          'Brush your teeth in the morning and again before you sleep.',
          'Sing a short song while you rub soap between your fingers.',
          'Count your nails and see whether they need cutting.',
          'Sort the waste at home: fruit peel in one bin, paper in another.',
          'Bend your arm and show how you cover a cough.',
        ],
      },
      {
        title: 'Staying Safe',
        estimatedDuration: 8,
        // The road page carried the rules, the signal table and the travel tips
        // at once, and the last two lines about losing your way were buried at
        // the end of a long page. Both now stand on their own.
        explanation: md`## Safe on the Road
Our roads are busy. A few simple rules keep us safe.

1. Always hold the hand of a grown-up on the road.
2. Walk on the footpath. If there is no footpath, walk on the side facing the traffic.
3. Cross at the zebra crossing. Stop, look right, look left, look right again, then cross.
4. Wait for the green man at the signal.

## Traffic lights and safe travel
The three lights at the signal tell everyone what to do.

| Traffic light | It means |
|---|---|
| Red | vehicles stop |
| Yellow | get ready |
| Green | vehicles go |

- Sit still in the school bus or the auto rickshaw and keep your hands inside.
- Wear a helmet when you sit on a two wheeler.
- Play cricket in the ground or the park, never on the road.

## Safe at Home
- Stay away from the gas stove, hot tea and hot oil.
- Never put your fingers into a plug point.
- Do not touch medicines, matchboxes or sharp knives.
- Walk, do not run, on wet floors and on the stairs.
- Do not lean out of a window or over the balcony railing.

## Safe with People
- Learn your full name and the name of your school by heart.
- Ask a grown-up at home to teach you their phone number.
- Go somewhere with another person only if Aai or Baba has said yes.
- Do not take food or a gift from someone you do not know.
- If anything makes you feel uneasy, tell Aai, Baba or your teacher at once. They will always help you.

## If you lose your way
If you ever lose your way, stand where you are and ask a policeman, a shopkeeper or a mother with children for help.
Grown-ups are happy to help a child.
`,
        images: [
          { caption: 'The five steps of washing hands with soap, shown one after the other.' },
          { caption: 'A child holding an elder’s hand and crossing at a zebra crossing while the signal shows red.' },
        ],
        activities: [
          'Stand at the door and look right, left and right again.',
          'Say what the red light and the green light mean.',
          'Tell your full name and the name of your school.',
          'Point to a zebra crossing near your home.',
          'Walk on the stairs today, do not run.',
        ],
      },
    ],
    test: {
      title: 'Keeping Clean and Safe — Quick Test',
      questions: [
        q(
          'When must we always wash our hands with soap?',
          'We wash our hands with soap before eating so that germs do not go into our food.',
          '*Before eating',
          'Only on Sunday',
          'Only at night',
          'Never',
        ),
        q(
          'Where should we throw a banana peel?',
          'All waste, wet or dry, goes into a dustbin.',
          'On the road',
          '*In the dustbin',
          'In the water tank',
          'Under the bench',
        ),
        q(
          'Where should we cross a busy road?',
          'The zebra crossing is the safe place to cross, and we cross holding a grown-up’s hand.',
          'Anywhere we like',
          'Behind a moving bus',
          '*At the zebra crossing',
          'While running fast',
        ),
        q(
          'On the way home, a person you do not know offers you a toffee. What should you do?',
          'We do not take food from people we do not know, and we tell a grown-up at home.',
          'Eat it at once',
          'Go along with that person',
          '*Say no politely and tell a grown-up at home',
          'Keep it a secret',
        ),
      ],
    },
    practice: {
      title: 'My Clean and Safe Chart',
      instructions:
        'Make a chart with a grown-up listing bathing, brushing, washing hands and cutting nails, and put a tick against each one every day for a week. Then walk to your gate with an elder and look for a dustbin, a footpath and a zebra crossing near your home. Draw the ones you found in your notebook.',
    },
  },
];

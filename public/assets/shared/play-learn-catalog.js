/**
 * Single-Source Play & Learn Catalog (mirrored from manifest.json & config/play_learn.php).
 * Consumed by both the Laravel/Inertia website and Capacitor 7 Android app (app-dist/).
 *
 * Strictly zero external URLs, zero timers, zero ads, and zero _answer spoiler images.
 */

export const PLAY_LEARN_PROGRESS_KEYS = Object.freeze({
  HIDDEN_OBJECTS: 'lotw_hidden_objects_progress',
  COLORING_STUDIO: 'lotw_coloring_progress',
  FAMILY_QUIZ: 'lotw_family_quiz_progress',
  STICKER_BOARD: 'lotw_sticker_board',
  STICKER_BOOK: 'lotw_sticker_book',
});

export const HIDDEN_OBJECT_SCENES = [
  {
    id: 'ho_01_bethlehem_stable',
    title: 'Bethlehem Stable',
    scripture: 'Luke 2:7 (NIrV)',
    prompt: 'Look closely inside the quiet stable to spot all 5 hidden treasures.',
    takeaway: 'Jesus was born in a humble, peaceful stable, and God surrounded him with love.',
    scenePath: 'assets/play-learn/hidden-objects/ho_01_bethlehem_stable_scene.webp',
    iconPath: 'assets/play-learn/hidden-objects/ho_01_bethlehem_stable_icon.webp',
    stickerUnlockId: 'st_01_baby_jesus_in_manger',
    objects: [
      { id: 'star', label: 'Star', iconPath: 'assets/play-learn/hidden-objects/ho_01_bethlehem_stable_star_icon.webp', x: 0.675, y: 0.0963, r: 0.085 },
      { id: 'staff', label: 'Staff', iconPath: 'assets/play-learn/hidden-objects/ho_01_bethlehem_stable_staff_icon.webp', x: 0.87, y: 0.43, r: 0.08, rx: 0.068, ry: 0.28 },
      { id: 'lamb', label: 'Lamb', iconPath: 'assets/play-learn/hidden-objects/ho_01_bethlehem_stable_lamb_icon.webp', x: 0.0927, y: 0.8278, r: 0.11 },
      { id: 'lantern', label: 'Lantern', iconPath: 'assets/play-learn/hidden-objects/ho_01_bethlehem_stable_lantern_icon.webp', x: 0.892, y: 0.81, r: 0.075 },
      { id: 'dove', label: 'Dove', iconPath: 'assets/play-learn/hidden-objects/ho_01_bethlehem_stable_dove_icon.webp', x: 0.174, y: 0.0981, r: 0.085 },
    ],
  },
  {
    id: 'ho_02_garden_of_eden',
    title: 'Garden of Eden',
    scripture: 'Genesis 1:24–25 (NIrV)',
    prompt: 'Explore the sunny garden with Adam to find all 5 gentle friends and flowers.',
    takeaway: 'God filled the earth with animals, birds, and flowers—and called his creation very good.',
    scenePath: 'assets/play-learn/hidden-objects/ho_02_garden_of_eden_scene.webp',
    iconPath: 'assets/play-learn/hidden-objects/ho_02_garden_of_eden_icon.webp',
    stickerUnlockId: 'st_02_lamb_and_butterfly',
    objects: [
      { id: 'butterfly', label: 'Butterfly', iconPath: 'assets/play-learn/hidden-objects/ho_02_garden_of_eden_butterfly_icon.webp', x: 0.1552, y: 0.4315, r: 0.09 },
      { id: 'rabbit', label: 'Rabbit', iconPath: 'assets/play-learn/hidden-objects/ho_02_garden_of_eden_rabbit_icon.webp', x: 0.1385, y: 0.7907, r: 0.1 },
      { id: 'lily', label: 'Lily', iconPath: 'assets/play-learn/hidden-objects/ho_02_garden_of_eden_lily_icon.webp', x: 0.649, y: 0.8167, r: 0.1 },
      { id: 'bird', label: 'Bird', iconPath: 'assets/play-learn/hidden-objects/ho_02_garden_of_eden_bird_icon.webp', x: 0.8688, y: 0.187, r: 0.095 },
      { id: 'turtle', label: 'Turtle', iconPath: 'assets/play-learn/hidden-objects/ho_02_garden_of_eden_turtle_icon.webp', x: 0.8781, y: 0.8241, r: 0.095 },
    ],
  },
  {
    id: 'ho_03_carpenter_workshop',
    title: "Joseph's Carpenter Workshop",
    scripture: 'Matthew 13:55 (NIrV)',
    prompt: 'Look around the sunny wooden workshop to spot all 5 everyday items.',
    takeaway: 'Joseph cared for his family through honest, patient work each day.',
    scenePath: 'assets/play-learn/hidden-objects/ho_03_carpenter_workshop_scene.webp',
    iconPath: 'assets/play-learn/hidden-objects/ho_03_carpenter_workshop_icon.webp',
    stickerUnlockId: null,
    objects: [
      { id: 'wooden_mallet', label: 'Wooden Mallet', iconPath: 'assets/play-learn/hidden-objects/ho_03_carpenter_workshop_wooden_mallet_icon.webp', x: 0.076, y: 0.2148, r: 0.085 },
      { id: 'clay_jug', label: 'Clay Jug', iconPath: 'assets/play-learn/hidden-objects/ho_03_carpenter_workshop_clay_jug_icon.webp', x: 0.0833, y: 0.8185, r: 0.1 },
      { id: 'grape_basket', label: 'Grape Basket', iconPath: 'assets/play-learn/hidden-objects/ho_03_carpenter_workshop_grape_basket_icon.webp', x: 0.926, y: 0.6444, r: 0.095 },
      { id: 'bread_loaf', label: 'Bread Loaf', iconPath: 'assets/play-learn/hidden-objects/ho_03_carpenter_workshop_bread_loaf_icon.webp', x: 0.9281, y: 0.2296, r: 0.085 },
      { id: 'coiled_rope', label: 'Coiled Rope', iconPath: 'assets/play-learn/hidden-objects/ho_03_carpenter_workshop_coiled_rope_icon.webp', x: 0.751, y: 0.8963, r: 0.1 },
    ],
  },
  {
    id: 'ho_04_shepherds_hillside',
    title: 'Shepherds on the Hillside',
    scripture: 'Luke 2:8 (NIrV)',
    prompt: 'Scan the quiet night hillside to find all 5 items the shepherds brought along.',
    takeaway: 'Shepherds took good care of their flocks even through the quiet night.',
    scenePath: 'assets/play-learn/hidden-objects/ho_04_shepherds_hillside_scene.webp',
    iconPath: 'assets/play-learn/hidden-objects/ho_04_shepherds_hillside_icon.webp',
    stickerUnlockId: 'st_07_shepherd_staff',
    objects: [
      { id: 'wooden_flute', label: 'Wooden Flute', iconPath: 'assets/play-learn/hidden-objects/ho_04_shepherds_hillside_wooden_flute_icon.webp', x: 0.126, y: 0.4741, r: 0.075 },
      { id: 'wool_blanket', label: 'Wool Blanket', iconPath: 'assets/play-learn/hidden-objects/ho_04_shepherds_hillside_wool_blanket_icon.webp', x: 0.1896, y: 0.8963, r: 0.095 },
      { id: 'clay_bowl', label: 'Clay Bowl', iconPath: 'assets/play-learn/hidden-objects/ho_04_shepherds_hillside_clay_bowl_icon.webp', x: 0.8406, y: 0.8778, r: 0.085 },
      { id: 'leather_pouch', label: 'Leather Pouch', iconPath: 'assets/play-learn/hidden-objects/ho_04_shepherds_hillside_leather_pouch_icon.webp', x: 0.8417, y: 0.3407, r: 0.09 },
      { id: 'fig_basket', label: 'Fig Basket', iconPath: 'assets/play-learn/hidden-objects/ho_04_shepherds_hillside_fig_basket_icon.webp', x: 0.5979, y: 0.8981, r: 0.09 },
    ],
  },
  {
    id: 'ho_05_wise_men_journey',
    title: 'Journey of the Wise Men',
    scripture: 'Matthew 2:1–2 (NIrV)',
    prompt: 'Look across the golden desert trail to spot all 5 hidden items.',
    takeaway: 'The Wise Men traveled patiently across the desert to worship Jesus.',
    scenePath: 'assets/play-learn/hidden-objects/ho_05_wise_men_journey_scene.webp',
    iconPath: 'assets/play-learn/hidden-objects/ho_05_wise_men_journey_icon.webp',
    stickerUnlockId: null,
    objects: [
      { id: 'dates_bowl', label: 'Dates Bowl', iconPath: 'assets/play-learn/hidden-objects/ho_05_wise_men_journey_dates_bowl_icon.webp', x: 0.0802, y: 0.513, r: 0.08 },
      { id: 'water_skin', label: 'Water Skin', iconPath: 'assets/play-learn/hidden-objects/ho_05_wise_men_journey_water_skin_icon.webp', x: 0.0979, y: 0.8407, r: 0.1 },
      { id: 'pomegranate', label: 'Pomegranate', iconPath: 'assets/play-learn/hidden-objects/ho_05_wise_men_journey_pomegranate_icon.webp', x: 0.9073, y: 0.7963, r: 0.09 },
      { id: 'woven_mat', label: 'Woven Mat', iconPath: 'assets/play-learn/hidden-objects/ho_05_wise_men_journey_woven_mat_icon.webp', x: 0.9208, y: 0.4759, r: 0.085 },
      { id: 'turtle', label: 'Turtle', iconPath: 'assets/play-learn/hidden-objects/ho_05_wise_men_journey_turtle_icon.webp', x: 0.625, y: 0.9019, r: 0.09 },
    ],
  },
  {
    id: 'ho_06_temple_courts',
    title: 'The Holy Family at the Temple',
    scripture: 'Luke 2:22–28 (NIrV)',
    prompt: 'Find all 5 quiet treasures in the sunlit temple courtyard.',
    takeaway: 'Simeon thanked God with great joy when he saw baby Jesus.',
    scenePath: 'assets/play-learn/hidden-objects/ho_06_temple_courts_scene.webp',
    iconPath: 'assets/play-learn/hidden-objects/ho_06_temple_courts_icon.webp',
    stickerUnlockId: null,
    objects: [
      { id: 'lily', label: 'Lily', iconPath: 'assets/play-learn/hidden-objects/ho_06_temple_courts_lily_icon.webp', x: 0.1104, y: 0.3167, r: 0.095 },
      { id: 'closed_scroll', label: 'Closed Scroll', iconPath: 'assets/play-learn/hidden-objects/ho_06_temple_courts_closed_scroll_icon.webp', x: 0.0823, y: 0.6833, r: 0.085 },
      { id: 'sandal', label: 'Sandal', iconPath: 'assets/play-learn/hidden-objects/ho_06_temple_courts_sandal_icon.webp', x: 0.9271, y: 0.887, r: 0.085 },
      { id: 'clay_cup', label: 'Clay Cup', iconPath: 'assets/play-learn/hidden-objects/ho_06_temple_courts_clay_cup_icon.webp', x: 0.8719, y: 0.337, r: 0.075 },
      { id: 'linen_bundle', label: 'Linen Bundle', iconPath: 'assets/play-learn/hidden-objects/ho_06_temple_courts_linen_bundle_icon.webp', x: 0.1479, y: 0.8981, r: 0.09 },
    ],
  },
];

export const COLORING_SHEETS = [
  {
    id: 'cs_01_holy_family_manger',
    title: 'Holy Family at the Manger',
    scripture: 'Luke 2:7 (NIrV)',
    sheetPath: 'assets/play-learn/coloring-studio/cs_01_holy_family_manger_sheet.png',
    iconPath: 'assets/play-learn/coloring-studio/cs_01_holy_family_manger_icon.webp',
  },
  {
    id: 'cs_02_shepherds_and_star',
    title: 'Shepherds and the Star',
    scripture: 'Luke 2:8–15 (NIrV)',
    sheetPath: 'assets/play-learn/coloring-studio/cs_02_shepherds_and_star_sheet.png',
    iconPath: 'assets/play-learn/coloring-studio/cs_02_shepherds_and_star_icon.webp',
  },
  {
    id: 'cs_03_mary_hillside_path',
    title: 'Mary on the Hillside Path',
    scripture: 'Luke 1:39–40 (NIrV)',
    sheetPath: 'assets/play-learn/coloring-studio/cs_03_mary_hillside_path_sheet.png',
    iconPath: 'assets/play-learn/coloring-studio/cs_03_mary_hillside_path_icon.webp',
  },
  {
    id: 'cs_04_shepherd_and_lamb',
    title: 'Shepherd and Lamb',
    scripture: 'Luke 15:4–6 (NIrV)',
    sheetPath: 'assets/play-learn/coloring-studio/cs_04_shepherd_and_lamb_sheet.png',
    iconPath: 'assets/play-learn/coloring-studio/cs_04_shepherd_and_lamb_icon.webp',
  },
  {
    id: 'cs_05_wise_men_and_camels',
    title: 'Wise Men and Camels',
    scripture: 'Matthew 2:1–11 (NIrV)',
    sheetPath: 'assets/play-learn/coloring-studio/cs_05_wise_men_and_camels_sheet.png',
    iconPath: 'assets/play-learn/coloring-studio/cs_05_wise_men_and_camels_icon.webp',
  },
  {
    id: 'cs_06_adam_naming_animals',
    title: 'Adam Naming the Animals',
    scripture: 'Genesis 2:19–20 (NIrV)',
    sheetPath: 'assets/play-learn/coloring-studio/cs_06_adam_naming_animals_sheet.png',
    iconPath: 'assets/play-learn/coloring-studio/cs_06_adam_naming_animals_icon.webp',
  },
  {
    id: 'cs_07_angel_gabriel_visits_mary',
    title: 'Angel Gabriel Visits Mary',
    scripture: 'Luke 1:26–38 (NIrV)',
    sheetPath: 'assets/play-learn/coloring-studio/cs_07_angel_gabriel_visits_mary_sheet.png',
    iconPath: 'assets/play-learn/coloring-studio/cs_07_angel_gabriel_visits_mary_sheet.png',
  },
  {
    id: 'cs_08_mary_visits_elizabeth',
    title: 'Mary Visits Elizabeth',
    scripture: 'Luke 1:39–56 (NIrV)',
    sheetPath: 'assets/play-learn/coloring-studio/cs_08_mary_visits_elizabeth_sheet.png',
    iconPath: 'assets/play-learn/coloring-studio/cs_08_mary_visits_elizabeth_sheet.png',
  },
  {
    id: 'cs_09_eve_in_the_garden',
    title: 'Eve in the Garden',
    scripture: 'Genesis 1–2 (NIrV)',
    sheetPath: 'assets/play-learn/coloring-studio/cs_09_eve_in_the_garden_sheet.png',
    iconPath: 'assets/play-learn/coloring-studio/cs_09_eve_in_the_garden_sheet.png',
  },
  {
    id: 'cs_10_joseph_workshop_young_jesus',
    title: "Joseph's Workshop and Young Jesus",
    scripture: 'Luke 2:39–52 (NIrV)',
    sheetPath: 'assets/play-learn/coloring-studio/cs_10_joseph_workshop_young_jesus_sheet.png',
    iconPath: 'assets/play-learn/coloring-studio/cs_10_joseph_workshop_young_jesus_sheet.png',
  },
];

export const QUIZ_DECKS = [
  {
    id: 'qz_01_birth_of_jesus',
    title: 'Birth of Jesus',
    scripture: 'Luke 2:1–20 (NIrV)',
    cardPath: 'assets/play-learn/family-quiz/qz_01_birth_of_jesus_card.webp',
    iconPath: 'assets/play-learn/family-quiz/qz_01_birth_of_jesus_icon.webp',
    questions: [
      {
        id: 'q1',
        imagePath: 'assets/play-learn/family-quiz/qz_01_birth_of_jesus_q1_card.webp',
        prompt: 'Which town were Mary and Joseph walking to along the hillside road?',
        choices: ['Bethlehem', 'Egypt', 'Jericho'],
        correctIndex: 0,
        note: 'Luke 2:4 tells us Joseph and Mary traveled up to Bethlehem.',
      },
      {
        id: 'q2',
        imagePath: 'assets/play-learn/family-quiz/qz_01_birth_of_jesus_q2_card.webp',
        prompt: 'What were the shepherds watching on the quiet hill at night?',
        choices: ['Boats on the sea', 'Their flock of sheep', 'Desert camels'],
        correctIndex: 1,
        note: 'Luke 2:8 says shepherds stayed out in the fields taking care of their sheep.',
      },
      {
        id: 'q3',
        imagePath: 'assets/play-learn/family-quiz/qz_01_birth_of_jesus_q3_card.webp',
        prompt: 'Who appeared to the shepherds to share the good news about Jesus?',
        choices: ['A king on a horse', 'A shining angel', 'A fisherman'],
        correctIndex: 1,
        note: 'In Luke 2:9–10, an angel brought joyful news of great happiness for everyone.',
      },
      {
        id: 'q4',
        imagePath: 'assets/play-learn/family-quiz/qz_01_birth_of_jesus_q4_card.webp',
        prompt: 'What did the big group of angels do together in the starry sky?',
        choices: ['They praised God', 'They sailed away', 'They fell asleep'],
        correctIndex: 0,
        note: 'Luke 2:13–14 describes angels praising God and announcing peace on earth.',
      },
      {
        id: 'q5',
        imagePath: 'assets/play-learn/family-quiz/qz_01_birth_of_jesus_q5_card.webp',
        prompt: 'Where was baby Jesus sleeping when the shepherds came to visit?',
        choices: ['In a soft wooden manger', 'On a tall throne', 'Inside a boat'],
        correctIndex: 0,
        note: 'Luke 2:16 says the shepherds hurried and found baby Jesus lying in a manger.',
      },
    ],
  },
  {
    id: 'qz_02_creation_and_adam',
    title: 'Creation and Adam',
    scripture: 'Genesis 1–2 (NIrV)',
    cardPath: 'assets/play-learn/family-quiz/qz_02_creation_and_adam_card.webp',
    iconPath: 'assets/play-learn/family-quiz/qz_02_creation_and_adam_icon.webp',
    questions: [
      {
        id: 'q1',
        imagePath: 'assets/play-learn/family-quiz/qz_02_creation_and_adam_q1_card.webp',
        prompt: 'What did God create first when the sun-warm glow appeared over the water?',
        choices: ['Light', 'Bicycles', 'Stone castles'],
        correctIndex: 0,
        note: 'Genesis 1:3 tells us God spoke and made light, and saw that it was good.',
      },
      {
        id: 'q2',
        imagePath: 'assets/play-learn/family-quiz/qz_02_creation_and_adam_q2_card.webp',
        prompt: 'What flows gently through the green valley beside the wildflowers?',
        choices: ['A peaceful river', 'A sandy highway', 'A waterfall of snow'],
        correctIndex: 0,
        note: 'Genesis 2:10 tells us a river flowed through the garden to water it.',
      },
      {
        id: 'q3',
        imagePath: 'assets/play-learn/family-quiz/qz_02_creation_and_adam_q3_card.webp',
        prompt: 'What kind of special home did God plant with warm fruit trees?',
        choices: ['A garden', 'A noisy market', 'A mountain cave'],
        correctIndex: 0,
        note: 'Genesis 2:8 says God planted a wonderful garden in Eden.',
      },
      {
        id: 'q4',
        imagePath: 'assets/play-learn/family-quiz/qz_02_creation_and_adam_q4_card.webp',
        prompt: 'Which tall animal is standing near the elephant and sheep by the river?',
        choices: ['A giraffe', 'A whale', 'A penguin'],
        correctIndex: 0,
        note: 'Genesis 1:25 says God made all kinds of wild and gentle animals.',
      },
      {
        id: 'q5',
        imagePath: 'assets/play-learn/family-quiz/qz_02_creation_and_adam_q5_card.webp',
        prompt: 'Who are sitting peacefully on the hill next to the fluffy white sheep?',
        choices: ['Adam and Eve', 'Moses and Joshua', 'Peter and John'],
        correctIndex: 0,
        note: 'Genesis 2 tells us God created Adam and Eve and gave them a lovely garden home.',
      },
    ],
  },
  {
    id: 'qz_03_ancient_scroll',
    title: 'The Ancient Scrolls',
    scripture: 'Luke 1–2 (NIrV)',
    cardPath: 'assets/play-learn/family-quiz/qz_03_ancient_scroll_card.webp',
    iconPath: 'assets/play-learn/family-quiz/qz_03_ancient_scroll_icon.webp',
    questions: [
      {
        id: 'q1',
        imagePath: 'assets/play-learn/family-quiz/qz_03_ancient_scroll_q1_card.webp',
        prompt: 'Long ago, what did people write God’s stories on instead of modern books?',
        choices: ['Rolled scrolls', 'Plastic cards', 'Paper airplanes'],
        correctIndex: 0,
        note: 'God’s promises were carefully written on rolled scrolls to share with families.',
      },
      {
        id: 'q2',
        imagePath: 'assets/play-learn/family-quiz/qz_03_ancient_scroll_q2_card.webp',
        prompt: 'What is Zechariah holding carefully as he stands in the stone temple arches?',
        choices: ['A scroll', 'A fishing net', 'A trumpet'],
        correctIndex: 0,
        note: 'In Luke 1, Zechariah served faithfully at the temple and trusted God’s word.',
      },
      {
        id: 'q3',
        imagePath: 'assets/play-learn/family-quiz/qz_03_ancient_scroll_q3_card.webp',
        prompt: 'How does Mary look with her hands over her heart in this quiet room?',
        choices: ['Peaceful and trusting', 'Sleepy and bored', 'Cross and hurried'],
        correctIndex: 0,
        note: 'Luke 1:38 shows Mary answering God with calm faith and a willing heart.',
      },
      {
        id: 'q4',
        imagePath: 'assets/play-learn/family-quiz/qz_03_ancient_scroll_q4_card.webp',
        prompt: 'Where is the elderly man resting patiently as he looks out toward the hills?',
        choices: ['Outside by a doorway', 'Inside a sailing ship', 'On top of a palm tree'],
        correctIndex: 0,
        note: 'God rewards patient hearts who watch and wait for his good promises (Luke 2:25).',
      },
      {
        id: 'q5',
        imagePath: 'assets/play-learn/family-quiz/qz_03_ancient_scroll_q5_card.webp',
        prompt: 'Who is Simeon holding so gently in the temple courtyard?',
        choices: ['Baby Jesus', 'A little lamb', 'A clay lamp'],
        correctIndex: 0,
        note: 'Luke 2:28 tells us Simeon held baby Jesus in his arms and praised God.',
      },
    ],
  },
  {
    id: 'qz_04_shepherds_and_angels',
    title: 'The Shepherds and the Angels',
    scripture: 'Luke 2:8–20 (NIrV)',
    cardPath: 'assets/play-learn/family-quiz/qz_04_shepherds_and_angels_card.webp',
    iconPath: 'assets/play-learn/family-quiz/qz_04_shepherds_and_angels_icon.webp',
    questions: [
      {
        id: 'q1',
        imagePath: 'assets/play-learn/family-quiz/qz_04_shepherds_and_angels_q1_card.webp',
        prompt: 'What are the shepherds holding to help guide their gentle sheep?',
        choices: ['Wooden staffs', 'Metal shields', 'Heavy hammers'],
        correctIndex: 0,
        note: 'A shepherd’s curved wooden staff helped protect and lead the flock safely.',
      },
      {
        id: 'q2',
        imagePath: 'assets/play-learn/family-quiz/qz_04_shepherds_and_angels_q2_card.webp',
        prompt: 'How do the shepherds feel as they look up after hearing the angel’s news?',
        choices: ['Surprised and joyful', 'Angry and grumpy', 'Too tired to listen'],
        correctIndex: 0,
        note: 'The angel told the shepherds not to be afraid because the news brought great joy (Luke 2:10).',
      },
      {
        id: 'q3',
        imagePath: 'assets/play-learn/family-quiz/qz_04_shepherds_and_angels_q3_card.webp',
        prompt: 'Where are the four shepherds hurrying under the bright moon?',
        choices: ['To the town of Bethlehem', 'To the middle of the sea', 'Back into a cave'],
        correctIndex: 0,
        note: 'Luke 2:15 says the shepherds decided to go right away to Bethlehem.',
      },
      {
        id: 'q4',
        imagePath: 'assets/play-learn/family-quiz/qz_04_shepherds_and_angels_q4_card.webp',
        prompt: 'What are the shepherds doing beside baby Jesus inside the stable?',
        choices: ['Kneeling quietly to see him', 'Shouting loudly', 'Playing hide-and-seek'],
        correctIndex: 0,
        note: 'The shepherds knelt joyfully to see Jesus and shared what the angel said (Luke 2:16–17).',
      },
      {
        id: 'q5',
        imagePath: 'assets/play-learn/family-quiz/qz_04_shepherds_and_angels_q5_card.webp',
        prompt: 'As the shepherds walked back with their sheep in the morning, what did they do?',
        choices: ['They praised God', 'They hid in a tent', 'They forgot everything'],
        correctIndex: 0,
        note: 'Luke 2:20 says the shepherds returned giving glory and praise to God.',
      },
    ],
  },
  {
    id: 'qz_05_wise_men',
    title: 'The Wise Men',
    scripture: 'Matthew 2:1–12 (NIrV)',
    cardPath: 'assets/play-learn/family-quiz/qz_05_wise_men_card.webp',
    iconPath: 'assets/play-learn/family-quiz/qz_05_wise_men_icon.webp',
    questions: [
      {
        id: 'q1',
        imagePath: 'assets/play-learn/family-quiz/qz_05_wise_men_q1_card.webp',
        prompt: 'What bright sign in the night sky guided the Wise Men on their camels?',
        choices: ['A shining star', 'A rainbow kite', 'A fireworks rocket'],
        correctIndex: 0,
        note: 'Matthew 2:2 tells us the Wise Men saw his star rise and followed it.',
      },
      {
        id: 'q2',
        imagePath: 'assets/play-learn/family-quiz/qz_05_wise_men_q2_card.webp',
        prompt: 'Where did the bright star stop and shine directly above?',
        choices: ['The house where Jesus stayed', 'A stone bridge', 'A tall lighthouse'],
        correctIndex: 0,
        note: 'Matthew 2:9–10 says the star stopped over the place where Jesus was, filling them with joy.',
      },
      {
        id: 'q3',
        imagePath: 'assets/play-learn/family-quiz/qz_05_wise_men_q3_card.webp',
        prompt: 'Who is smiling tenderly while holding young Jesus on her lap?',
        choices: ['His mother Mary', 'A baker from town', 'A sheep farmer'],
        correctIndex: 0,
        note: 'Matthew 2:11 says the Wise Men saw the child with his mother Mary and worshiped him.',
      },
      {
        id: 'q4',
        imagePath: 'assets/play-learn/family-quiz/qz_05_wise_men_q4_card.webp',
        prompt: 'Look at the woven mat: what are inside the three special gifts?',
        choices: ['Gold, frankincense, and myrrh', 'Apples, bread, and honey', 'Seashells, leaves, and clay'],
        correctIndex: 0,
        note: 'Matthew 2:11 tells us they opened their treasures and gave gold, frankincense, and myrrh.',
      },
      {
        id: 'q5',
        imagePath: 'assets/play-learn/family-quiz/qz_05_wise_men_q5_card.webp',
        prompt: 'What animals carried the Wise Men safely back home along the desert trail?',
        choices: ['Camels', 'Elephants', 'Donkeys'],
        correctIndex: 0,
        note: 'God guided the Wise Men safely back to their own country by another road (Matthew 2:12).',
      },
    ],
  },
  {
    id: 'qz_06_mary_visits_elizabeth',
    title: 'Mary Visits Elizabeth',
    scripture: 'Luke 1:39–56 (NIrV)',
    cardPath: 'assets/play-learn/family-quiz/qz_06_mary_visits_elizabeth_card.webp',
    iconPath: 'assets/play-learn/family-quiz/qz_06_mary_visits_elizabeth_icon.webp',
    questions: [
      {
        id: 'q1',
        imagePath: 'assets/play-learn/family-quiz/qz_06_mary_visits_elizabeth_q1_card.webp',
        prompt: 'What kind of peaceful countryside is Mary walking through with her jug?',
        choices: ['Olive-tree hills', 'A snowy glacier', 'A sandy island'],
        correctIndex: 0,
        note: 'Luke 1:39 says Mary hurried into the hill country to visit her relative Elizabeth.',
      },
      {
        id: 'q2',
        imagePath: 'assets/play-learn/family-quiz/qz_06_mary_visits_elizabeth_q2_card.webp',
        prompt: 'How do Mary and Elizabeth look sitting side by side inside the house?',
        choices: ['Warm, happy, and smiling', 'Tired and upset', 'Hiding from each other'],
        correctIndex: 0,
        note: 'Mary and Elizabeth encouraged each other with joy about God’s promises.',
      },
      {
        id: 'q3',
        imagePath: 'assets/play-learn/family-quiz/qz_06_mary_visits_elizabeth_q3_card.webp',
        prompt: 'What happy surprise was Elizabeth waiting for with God’s help?',
        choices: ['A baby boy', 'A new barn', 'A golden crown'],
        correctIndex: 0,
        note: 'Elizabeth was expecting baby John, who would grow up to point people to Jesus (Luke 1:41).',
      },
      {
        id: 'q4',
        imagePath: 'assets/play-learn/family-quiz/qz_06_mary_visits_elizabeth_q4_card.webp',
        prompt: 'Outside under the warm sky, what is Mary doing with open hands?',
        choices: ['Praising God with a joyful song', 'Counting pebbles', 'Closing the shutters'],
        correctIndex: 0,
        note: 'Luke 1:46–47 records Mary praising the Lord with a joyful, thankful heart.',
      },
      {
        id: 'q5',
        imagePath: 'assets/play-learn/family-quiz/qz_06_mary_visits_elizabeth_q5_card.webp',
        prompt: 'Mary stayed to help and spend gentle time with Elizabeth. Who were they trusting together?',
        choices: ['God’s loving promises', 'Only themselves', 'No one at all'],
        correctIndex: 0,
        note: 'Luke 1:45 reminds us God blesses those who trust that his promises will come true.',
      },
    ],
  },
];

export const STICKER_ITEMS = [
  {
    id: 'st_01_baby_jesus_in_manger',
    legacyAliases: [],
    title: 'Baby Jesus in the Manger',
    subtitle: 'Hidden Objects • Bethlehem Stable',
    hint: 'Find all 5 items in Bethlehem Stable',
    stickerPath: 'assets/play-learn/stickers/st_01_baby_jesus_in_manger_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_01_baby_jesus_in_manger_icon.webp',
    accent: 'amber',
  },
  {
    id: 'st_02_lamb_and_butterfly',
    legacyAliases: ['hidden-objects'],
    title: 'Lamb and Butterfly',
    subtitle: 'Hidden Objects • Garden of Eden',
    hint: 'Find all 5 items in Garden of Eden',
    stickerPath: 'assets/play-learn/stickers/st_02_lamb_and_butterfly_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_02_lamb_and_butterfly_icon.webp',
    accent: 'olive',
  },
  {
    id: 'st_03_shining_star',
    legacyAliases: ['star-bethlehem-joy', 'star-oasis-traveler', 'star-canyon-seeker', 'star-hillside-guide'],
    title: 'Shining Star',
    subtitle: 'Quiz: Birth of Jesus • Follow the Star',
    hint: 'Finish the Birth of Jesus quiz (or Follow the Star Stage 1)',
    stickerPath: 'assets/play-learn/stickers/st_03_shining_star_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_03_shining_star_icon.webp',
    accent: 'amber',
  },
  {
    id: 'st_04_sunrise_over_valley',
    legacyAliases: ['coloring-studio'],
    title: 'Sunrise over the Valley',
    subtitle: 'Coloring Studio • First Artwork',
    hint: 'Color and save any 1 drawing in Coloring Studio',
    stickerPath: 'assets/play-learn/stickers/st_04_sunrise_over_valley_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_04_sunrise_over_valley_icon.webp',
    accent: 'amber',
  },
  {
    id: 'st_05_smiling_lamb',
    legacyAliases: ['good-shepherd'],
    title: 'Smiling Lamb',
    subtitle: 'Good Shepherd • Shepherd & Lamb',
    hint: 'Color Shepherd and Lamb (or finish Good Shepherd Level 1)',
    stickerPath: 'assets/play-learn/stickers/st_05_smiling_lamb_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_05_smiling_lamb_icon.webp',
    accent: 'olive',
  },
  {
    id: 'st_06_ancient_scroll',
    legacyAliases: ['bible-quiz'],
    title: 'Ancient Scroll',
    subtitle: 'Quiz • The Ancient Scrolls',
    hint: 'Complete The Ancient Scrolls family quiz',
    stickerPath: 'assets/play-learn/stickers/st_06_ancient_scroll_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_06_ancient_scroll_icon.webp',
    accent: 'dusk',
  },
  {
    id: 'st_07_shepherd_staff',
    legacyAliases: [],
    title: 'Shepherd Staff',
    subtitle: 'Hidden Objects • Shepherds Hillside',
    hint: 'Find all items in Shepherds on the Hillside (or Good Shepherd Lv. 5)',
    stickerPath: 'assets/play-learn/stickers/st_07_shepherd_staff_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_07_shepherd_staff_icon.webp',
    accent: 'olive',
  },
  {
    id: 'st_08_gift_chest',
    legacyAliases: [],
    title: 'Gift Chest',
    subtitle: 'Quiz • The Wise Men',
    hint: 'Complete The Wise Men family quiz',
    stickerPath: 'assets/play-learn/stickers/st_08_gift_chest_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_08_gift_chest_icon.webp',
    accent: 'amber',
  },
  {
    id: 'st_09_camel',
    legacyAliases: [],
    title: 'Camel',
    subtitle: 'Coloring • Follow the Star',
    hint: 'Color Wise Men and Camels (or finish Follow the Star Stage 1)',
    stickerPath: 'assets/play-learn/stickers/st_09_camel_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_09_camel_icon.webp',
    accent: 'amber',
  },
  {
    id: 'st_10_dove',
    legacyAliases: ['boat-peace-captain', 'boat-sunset-sailor', 'boat-lantern-keeper', 'boat-brave-heart'],
    title: 'Dove',
    subtitle: 'Boat of Peace • Mary & Elizabeth',
    hint: 'Complete Mary Visits Elizabeth quiz (or Boat of Peace Stage 1)',
    stickerPath: 'assets/play-learn/stickers/st_10_dove_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_10_dove_icon.webp',
    accent: 'dusk',
  },
  {
    id: 'st_11_olive_branch',
    legacyAliases: [],
    title: 'Olive Branch',
    subtitle: 'Hidden Objects • 3 Scenes',
    hint: 'Complete any 3 Hidden Objects scenes',
    stickerPath: 'assets/play-learn/stickers/st_11_olive_branch_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_11_olive_branch_icon.webp',
    accent: 'olive',
  },
  {
    id: 'st_12_little_donkey',
    legacyAliases: [],
    title: 'Little Donkey',
    subtitle: 'Coloring Studio • Bethlehem Journey',
    hint: 'Color Holy Family at the Manger or Mary on the Hillside Path',
    stickerPath: 'assets/play-learn/stickers/st_12_little_donkey_sticker.webp',
    iconPath: 'assets/play-learn/stickers/st_12_little_donkey_icon.webp',
    accent: 'dusk',
  },
];

export const SCENE_BACKGROUNDS = [
  {
    id: 'meadow',
    label: 'Sunny Meadow',
    style: 'linear-gradient(180deg, #DCE8F2 0%, #F5EDD8 46%, #A6BD8D 46.5%, #6B8058 100%)',
  },
  {
    id: 'starry-hills',
    label: 'Starry Hills',
    style: 'linear-gradient(180deg, #1E3145 0%, #355570 52%, #5D6E52 52.5%, #3B4935 100%)',
  },
  {
    id: 'golden-desert',
    label: 'Golden Desert',
    style: 'linear-gradient(180deg, #F6DC9D 0%, #F2C379 48%, #E2AF6F 48.5%, #B8804A 100%)',
  },
];

export const STORYBOOK_PALETTE = [
  // Neutrals (4)
  { name: 'Soft White', hex: '#FFFFFF' },
  { name: 'Cream', hex: '#FAF5EA' },
  { name: 'Soft Gray', hex: '#B8B4AE' },
  { name: 'Charcoal', hex: '#4F565C' },
  // Skin Tones & Browns (6)
  { name: 'Light Peach', hex: '#F8DBC4' },
  { name: 'Peach Skin', hex: '#F2C59B' },
  { name: 'Honey Tan', hex: '#D8A878' },
  { name: 'Warm Tan', hex: '#C99364' },
  { name: 'Olive Bark', hex: '#7A5434' },
  { name: 'Espresso', hex: '#4A3525' },
  // Yellows & Oranges (6)
  { name: 'Pale Butter', hex: '#FBF0B2' },
  { name: 'Butter Gold', hex: '#F4CE74' },
  { name: 'Golden Sun', hex: '#EBBF4B' },
  { name: 'Warm Amber', hex: '#E09F3E' },
  { name: 'Soft Apricot', hex: '#E8A376' },
  { name: 'Terracotta', hex: '#C46F4B' },
  // Reds & Pinks (4)
  { name: 'Soft Blush', hex: '#ECC1C1' },
  { name: 'Soft Rose', hex: '#D98E8E' },
  { name: 'Berry Coral', hex: '#C9645B' },
  { name: 'Brick Red', hex: '#9E463C' },
  // Purples & Blues (7)
  { name: 'Pale Lilac', hex: '#CEC2DC' },
  { name: 'Lavender', hex: '#A595B8' },
  { name: 'Plum', hex: '#7A526B' },
  { name: 'Powder Blue', hex: '#B9D5E8' },
  { name: 'Sky Blue', hex: '#8DB3D1' },
  { name: 'Royal Blue', hex: '#4D749E' },
  { name: 'Slate Blue', hex: '#355570' },
  // Greens & Teals (5)
  { name: 'Soft Mint', hex: '#B4D6C8' },
  { name: 'Soft Sage', hex: '#9BB387' },
  { name: 'Meadow Green', hex: '#7EA35C' },
  { name: 'Olive Green', hex: '#6B8058' },
  { name: 'Forest Green', hex: '#425D3F' },
];

export function isStickerIdUnlocked(stickerItem, unlockedList = []) {
  if (!stickerItem || !Array.isArray(unlockedList)) {
    return false;
  }
  if (unlockedList.includes(stickerItem.id)) {
    return true;
  }
  return Array.isArray(stickerItem.legacyAliases)
    ? stickerItem.legacyAliases.some((alias) => unlockedList.includes(alias))
    : false;
}

export function readJsonStorage(key, fallback) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw || raw.trim() === '') {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage(key, value) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readHiddenObjectsProgress() {
  const data = readJsonStorage(PLAY_LEARN_PROGRESS_KEYS.HIDDEN_OBJECTS, { scenes: {} });
  return { scenes: data.scenes && typeof data.scenes === 'object' ? data.scenes : {} };
}

export function readColoringProgress() {
  const data = readJsonStorage(PLAY_LEARN_PROGRESS_KEYS.COLORING_STUDIO, { completedIds: [], previews: {} });
  return {
    completedIds: Array.isArray(data.completedIds) ? data.completedIds : [],
    previews: data.previews && typeof data.previews === 'object' ? data.previews : {},
  };
}

export function readFamilyQuizProgress() {
  const data = readJsonStorage(PLAY_LEARN_PROGRESS_KEYS.FAMILY_QUIZ, { decks: {} });
  return { decks: data.decks && typeof data.decks === 'object' ? data.decks : {} };
}

export function readStickerBoardState() {
  const data = readJsonStorage(PLAY_LEARN_PROGRESS_KEYS.STICKER_BOARD, {
    backgroundId: 'meadow',
    items: [],
  });
  return {
    backgroundId: typeof data.backgroundId === 'string' ? data.backgroundId : 'meadow',
    items: Array.isArray(data.items) ? data.items : [],
  };
}

/**
 * Evaluates all 12 sticker unlock rules against current localStorage progress
 * and unlocks any newly qualified stickers. Returns the array of newly unlocked IDs.
 */
export function evaluatePlayLearnStickerUnlocks(unlockFn) {
  const ho = readHiddenObjectsProgress();
  const cs = readColoringProgress();
  const qz = readFamilyQuizProgress();

  const gs = readJsonStorage('lotw_good_shepherd_progress', { completedLevels: [] });
  const bop = readJsonStorage('lotw_boat_peace_progress', { stars: {} });
  const fts = readJsonStorage('lotw_follow_star_progress', { stars: {} });

  const hoCompleteCount = HIDDEN_OBJECT_SCENES.filter((scene) => {
    const found = ho.scenes[scene.id]?.found;
    return Array.isArray(found) && found.length >= scene.objects.length;
  }).length;

  const isHoComplete = (sceneId) => {
    const scene = HIDDEN_OBJECT_SCENES.find((s) => s.id === sceneId);
    const found = ho.scenes[sceneId]?.found;
    return Boolean(scene && Array.isArray(found) && found.length >= scene.objects.length);
  };

  const isQuizComplete = (deckId) => {
    const solved = qz.decks[deckId]?.solved;
    return Array.isArray(solved) && solved.length >= 5;
  };

  const hasColoring = (sheetId) => cs.completedIds.includes(sheetId);
  const gsLevels = Array.isArray(gs.completedLevels) ? gs.completedLevels.length : 0;
  const bopStages = bop.stars && typeof bop.stars === 'object' ? Object.keys(bop.stars).length : 0;
  const ftsStages = fts.stars && typeof fts.stars === 'object' ? Object.keys(fts.stars).length : 0;

  const rules = [
    ['st_01_baby_jesus_in_manger', isHoComplete('ho_01_bethlehem_stable')],
    ['st_02_lamb_and_butterfly', isHoComplete('ho_02_garden_of_eden')],
    ['st_03_shining_star', isQuizComplete('qz_01_birth_of_jesus') || ftsStages >= 1],
    ['st_04_sunrise_over_valley', cs.completedIds.length >= 1],
    ['st_05_smiling_lamb', hasColoring('cs_04_shepherd_and_lamb') || gsLevels >= 1],
    ['st_06_ancient_scroll', isQuizComplete('qz_03_ancient_scroll')],
    ['st_07_shepherd_staff', isHoComplete('ho_04_shepherds_hillside') || gsLevels >= 5],
    ['st_08_gift_chest', isQuizComplete('qz_05_wise_men')],
    ['st_09_camel', hasColoring('cs_05_wise_men_and_camels') || ftsStages >= 1],
    ['st_10_dove', isQuizComplete('qz_06_mary_visits_elizabeth') || bopStages >= 1],
    ['st_11_olive_branch', hoCompleteCount >= 3],
    ['st_12_little_donkey', hasColoring('cs_01_holy_family_manger') || hasColoring('cs_03_mary_hillside_path')],
  ];

  const unlockedNow = [];
  for (const [id, met] of rules) {
    if (met && typeof unlockFn === 'function') {
      const item = STICKER_ITEMS.find((s) => s.id === id);
      unlockFn(id, { title: item?.title || id });
      unlockedNow.push(id);
    }
  }
  return unlockedNow;
}

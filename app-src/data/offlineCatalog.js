import { STICKER_CATALOG } from '../lib/stickerBook.js';

export { STICKER_CATALOG };

export const GAMES_CATALOG = [
  {
    slug: 'good-shepherd',
    featureKey: 'game:good-shepherd',
    mountExport: 'mountGoodShepherdGame',
    bodyClass: 'gs-game-active',
    progressKey: 'lotw_good_shepherd_progress',
    title: "The Good Shepherd's Path",
    shortTitle: 'Good Shepherd',
    scripture: 'Luke 15:4–6 (NIrV)',
    ageRange: 'Ages 3–8',
    totalStages: 20,
    coverPath: './assets/games/good-shepherd/cover.jpg',
    cssPath: './assets/games/good-shepherd/game.css',
    modulePath: './assets/games/good-shepherd/ui.js',
    accentBg: 'bg-olivelight',
    badgeLabel: '20 Sunny Meadow Levels',
    description:
      'Walk peacefully across sunlit Judean hills, play the gentle flute, and guide every lost little sheep safely back to the wooden sheepfold.',
    highlights: ['Zero Timers', 'Virtual D-Pad & Keyboard', 'Gentle Audio Narration'],
    stickerIds: ['good-shepherd'],
  },
  {
    slug: 'boat-of-peace',
    featureKey: 'game:boat-of-peace',
    mountExport: 'mountBoatOfPeaceGame',
    bodyClass: 'bop-game-active',
    progressKey: 'lotw_boat_peace_progress',
    title: 'The Boat of Peace',
    shortTitle: 'Boat of Peace',
    scripture: 'Mark 4:39 (NIrV)',
    ageRange: 'Ages 3–8',
    totalStages: 20,
    coverPath: './assets/games/boat-of-peace/cover.jpg',
    cssPath: './assets/games/boat-of-peace/game.css',
    modulePath: './assets/games/boat-of-peace/ui.js',
    accentBg: 'bg-dusklight',
    badgeLabel: '20 Stages • 4 Chapters',
    description:
      'Sail a warm wooden boat across the Sea of Galilee, gather glowing golden stars, and send out a calming Peace Wave whenever wind and waves arise.',
    highlights: ['3 Gentle Difficulties', 'Peace Wave Lantern', '4 Collectible Stickers'],
    stickerIds: [
      'boat-sunset-sailor',
      'boat-lantern-keeper',
      'boat-brave-heart',
      'boat-peace-captain',
    ],
  },
  {
    slug: 'follow-the-star',
    featureKey: 'game:follow-the-star',
    mountExport: 'mountFollowTheStarGame',
    bodyClass: 'fts-game-active',
    progressKey: 'lotw_follow_star_progress',
    title: 'Follow the Star',
    shortTitle: 'Follow the Star',
    scripture: 'Matthew 2:10 (NIrV)',
    ageRange: 'Ages 3–8',
    totalStages: 20,
    coverPath: './assets/games/follow-the-star/cover.jpg',
    cssPath: './assets/games/follow-the-star/game.css',
    modulePath: './assets/games/follow-the-star/ui.js',
    accentBg: 'bg-amberglow',
    badgeLabel: '20 Stages • 4 Sceneries',
    description:
      'Journey on camelback beneath the radiant Star of Bethlehem, leap gently over desert stones, and gather Gold, Frankincense, and Myrrh on the road to Bethlehem.',
    highlights: ['Forgiving Camel Jump', '3 Royal Gifts', '4 Collectible Stickers'],
    stickerIds: [
      'star-oasis-traveler',
      'star-canyon-seeker',
      'star-hillside-guide',
      'star-bethlehem-joy',
    ],
  },
];

export const EPISODE_FILTERS = [
  { key: 'all', label: 'All Episodes' },
  { key: 'christmas', label: 'Christmas & Luke 1–2' },
  { key: 'meditation', label: 'Bedtime & Morning' },
  { key: 'ot', label: 'Old Testament' },
  { key: 'quiz', label: 'Family Quizzes' },
];

export function getLocalizedEpisodeFilters(t) {
  return EPISODE_FILTERS.map((filter) => ({
    key: filter.key,
    label: typeof t === 'function' ? t(`app.videos.filters.${filter.key}`) : filter.label,
  }));
}

export function getLocalizedGame(game, t) {
  if (!game || typeof t !== 'function') {
    return game;
  }
  const base = `app.games.catalog.${game.slug}`;
  return {
    ...game,
    title: t(`${base}.title`),
    shortTitle: t(`${base}.shortTitle`),
    scripture: t(`${base}.scripture`),
    ageRange: t(`${base}.ageRange`),
    badgeLabel: t(`${base}.badgeLabel`),
    description: t(`${base}.description`),
    highlights: [
      t(`${base}.highlights.h1`),
      t(`${base}.highlights.h2`),
      t(`${base}.highlights.h3`),
    ],
  };
}

function readLocalizedParagraphs(messages, pathParts) {
  let node = messages;
  for (let i = 0; i < pathParts.length; i += 1) {
    if (!node || typeof node !== 'object') {
      return null;
    }
    node = node[pathParts[i]];
  }
  if (!node || typeof node !== 'object') {
    return null;
  }
  const values = Object.values(node).filter((v) => typeof v === 'string' && v.trim() !== '');
  return values.length > 0 ? values : null;
}

export function getLocalizedEpisode(episode, t, messages, locale = 'en') {
  if (!episode || typeof t !== 'function') {
    return episode;
  }
  const fallbackMatch = OFFLINE_EPISODES.find(
    (item) =>
      (episode.youtubeId && item.youtubeId === episode.youtubeId) ||
      (episode.slug && item.slug === episode.slug) ||
      (episode.id && item.id === episode.id),
  );
  const key = fallbackMatch?.id || episode.slug || episode.id;
  const entry = key ? messages?.app?.catalog?.episodes?.[key] : null;
  if (!entry || typeof entry !== 'object') {
    return episode;
  }
  const readAlong = readLocalizedParagraphs(messages, ['app', 'catalog', 'episodes', key, 'readAlong']);
  // For remote API episodes in English, preserve live API copy when present;
  // for non-English locales, prefer localized bundled copy from app.json.
  const preferBundled = locale !== 'en' || Boolean(episode._isOfflineFallback);
  return {
    ...episode,
    title: preferBundled ? entry.title || episode.title : episode.title || entry.title,
    scripture: preferBundled ? entry.scripture || episode.scripture : episode.scripture || entry.scripture,
    duration: preferBundled ? entry.duration || episode.duration : episode.duration || entry.duration,
    tagLabel: preferBundled ? entry.tagLabel || episode.tagLabel : episode.tagLabel || entry.tagLabel,
    summary: preferBundled ? entry.summary || episode.summary : episode.summary || entry.summary,
    wonderQuestion: preferBundled
      ? entry.wonderQuestion || episode.wonderQuestion
      : episode.wonderQuestion || entry.wonderQuestion,
    readAlong: preferBundled
      ? readAlong || episode.readAlong
      : Array.isArray(episode.readAlong) && episode.readAlong.length > 0
        ? episode.readAlong
        : readAlong || [],
  };
}

export function getLocalizedStory(story, t, messages, locale = 'en') {
  if (!story || typeof t !== 'function') {
    return story;
  }
  const key = story.slug;
  const entry = key ? messages?.app?.catalog?.stories?.[key] : null;
  if (!entry || typeof entry !== 'object') {
    return story;
  }
  const paragraphs = readLocalizedParagraphs(messages, ['app', 'catalog', 'stories', key, 'paragraphs']);
  const preferBundled = locale !== 'en' || Boolean(story._isOfflineFallback);
  return {
    ...story,
    title: preferBundled ? entry.title || story.title : story.title || entry.title,
    scripture: preferBundled ? entry.scripture || story.scripture : story.scripture || entry.scripture,
    readTime: preferBundled ? entry.readTime || story.readTime : story.readTime || entry.readTime,
    seriesTitle: preferBundled
      ? entry.seriesTitle || story.seriesTitle
      : story.seriesTitle || entry.seriesTitle,
    summary: preferBundled ? entry.summary || story.summary : story.summary || entry.summary,
    paragraphs: preferBundled
      ? paragraphs || story.paragraphs
      : Array.isArray(story.paragraphs) && story.paragraphs.length > 0
        ? story.paragraphs
        : paragraphs || [],
    wonderQuestion: preferBundled
      ? entry.wonderQuestion || story.wonderQuestion
      : story.wonderQuestion || entry.wonderQuestion,
  };
}

export function getLocalizedAudioTrack(track, t, messages, locale = 'en') {
  if (!track || typeof t !== 'function') {
    return track;
  }
  const key = track.slug;
  const entry = key ? messages?.app?.catalog?.audio?.[key] : null;
  if (!entry || typeof entry !== 'object') {
    return track;
  }
  const guidedScript = readLocalizedParagraphs(messages, ['app', 'catalog', 'audio', key, 'guidedScript']);
  const preferBundled = locale !== 'en' || Boolean(track._isOfflineFallback);
  return {
    ...track,
    title: preferBundled ? entry.title || track.title : track.title || entry.title,
    category: preferBundled ? entry.category || track.category : track.category || entry.category,
    duration: preferBundled ? entry.duration || track.duration : track.duration || entry.duration,
    scripture: preferBundled ? entry.scripture || track.scripture : track.scripture || entry.scripture,
    description: preferBundled
      ? entry.description || track.description
      : track.description || entry.description,
    guidedScript: preferBundled
      ? guidedScript || track.guidedScript
      : Array.isArray(track.guidedScript) && track.guidedScript.length > 0
        ? track.guidedScript
        : guidedScript || [],
  };
}

export function getLocalizedPrintable(item, t, messages, locale = 'en') {
  if (!item || typeof t !== 'function') {
    return item;
  }
  const key = item.slug;
  const entry = key ? messages?.app?.catalog?.printables?.[key] : null;
  if (!entry || typeof entry !== 'object') {
    return item;
  }
  const preferBundled = locale !== 'en' || Boolean(item._isOfflineFallback);
  return {
    ...item,
    title: preferBundled ? entry.title || item.title : item.title || entry.title,
    category: preferBundled ? entry.category || item.category : item.category || entry.category,
    ageRange: preferBundled ? entry.ageRange || item.ageRange : item.ageRange || entry.ageRange,
    pages: preferBundled ? entry.pages || item.pages : item.pages || entry.pages,
    summary: preferBundled ? entry.summary || item.summary : item.summary || entry.summary,
  };
}

export const OFFLINE_EPISODES = [
  {
    id: 'shepherds-and-baby-jesus',
    slug: 'shepherds-and-baby-jesus',
    youtubeId: 'VD1oYyRl5lk',
    title: 'The Shepherds and Baby Jesus | Calm Christmas Bible Story',
    scripture: 'Luke 2:8–20 (NIrV)',
    duration: '7 min',
    category: 'christmas',
    extraCategories: ['meditation'],
    tagLabel: 'Luke 2 Series',
    summary:
      'On a quiet hill outside Bethlehem, shepherds hear an angel announce the birth of Jesus and hurry to find him lying in a manger.',
    wonderQuestion:
      'Who did the angel tell about baby Jesus first, and why was that such joyful news?',
    readAlong: [
      'It was the middle of the night, and shepherds were watching their sheep on a quiet hill outside Bethlehem. Suddenly, a soft golden light glowed across the sky.',
      'An angel of the Lord brought them the best news in the world: a Savior had been born, lying in a manger wrapped in strips of cloth.',
      'The shepherds hurried to Bethlehem and found baby Jesus just as they were told. Mary kept every word like a treasure in her heart.',
    ],
  },
  {
    id: 'birth-of-jesus',
    slug: 'birth-of-jesus',
    youtubeId: 'vRDPVMerwjs',
    title: 'The Birth of Jesus',
    scripture: 'Luke 2:1–7 (NIrV)',
    duration: '7 min',
    category: 'christmas',
    extraCategories: [],
    tagLabel: 'Luke 2 Series',
    summary:
      'Mary and Joseph travel peacefully to Bethlehem where baby Jesus is born and placed gently on soft straw in a manger.',
    wonderQuestion:
      'How do you think Mary and Joseph felt welcoming baby Jesus in quiet little Bethlehem?',
    readAlong: [
      'Joseph and Mary traveled together through the hills to Bethlehem. When the time came for the baby to be born, God provided a warm, quiet shelter.',
      'Mary wrapped baby Jesus snugly in strips of cloth and laid him gently in a manger. God kept His promise to send our Savior!',
    ],
  },
  {
    id: 'god-rested',
    slug: 'god-rested',
    youtubeId: 'x0OVlwKFsWQ',
    title: 'The Creation Story for Kids | Calm Bedtime Bible Story',
    scripture: 'Genesis 1:1–2:3 (NIrV)',
    duration: '7 min',
    category: 'ot',
    extraCategories: ['meditation'],
    tagLabel: 'Calm Creation Story',
    summary:
      'Journey softly through the six days of Creation and discover why God blessed the seventh day as a peaceful gift of rest for all of us.',
    wonderQuestion:
      'What is your favourite peaceful thing God made in nature that helps your heart feel calm?',
    readAlong: [
      'In the beginning, God created the heavens and the earth. With gentle, loving words, He spoke warm light into the darkness, separated the deep blue waters, and filled the skies with singing birds.',
      'When God made people in His very own image, He looked at everything He had created—every twinkling star, tall olive tree, and sleepy lamb—and saw that it was very good.',
      'By the seventh day, God had finished all His wonderful work. God was not tired, because God never grows weary! Instead, He paused to enjoy what He had made, showing us that peaceful rest is a holy gift.',
    ],
  },
  {
    id: 'josephs-dream',
    slug: 'josephs-dream',
    youtubeId: 'KRICBime4Kw',
    title: "Joseph's Dream | Calm Christmas Bible Story for Kids",
    scripture: 'Matthew 1:18–25 (NIrV)',
    duration: '6 min',
    category: 'christmas',
    extraCategories: ['meditation'],
    tagLabel: 'Bedtime & Dreams',
    summary:
      'As faithful carpenter Joseph sleeps under a quiet Nazareth night sky, an angel of the Lord brings comforting peace in a gentle dream.',
    wonderQuestion:
      'How does knowing “Immanuel — God with us” help us sleep peacefully tonight?',
    readAlong: [
      'Joseph was a kind, caring carpenter who always wanted to do what was right. While he was thinking quietly about Mary and the baby, he drifted off to sleep.',
      'In a peaceful dream, an angel of the Lord appeared to him and said, “Joseph, son of David, do not be afraid to take Mary home as your wife. You are to give Him the name Jesus, because He will save His people from their sins.”',
      'When Joseph woke up, his worried heart felt calm and steady, remembering God’s promise: Immanuel, which means “God with us.”',
    ],
  },
  {
    id: 'zechariah-voice-back',
    slug: 'zechariah-voice-back',
    youtubeId: '9BJX8vlYWcM',
    title: 'The Birth of John (Zechariah Speaks!) | Calm Bible Story',
    scripture: 'Luke 1:57–80 (NIrV)',
    duration: '6 min',
    category: 'christmas',
    extraCategories: [],
    tagLabel: 'Luke 1 Series',
    summary:
      'Neighbours gather to celebrate Elizabeth’s newborn boy. When Zechariah writes “His name is John” on a wooden tablet, his voice returns in praise!',
    wonderQuestion:
      'What was the very first thing Zechariah chose to do as soon as his voice came back?',
    readAlong: [
      'When the time came for Elizabeth’s baby to be born, all her neighbours rejoiced. Zechariah asked for a wooden writing tablet and wrote clearly: “His name is John.”',
      'Right away, Zechariah’s mouth was opened and he began praising God for sending the light of salvation like the rising morning sun.',
    ],
  },
  {
    id: 'zechariah-silent',
    slug: 'zechariah-silent',
    youtubeId: 'cr03WpO63Og',
    title: 'Zechariah and the Angel | Calm Bedtime Bible Story for Kids',
    scripture: 'Luke 1:5–25 (NIrV)',
    duration: '7 min',
    category: 'christmas',
    extraCategories: ['meditation'],
    tagLabel: 'Luke 1 Series',
    summary:
      'Inside the quiet Jerusalem temple, old priest Zechariah receives astonishing news from the angel Gabriel about a special promised son.',
    wonderQuestion:
      'Even when Zechariah had to wait quietly for nine months, how was God still keeping His promise?',
    readAlong: [
      'One quiet day, Zechariah was burning incense inside the Lord’s temple when the angel Gabriel appeared: “Do not be afraid, Zechariah! God has heard your prayer.”',
      'Zechariah stayed quiet until the joyful day baby John was born and God’s promise came true.',
    ],
  },
  {
    id: 'angel-visited-mary',
    slug: 'angel-visited-mary',
    youtubeId: 'LJsZ76rSiDM',
    title: 'Mary and the Angel Gabriel | Calm Bedtime Bible Story',
    scripture: 'Luke 1:26–38 (NIrV)',
    duration: '6 min',
    category: 'christmas',
    extraCategories: ['meditation'],
    tagLabel: 'Luke 1 Series',
    summary:
      'In the small hillside town of Nazareth, young Mary hears Gabriel’s peaceful greeting and trusts God’s extraordinary plan with a humble heart.',
    wonderQuestion:
      'What helped Mary say “May your word to me be fulfilled” even when the news was such a big surprise?',
    readAlong: [
      'God sent the angel Gabriel to Nazareth to visit Mary: “Do not be afraid, Mary. You will give birth to a son, and you are to call Him Jesus.”',
      'With peaceful courage, Mary answered, “I serve the Lord. May it happen to me just as you have said.”',
    ],
  },
  {
    id: 'family-quiz-luke1',
    slug: 'family-quiz-luke1',
    youtubeId: 'ZMt9QyARqvs',
    title: 'Can Your Family Get All 4 Right? Calm Bible Quiz for Kids',
    scripture: 'Luke 1 Review (NIrV)',
    duration: '4 min',
    category: 'quiz',
    extraCategories: ['christmas'],
    tagLabel: 'Family Quiz',
    summary:
      'Gather kids, parents, and grandparents for four calm, unhurried picture questions celebrating Gabriel, Zechariah, Mary, and baby John!',
    wonderQuestion:
      'Which person in Luke chapter 1 would you love to ask a question if you visited Judea?',
    readAlong: [
      'Question 1: What was the name of God’s messenger angel who visited Zechariah and Mary? (Answer: Gabriel!)',
      'Question 2: What did Zechariah ask for to write down his baby’s name? (Answer: A wooden writing tablet!)',
      'Question 3: What happened when Mary greeted Elizabeth? (Answer: Baby John jumped for joy!)',
      'Question 4: Can anything ever be impossible for God? (Answer: No! Luke 1:37.)',
    ],
  },
];

export const OFFLINE_STORIES = [
  {
    slug: 'the-good-shepherd-and-the-little-lamb',
    title: 'The Good Shepherd & the Little Lost Lamb',
    scripture: 'Luke 15:4–6 (NIrV)',
    readTime: '3 min read',
    seriesTitle: 'Parables of Peace',
    tier: 'free',
    summary: 'A warm bedtime retelling of how the Good Shepherd notices even one missing lamb and carries it home with joy.',
    paragraphs: [
      'As the golden sun dipped gently behind the olive hills, a kind shepherd counted his flock at the wooden gate. Ninety-seven, ninety-eight, ninety-nine… wait. One little fluffy lamb was missing!',
      'The shepherd tucked his ninety-nine resting sheep safely inside the warm sheepfold, picked up his curved wooden staff and glowing lantern, and walked softly across the quiet meadow.',
      'Behind a tall limestone rock beside a gentle brook, he heard a tiny “Baa!” The shepherd smiled, lifted the little lamb right onto his shoulders, and walked all the way home singing a joyful song.',
      'Jesus tells us He is our Good Shepherd too—He knows our name, watches over us with tender care, and always loves bringing us safely close to Him.',
    ],
    wonderQuestion: 'How does it feel to know Jesus cares about every single little lamb by name?',
  },
  {
    slug: 'jesus-calms-the-sea-of-galilee',
    title: 'Peace, Be Still on the Sea of Galilee',
    scripture: 'Mark 4:35–41 (NIrV)',
    readTime: '3 min read',
    seriesTitle: 'Miracles of Comfort',
    tier: 'free',
    summary: 'When evening winds blow across the blue waters, Jesus speaks calm peace over the boat and every worried heart.',
    paragraphs: [
      'After a long day of telling wonderful stories by the shore, Jesus and His friends climbed into a sturdy wooden fishing boat to cross the Sea of Galilee as the sky turned soft twilight blue.',
      'Jesus rested His head on a cushion in the back of the boat and fell fast asleep. Soon a breezy wind began to rock the boat and splash cool water over the sides.',
      'The friends gently woke Jesus up. He stood calmly, looked out across the waves, and spoke three peaceful words: “Quiet! Be still!” Right away, the wind hushed to a whisper and the lake became smooth as glass.',
      'Whenever nighttime shadows or big feelings seem stormy, we can take a slow breath and remember Jesus is right there in the boat with us.',
    ],
    wonderQuestion: 'What helps you feel calm and brave when a storm or a loud wind blows outside?',
  },
  {
    slug: 'the-star-that-guided-the-wise-men',
    title: 'The Shining Star Over Bethlehem',
    scripture: 'Matthew 2:1–12 (NIrV)',
    readTime: '4 min read',
    seriesTitle: 'Luke & Matthew Christmas',
    tier: 'free',
    summary: 'Under a velvet desert sky, Wise Men pack precious gifts and follow a bright star all the way to young Jesus.',
    paragraphs: [
      'Far away in the east, gentle stargazers looked up at the night sky and spotted a brand-new star glowing brighter and warmer than any star they had ever seen.',
      'They knew God was announcing the birth of a wonderful King. So they packed three special treasures—shining gold, sweet-smelling frankincense, and precious myrrh—and set out on their camels.',
      'Night after night, across sandy dunes and quiet olive hills, the radiant star led the way until it stopped right over the peaceful home in Bethlehem where Jesus was staying.',
      'When they saw the star stop, their hearts overflowed with joy! They bowed gently and gave Jesus their very best gifts.',
    ],
    wonderQuestion: 'If you could bring a joyful gift—like a song, a hug, or a drawing—to Jesus today, what would it be?',
  },
  {
    slug: 'god-blessed-the-day-of-rest',
    title: 'When God Blessed the Day of Rest',
    scripture: 'Genesis 1:1–2:3 (NIrV)',
    readTime: '3 min read',
    seriesTitle: 'Creation Calm',
    tier: 'free',
    summary: 'From sparkling stars to sleepy lambs, God made a wonderful world and gave us the peaceful gift of rest.',
    paragraphs: [
      'In the very beginning, God spoke warm golden light into the dark sky, rolled back the deep oceans, and planted tall olive trees and wildflowers across the green hills.',
      'He hung the glowing sun for daytime adventures and the silver moon and twinkling stars for cozy bedtime rest. Then He filled the earth with gentle birds, swimming fish, fluffy sheep, and people made in His image.',
      'On the seventh day, God paused to enjoy everything He had made—calling it very good. Rest is one of God’s sweetest blessings for little bodies and busy hearts.',
    ],
    wonderQuestion: 'What is one thing God created that you want to thank Him for tonight?',
  },
];

export const OFFLINE_AUDIO_TRACKS = [
  {
    slug: 'bedtime-good-shepherd-rest',
    title: 'Sleep Safely With the Good Shepherd',
    category: 'Bedtime Meditation',
    duration: '6 min',
    scripture: 'Psalm 23:1–3 (NIrV)',
    tier: 'subscriber',
    description: 'A slow breathing prayer and cozy meadow story helping little minds unwind before sleep.',
    guidedScript: [
      'Close your eyes softly and take one slow, deep breath in… and let it out gently like a summer breeze.',
      'Picture a soft green meadow beside still, sparkling water. You are safe and loved, because the Lord is your Good Shepherd.',
      'Whisper thank you to Jesus for watching over your room all night long. Sleep in warm peace.',
    ],
  },
  {
    slug: 'bedtime-peace-be-still',
    title: 'Peace, Be Still — Evening Boat Lullaby',
    category: 'Bedtime Meditation',
    duration: '5 min',
    scripture: 'Mark 4:39 (NIrV)',
    tier: 'subscriber',
    description: 'Gentle seaside reflection reminding little ones that Jesus stays close through every quiet night.',
    guidedScript: [
      'Imagine rocking gently on a calm lake beneath golden stars, with a warm lantern glowing softly nearby.',
      'Jesus says, “Peace, be still.” Every busy thought from today can rest quietly now.',
      'God is with you tonight and always. Goodnight, dear child of light.',
    ],
  },
  {
    slug: 'morning-thank-you-sunshine',
    title: 'Good Morning, Thank You God!',
    category: 'Morning Calm',
    duration: '4 min',
    scripture: 'Psalm 118:24 (NIrV)',
    tier: 'free',
    description: 'A cheerful, unhurried 4-minute morning gratitude prayer to start the day with kindness and joy.',
    guidedScript: [
      'Stretch your arms up wide toward the morning light and smile!',
      'This is the day the Lord has made. Let us rejoice and be glad in it.',
      'Think of one kind way you can share God’s warm light with someone in your family today.',
    ],
  },
  {
    slug: 'bedtime-immanuel-god-with-us',
    title: 'Immanuel — God With Us Tonight',
    category: 'Bedtime Meditation',
    duration: '7 min',
    scripture: 'Matthew 1:23 (NIrV)',
    tier: 'subscriber',
    description: 'Inspired by Joseph’s peaceful dream, celebrating God’s gentle promise to stay right beside us.',
    guidedScript: [
      'Rest your head comfortably on your pillow and listen to the quiet room around you.',
      'Just as God sent an angel with comforting words to Joseph in a dream, God’s love wraps around our family tonight.',
      'Immanuel means “God with us.” Rest peacefully in His care.',
    ],
  },
];

export const OFFLINE_BOOKS_PRINTABLES = [
  {
    slug: '30-day-heart-peace-journal',
    title: '30-Day Heart & Peace Prayer & Coloring Journal',
    category: 'Companion Journal',
    ageRange: 'Ages 4–8',
    tier: 'free',
    access: 'free',
    pages: '32 Printable Pages',
    summary: 'Daily bite-sized NIrV Bible verses, simple gratitude prompts, and peaceful storybook coloring borders.',
    externalUrl: 'https://thelightoftheworldgospel.com/heart-peace-k4r',
  },
  {
    slug: 'luke-1-2-hidden-objects-pack',
    title: 'Luke 1–2 Quiet Hidden Objects Pack',
    category: 'Seek & Find Printable',
    ageRange: 'Ages 3–7',
    tier: 'free',
    access: 'free',
    pages: '8 Illustrated Sheets',
    summary: 'Spot lanterns, scrolls, olive branches, and little lambs hidden inside our Nazareth and Bethlehem scenes.',
    externalUrl: 'https://thelightoftheworldgospel.com/printables',
  },
  {
    slug: 'good-shepherd-coloring-sheets',
    title: "The Good Shepherd's Meadow Coloring Pack",
    category: 'Coloring Pack',
    ageRange: 'Ages 3–8',
    tier: 'subscriber',
    access: 'member',
    pages: '12 Thick-Line Pages',
    summary: 'Calm, thick-outlined picture book pages matching our Good Shepherd game—ideal for quiet kitchen table time.',
    externalUrl: 'https://thelightoftheworldgospel.com/printables',
  },
  {
    slug: 'ten-book-storybook-series',
    title: '10-Book Square Illustrated Storybook Series',
    category: 'Physical Book Collection',
    ageRange: 'Ages 3–8',
    tier: 'free',
    access: 'paid',
    pages: '8.5" × 8.5" Soft-Matte Books',
    summary: 'Collectible bedtime picture books adapted faithfully from NIrV Scripture with warm watercolor illustrations.',
    externalUrl: 'https://thelightoftheworldgospel.com/printables',
  },
];

export const HIDDEN_OBJECT_SCENES = [
  {
    id: 'meadow-sheepfold',
    title: 'The Good Shepherd’s Sunny Meadow',
    scripture: 'Luke 15:4–6 (NIrV)',
    prompt: 'Tap the 5 gentle Bible treasures tucked around the meadow!',
    items: [
      { id: 'lantern', label: 'Warm Lantern', emoji: '🏮', x: 108, y: 186, r: 26 },
      { id: 'lamb', label: 'Fluffy Lamb', emoji: '🐑', x: 356, y: 242, r: 30 },
      { id: 'scroll', label: 'Story Scroll', emoji: '📜', x: 222, y: 286, r: 26 },
      { id: 'olive', label: 'Olive Branch', emoji: '🌿', x: 432, y: 162, r: 28 },
      { id: 'star', label: 'Morning Star', emoji: '⭐', x: 454, y: 66, r: 26 },
    ],
  },
  {
    id: 'bethlehem-night',
    title: 'Quiet Starlit Hills of Bethlehem',
    scripture: 'Luke 2:8–16 (NIrV)',
    prompt: 'Can you spot all 5 hidden treasures shining beneath the Bethlehem sky?',
    items: [
      { id: 'beth-star', label: 'Bethlehem Star', emoji: '🌟', x: 382, y: 74, r: 30 },
      { id: 'dove', label: 'Peace Dove', emoji: '🕊️', x: 164, y: 102, r: 26 },
      { id: 'gift', label: 'Royal Gift', emoji: '🎁', x: 432, y: 266, r: 28 },
      { id: 'tablet', label: 'Wooden Tablet', emoji: '🪵', x: 96, y: 262, r: 28 },
      { id: 'boat', label: 'Distant Boat', emoji: '⛵', x: 266, y: 214, r: 28 },
    ],
  },
];

export const COLORING_TEMPLATES = [
  {
    id: 'little-lamb',
    title: 'Fluffy Little Lamb',
    scripture: 'Luke 15:5',
    subtitle: 'Paint the meadow, clouds, and warm sunshine around the Good Shepherd’s little lamb.',
  },
  {
    id: 'boat-peace',
    title: 'Boat on Calm Galilee',
    scripture: 'Mark 4:39',
    subtitle: 'Color the cream sail, golden lantern, and peaceful sunset waves.',
  },
  {
    id: 'bethlehem-star',
    title: 'Star Over Bethlehem',
    scripture: 'Matthew 2:10',
    subtitle: 'Fill the twilight hills and bright eight-pointed Star with joyful storybook colors.',
  },
];

export const FAMILY_QUIZ_QUESTIONS = [
  {
    id: 'zechariah',
    scripture: 'Luke 1:5–25 & 1:57–64 (NIrV)',
    badge: 'Luke 1 • Wooden Writing Tablet',
    clues: [
      {
        title: 'Clue #1 • Temple Service',
        text: '“I was an old priest burning sweet-smelling incense inside God’s temple in Jerusalem when the angel Gabriel appeared right beside the altar!”',
      },
      {
        title: 'Clue #2 • Quiet Waiting',
        text: '“Because I wondered how this joyful news could happen, I stayed quiet for nine whole months until our baby boy was born.”',
      },
      {
        title: 'Clue #3 • The Wooden Writing Tablet',
        text: '“I asked for a wooden writing tablet and wrote: ‘His name is John!’—and right away my voice returned to praise God!”',
      },
    ],
    choices: [
      { key: 'david', emoji: '🪨', label: 'King David' },
      { key: 'zechariah', emoji: '🪵', label: 'Zechariah' },
      { key: 'noah', emoji: '🕊️', label: 'Noah' },
    ],
    answerKey: 'zechariah',
    celebrationTitle: 'Wonderful job! I am Zechariah!',
    celebrationText: 'As soon as Zechariah wrote “His name is John” on the wooden tablet, God brought his voice right back!',
  },
  {
    id: 'mary',
    scripture: 'Luke 1:26–38 (NIrV)',
    badge: 'Luke 1 • Nazareth Visit',
    clues: [
      {
        title: 'Clue #1 • A Quiet Town',
        text: '“I lived in a small hillside town called Nazareth when God sent the angel Gabriel with a peaceful greeting.”',
      },
      {
        title: 'Clue #2 • A Special Promise',
        text: '“The angel told me not to be afraid—God had chosen me to care for baby Jesus, and nothing is impossible with God!”',
      },
      {
        title: 'Clue #3 • Humble Courage',
        text: '“I visited my cousin Elizabeth, and I wrapped baby Jesus snugly in strips of cloth in Bethlehem.”',
      },
    ],
    choices: [
      { key: 'mary', emoji: '🌷', label: 'Mary' },
      { key: 'esther', emoji: '👑', label: 'Queen Esther' },
      { key: 'ruth', emoji: '🌾', label: 'Ruth' },
    ],
    answerKey: 'mary',
    celebrationTitle: 'Hooray! I am Mary!',
    celebrationText: 'Mary trusted God’s loving promise with a calm, humble heart.',
  },
  {
    id: 'shepherds',
    scripture: 'Luke 2:8–20 (NIrV)',
    badge: 'Luke 2 • Bethlehem Hills',
    clues: [
      {
        title: 'Clue #1 • Night Watch',
        text: '“We were sitting outdoors under the starry sky taking gentle care of our fluffy flock near Bethlehem.”',
      },
      {
        title: 'Clue #2 • Heavenly Choir',
        text: '“Suddenly a bright golden light filled the sky and an angel told us a Savior had been born!”',
      },
      {
        title: 'Clue #3 • Joyful Visit',
        text: '“We hurried straight into Bethlehem and were the very first visitors to see baby Jesus lying in a manger.”',
      },
    ],
    choices: [
      { key: 'fishermen', emoji: '⛵', label: 'Galilee Fishermen' },
      { key: 'shepherds', emoji: '🐑', label: 'The Shepherds' },
      { key: 'builders', emoji: '🧱', label: 'Temple Builders' },
    ],
    answerKey: 'shepherds',
    celebrationTitle: 'Spot on! We are the Shepherds!',
    celebrationText: 'The shepherds ran with joy to welcome baby Jesus and shared the happy news everywhere.',
  },
  {
    id: 'wise-men',
    scripture: 'Matthew 2:1–12 (NIrV)',
    badge: 'Matthew 2 • Starlight Journey',
    clues: [
      {
        title: 'Clue #1 • Stargazers from the East',
        text: '“We studied the night sky far in the east and noticed a brand-new radiant star shining warmly above.”',
      },
      {
        title: 'Clue #2 • Desert Travelers',
        text: '“We packed our camels and followed the star across golden dunes and olive hills to find the newborn King.”',
      },
      {
        title: 'Clue #3 • Three Royal Gifts',
        text: '“When the star stopped over Bethlehem, we brought treasures of gold, frankincense, and myrrh!”',
      },
    ],
    choices: [
      { key: 'wise-men', emoji: '⭐', label: 'The Wise Men' },
      { key: 'joshua', emoji: '🎺', label: 'Joshua' },
      { key: 'jonah', emoji: '🐋', label: 'Jonah' },
    ],
    answerKey: 'wise-men',
    celebrationTitle: 'Shining bright! We are the Wise Men!',
    celebrationText: 'They rejoiced with exceeding joy when the Star guided them right to Jesus!',
  },
];

const CANONICAL_CATEGORIES_BY_YOUTUBE_ID = {
  R23NnLNR6C4: ['meditation'],
  '3T9CloBNALI': ['meditation'],
  xSvuEHdzrII: ['meditation', 'ot'],
  VD1oYyRl5lk: ['christmas', 'meditation'],
  ztB7JFEBwXY: ['meditation', 'ot'],
  Rn4tXzwg44s: ['meditation'],
  KkvEHgMjlfA: ['meditation'],
  '2QJff0kwn00': ['meditation', 'ot'],
  fQVKLthmz4s: ['meditation', 'ot'],
  pUp5gaAWntM: ['christmas'],
  vRDPVMerwjs: ['christmas'],
  ofhWUjZ0y44: ['quiz', 'christmas'],
  x0OVlwKFsWQ: ['ot', 'meditation'],
  KRICBime4Kw: ['christmas', 'meditation'],
  ZMt9QyARqvs: ['quiz', 'christmas'],
  '9BJX8vlYWcM': ['christmas'],
  S1JLt999bIY: ['christmas'],
  LJsZ76rSiDM: ['christmas', 'meditation'],
  cr03WpO63Og: ['christmas', 'meditation'],
};

const OT_SERIES_SLUGS = new Set([
  'genesis',
  'exodus',
  'joshua',
  'samuel',
  '1-samuel',
  '2-samuel',
  'psalm',
  'psalms',
  'proverbs',
  'lamentations',
  'daniel',
  'jonah',
]);

const VALID_CATEGORY_IDS = new Set(['christmas', 'meditation', 'ot', 'quiz']);

export function categorizeEpisode(episode) {
  const categories = new Set();

  if (Array.isArray(episode?.categories)) {
    episode.categories.forEach((cat) => {
      if (VALID_CATEGORY_IDS.has(cat)) {
        categories.add(cat);
      }
    });
  }

  if (VALID_CATEGORY_IDS.has(episode?.category)) {
    categories.add(episode.category);
  }

  if (Array.isArray(episode?.extraCategories)) {
    episode.extraCategories.forEach((cat) => {
      if (VALID_CATEGORY_IDS.has(cat)) {
        categories.add(cat);
      }
    });
  }

  const youtubeId = episode?.youtubeId ?? episode?.youtube_id;
  if (youtubeId && CANONICAL_CATEGORIES_BY_YOUTUBE_ID[youtubeId]) {
    CANONICAL_CATEGORIES_BY_YOUTUBE_ID[youtubeId].forEach((cat) => categories.add(cat));
  }

  const slug = String(episode?.slug ?? episode?.id ?? '').toLowerCase();
  if (slug !== '') {
    const offlineMeta = OFFLINE_EPISODES.find(
      (item) => slug === item.id || slug.startsWith(`${item.id}-`),
    );
    if (offlineMeta) {
      categories.add(offlineMeta.category);
      (offlineMeta.extraCategories ?? []).forEach((cat) => categories.add(cat));
    }
  }

  const seriesSlug = String(episode?.seriesSlug ?? episode?.series_slug ?? '').toLowerCase();
  if (seriesSlug !== '' && OT_SERIES_SLUGS.has(seriesSlug)) {
    categories.add('ot');
  }

  return Array.from(categories);
}

export function normalizeBootstrapCatalog(bootstrapData) {
  const catalog = bootstrapData?.catalog ?? bootstrapData ?? {};

  const episodes = Array.isArray(catalog.episodes) && catalog.episodes.length > 0
    ? catalog.episodes.map((ep, idx) => {
        const ytId = ep.youtube_id || ep.youtubeId || '';
        const fallback = OFFLINE_EPISODES.find((item) => item.youtubeId === ytId) || {};
        return {
          ...fallback,
          id: ep.slug || ep.id || fallback.id || `episode-${idx}`,
          slug: ep.slug || fallback.slug || `episode-${idx}`,
          seriesSlug: ep.series_slug || ep.seriesSlug || fallback.seriesSlug || '',
          youtubeId: ytId || fallback.youtubeId,
          title: ep.title || fallback.title || 'Bible Story Episode',
          scripture: ep.scripture || ep.bible_reference || fallback.scripture || '',
          duration: ep.duration || fallback.duration || '6 min',
          category: ep.category || fallback.category || 'christmas',
          categories: Array.isArray(ep.categories) ? ep.categories : undefined,
          tagLabel: ep.tag_label || fallback.tagLabel || 'Storybook Episode',
          summary: ep.summary || fallback.summary || '',
          wonderQuestion: ep.wonder_question || ep.wonderQuestion || fallback.wonderQuestion || '',
          readAlong: Array.isArray(ep.read_along) && ep.read_along.length > 0
            ? ep.read_along
            : fallback.readAlong || (ep.summary ? [ep.summary] : []),
          thumbnailUrl: ep.thumbnail_url || ep.thumbnailUrl || null,
          _isOfflineFallback: false,
        };
      })
    : OFFLINE_EPISODES.map((ep) => ({ ...ep, _isOfflineFallback: true }));

  const stories = Array.isArray(catalog.stories) && catalog.stories.length > 0
    ? catalog.stories.map((st, idx) => {
        const bodyText = st.body || st.excerpt || st.summary || '';
        const paragraphs = Array.isArray(st.paragraphs) && st.paragraphs.length > 0
          ? st.paragraphs
          : String(bodyText)
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean);
        return {
          slug: st.slug || `story-${idx}`,
          title: st.title || 'Read-Along Bible Story',
          scripture: st.scripture || st.bible_reference || '',
          readTime: st.read_time || '3 min read',
          seriesTitle: st.series_title || st.book_slug || 'Storybook Series',
          tier: st.tier || 'free',
          summary: st.summary || st.excerpt || paragraphs[0] || '',
          paragraphs: paragraphs.length > 0 ? paragraphs : ['Read this gentle Bible story together with your family.'],
          wonderQuestion: st.wonder_question || 'What part of this Bible story reminded you of God’s love?',
          _isOfflineFallback: false,
        };
      })
    : OFFLINE_STORIES.map((st) => ({ ...st, _isOfflineFallback: true }));

  const audioTracks = Array.isArray(catalog.audioTracks) && catalog.audioTracks.length > 0
    ? catalog.audioTracks.map((track, idx) => ({
        slug: track.slug || `audio-${idx}`,
        title: track.title || 'Calm Bedtime Audio',
        category: track.category || 'Bedtime Meditation',
        duration: track.duration || '5 min',
        scripture: track.scripture || '',
        tier: track.tier || 'subscriber',
        description: track.description || 'Gentle bedtime narration and calming prayer.',
        streamUrl: track.stream_url || track.streamUrl || null,
        guidedScript: Array.isArray(track.guidedScript)
          ? track.guidedScript
          : [track.description || 'Take a slow breath and rest in God’s gentle peace tonight.'],
        _isOfflineFallback: false,
      }))
    : OFFLINE_AUDIO_TRACKS.map((track) => ({ ...track, _isOfflineFallback: true }));

  const printables = Array.isArray(catalog.printables) && catalog.printables.length > 0
    ? catalog.printables.map((item, idx) => ({
        slug: item.slug || `printable-${idx}`,
        title: item.title || 'Printable Calm Pack',
        category: item.category || 'Printable Activity',
        ageRange: item.age_range || 'Ages 3–8',
        tier: item.tier || 'free',
        access: item.tier === 'subscriber' ? 'member' : 'free',
        pages: item.pages || 'Printable PDF Pack',
        summary: item.description || item.summary || 'Screen-free calm Bible activity sheets.',
        previewUrl: item.preview_url || item.previewUrl || null,
        externalUrl: item.download_url || `https://thelightoftheworldgospel.com/printables/${item.slug || ''}`,
        _isOfflineFallback: false,
      }))
    : OFFLINE_BOOKS_PRINTABLES.map((item) => ({ ...item, _isOfflineFallback: true }));

  return { episodes, stories, audioTracks, printables };
}

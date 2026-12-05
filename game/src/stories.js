// stories.js — the story bank and edition definitions for MISPRINT!
// Job: hold every sabotaged sentence (one lying letter per lie) plus the
// five edition recipes. Each edition also carries its saboteur: the five
// queued stories are ordered so their first true letters spell the
// saboteur's name, one clue letter per printed story. No game logic
// lives here; engine.js reads this data.

export const EDITIONS = [
  { id: "morning", name: "Morning Edition", tier: 1, stories: 5, inkPerStory: 100, passInk: 320, timeLimit: 0, difficulty: "Easy · warm-up", blurb: "Obvious, funny lies. Warm up your eyes.",
    queue: ["t1-mice", "t1-salt", "t1-bone", "t1-leg", "t1-glass"],
    saboteur: { name: "MABEL", role: "the night-shift typesetter", closing: "Mabel swapped the letters to prove nobody really reads the paper — your five fixes read her name aloud." } },
  { id: "city", name: "City Desk", tier: 2, stories: 5, inkPerStory: 100, passInk: 320, timeLimit: 0, difficulty: "Medium · subtle", blurb: "Subtler lies hiding in plain sight.",
    queue: ["t2-hedge", "t2-quiet", "t2-moon", "t2-river", "t2-key"],
    saboteur: { name: "HENRY", role: "the rival paper's copy boy", closing: "Henry fed lying letters to our press to make the rival paper look honest — until your clues printed his name." } },
  { id: "double", name: "Double Trouble", tier: 3, stories: 5, inkPerStory: 140, passInk: 450, timeLimit: 0, difficulty: "Hard · two lies", blurb: "Two lying letters in every story. 140 ink each.",
    queue: ["t3-milk-plate", "t3-bird-lake", "t3-cake-tea", "t3-ball-goal", "t3-fish-pond"],
    saboteur: { name: "MICAH", role: "the ink supplier", closing: "Micah doubled every lie so the paper would burn through his ink — your double fixes spelled him out." } },
  { id: "deadline", name: "Deadline", tier: 4, stories: 5, inkPerStory: 100, passInk: 320, timeLimit: 45, difficulty: "Hard · 45s clock", blurb: "45 seconds a story. Speed earns ink.",
    queue: ["t4-jacket", "t4-map", "t4-pen", "t4-bell", "t4-ticket"],
    saboteur: { name: "JANET", role: "the clock-winder", closing: "Janet raced the deadline to hide her swaps before the presses rolled — your speed printed her name in time." } },
  { id: "decoy", name: "The Decoy Edition", tier: 5, stories: 5, inkPerStory: 100, passInk: 320, timeLimit: 0, difficulty: "Tricky · decoys", blurb: "One lie — and one odd word that is true.",
    queue: ["t5-fair", "t5-rolls", "t5-star", "t5-wind", "t5-kite"],
    saboteur: { name: "FRANK", role: "the proofreader", closing: "Frank hid his lies behind odd-but-true decoys and trusted no one to check — your clues saw through every one." } },
];

export const STORIES = [
  // ---- Tier 1 · Morning Edition: obvious, funny lies ----
  { id: "t1-salt", tier: 1, text: "The chef tasted the soup and reached for more {lie}.", lies: [ { word: "SILT", truth: "SALT", at: 1, glossLie: "mud and river dirt", glossTruth: "seasoning for soup", payoff: "The soup thanks you." } ] },
  { id: "t1-mice", tier: 1, text: "The cat chased the {lie} across the kitchen floor.", lies: [ { word: "LICE", truth: "MICE", at: 0, glossLie: "tiny biting insects", glossTruth: "small rodents cats chase", payoff: "The cat prefers the second." } ] },
  { id: "t1-hat", tier: 1, text: "He wore a {lie} to keep his head warm.", lies: [ { word: "CAT", truth: "HAT", at: 0, glossLie: "a pet that purrs", glossTruth: "headwear", payoff: "The cat is relieved." } ] },
  { id: "t1-honey", tier: 1, text: "The bee spent all summer making {lie}.", lies: [ { word: "MONEY", truth: "HONEY", at: 0, glossLie: "cash", glossTruth: "sweet food bees make", payoff: "The hive accepts no coins." } ] },
  { id: "t1-lamp", tier: 1, text: "She read the book by the light of the {lie}.", lies: [ { word: "LIMP", truth: "LAMP", at: 1, glossLie: "a hobbling walk", glossTruth: "a light for reading", payoff: "Much brighter now." } ] },
  { id: "t1-bread", tier: 1, text: "The baker slid the {lie} into the hot oven.", lies: [ { word: "BREED", truth: "BREAD", at: 3, glossLie: "a type of animal", glossTruth: "baked food", payoff: "Rising nicely." } ] },
  { id: "t1-cow", tier: 1, text: "The farmer milked the {lie} at sunrise.", lies: [ { word: "BOW", truth: "COW", at: 0, glossLie: "a knot or a bend", glossTruth: "a farm animal that gives milk", payoff: "Breakfast is back on." } ] },
  { id: "t1-boots", tier: 1, text: "She put on her {lie} before the rainy walk.", lies: [ { word: "BOATS", truth: "BOOTS", at: 2, glossLie: "small ships", glossTruth: "footwear for wet weather", payoff: "Dry feet, no sailing required." } ] },
  { id: "t1-mouth", tier: 1, text: "The dentist asked him to open his {lie} wide.", lies: [ { word: "MONTH", truth: "MOUTH", at: 2, glossLie: "a stretch of calendar time", glossTruth: "where teeth live", payoff: "Say ah, not January." } ] },
  { id: "t1-toast", tier: 1, text: "He spread butter on the warm {lie}.", lies: [ { word: "COAST", truth: "TOAST", at: 0, glossLie: "the seashore", glossTruth: "browned bread", payoff: "Much tastier than sand." } ] },
  { id: "t1-bone", tier: 1, text: "The dog buried its {lie} under the oak tree.", lies: [ { word: "CONE", truth: "BONE", at: 0, glossLie: "a pointed shape", glossTruth: "a dog's buried treasure", payoff: "The dog approves." } ] },
  { id: "t1-glass", tier: 1, text: "She poured the milk into a tall {lie}.", lies: [ { word: "GRASS", truth: "GLASS", at: 1, glossLie: "green lawn plants", glossTruth: "a cup for drinking", payoff: "No more lawn in the milk." } ] },
  { id: "t1-leg", tier: 1, text: "The pirate tapped his wooden {lie} on the deck.", lies: [ { word: "LAG", truth: "LEG", at: 1, glossLie: "a delay", glossTruth: "a limb for standing on", payoff: "The pirate stands tall again." } ] },
  { id: "t1-apple", tier: 1, text: "She picked a shiny red {lie} from the orchard tree.", lies: [ { word: "APPLY", truth: "APPLE", at: 4, glossLie: "to put something on", glossTruth: "a round orchard fruit", payoff: "An apple a day, correctly spelled." } ] },

  // ---- Tier 2 · City Desk: subtler lies ----
  { id: "t2-quiet", tier: 2, text: "The librarian whispered to keep the room {lie}.", lies: [ { word: "QUILT", truth: "QUIET", at: 3, glossLie: "a warm stitched blanket", glossTruth: "free from noise", payoff: "Blankets make poor librarians." } ] },
  { id: "t2-river", tier: 2, text: "He checked the map before crossing the {lie}.", lies: [ { word: "RIVET", truth: "RIVER", at: 4, glossLie: "a metal pin", glossTruth: "flowing water", payoff: "Pins are hard to swim across." } ] },
  { id: "t2-key", tier: 2, text: "She locked the door with the brass {lie}.", lies: [ { word: "KEG", truth: "KEY", at: 2, glossLie: "a small barrel", glossTruth: "a tool that opens locks", payoff: "The door prefers the key." } ] },
  { id: "t2-hedge", tier: 2, text: "The gardener trimmed the tall {lie} by the gate.", lies: [ { word: "LEDGE", truth: "HEDGE", at: 0, glossLie: "a narrow shelf", glossTruth: "a row of trimmed bushes", payoff: "The gate looks tidier now." } ] },
  { id: "t2-note", tier: 2, text: "He paid the bill with a crisp {lie}.", lies: [ { word: "NOSE", truth: "NOTE", at: 2, glossLie: "the thing you smell with", glossTruth: "paper money", payoff: "The shop accepts no noses." } ] },
  { id: "t2-blocks", tier: 2, text: "The toddler stacked the wooden {lie} into a tower.", lies: [ { word: "CLOCKS", truth: "BLOCKS", at: 0, glossLie: "timepieces", glossTruth: "building toys", payoff: "Time to build, not tell time." } ] },
  { id: "t2-thyme", tier: 2, text: "She seasoned the stew with a pinch of {lie}.", lies: [ { word: "RHYME", truth: "THYME", at: 0, glossLie: "matching sounds in a poem", glossTruth: "a herb for cooking", payoff: "Delicious — and it scans." } ] },
  { id: "t2-dock", tier: 2, text: "The sailor tied the boat to the wooden {lie}.", lies: [ { word: "LOCK", truth: "DOCK", at: 0, glossLie: "a device that fastens doors", glossTruth: "a place where boats tie up", payoff: "The boat stays put now." } ] },
  { id: "t2-paper", tier: 2, text: "He wrote the address on the white {lie}.", lies: [ { word: "TAPER", truth: "PAPER", at: 0, glossLie: "a thin candle", glossTruth: "a sheet for writing", payoff: "The letter can travel now." } ] },
  { id: "t2-concert", tier: 2, text: "The orchestra tuned their strings before the {lie}.", lies: [ { word: "CONVERT", truth: "CONCERT", at: 3, glossLie: "a person who changed beliefs", glossTruth: "a musical performance", payoff: "The music begins." } ] },
  { id: "t2-rack", tier: 2, text: "She hung the wet towels on the {lie}.", lies: [ { word: "ROCK", truth: "RACK", at: 1, glossLie: "a stone", glossTruth: "a frame for hanging things", payoff: "Towels dry faster off rocks." } ] },
  { id: "t2-hood", tier: 2, text: "The mechanic checked the oil under the {lie}.", lies: [ { word: "WOOD", truth: "HOOD", at: 0, glossLie: "timber from trees", glossTruth: "a car's engine cover", payoff: "The engine thanks you." } ] },
  { id: "t2-moon", tier: 2, text: "The owl watched the {lie} rise over the barn.", lies: [ { word: "MOOD", truth: "MOON", at: 3, glossLie: "a feeling", glossTruth: "the night light in the sky", payoff: "The owl prefers the moon." } ] },
  { id: "t2-shoes", tier: 2, text: "He polished his {lie} until they shone like mirrors.", lies: [ { word: "SHOTS", truth: "SHOES", at: 3, glossLie: "photographs or gunfire", glossTruth: "footwear", payoff: "Shining, and correctly shod." } ] },
  { id: "t2-hive", tier: 2, text: "The beekeeper checked the {lie} for fresh honey.", lies: [ { word: "DIVE", truth: "HIVE", at: 0, glossLie: "a jump into water", glossTruth: "a home for bees", payoff: "The bees were home." } ] },

  // ---- Tier 3 · Double Trouble: two lying letters per story ----
  { id: "t3-dogcat", tier: 3, text: "The {lie1} chased the {lie2} around the garden.", lies: [ { word: "HOG", truth: "DOG", at: 0, glossLie: "a pig", glossTruth: "a loyal pet that barks", payoff: "The chase makes sense again." }, { word: "BAT", truth: "CAT", at: 0, glossLie: "a flying mammal", glossTruth: "a pet that purrs", payoff: "Two fixes, one garden." } ] },
  { id: "t3-cake-tea", tier: 3, text: "She baked a {lie1} and poured a cup of {lie2}.", lies: [ { word: "LAKE", truth: "CAKE", at: 0, glossLie: "a body of water", glossTruth: "a sweet baked treat", payoff: "Tea time is saved." }, { word: "PEA", truth: "TEA", at: 0, glossLie: "a small green vegetable", glossTruth: "a hot drink", payoff: "No peas were steeped." } ] },
  { id: "t3-bell-dog", tier: 3, text: "The {lie1} rang while the {lie2} barked at the door.", lies: [ { word: "CELL", truth: "BELL", at: 0, glossLie: "a tiny room or unit", glossTruth: "a ringing metal cup", payoff: "Ding-dong, correctly." }, { word: "LOG", truth: "DOG", at: 0, glossLie: "a chunk of wood", glossTruth: "a loyal pet that barks", payoff: "Logs rarely bark." } ] },
  { id: "t3-milk-plate", tier: 3, text: "He put the {lie1} in the fridge and the {lie2} on the table.", lies: [ { word: "SILK", truth: "MILK", at: 0, glossLie: "a smooth fabric", glossTruth: "a white drink", payoff: "Breakfast restored." }, { word: "PLANE", truth: "PLATE", at: 3, glossLie: "an aircraft", glossTruth: "a flat dish for food", payoff: "Dinner, not departures." } ] },
  { id: "t3-bird-lake", tier: 3, text: "The {lie1} flew over the {lie2} at dawn.", lies: [ { word: "BARD", truth: "BIRD", at: 1, glossLie: "a poet", glossTruth: "a feathered flyer", payoff: "Poets prefer the ground." }, { word: "CAKE", truth: "LAKE", at: 0, glossLie: "a sweet baked treat", glossTruth: "a body of water", payoff: "A much better view." } ] },
  { id: "t3-coat-bag", tier: 3, text: "She wore a {lie1} and carried a {lie2} to school.", lies: [ { word: "BOAT", truth: "COAT", at: 0, glossLie: "a small ship", glossTruth: "warm outer clothing", payoff: "Ready for school, not sea." }, { word: "BUG", truth: "BAG", at: 1, glossLie: "a small insect", glossTruth: "a carrier for books", payoff: "The bug stays home." } ] },
  { id: "t3-cook-bowl", tier: 3, text: "The {lie1} filled the {lie2} with soup.", lies: [ { word: "BOOK", truth: "COOK", at: 0, glossLie: "pages to read", glossTruth: "a person who makes food", payoff: "Soup's on." }, { word: "HOWL", truth: "BOWL", at: 0, glossLie: "a long animal cry", glossTruth: "a deep dish", payoff: "Much less noisy soup." } ] },
  { id: "t3-ball-goal", tier: 3, text: "He kicked the {lie1} over the {lie2} and cheered.", lies: [ { word: "BELL", truth: "BALL", at: 1, glossLie: "a ringing metal cup", glossTruth: "a round toy for games", payoff: "Goal! The crowd agrees." }, { word: "COAL", truth: "GOAL", at: 0, glossLie: "black rock burned for heat", glossTruth: "the target in a game", payoff: "A clean strike." } ] },
  { id: "t3-fish-pond", tier: 3, text: "The cat watched the {lie1} swim in the {lie2}.", lies: [ { word: "FIST", truth: "FISH", at: 3, glossLie: "a closed hand", glossTruth: "a swimmer with fins", payoff: "The cat waits, correctly." }, { word: "BOND", truth: "POND", at: 0, glossLie: "a promise or link", glossTruth: "a small lake", payoff: "A much better swimming spot." } ] },
  { id: "t3-book-chair", tier: 3, text: "She opened the {lie1}, sat on the {lie2}, and read all afternoon.", lies: [ { word: "COOK", truth: "BOOK", at: 0, glossLie: "a person who makes food", glossTruth: "pages to read", payoff: "Chapter one, at last." }, { word: "CHAIN", truth: "CHAIR", at: 4, glossLie: "linked metal rings", glossTruth: "a seat with a back", payoff: "Comfortably seated now." } ] },

  // ---- Tier 4 · Deadline: tier-2 style, against the clock ----
  { id: "t4-ticket", tier: 4, text: "She showed her {lie} at the theater door.", lies: [ { word: "PICKET", truth: "TICKET", at: 0, glossLie: "a fence post", glossTruth: "a pass to enter", payoff: "Enjoy the show." } ] },
  { id: "t4-bridge", tier: 4, text: "They crossed the wooden {lie} over the stream.", lies: [ { word: "FRIDGE", truth: "BRIDGE", at: 0, glossLie: "a cold food box", glossTruth: "a path over water", payoff: "Dry feet all round." } ] },
  { id: "t4-pen", tier: 4, text: "She wrote the note with a blue {lie}.", lies: [ { word: "PET", truth: "PEN", at: 2, glossLie: "an animal kept at home", glossTruth: "a tool for writing", payoff: "The note reads clearly now." } ] },
  { id: "t4-blind", tier: 4, text: "She drew the {lie} to block the morning sun.", lies: [ { word: "BLEND", truth: "BLIND", at: 2, glossLie: "a mix", glossTruth: "a window shade", payoff: "Shade, restored." } ] },
  { id: "t4-bloom", tier: 4, text: "The bees visited every {lie} in the garden.", lies: [ { word: "BLOOD", truth: "BLOOM", at: 4, glossLie: "the red liquid in veins", glossTruth: "a flower", payoff: "The bees approve." } ] },
  { id: "t4-jacket", tier: 4, text: "She zipped her {lie} before the long ride.", lies: [ { word: "PACKET", truth: "JACKET", at: 0, glossLie: "a small parcel", glossTruth: "a warm outer coat", payoff: "Ready to ride." } ] },
  { id: "t4-map", tier: 4, text: "The hiker checked his {lie} at the trail fork.", lies: [ { word: "MOP", truth: "MAP", at: 1, glossLie: "a tool for cleaning floors", glossTruth: "a guide to places", payoff: "North found." } ] },
  { id: "t4-candle", tier: 4, text: "They lit the {lie} when the power went out.", lies: [ { word: "HANDLE", truth: "CANDLE", at: 0, glossLie: "a part you grip", glossTruth: "wax that burns for light", payoff: "Light returns." } ] },
  { id: "t4-bell", tier: 4, text: "The church {lie} rang across the square at noon.", lies: [ { word: "BALL", truth: "BELL", at: 1, glossLie: "a round toy for games", glossTruth: "a ringing metal cup", payoff: "Noon, announced properly." } ] },
  { id: "t4-ball", tier: 4, text: "The goalie caught the {lie} with both gloves.", lies: [ { word: "BELL", truth: "BALL", at: 1, glossLie: "a ringing metal cup", glossTruth: "a round toy for games", payoff: "Saved — no bells were caught." } ] },

  // ---- Tier 5 · The Decoy Edition: one lie + one odd-but-true word ----
  { id: "t5-rolls", tier: 5, text: "The quaint little bakery sold warm {lie} every morning.", lies: [ { word: "DOLLS", truth: "ROLLS", at: 0, glossLie: "toy figures", glossTruth: "small round breads", payoff: "Fresh from the oven." } ], decoy: { word: "QUAINT", gloss: "charmingly old-fashioned — odd word, true story" } },
  { id: "t5-rocks", tier: 5, text: "The ancient lighthouse guided ships past the {lie}.", lies: [ { word: "LOCKS", truth: "ROCKS", at: 0, glossLie: "devices that fasten doors", glossTruth: "hard stones", payoff: "Safe passage." } ], decoy: { word: "ANCIENT", gloss: "very old — odd word, true story" } },
  { id: "t5-party", tier: 5, text: "She wore a peculiar hat to the birthday {lie}.", lies: [ { word: "PASTY", truth: "PARTY", at: 2, glossLie: "a baked pastry", glossTruth: "a celebration", payoff: "Cake beats pastry, barely." } ], decoy: { word: "PECULIAR", gloss: "strange or unusual — odd word, true story" } },
  { id: "t5-fair", tier: 5, text: "The gargantuan pumpkin won first prize at the {lie}.", lies: [ { word: "HAIR", truth: "FAIR", at: 0, glossLie: "strands on your head", glossTruth: "a festival with contests", payoff: "A prize-winning pumpkin." } ], decoy: { word: "GARGANTUAN", gloss: "enormous — odd word, true story" } },
  { id: "t5-kite", tier: 5, text: "He read a whimsical tale about a flying {lie}.", lies: [ { word: "SITE", truth: "KITE", at: 0, glossLie: "a place or location", glossTruth: "a toy that flies on string", payoff: "Up it goes." } ], decoy: { word: "WHIMSICAL", gloss: "playfully fanciful — odd word, true story" } },
  { id: "t5-sky", tier: 5, text: "The serene lake reflected the evening {lie}.", lies: [ { word: "SLY", truth: "SKY", at: 1, glossLie: "sneaky", glossTruth: "the space above us", payoff: "Calm waters, clear sky." } ], decoy: { word: "SERENE", gloss: "calm and peaceful — odd word, true story" } },
  { id: "t5-wall", tier: 5, text: "She painted the vibrant mural on the school {lie}.", lies: [ { word: "BALL", truth: "WALL", at: 0, glossLie: "a round toy", glossTruth: "the side of a building", payoff: "The wall looks wonderful." } ], decoy: { word: "VIBRANT", gloss: "bright and lively — odd word, true story" } },
  { id: "t5-pond", tier: 5, text: "The cozy cabin stood beside the frozen {lie}.", lies: [ { word: "BOND", truth: "POND", at: 0, glossLie: "a promise or link", glossTruth: "a small lake", payoff: "Winter, properly pictured." } ], decoy: { word: "COZY", gloss: "warm and comfortable — odd word, true story" } },
  { id: "t5-star", tier: 5, text: "The astronomer photographed the brightest {lie} through her telescope.", lies: [ { word: "STIR", truth: "STAR", at: 2, glossLie: "a mix or a movement", glossTruth: "a bright point in the night sky", payoff: "A stellar fix." } ], decoy: { word: "TELESCOPE", gloss: "a tool for seeing distant stars — odd word, true story" } },
  { id: "t5-wind", tier: 5, text: "The paper kite danced in the brisk {lie} above the harbor.", lies: [ { word: "WILD", truth: "WIND", at: 2, glossLie: "untamed, not controlled", glossTruth: "moving air", payoff: "Up, up, and correctly away." } ], decoy: { word: "BRISK", gloss: "quick and lively — odd word, true story" } },
  { id: "t5-clock", tier: 5, text: "The meticulous clockmaker repaired the antique {lie}.", lies: [ { word: "BLOCK", truth: "CLOCK", at: 0, glossLie: "a chunk of wood", glossTruth: "a device that tells time", payoff: "Ticking true again." } ], decoy: { word: "METICULOUS", gloss: "extremely careful — odd word, true story" } },
];

export function storyById(id) {
  return STORIES.find((s) => s.id === id) || null;
}

export function storiesForTier(tier) {
  return STORIES.filter((s) => s.tier === tier);
}

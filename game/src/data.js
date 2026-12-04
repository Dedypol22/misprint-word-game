// data.js — every word the press can print for MISPRINT! v3.
// 180 stories in six tiers of thirty. Each story hides one or two
// lying letters: a real word sabotaged into a different real word by
// swapping exactly one letter, so spellcheck waves it through and
// only reading catches it. A lie is [shownWord, trueWord, at,
// glossShown, glossTrue, payoff]; "at" is the index of the lying
// letter, and the true letter at that index doubles as the saboteur
// clue letter. Tier 5 stories also carry a decoy: an odd word that
// is telling the truth. No logic lives here; engine.js reads this.

export const TIERS = [
  { tier: 1, name: "Morning", note: "Obvious, funny lies" },
  { tier: 2, name: "City Desk", note: "Subtler lies" },
  { tier: 3, name: "Double Trouble", note: "Two lies a story" },
  { tier: 4, name: "Deadline", note: "Against the clock" },
  { tier: 5, name: "Decoy Desk", note: "One lie, one decoy" },
  { tier: 6, name: "Masterclass", note: "Long words, fine print" },
];

export const STORIES = [
  // ---- Tier 1 · Morning: obvious, funny lies ----
  { id: "t1-01", t: 1, s: "The cook tasted the stew and reached for more {L}.", lies: [["SILT", "SALT", 1, "mud and river dirt", "seasoning for stew", "The stew thanks you."]] },
  { id: "t1-02", t: 1, s: "The cat chased the {L} across the kitchen floor.", lies: [["LICE", "MICE", 0, "tiny biting insects", "small rodents cats chase", "The cat prefers the second."]] },
  { id: "t1-03", t: 1, s: "He wore a {L} to keep his head warm.", lies: [["CAT", "HAT", 0, "a pet that purrs", "headwear", "The cat is relieved."]] },
  { id: "t1-04", t: 1, s: "The bee spent all summer making {L}.", lies: [["MONEY", "HONEY", 0, "cash", "sweet food bees make", "The hive accepts no coins."]] },
  { id: "t1-05", t: 1, s: "She read the book by the light of the {L}.", lies: [["LIMP", "LAMP", 1, "a hobbling walk", "a light for reading", "Much brighter now."]] },
  { id: "t1-06", t: 1, s: "The baker slid the {L} into the hot oven.", lies: [["BREED", "BREAD", 3, "a type of animal", "baked food", "Rising nicely."]] },
  { id: "t1-07", t: 1, s: "The farmer milked the {L} at sunrise.", lies: [["BOW", "COW", 0, "a knot or a bend", "a farm animal that gives milk", "Breakfast is back on."]] },
  { id: "t1-08", t: 1, s: "She put on her {L} before the rainy walk.", lies: [["BOATS", "BOOTS", 2, "small ships", "footwear for wet weather", "Dry feet, no sailing required."]] },
  { id: "t1-09", t: 1, s: "The dentist asked him to open his {L} wide.", lies: [["MONTH", "MOUTH", 2, "a stretch of calendar time", "where teeth live", "Say ah, not January."]] },
  { id: "t1-10", t: 1, s: "He spread butter on the warm {L}.", lies: [["COAST", "TOAST", 0, "the seashore", "browned bread", "Much tastier than sand."]] },
  { id: "t1-11", t: 1, s: "The dog buried its {L} under the oak tree.", lies: [["CONE", "BONE", 0, "a pointed shape", "a dog's buried treasure", "The dog approves."]] },
  { id: "t1-12", t: 1, s: "She poured the milk into a tall {L}.", lies: [["GRASS", "GLASS", 1, "green lawn plants", "a cup for drinking", "No more lawn in the milk."]] },
  { id: "t1-13", t: 1, s: "The pirate tapped his wooden {L} on the deck.", lies: [["LAG", "LEG", 1, "a delay", "a limb for standing on", "The pirate stands tall again."]] },
  { id: "t1-14", t: 1, s: "She picked a shiny red {L} from the orchard tree.", lies: [["APPLY", "APPLE", 4, "to put something on", "a round orchard fruit", "An apple a day, correctly spelled."]] },
  { id: "t1-15", t: 1, s: "She bit into the juicy {L} at lunch.", lies: [["BEAR", "PEAR", 0, "a large wild animal", "a sweet green fruit", "Much safer snacking."]] },
  { id: "t1-16", t: 1, s: "We swam in the {L} all afternoon.", lies: [["CAKE", "LAKE", 0, "a sweet baked treat", "a body of water", "No frosting in the water now."]] },
  { id: "t1-17", t: 1, s: "He put the soup in a deep {L}.", lies: [["FISH", "DISH", 0, "a swimmer with fins", "a plate for food", "The fish stays in the sea."]] },
  { id: "t1-18", t: 1, s: "She wore a warm {L} in the snow.", lies: [["GOAT", "COAT", 0, "a farm animal with horns", "warm outer clothing", "The goat keeps its own coat."]] },
  { id: "t1-19", t: 1, s: "The clown wore a curly {L} at the circus.", lies: [["PIG", "WIG", 0, "a farm animal that oinks", "fake hair for a costume", "The pig declines the role."]] },
  { id: "t1-20", t: 1, s: "They went for a morning {L} before work.", lies: [["SUN", "RUN", 0, "the star that lights the day", "a jog for exercise", "Faster than sunrise, barely."]] },
  { id: "t1-21", t: 1, s: "She painted the front door {L}.", lies: [["BED", "RED", 0, "furniture for sleeping", "a bright warm color", "The door looks awake now."]] },
  { id: "t1-22", t: 1, s: "He wore a baseball {L} to the game.", lies: [["CUP", "CAP", 1, "a container for drinks", "a hat with a brim", "Play ball, correctly dressed."]] },
  { id: "t1-23", t: 1, s: "She cleaned the floor with a {L}.", lies: [["MAP", "MOP", 1, "a guide to places", "a tool for cleaning floors", "The floor sparkles, direction unknown."]] },
  { id: "t1-24", t: 1, s: "The {L} laid an egg in the straw.", lies: [["PEN", "HEN", 0, "a tool for writing", "a female chicken", "The egg is not a signature."]] },
  { id: "t1-25", t: 1, s: "A tiny {L} crawled on the leaf.", lies: [["BUS", "BUG", 2, "a large road vehicle", "a small insect", "Much better at crawling."]] },
  { id: "t1-26", t: 1, s: "He kicked the {L} into the goal.", lies: [["BELL", "BALL", 1, "a ringing metal cup", "a round toy for games", "Goal! The crowd agrees."]] },
  { id: "t1-27", t: 1, s: "She served curry with steamed {L}.", lies: [["MICE", "RICE", 0, "small rodents", "a grain served with curry", "Dinner is safe again."]] },
  { id: "t1-28", t: 1, s: "The farmer fed the {L} at dawn.", lies: [["PIE", "PIG", 2, "a baked dish with a crust", "a farm animal that oinks", "The pie survives another day."]] },
  { id: "t1-29", t: 1, s: "He made a sandwich with {L} and cheese.", lies: [["JAM", "HAM", 0, "sweet fruit spread", "cured pork for sandwiches", "A much better lunch."]] },
  { id: "t1-30", t: 1, s: "She keeps a goldfish as a {L}.", lies: [["NET", "PET", 0, "a mesh for catching fish", "an animal kept at home", "The goldfish prefers it this way."]] },

  // ---- Tier 2 · City Desk: subtler lies ----
  { id: "t2-01", t: 2, s: "The librarian whispered to keep the room {L}.", lies: [["QUILT", "QUIET", 3, "a warm stitched blanket", "free from noise", "Blankets make poor librarians."]] },
  { id: "t2-02", t: 2, s: "He checked the map before crossing the {L}.", lies: [["RIVET", "RIVER", 4, "a metal pin", "flowing water", "Pins are hard to swim across."]] },
  { id: "t2-03", t: 2, s: "She locked the door with the brass {L}.", lies: [["KEG", "KEY", 2, "a small barrel", "a tool that opens locks", "The door prefers the key."]] },
  { id: "t2-04", t: 2, s: "The gardener trimmed the tall {L} by the gate.", lies: [["LEDGE", "HEDGE", 0, "a narrow shelf", "a row of trimmed bushes", "The gate looks tidier now."]] },
  { id: "t2-05", t: 2, s: "He paid the bill with a crisp {L}.", lies: [["NOSE", "NOTE", 2, "the thing you smell with", "paper money", "The shop accepts no noses."]] },
  { id: "t2-06", t: 2, s: "The toddler stacked the wooden {L} into a tower.", lies: [["CLOCKS", "BLOCKS", 0, "timepieces", "building toys", "Time to build, not tell time."]] },
  { id: "t2-07", t: 2, s: "She seasoned the stew with a pinch of {L}.", lies: [["RHYME", "THYME", 0, "matching sounds in a poem", "a herb for cooking", "Delicious — and it scans."]] },
  { id: "t2-08", t: 2, s: "The sailor tied the boat to the wooden {L}.", lies: [["LOCK", "DOCK", 0, "a device that fastens doors", "a place where boats tie up", "The boat stays put now."]] },
  { id: "t2-09", t: 2, s: "He wrote the address on the white {L}.", lies: [["TAPER", "PAPER", 0, "a thin candle", "a sheet for writing", "The letter can travel now."]] },
  { id: "t2-10", t: 2, s: "The orchestra tuned their strings before the {L}.", lies: [["CONVERT", "CONCERT", 3, "a person who changed beliefs", "a musical performance", "The music begins."]] },
  { id: "t2-11", t: 2, s: "She hung the wet towels on the {L}.", lies: [["ROCK", "RACK", 1, "a stone", "a frame for hanging things", "Towels dry faster off rocks."]] },
  { id: "t2-12", t: 2, s: "The mechanic checked the oil under the {L}.", lies: [["WOOD", "HOOD", 0, "timber from trees", "a car's engine cover", "The engine thanks you."]] },
  { id: "t2-13", t: 2, s: "The owl watched the {L} rise over the barn.", lies: [["MOOD", "MOON", 3, "a feeling", "the night light in the sky", "The owl prefers the moon."]] },
  { id: "t2-14", t: 2, s: "He polished his {L} until they shone like mirrors.", lies: [["SHOTS", "SHOES", 3, "photographs or gunfire", "footwear", "Shining, and correctly shod."]] },
  { id: "t2-15", t: 2, s: "The beekeeper checked the {L} for fresh honey.", lies: [["DIVE", "HIVE", 0, "a jump into water", "a home for bees", "The bees were home."]] },
  { id: "t2-16", t: 2, s: "He put the milk in the {L} to keep it cold.", lies: [["BRIDGE", "FRIDGE", 0, "a path over water", "a cold food box", "The milk stays fresh, and dry."]] },
  { id: "t2-17", t: 2, s: "She set the {L} on the table for dinner.", lies: [["PLANE", "PLATE", 3, "an aircraft", "a flat dish for food", "Dinner, not departures."]] },
  { id: "t2-18", t: 2, s: "The dog pulled against its {L} at the park.", lies: [["CHAIR", "CHAIN", 4, "a seat with a back", "linked metal rings", "The dog stays, the chair rests."]] },
  { id: "t2-19", t: 2, s: "The hikers followed the {L} through the forest.", lies: [["TRAIN", "TRAIL", 4, "a vehicle on rails", "a path through nature", "No rails in the forest now."]] },
  { id: "t2-20", t: 2, s: "She bit into a ripe {L} at the market.", lies: [["BEACH", "PEACH", 0, "a sandy shore", "a soft fuzzy fruit", "Much juicier than sand."]] },
  { id: "t2-21", t: 2, s: "He bought milk at the corner {L}.", lies: [["STORM", "STORE", 4, "violent weather", "a shop that sells goods", "The milk was not rained on."]] },
  { id: "t2-22", t: 2, s: "The mayor has real {L} in this town.", lies: [["CLOUD", "CLOUT", 4, "a mass of water vapor", "influence and pull", "The mayor accepts the upgrade."]] },
  { id: "t2-23", t: 2, s: "The {L} landed at noon, right on time.", lies: [["PLANT", "PLANE", 4, "a green growing thing", "an aircraft", "Plants rarely land on schedule."]] },
  { id: "t2-24", t: 2, s: "He wiped {L} from his forehead after the run.", lies: [["SWEET", "SWEAT", 3, "tasting of sugar", "moisture from exercise", "Less sweet, more honest."]] },
  { id: "t2-25", t: 2, s: "He pressed the {L} to stop the car.", lies: [["BRAVE", "BRAKE", 3, "showing courage", "a pedal that slows a car", "Courage is good; stopping is better."]] },
  { id: "t2-26", t: 2, s: "They packed the dishes in a wooden {L}.", lies: [["CRANE", "CRATE", 3, "a tall bird or lifting machine", "a wooden packing box", "The dishes travel safely."]] },
  { id: "t2-27", t: 2, s: "She spun the {L} and pointed at Brazil.", lies: [["GLOVE", "GLOBE", 3, "a covering for the hand", "a model of the Earth", "Brazil found, glove retired."]] },
  { id: "t2-28", t: 2, s: "The {L} of the ticket surprised him.", lies: [["PRIZE", "PRICE", 3, "a reward for winning", "the cost of something", "No prize, just the bill."]] },
  { id: "t2-29", t: 2, s: "She found a spiral {L} on the beach.", lies: [["SHELF", "SHELL", 4, "a flat board for storage", "a hard sea-creature casing", "The beach approves."]] },
  { id: "t2-30", t: 2, s: "The guard took the {L} seriously.", lies: [["THREAD", "THREAT", 5, "a strand of cotton", "a warning of danger", "Threads rarely need guards."]] },

  // ---- Tier 3 · Double Trouble: two lying letters per story ----
  { id: "t3-01", t: 3, s: "The {L1} chased the {L2} around the garden.", lies: [["HOG", "DOG", 0, "a pig", "a loyal pet that barks", "The chase makes sense again."], ["BAT", "CAT", 0, "a flying mammal", "a pet that purrs", "Two fixes, one garden."]] },
  { id: "t3-02", t: 3, s: "She baked a {L1} and poured a cup of {L2}.", lies: [["LAKE", "CAKE", 0, "a body of water", "a sweet baked treat", "Tea time is saved."], ["PEA", "TEA", 0, "a small green vegetable", "a hot drink", "No peas were steeped."]] },
  { id: "t3-03", t: 3, s: "The {L1} rang while the {L2} slept by the door.", lies: [["CELL", "BELL", 0, "a tiny room or unit", "a ringing metal cup", "Ding-dong, correctly."], ["LOG", "DOG", 0, "a chunk of wood", "a loyal pet that barks", "Logs rarely sleep by doors."]] },
  { id: "t3-04", t: 3, s: "He put the {L1} in the fridge and the {L2} on the table.", lies: [["SILK", "MILK", 0, "a smooth fabric", "a white drink", "Breakfast restored."], ["PLANE", "PLATE", 3, "an aircraft", "a flat dish for food", "Dinner, not departures."]] },
  { id: "t3-05", t: 3, s: "The {L1} sang at dawn beside the {L2}.", lies: [["BARD", "BIRD", 1, "a poet", "a feathered flyer", "Poets prefer the ground."], ["CAKE", "LAKE", 0, "a sweet baked treat", "a body of water", "A much better view."]] },
  { id: "t3-06", t: 3, s: "She wore a {L1} and carried a {L2} to school.", lies: [["BOAT", "COAT", 0, "a small ship", "warm outer clothing", "Ready for school, not sea."], ["BUG", "BAG", 1, "a small insect", "a carrier for books", "The bug stays home."]] },
  { id: "t3-07", t: 3, s: "The {L1} filled the {L2} with soup.", lies: [["BOOK", "COOK", 0, "pages to read", "a person who makes food", "Soup's on."], ["HOWL", "BOWL", 0, "a long animal cry", "a deep dish", "Much less noisy soup."]] },
  { id: "t3-08", t: 3, s: "He kicked the {L1} over the {L2} and cheered.", lies: [["BELL", "BALL", 1, "a ringing metal cup", "a round toy for games", "Goal! The crowd agrees."], ["COAL", "GOAL", 0, "black rock burned for heat", "the target in a game", "A clean strike."]] },
  { id: "t3-09", t: 3, s: "The cat watched the {L1} swim in the {L2}.", lies: [["FIST", "FISH", 3, "a closed hand", "a swimmer with fins", "The cat waits, correctly."], ["BOND", "POND", 0, "a promise or link", "a small lake", "A much better swimming spot."]] },
  { id: "t3-10", t: 3, s: "She opened the {L1}, sat on the {L2}, and read all afternoon.", lies: [["COOK", "BOOK", 0, "a person who makes food", "pages to read", "Chapter one, at last."], ["CHAIN", "CHAIR", 4, "linked metal rings", "a seat with a back", "Comfortably seated now."]] },
  { id: "t3-11", t: 3, s: "The {L1} flew over the {L2} at dusk.", lies: [["CAT", "BAT", 0, "a pet that purrs", "a flying mammal", "Cats envy the upgrade."], ["HILL", "HALL", 1, "a raised area of land", "a large room", "A grander flight path."]] },
  { id: "t3-12", t: 3, s: "She baked a {L1} and served it with a glass of {L2}.", lies: [["PIG", "PIE", 2, "a farm animal that oinks", "a baked dish with a crust", "The pig is relieved."], ["SILK", "MILK", 0, "a smooth fabric", "a white drink", "Much better with pie."]] },
  { id: "t3-13", t: 3, s: "The {L1} jumped over the {L2} in the yard.", lies: [["BOAT", "GOAT", 0, "a small ship", "a farm animal with horns", "Boats rarely jump."], ["WALL", "BALL", 0, "the side of a building", "a round toy for games", "A clean leap."]] },
  { id: "t3-14", t: 3, s: "He kicked the {L1} and it landed in the {L2}.", lies: [["BELL", "BALL", 1, "a ringing metal cup", "a round toy for games", "A ringing shot, fixed."], ["BOND", "POND", 0, "a promise or link", "a small lake", "Splash, correctly."]] },
  { id: "t3-15", t: 3, s: "The {L1} sat on the {L2} and purred.", lies: [["BAT", "CAT", 0, "a flying mammal", "a pet that purrs", "Bats rarely purr."], ["BUG", "RUG", 0, "a small insect", "a floor covering", "A cozier seat."]] },
  { id: "t3-16", t: 3, s: "She drank the {L1} and ate the {L2} for breakfast.", lies: [["SILK", "MILK", 0, "a smooth fabric", "a white drink", "Breakfast restored."], ["LAKE", "CAKE", 0, "a body of water", "a sweet baked treat", "A balanced breakfast."]] },
  { id: "t3-17", t: 3, s: "The {L1} sparkled under the {L2}.", lies: [["CAKE", "LAKE", 0, "a sweet baked treat", "a body of water", "A much better view."], ["MOOD", "MOON", 3, "a feeling", "the night light in the sky", "The night approves."]] },
  { id: "t3-18", t: 3, s: "He wore a {L1} and carried a {L2} to the market.", lies: [["BOAT", "COAT", 0, "a small ship", "warm outer clothing", "Ready for market, not sea."], ["BUG", "BAG", 1, "a small insect", "a carrier for goods", "The bug stays home."]] },
  { id: "t3-19", t: 3, s: "She baked a {L1} and lit the {L2} for the party.", lies: [["CARE", "CAKE", 2, "attention or worry", "a sweet baked treat", "Care, with frosting."], ["HANDLE", "CANDLE", 0, "a part you grip", "wax that burns for light", "Light returns."]] },
  { id: "t3-20", t: 3, s: "She opened the {L1} and read the {L2} aloud.", lies: [["COOK", "BOOK", 0, "a person who makes food", "pages to read", "Chapter one, at last."], ["NOSE", "NOTE", 2, "the thing you smell with", "a short written message", "Noses make poor reading."]] },
  { id: "t3-21", t: 3, s: "The {L1} rang and the {L2} barked at the gate.", lies: [["CELL", "BELL", 0, "a tiny room or unit", "a ringing metal cup", "Ding-dong, correctly."], ["LOG", "DOG", 0, "a chunk of wood", "a loyal pet that barks", "Logs rarely bark."]] },
  { id: "t3-22", t: 3, s: "He put the {L1} on the {L2} for supper.", lies: [["PLANE", "PLATE", 3, "an aircraft", "a flat dish for food", "Dinner, not departures."], ["CABLE", "TABLE", 0, "a thick wire", "furniture for meals", "Supper is served."]] },
  { id: "t3-23", t: 3, s: "The {L1} watched the {L2} from the fence.", lies: [["BAT", "CAT", 0, "a flying mammal", "a pet that purrs", "The fence has a new guard."], ["BARD", "BIRD", 1, "a poet", "a feathered flyer", "Poets prefer the ground."]] },
  { id: "t3-24", t: 3, s: "She picked a {L1} and a {L2} from the garden.", lies: [["NOSE", "ROSE", 0, "the thing you smell with", "a fragrant flower", "A sweeter bouquet."], ["BEAR", "PEAR", 0, "a large wild animal", "a sweet green fruit", "The garden is safer now."]] },
  { id: "t3-25", t: 3, s: "He drove the {L1} to the {L2} at noon.", lies: [["CAT", "CAR", 2, "a pet that purrs", "a road vehicle", "Cats make poor drivers."], ["BARK", "PARK", 0, "a dog's cry", "a green public space", "A quieter destination."]] },
  { id: "t3-26", t: 3, s: "She put on her {L1} and grabbed her {L2}.", lies: [["BOATS", "BOOTS", 2, "small ships", "footwear for wet weather", "Dry feet, no sailing required."], ["BUG", "BAG", 1, "a small insect", "a carrier for goods", "The bug stays home."]] },
  { id: "t3-27", t: 3, s: "The {L1} laid an egg in the {L2}.", lies: [["PEN", "HEN", 0, "a tool for writing", "a female chicken", "The egg is not a signature."], ["BEST", "NEST", 0, "of the highest quality", "a bird's home for eggs", "A proper home at last."]] },
  { id: "t3-28", t: 3, s: "He ate the {L1} and drank the {L2} slowly.", lies: [["LAKE", "CAKE", 0, "a body of water", "a sweet baked treat", "Much tastier now."], ["PEA", "TEA", 0, "a small green vegetable", "a hot drink", "No peas were steeped."]] },
  { id: "t3-29", t: 3, s: "The {L1} swam in the {L2} at dawn.", lies: [["FIST", "FISH", 3, "a closed hand", "a swimmer with fins", "Fists rarely swim."], ["TEA", "SEA", 0, "a hot drink", "the ocean", "A much bigger pool."]] },
  { id: "t3-30", t: 3, s: "She hung the {L1} on the {L2} by the door.", lies: [["BOAT", "COAT", 0, "a small ship", "warm outer clothing", "Ready for weather, not sea."], ["BOOK", "HOOK", 0, "pages to read", "a curved holder", "The coat hangs properly."]] },

  // ---- Tier 4 · Deadline: tier-2 style, against the clock ----
  { id: "t4-01", t: 4, s: "She showed her {L} at the theater door.", lies: [["PICKET", "TICKET", 0, "a fence post", "a pass to enter", "Enjoy the show."]] },
  { id: "t4-02", t: 4, s: "They crossed the wooden {L} over the stream.", lies: [["FRIDGE", "BRIDGE", 0, "a cold food box", "a path over water", "Dry feet all round."]] },
  { id: "t4-03", t: 4, s: "She wrote the note with a blue {L}.", lies: [["PET", "PEN", 2, "an animal kept at home", "a tool for writing", "The note reads clearly now."]] },
  { id: "t4-04", t: 4, s: "She drew the {L} to block the morning sun.", lies: [["BLEND", "BLIND", 2, "a mix", "a window shade", "Shade, restored."]] },
  { id: "t4-05", t: 4, s: "The bees visited every {L} in the garden.", lies: [["BLOOD", "BLOOM", 4, "the red liquid in veins", "a flower", "The bees approve."]] },
  { id: "t4-06", t: 4, s: "She zipped her {L} before the long ride.", lies: [["PACKET", "JACKET", 0, "a small parcel", "a warm outer coat", "Ready to ride."]] },
  { id: "t4-07", t: 4, s: "The hiker checked his {L} at the trail fork.", lies: [["MOP", "MAP", 1, "a tool for cleaning floors", "a guide to places", "North found."]] },
  { id: "t4-08", t: 4, s: "They lit the {L} when the power went out.", lies: [["HANDLE", "CANDLE", 0, "a part you grip", "wax that burns for light", "Light returns."]] },
  { id: "t4-09", t: 4, s: "The church {L} rang across the square at noon.", lies: [["BALL", "BELL", 1, "a round toy for games", "a ringing metal cup", "Noon, announced properly."]] },
  { id: "t4-10", t: 4, s: "The goalie caught the {L} with both gloves.", lies: [["BELL", "BALL", 1, "a ringing metal cup", "a round toy for games", "Saved — no bells were caught."]] },
  { id: "t4-11", t: 4, s: "The hikers followed the {L} to the summit.", lies: [["TRAIN", "TRAIL", 4, "a vehicle on rails", "a path through nature", "No rails on the summit."]] },
  { id: "t4-12", t: 4, s: "The {L} touched down before the storm.", lies: [["PLANT", "PLANE", 4, "a green growing thing", "an aircraft", "Plants rarely touch down."]] },
  { id: "t4-13", t: 4, s: "He bought bread at the corner {L}.", lies: [["STORM", "STORE", 4, "violent weather", "a shop that sells goods", "The bread stayed dry."]] },
  { id: "t4-14", t: 4, s: "She packed a ripe {L} for the train ride.", lies: [["BEACH", "PEACH", 0, "a sandy shore", "a soft fuzzy fruit", "Much juicier than sand."]] },
  { id: "t4-15", t: 4, s: "They packed the glasses in a wooden {L}.", lies: [["CRANE", "CRATE", 3, "a tall bird or lifting machine", "a wooden packing box", "The glasses travel safely."]] },
  { id: "t4-16", t: 4, s: "She spun the {L} and pointed at Japan.", lies: [["GLOVE", "GLOBE", 3, "a covering for the hand", "a model of the Earth", "Japan found, glove retired."]] },
  { id: "t4-17", t: 4, s: "The {L} of the ferry surprised him.", lies: [["PRIZE", "PRICE", 3, "a reward for winning", "the cost of something", "No prize, just the fare."]] },
  { id: "t4-18", t: 4, s: "She found a smooth {L} on the shore.", lies: [["SHELF", "SHELL", 4, "a flat board for storage", "a hard sea-creature casing", "The shore approves."]] },
  { id: "t4-19", t: 4, s: "The guard took the {L} seriously at midnight.", lies: [["THREAD", "THREAT", 5, "a strand of cotton", "a warning of danger", "Threads rarely need guards."]] },
  { id: "t4-20", t: 4, s: "He put the cheese in the {L}.", lies: [["BRIDGE", "FRIDGE", 0, "a path over water", "a cold food box", "The cheese stays fresh."]] },
  { id: "t4-21", t: 4, s: "She set the {L} on the table for lunch.", lies: [["PLANE", "PLATE", 3, "an aircraft", "a flat dish for food", "Lunch, not departures."]] },
  { id: "t4-22", t: 4, s: "The dog pulled against its {L} at the gate.", lies: [["CHAIR", "CHAIN", 4, "a seat with a back", "linked metal rings", "The dog stays, the chair rests."]] },
  { id: "t4-23", t: 4, s: "He wiped {L} from his brow after the race.", lies: [["SWEET", "SWEAT", 3, "tasting of sugar", "moisture from exercise", "Less sweet, more honest."]] },
  { id: "t4-24", t: 4, s: "He pressed the {L} to stop the bus.", lies: [["BRAVE", "BRAKE", 3, "showing courage", "a pedal that slows a vehicle", "Courage is good; stopping is better."]] },
  { id: "t4-25", t: 4, s: "The mayor has real {L} in this city.", lies: [["CLOUD", "CLOUT", 4, "a mass of water vapor", "influence and pull", "The mayor accepts the upgrade."]] },
  { id: "t4-26", t: 4, s: "The {L} grazed in the green field.", lies: [["CASTLE", "CATTLE", 2, "a fortified royal home", "farm animals raised for milk", "Castles rarely graze."]] },
  { id: "t4-27", t: 4, s: "He hammered the {L} into the metal plate.", lies: [["RIVER", "RIVET", 4, "flowing water", "a metal pin", "Rivers make poor pins."]] },
  { id: "t4-28", t: 4, s: "He rested his head on the {L}.", lies: [["BILLOW", "PILLOW", 0, "a large rolling wave", "a cushion for the head", "Much softer than surf."]] },
  { id: "t4-29", t: 4, s: "The train entered the dark {L}.", lies: [["FUNNEL", "TUNNEL", 0, "a cone for pouring", "a passage through rock", "The train fits better now."]] },
  { id: "t4-30", t: 4, s: "She checked the {L} twice before leaving.", lies: [["BLOCK", "CLOCK", 0, "a chunk of wood", "a device that tells time", "Ticking true again."]] },

  // ---- Tier 5 · Decoy Desk: one lie + one odd-but-true word ----
  { id: "t5-01", t: 5, s: "The quaint little bakery sold warm {L} every morning.", lies: [["DOLLS", "ROLLS", 0, "toy figures", "small round breads", "Fresh from the oven."]], decoy: ["QUAINT", "charmingly old-fashioned — odd word, true story"] },
  { id: "t5-02", t: 5, s: "The ancient lighthouse guided ships past the {L}.", lies: [["LOCKS", "ROCKS", 0, "devices that fasten doors", "hard stones", "Safe passage."]], decoy: ["ANCIENT", "very old — odd word, true story"] },
  { id: "t5-03", t: 5, s: "She wore a peculiar hat to the birthday {L}.", lies: [["PASTY", "PARTY", 2, "a baked pastry", "a celebration", "Cake beats pastry, barely."]], decoy: ["PECULIAR", "strange or unusual — odd word, true story"] },
  { id: "t5-04", t: 5, s: "The gargantuan pumpkin won first prize at the {L}.", lies: [["HAIR", "FAIR", 0, "strands on your head", "a festival with contests", "A prize-winning pumpkin."]], decoy: ["GARGANTUAN", "enormous — odd word, true story"] },
  { id: "t5-05", t: 5, s: "He read a whimsical tale about a flying {L}.", lies: [["SITE", "KITE", 0, "a place or location", "a toy that flies on string", "Up it goes."]], decoy: ["WHIMSICAL", "playfully fanciful — odd word, true story"] },
  { id: "t5-06", t: 5, s: "The serene lake reflected the evening {L}.", lies: [["SLY", "SKY", 1, "sneaky", "the space above us", "Calm waters, clear sky."]], decoy: ["SERENE", "calm and peaceful — odd word, true story"] },
  { id: "t5-07", t: 5, s: "She painted the vibrant mural on the school {L}.", lies: [["BALL", "WALL", 0, "a round toy", "the side of a building", "The wall looks wonderful."]], decoy: ["VIBRANT", "bright and lively — odd word, true story"] },
  { id: "t5-08", t: 5, s: "The cozy cabin stood beside the frozen {L}.", lies: [["BOND", "POND", 0, "a promise or link", "a small lake", "Winter, properly pictured."]], decoy: ["COZY", "warm and comfortable — odd word, true story"] },
  { id: "t5-09", t: 5, s: "The astronomer photographed the brightest {L} through her telescope.", lies: [["STIR", "STAR", 2, "a mix or a movement", "a bright point in the night sky", "A stellar fix."]], decoy: ["TELESCOPE", "a tool for seeing distant stars — odd word, true story"] },
  { id: "t5-10", t: 5, s: "The paper kite danced in the brisk {L} above the harbor.", lies: [["WILD", "WIND", 2, "untamed, not controlled", "moving air", "Up, up, and correctly away."]], decoy: ["BRISK", "quick and lively — odd word, true story"] },
  { id: "t5-11", t: 5, s: "The meticulous clockmaker repaired the antique {L}.", lies: [["BLOCK", "CLOCK", 0, "a chunk of wood", "a device that tells time", "Ticking true again."]], decoy: ["METICULOUS", "extremely careful — odd word, true story"] },
  { id: "t5-12", t: 5, s: "The drowsy owl watched the {L} rise over the barn.", lies: [["MOOD", "MOON", 3, "a feeling", "the night light in the sky", "The owl prefers the moon."]], decoy: ["DROWSY", "sleepy — odd word, true story"] },
  { id: "t5-13", t: 5, s: "The curious cat watched the {L} swim in circles.", lies: [["FIST", "FISH", 3, "a closed hand", "a swimmer with fins", "The cat waits, correctly."]], decoy: ["CURIOUS", "eager to know — odd word, true story"] },
  { id: "t5-14", t: 5, s: "The brave knight raised his {L} at dawn.", lies: [["SWARD", "SWORD", 2, "a grassy surface", "a bladed weapon", "Grass makes a poor sword."]], decoy: ["BRAVE", "showing courage — odd word, true story"] },
  { id: "t5-15", t: 5, s: "The merry band played a {L} at the fair.", lies: [["LONG", "SONG", 0, "measuring much in length", "a piece of music with words", "The fair dances along."]], decoy: ["MERRY", "cheerful — odd word, true story"] },
  { id: "t5-16", t: 5, s: "The gentle rain filled the {L} by the cabin.", lies: [["BOND", "POND", 0, "a promise or link", "a small lake", "Rain, properly collected."]], decoy: ["GENTLE", "soft and mild — odd word, true story"] },
  { id: "t5-17", t: 5, s: "The towering oak shaded the {L} in the park.", lies: [["BUNCH", "BENCH", 1, "a group of things together", "a long seat", "A shadier seat at last."]], decoy: ["TOWERING", "very tall — odd word, true story"] },
  { id: "t5-18", t: 5, s: "The playful puppy chased the {L} across the yard.", lies: [["BELL", "BALL", 1, "a ringing metal cup", "a round toy for games", "The puppy approves."]], decoy: ["PLAYFUL", "full of fun — odd word, true story"] },
  { id: "t5-19", t: 5, s: "The silent snow covered the {L} of the cottage.", lies: [["WOOF", "ROOF", 0, "the sound a dog makes", "the top covering of a house", "The cottage stays dry."]], decoy: ["SILENT", "making no sound — odd word, true story"] },
  { id: "t5-20", t: 5, s: "The golden sun warmed the {L} on the beach.", lies: [["HAND", "SAND", 0, "the part at the end of an arm", "fine grains on a beach", "Much warmer now."]], decoy: ["GOLDEN", "shining like gold — odd word, true story"] },
  { id: "t5-21", t: 5, s: "The inquisitive child opened the {L} at bedtime.", lies: [["COOK", "BOOK", 0, "a person who makes food", "pages to read", "Chapter one, at last."]], decoy: ["INQUISITIVE", "eager to learn — odd word, true story"] },
  { id: "t5-22", t: 5, s: "The velvet curtain hid the {L} until showtime.", lies: [["STARE", "STAGE", 3, "a long fixed look", "a platform for performers", "The show can begin."]], decoy: ["VELVET", "soft rich fabric — odd word, true story"] },
  { id: "t5-23", t: 5, s: "The rustic barn stored the {L} for winter.", lies: [["BAY", "HAY", 0, "a curved inlet of the sea", "dried grass for animals", "Winter feed, secured."]], decoy: ["RUSTIC", "simple and country-like — odd word, true story"] },
  { id: "t5-24", t: 5, s: "The sparkling stream crossed the {L} to the mill.", lies: [["BATH", "PATH", 0, "a tub for washing", "a track for walking", "The mill is reachable now."]], decoy: ["SPARKLING", "shining brightly — odd word, true story"] },
  { id: "t5-25", t: 5, s: "The weary traveler rested at the {L} overnight.", lies: [["MODEL", "MOTEL", 2, "a small copy of something", "a roadside hotel", "A proper bed at last."]], decoy: ["WEARY", "very tired — odd word, true story"] },
  { id: "t5-26", t: 5, s: "The fragrant roses filled the {L} on the table.", lies: [["BASE", "VASE", 0, "the bottom support of something", "a container for flowers", "The roses stand tall."]], decoy: ["FRAGRANT", "sweet-smelling — odd word, true story"] },
  { id: "t5-27", t: 5, s: "The thunderous storm shook the {L} all night.", lies: [["MOUSE", "HOUSE", 0, "a small rodent", "a building to live in", "The storm shakes walls, not mice."]], decoy: ["THUNDEROUS", "very loud — odd word, true story"] },
  { id: "t5-28", t: 5, s: "The delicate butterfly landed on the {L}.", lies: [["BLOOD", "BLOOM", 4, "the red liquid in veins", "a flower", "The butterfly approves."]], decoy: ["DELICATE", "fine and fragile — odd word, true story"] },
  { id: "t5-29", t: 5, s: "The majestic eagle soared over the {L}.", lies: [["BEAK", "PEAK", 0, "a bird's pointed mouth", "a mountain top", "A grander view."]], decoy: ["MAJESTIC", "grand and impressive — odd word, true story"] },
  { id: "t5-30", t: 5, s: "The snug fireplace warmed the {L} all evening.", lies: [["BOOM", "ROOM", 0, "a loud deep sound", "a space inside a house", "Warmth, properly placed."]], decoy: ["SNUG", "warm and sheltered — odd word, true story"] },

  // ---- Tier 6 · Masterclass: long words, fine print ----
  { id: "t6-01", t: 6, s: "The quartet rehearsed all week for the {L}.", lies: [["CONVERT", "CONCERT", 3, "a person who changed beliefs", "a musical performance", "The music begins."]] },
  { id: "t6-02", t: 6, s: "A herd of {L} blocked the country road.", lies: [["CASTLE", "CATTLE", 2, "a fortified royal home", "farm animals raised for milk", "Castles rarely block roads."]] },
  { id: "t6-03", t: 6, s: "The guard took the {L} seriously at midnight.", lies: [["THREAD", "THREAT", 5, "a strand of cotton", "a warning of danger", "Threads rarely need guards."]] },
  { id: "t6-04", t: 6, s: "He put the cheese in the {L} to keep it cold.", lies: [["BRIDGE", "FRIDGE", 0, "a path over water", "a cold food box", "The cheese stays fresh."]] },
  { id: "t6-05", t: 6, s: "She drew the {L} across the window at dusk.", lies: [["CERTAIN", "CURTAIN", 1, "sure and confident", "a hanging window cloth", "Dusk, properly shaded."]] },
  { id: "t6-06", t: 6, s: "She planted tomatoes in the {L} behind the house.", lies: [["WARDEN", "GARDEN", 0, "a prison guard", "a plot for growing plants", "The tomatoes are free to grow."]] },
  { id: "t6-07", t: 6, s: "They climbed the {L} at dawn to watch the sunrise.", lies: [["FOUNTAIN", "MOUNTAIN", 0, "a jet of water in a plaza", "a very high hill", "A grander climb."]] },
  { id: "t6-08", t: 6, s: "Water splashed in the {L} at the plaza.", lies: [["MOUNTAIN", "FOUNTAIN", 0, "a very high hill", "a jet of water in a plaza", "The plaza stays level."]] },
  { id: "t6-09", t: 6, s: "She typed the report on the {L} all morning.", lies: [["COMMUTER", "COMPUTER", 3, "a person who travels to work", "an electronic machine for work", "The report is typed at last."]] },
  { id: "t6-10", t: 6, s: "The {L} caught the early train to the city.", lies: [["COMPUTER", "COMMUTER", 3, "an electronic machine for work", "a person who travels to work", "Machines rarely catch trains."]] },
  { id: "t6-11", t: 6, s: "They planned a beach {L} for July.", lies: [["VOCATION", "VACATION", 1, "a calling or profession", "a holiday trip", "July, properly booked."]] },
  { id: "t6-12", t: 6, s: "Teaching was her true {L} in life.", lies: [["VACATION", "VOCATION", 1, "a holiday trip", "a calling or profession", "A calling, not a holiday."]] },
  { id: "t6-13", t: 6, s: "The {L} carried the packs up the hill.", lies: [["MONKEY", "DONKEY", 0, "a playful primate", "a sturdy farm animal", "The packs arrive safely."]] },
  { id: "t6-14", t: 6, s: "She loved hiking in {L} every weekend.", lies: [["MATURE", "NATURE", 0, "fully grown", "the wild world outdoors", "The trails approve."]] },
  { id: "t6-15", t: 6, s: "She rested {L} the soup simmered.", lies: [["WHALE", "WHILE", 2, "a huge sea mammal", "during the time that", "Whales rarely simmer."]] },
  { id: "t6-16", t: 6, s: "The museum celebrated local {L} with a festival.", lies: [["VULTURE", "CULTURE", 0, "a bird that eats carrion", "the arts and customs of a place", "A much better festival."]] },
  { id: "t6-17", t: 6, s: "The {L} circled over the desert at noon.", lies: [["CULTURE", "VULTURE", 0, "the arts and customs of a place", "a bird that eats carrion", "The desert keeps its bird."]] },
  { id: "t6-18", t: 6, s: "The detective solved the {L} at last.", lies: [["MASTERY", "MYSTERY", 1, "great skill", "a puzzling secret", "Case closed, skill noted."]] },
  { id: "t6-19", t: 6, s: "Years of practice gave her {L} of the piano.", lies: [["MYSTERY", "MASTERY", 1, "a puzzling secret", "great skill", "Practice, properly rewarded."]] },
  { id: "t6-20", t: 6, s: "The {L} arrived three days late.", lies: [["BETTER", "LETTER", 0, "of higher quality", "a written message sent by post", "Late, but correctly addressed."]] },
  { id: "t6-21", t: 6, s: "The label on the bottle warned of {L}.", lies: [["PRISON", "POISON", 1, "a place where criminals are kept", "a substance that can kill", "The label warns correctly now."]] },
  { id: "t6-22", t: 6, s: "The forecast promised sunny {L} all week.", lies: [["FEATHER", "WEATHER", 0, "a soft bird covering", "conditions in the sky", "Sunshine, correctly forecast."]] },
  { id: "t6-23", t: 6, s: "A soft {L} drifted from the pillow.", lies: [["WEATHER", "FEATHER", 0, "conditions in the sky", "a soft bird covering", "The pillow keeps its secret."]] },
  { id: "t6-24", t: 6, s: "The boots were made of {L}.", lies: [["FEATHER", "LEATHER", 0, "a soft bird covering", "treated animal hide", "Sturdier boots at last."]] },
  { id: "t6-25", t: 6, s: "Her {L} taught her to swim.", lies: [["GATHER", "FATHER", 0, "to collect together", "a male parent", "Swimming lessons, properly credited."]] },
  { id: "t6-26", t: 6, s: "They will {L} at noon in the square.", lies: [["FATHER", "GATHER", 0, "a male parent", "to collect together", "The square fills on time."]] },
  { id: "t6-27", t: 6, s: "The {L} ran out of ink mid-report.", lies: [["PAINTER", "PRINTER", 1, "an artist who paints", "a machine that prints pages", "The report waits for ink."]] },
  { id: "t6-28", t: 6, s: "The {L} finished the portrait at dusk.", lies: [["PRINTER", "PAINTER", 1, "a machine that prints pages", "an artist who paints", "Art, properly credited."]] },
  { id: "t6-29", t: 6, s: "Snow fell all {L} in the valley.", lies: [["WINNER", "WINTER", 3, "one who wins", "the coldest season", "The valley stays white."]] },
  { id: "t6-30", t: 6, s: "The {L} lifted the trophy before the crowd.", lies: [["WINTER", "WINNER", 3, "the coldest season", "one who wins", "The crowd cheers correctly."]] },
];

// Seven campaign editions. Each hides a six-letter saboteur: the six
// queued stories are picked so their clue letters spell the name.
// "trick" is the saboteur's signature rule, shown on the case file.
export const EDITIONS = [
  { id: "morning", n: 1, name: "Morning Edition", tiers: [1], stories: 6, inkPerStory: 100, passInk: 380, timeLimit: 0, difficulty: "Easy · warm-up", blurb: "Obvious, funny lies. Warm up your eyes.", trick: "Plain sabotage — one lying letter a story.", saboteur: { name: "MARLOW", role: "the night-shift typesetter", motive: "Marlow swapped letters to prove nobody really reads the paper. Your six fixes read his name aloud.", taunts: ["Marlow snickers from the shadows: “Nobody reads this closely.”", "A whisper from the pressroom: “Missed me.”", "Marlow is enjoying this far too much."] } },
  { id: "city", n: 2, name: "City Desk", tiers: [2], stories: 6, inkPerStory: 100, passInk: 380, timeLimit: 0, difficulty: "Medium · subtle", blurb: "Subtler lies hiding in plain sight.", trick: "Near-miss lies — the wrong word almost fits.", saboteur: { name: "TRENDY", role: "the fashion columnist", motive: "Trendy fed lying letters to the city pages so every story would talk about her column instead. Your clues printed her name.", taunts: ["Trendy sighs: “That word was so last season.”", "A note in lipstick: “Darling, read closer.”", "Trendy is already writing about your mistake."] } },
  { id: "double", n: 3, name: "Double Trouble", tiers: [3], stories: 6, inkPerStory: 140, passInk: 540, timeLimit: 0, difficulty: "Hard · two lies", blurb: "Two lying letters in every story. 140 ink each.", trick: "The Twins — two lies in every story.", saboteur: { name: "CLARKE", role: "the ink supplier", motive: "Clarke doubled every lie so the paper would burn through his ink. Your double fixes spelled him out.", taunts: ["Clarke counts your wasted ink with a grin.", "“Two lies, reader. Two.” — Clarke, somewhere.", "Clarke's ink bill just grew."] } },
  { id: "deadline", n: 4, name: "Deadline", tiers: [4], stories: 6, inkPerStory: 100, passInk: 380, timeLimit: 40, difficulty: "Hard · 40s clock", blurb: "40 seconds a story. Speed earns ink.", trick: "Clockwork — 40 seconds a story, speed pays.", saboteur: { name: "JANICE", role: "the clock-winder", motive: "Janice raced the deadline to hide her swaps before the presses rolled. Your speed printed her name in time.", taunts: ["Janice taps the clock: “Tick. Tock.”", "“The presses wait for no one.” — Janice", "Janice winds the clock a little faster."] } },
  { id: "decoy", n: 5, name: "The Decoy Edition", tiers: [5], stories: 6, inkPerStory: 100, passInk: 380, timeLimit: 0, difficulty: "Tricky · decoys", blurb: "One lie — and one odd word that is true.", trick: "The Mimic — one decoy word that tells the truth.", saboteur: { name: "FRANCO", role: "the proofreader", motive: "Franco hid his lies behind odd-but-true decoys and trusted no one to check. Your clues saw through every one.", taunts: ["Franco adjusts his glasses: “Check again.”", "“Odd is not the same as lying.” — Franco", "Franco marks your mistake in red pencil."] } },
  { id: "master", n: 6, name: "Masterclass", tiers: [6], stories: 6, inkPerStory: 120, passInk: 460, timeLimit: 0, difficulty: "Expert · long words", blurb: "Long words, fine print, near-identical pairs.", trick: "Fine print — long words that differ by a hair.", saboteur: { name: "ODILON", role: "the dictionary editor", motive: "Odilon buried his swaps inside the longest words in the dictionary. Your careful reading dug his name out letter by letter.", taunts: ["Odilon murmurs: “Page 412. Look it up.”", "“One letter. That is all it takes.” — Odilon", "Odilon turns a page, unimpressed."] } },
  { id: "revenge", n: 7, name: "The Editor's Revenge", tiers: [3, 5, 6], stories: 6, inkPerStory: 150, passInk: 580, timeLimit: 60, difficulty: "Finale · everything", blurb: "Doubles, decoys and long words — 60 seconds each.", trick: "Everything at once — doubles, decoys, long words, clock.", saboteur: { name: "VESPER", role: "the editor-in-chief", motive: "Vesper ran the whole sabotage from the editor's desk, testing whether anyone still reads. You just passed her test — and printed her name.", taunts: ["Vesper's voice, calm: “I expected better.”", "“Every edition was my rehearsal.” — Vesper", "Vesper is taking notes on you now."] } },
];

// Twelve saboteurs rotate through the Daily Press, one a day.
export const DAILY_SABOTEURS = [
  { name: "MARLOW", role: "the night-shift typesetter" },
  { name: "TRENDY", role: "the fashion columnist" },
  { name: "CLARKE", role: "the ink supplier" },
  { name: "JANICE", role: "the clock-winder" },
  { name: "FRANCO", role: "the proofreader" },
  { name: "ODILON", role: "the dictionary editor" },
  { name: "VESPER", role: "the editor-in-chief" },
  { name: "BARNES", role: "the delivery driver" },
  { name: "COOPER", role: "the barrel maker" },
  { name: "DILLON", role: "the sports reporter" },
  { name: "ELLERY", role: "the society columnist" },
  { name: "FOSTER", role: "the weather forecaster" },
];

export const DAILY_TAUNTS = [
  "Today's saboteur is watching you read.",
  "A shadow crosses the pressroom. Read closer.",
  "Somewhere, today's saboteur smiles.",
];

// Pressroom upgrades: six tools, three levels each, bought with the
// ink you bank. Costs are per level; effects stack.
export const UPGRADES = [
  { id: "pencils", name: "Sharper Pencils", icon: "✎", desc: "+5 ink on every story, per level.", costs: [300, 700, 1400] },
  { id: "secondlook", name: "Second Look", icon: "◎", desc: "1 free hint per edition, per level.", costs: [300, 700, 1400] },
  { id: "deadline", name: "Longer Deadline", icon: "◷", desc: "+8 seconds on timed stories, per level.", costs: [300, 700, 1400] },
  { id: "combo", name: "Combo Press", icon: "♨", desc: "Streak bonus +5 per level.", costs: [300, 700, 1400] },
  { id: "saver", name: "Ink Saver", icon: "❧", desc: "Wrong picks cost 2 less ink, per level.", costs: [300, 700, 1400] },
  { id: "stamp", name: "Golden Stamp", icon: "★", desc: "Perfect-story bonus +10, per level.", costs: [300, 700, 1400] },
];

// Twelve medals for the pressroom wall.
export const MEDALS = [
  { id: "first-fix", name: "First Fix", desc: "Print your first story." },
  { id: "clean-sweep", name: "Clean Sweep", desc: "Finish an edition with every story perfect." },
  { id: "hunter", name: "Saboteur Hunter", desc: "Unmask your first saboteur." },
  { id: "master-hunter", name: "Master Hunter", desc: "Unmask all seven campaign saboteurs." },
  { id: "speed-demon", name: "Speed Demon", desc: "Score 1,500 in one Speed Press run." },
  { id: "devotee", name: "Daily Devotee", desc: "Play the Daily Press three days running." },
  { id: "collector", name: "Word Collector", desc: "Collect 50 corrected pairs in the ledger." },
  { id: "lexicon", name: "Lexicon Legend", desc: "Collect 150 corrected pairs in the ledger." },
  { id: "baron", name: "Ink Baron", desc: "Bank 5,000 ink over your career." },
  { id: "flawless", name: "Flawless Deadline", desc: "Pass Deadline with no mistakes at all." },
  { id: "dodger", name: "Decoy Dodger", desc: "Pass the Decoy Edition without touching a decoy." },
  { id: "comeback", name: "Comeback Kid", desc: "Pass an edition after holding a story." },
];

export function storyById(id) {
  return STORIES.find((s) => s.id === id) || null;
}

export function storiesForTier(tier) {
  return STORIES.filter((s) => s.t === tier);
}

export function clueLetterOf(story) {
  const lie = story.lies[0];
  return lie[1].charAt(lie[2]);
}

export function totalLies() {
  return STORIES.reduce((sum, s) => sum + s.lies.length, 0);
}

export function totalDecoys() {
  return STORIES.filter((s) => s.decoy).length;
}

// Word → gloss for every word in the bank, so a wrong replacement
// that forms another real bank word can be explained, not just denied.
export function glossMap() {
  const map = new Map();
  for (const story of STORIES) {
    for (const lie of story.lies) {
      if (!map.has(lie[0])) map.set(lie[0], lie[3]);
      if (!map.has(lie[1])) map.set(lie[1], lie[4]);
    }
    if (story.decoy && !map.has(story.decoy[0])) map.set(story.decoy[0], story.decoy[1]);
  }
  return map;
}

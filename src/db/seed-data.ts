import type { ProductSpec } from "./schema";
import type { CategoryId, MetalId, StoneId } from "../lib/shop-config";

/**
 * Starter catalogue. It is only written when the products table is empty, so
 * edits made in the database are never overwritten.
 */
type SeedVariant = { label: string; stock: number; extraCents?: number };

export type SeedProduct = {
  slug: string;
  name: string;
  category: CategoryId;
  metal: MetalId;
  stone?: StoneId;
  material: string;
  summary: string;
  description: string;
  price: number;
  optionName?: string;
  variants: SeedVariant[];
  /** Alt text for /photos/{slug}-1.webp, -2.webp, and so on. */
  photos: string[];
  specs: ProductSpec[];
  isPick?: boolean;
};

const ringSizes = (five: number, six: number, seven: number, eight: number, nine: number): SeedVariant[] => [
  { label: "5", stock: five },
  { label: "6", stock: six },
  { label: "7", stock: seven },
  { label: "8", stock: eight },
  { label: "9", stock: nine },
];

const one = (stock: number): SeedVariant[] => [{ label: "One size", stock }];

const specs = (rows: Record<string, string>): ProductSpec[] =>
  Object.entries(rows).map(([label, value]) => ({ label, value }));

/** Listed in the order they appear in the shop. */
export const seedProducts: SeedProduct[] = [
  {
    slug: "three-stone-sapphire-ring",
    name: "Three-Stone Sapphire Ring",
    category: "rings",
    metal: "yellow-gold",
    stone: "sapphire",
    material: "18k yellow gold, sapphire, diamonds",
    summary: "A cobalt blue sapphire between two pear-cut diamonds on a plain, rounded band.",
    description:
      "The sapphire is cut deep, so it stays blue in low light and never turns inky, and four rounded claws leave the edges open. The two diamonds point outward and taper the ring into the band. There is no halo and no pavé, so nothing competes with the color.",
    price: 4600,
    optionName: "Ring size",
    variants: ringSizes(1, 2, 3, 2, 1),
    photos: [
      "Yellow gold ring with a large oval cobalt blue sapphire and two pear-cut diamonds on terracotta",
      "Close view of the faceted oval sapphire and its gold claws",
    ],
    specs: specs({
      Metal: "18k yellow gold",
      "Center stone": "Oval sapphire, 3.4 ct",
      "Side stones": "Two pear-cut diamonds, 0.5 ct total",
      Setting: "Four-claw",
      "Band width": "2.4 mm",
    }),
  },
  {
    slug: "terracotta-dress-watch",
    name: "Terracotta Dress Watch",
    category: "watches",
    metal: "gold-plated-steel",
    material: "Gold-plated steel, terracotta leather",
    summary: "A slim dress watch with a warm clay dial and a leather strap to match.",
    description:
      "There are no numerals, no date, and no logo on the dial, just twelve gold markers and two hands. The sunburst finish does the rest: deep brown indoors, bright copper by a window. The strap is pebbled leather in the same shade.",
    price: 1150,
    optionName: "Strap length",
    variants: [
      { label: "Short", stock: 3 },
      { label: "Regular", stock: 6 },
      { label: "Long", stock: 2 },
    ],
    photos: [
      "Gold wristwatch with a terracotta dial and leather strap standing on a cobalt blue plinth",
      "Close view of the terracotta sunburst dial with slim gold markers and hands",
    ],
    specs: specs({
      Case: "38 mm wide, 8 mm thick",
      Movement: "Automatic, 40-hour power reserve",
      Crystal: "Domed sapphire",
      Strap: "Pebbled leather, 20 mm",
      "Water resistance": "50 m",
    }),
  },
  {
    slug: "dandelion-ring",
    name: "Dandelion Ring",
    category: "rings",
    metal: "yellow-gold",
    stone: "diamond",
    material: "18k yellow gold, diamonds",
    summary: "Round diamonds fan out on fine gold stems, like a seed head about to go.",
    description:
      "Each diamond sits in its own polished gold cup at the end of a slender stem. The stems are set at slightly different heights, so the head catches light from every side as your hand moves. It is a wide ring, about 24 mm across, and it sits flatter on the finger than you might expect.",
    price: 3850,
    optionName: "Ring size",
    variants: ringSizes(1, 3, 3, 2, 0),
    photos: [
      "Gold ring with a round spray of bezel-set diamonds, casting a leafy shadow on sand",
      "Close view of the diamonds, each in its own round gold cup",
    ],
    specs: specs({
      Metal: "18k yellow gold",
      Stones: "Round diamonds, 1.4 ct total",
      Setting: "Bezel",
      "Head width": "24 mm",
      "Band width": "2.2 mm",
    }),
    isPick: true,
  },
  {
    slug: "curb-chain-bracelet",
    name: "Curb Chain Bracelet",
    category: "bracelets",
    metal: "yellow-gold",
    material: "14k yellow gold",
    summary: "Solid curb links with a box clasp. Heavy, smooth, and made for every day.",
    description:
      "The links are solid gold and ground flat on both sides, so the bracelet lies close to the wrist and does not pull at the hair on your arm. The box clasp closes with a click you can feel, and a side catch keeps it shut.",
    price: 2650,
    optionName: "Length",
    variants: [
      { label: "7 in", stock: 2 },
      { label: "7.5 in", stock: 3 },
      { label: "8 in", stock: 2 },
    ],
    photos: [
      "Chunky yellow gold curb chain bracelet on a terracotta block",
      "Close view of the solid gold links and plain box clasp",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      "Link width": "7 mm",
      Weight: "24 g at 7.5 in",
      Clasp: "Box, with side catch",
    }),
    isPick: true,
  },
  {
    slug: "window-halo-pendant",
    name: "Window Halo Pendant",
    category: "necklaces",
    metal: "white-gold",
    stone: "diamond",
    material: "18k white gold, diamonds",
    summary: "A rectangular diamond with clipped corners, framed by a single row of rounds.",
    description:
      "The long facets of the center stone flash slowly, and the halo fills in the glitter around it. A polished bail lets the pendant swing freely. It also slides off, if you would rather wear it on a chain you already own.",
    price: 3200,
    optionName: "Chain length",
    variants: [
      { label: "16 in", stock: 2 },
      { label: "18 in", stock: 3 },
      { label: "20 in", stock: 1 },
    ],
    photos: [
      "White gold pendant with a rectangular diamond and diamond halo against pale blue",
      "Close view of the rectangular center diamond and the round diamonds framing it",
    ],
    specs: specs({
      Metal: "18k white gold",
      "Center stone": "Radiant-cut diamond, 1.2 ct",
      Halo: "Round diamonds, 0.35 ct total",
      Pendant: "9 × 14 mm",
      Chain: "Cable, with lobster clasp",
    }),
    isPick: true,
  },
  {
    slug: "harbor-diver",
    name: "Harbor Diver",
    category: "watches",
    metal: "steel",
    material: "Stainless steel, blue rubber",
    summary: "A steel dive watch with a cobalt bezel and markers you can read in the dark.",
    description:
      "The bezel turns one way only, with a firm click for every minute, so you can time a dive or a parking meter. Large round markers glow for hours after you leave the light. The rubber strap rinses clean and dries fast.",
    price: 890,
    variants: one(7),
    photos: [
      "Steel dive watch with a cobalt blue dial, bezel, and strap standing on pale stone",
      "Close view of the cobalt blue dial with round white markers",
    ],
    specs: specs({
      Case: "41 mm wide, 13 mm thick",
      Movement: "Automatic, 41-hour power reserve",
      Crystal: "Sapphire",
      Strap: "Cobalt rubber, 20 mm",
      "Water resistance": "200 m",
    }),
    isPick: true,
  },
  {
    slug: "olive-branch-ring",
    name: "Olive Branch Ring",
    category: "rings",
    metal: "yellow-gold",
    material: "14k yellow gold",
    summary: "Open gold leaves climb across the finger on a slim band.",
    description:
      "Every leaf is an outline with a single vein, so skin shows through and the ring feels lighter than its size suggests. The edges are polished smooth and will not catch on a sweater. It is cast in one piece, with no joints to work loose.",
    price: 620,
    optionName: "Ring size",
    variants: ringSizes(4, 6, 6, 5, 3),
    photos: [
      "Slim gold ring with open leaf shapes resting on terracotta silk",
      "Close view of the open leaves, each with a single gold vein",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      Finish: "High polish",
      "Widest point": "11 mm",
      "Band width": "1.6 mm",
    }),
    isPick: true,
  },
  {
    slug: "midnight-dome-ring",
    name: "Midnight Dome Ring",
    category: "rings",
    metal: "white-gold",
    stone: "sapphire",
    material: "18k white gold, sapphires, diamonds",
    summary: "A pear-cut diamond rises out of a domed band paved with blue sapphires.",
    description:
      "The band is widest at the top and narrows toward the palm, with sapphires set edge to edge the whole way. Look closely and the blues vary from stone to stone, which is what gives the surface its depth. The pear diamond sits above it in a halo of its own.",
    price: 7200,
    optionName: "Ring size",
    variants: ringSizes(0, 1, 2, 1, 0),
    photos: [
      "Domed ring covered in blue sapphires with a pear-cut diamond on top, surrounded by dried blue flowers",
      "The ring from the front, showing the pear-cut diamond and its halo",
      "The ring from above, showing sapphires covering the band",
    ],
    specs: specs({
      Metal: "18k white gold",
      "Center stone": "Pear-cut diamond, 1.0 ct",
      Band: "Pavé blue sapphires, 2.6 ct total",
      "Band width": "8 mm at the top, 3 mm at the palm",
    }),
    isPick: true,
  },
  {
    slug: "three-stone-ruby-ring",
    name: "Three-Stone Ruby Ring",
    category: "rings",
    metal: "yellow-gold",
    stone: "ruby",
    material: "18k yellow gold, ruby, diamonds",
    summary: "An oval ruby between two pear-cut diamonds on a plain, rounded band.",
    description:
      "The ruby is cut deep, so it holds its red in low light, and four rounded claws leave the edges open. The two diamonds point outward and taper the ring into the band. There is no halo and no pavé, so nothing competes with the color.",
    price: 4300,
    optionName: "Ring size",
    variants: ringSizes(1, 2, 2, 1, 1),
    photos: [
      "Yellow gold ring with a large oval ruby and two pear-cut diamonds on a sand-colored surface",
      "Close view of the faceted oval ruby and its gold claws",
    ],
    specs: specs({
      Metal: "18k yellow gold",
      "Center stone": "Oval ruby, 3.1 ct",
      "Side stones": "Two pear-cut diamonds, 0.5 ct total",
      Setting: "Four-claw",
      "Band width": "2.4 mm",
    }),
    isPick: true,
  },
  {
    slug: "triple-hoops",
    name: "Triple Hoops",
    category: "earrings",
    metal: "yellow-gold",
    material: "14k yellow gold",
    summary: "Three gold wires fan out from a single post, so one pair looks like a stack.",
    description:
      "The wires are polished round and joined at both ends, so they keep their spacing and never tangle. From the front they read as three separate hoops. From the side they are one clean curve.",
    price: 460,
    variants: one(9),
    photos: [
      "Pair of gold triple hoop earrings on a rippled white surface",
      "Close view of the three curved gold wires on each earring",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      Drop: "22 mm",
      Weight: "5 g for the pair",
      Backs: "Post and butterfly",
    }),
    isPick: true,
  },
  {
    slug: "aurora-watch",
    name: "Aurora Watch",
    category: "watches",
    metal: "gold-plated-steel",
    stone: "diamond",
    material: "Rose gold-plated steel, diamonds",
    summary: "A mother-of-pearl dial inside a ring of small diamonds, on a fine mesh bracelet.",
    description:
      "Mother-of-pearl is cut from shell, so no two dials show the same colors. The mesh bracelet slides to any length without tools and closes with a flat clasp that sits level with the band.",
    price: 780,
    variants: one(5),
    photos: [
      "Rose gold watch with a mother-of-pearl dial and mesh bracelet on ivory silk",
      "Close view of the mother-of-pearl dial and diamond bezel",
    ],
    specs: specs({
      Case: "30 mm wide, 7 mm thick",
      Movement: "Quartz",
      Bezel: "Round diamonds, 0.3 ct total",
      Bracelet: "Milanese mesh, sliding clasp",
      "Water resistance": "30 m",
    }),
    isPick: true,
  },
  {
    slug: "round-diamond-studs",
    name: "Round Diamond Studs",
    category: "earrings",
    metal: "white-gold",
    stone: "diamond",
    material: "18k white gold, diamonds",
    summary: "Two bright round diamonds, six claws each, and nothing else.",
    description:
      "Six fine claws hold each diamond a little off the lobe so light can get in from behind. The backs screw on slowly and stay put, which matters the first time you pull a scarf over your head. The weight you choose is the total for the pair.",
    price: 1450,
    optionName: "Total carat weight",
    variants: [
      { label: "0.50 ct", stock: 5 },
      { label: "1.00 ct", stock: 4, extraCents: 1750_00 },
      { label: "1.50 ct", stock: 2, extraCents: 3950_00 },
    ],
    photos: [
      "Pair of round diamond stud earrings in six-claw settings on sand",
      "Close view of one round diamond held by six white gold claws",
    ],
    specs: specs({
      Metal: "18k white gold",
      Stones: "Round brilliant diamonds, G to H color, VS clarity",
      Setting: "Six-claw",
      Backs: "Screw",
    }),
  },
  {
    slug: "pear-emerald-ring",
    name: "Pear Emerald Ring",
    category: "rings",
    metal: "white-gold",
    stone: "emerald",
    material: "18k white gold, emerald, diamonds",
    summary: "A pear-cut emerald inside two rows of diamonds, on a split band.",
    description:
      "The band divides into two as it reaches the stone, so the ring has presence without weight. Two halos follow the outline of the pear and make the green look deeper. Wear it with the point toward your nail to lengthen the finger.",
    price: 5600,
    optionName: "Ring size",
    variants: ringSizes(0, 2, 2, 1, 1),
    photos: [
      "White gold ring with a pear-cut emerald and double diamond halo on terracotta",
      "Close view of the pear-cut emerald inside its two diamond halos",
    ],
    specs: specs({
      Metal: "18k white gold",
      "Center stone": "Pear-cut emerald, 1.9 ct",
      Stones: "Round diamonds, 0.8 ct total",
      Setting: "Claw, with pavé halos",
      "Band width": "3 mm, split",
    }),
  },
  {
    slug: "marquee-watch",
    name: "Marquee Watch",
    category: "watches",
    metal: "gold-plated-steel",
    material: "Gold-plated steel, burgundy leather",
    summary: "A slim rectangular watch with a cream dial, blued hands, and a blue stone in the crown.",
    description:
      "The proportions are borrowed from the 1920s: tall, narrow, and thin enough to slip under a cuff. The dial carries only stick markers. A smooth blue cabochon in the crown picks up the color of the hands.",
    price: 640,
    optionName: "Strap length",
    variants: [
      { label: "Short", stock: 4 },
      { label: "Regular", stock: 5 },
      { label: "Long", stock: 0 },
    ],
    photos: [
      "Rectangular gold watch with a cream dial and burgundy leather strap on sand-colored plaster",
      "Close view of the cream dial, blue hands, and blue-tipped crown",
    ],
    specs: specs({
      Case: "24 mm wide, 36 mm tall, 7 mm thick",
      Movement: "Quartz",
      Crystal: "Sapphire",
      Strap: "Smooth calf leather, 18 mm",
      "Water resistance": "30 m",
    }),
  },
  {
    slug: "blue-sapphire-studs",
    name: "Blue Sapphire Studs",
    category: "earrings",
    metal: "white-gold",
    stone: "sapphire",
    material: "18k white gold, sapphires",
    summary: "Deep blue sapphires in open four-claw settings, with screw backs.",
    description:
      "The settings are open at the sides, so light passes through and the blue stays bright even on a grey day. Both stones come from the same parcel and are matched by eye for color. The backs screw on.",
    price: 1250,
    variants: one(4),
    photos: [
      "Pair of blue sapphire stud earrings in white gold on pale blue",
      "Close view of one deep blue sapphire in its four-claw setting",
    ],
    specs: specs({
      Metal: "18k white gold",
      Stones: "Blue sapphires, 1.6 ct for the pair",
      Setting: "Four-claw",
      Backs: "Screw",
    }),
  },
  {
    slug: "petal-line-bracelet",
    name: "Petal Line Bracelet",
    category: "bracelets",
    metal: "rose-gold",
    stone: "diamond",
    material: "14k rose gold, diamonds",
    summary: "Rose gold petals alternate with single diamonds, on a line that drapes like chain.",
    description:
      "Each petal is slightly cupped, so the gold catches light at a different angle from its neighbor. The links are hinged between every petal and diamond, and the bracelet lies flat however you turn your wrist.",
    price: 1450,
    optionName: "Length",
    variants: [
      { label: "6.5 in", stock: 2 },
      { label: "7 in", stock: 4 },
      { label: "7.5 in", stock: 3 },
    ],
    photos: [
      "Rose gold petal bracelet with small diamonds draped over a ribbed clay-colored stand",
      "Close view of cupped rose gold petals alternating with round diamonds",
    ],
    specs: specs({
      Metal: "14k rose gold",
      Stones: "Round diamonds, 0.6 ct total",
      Clasp: "Lobster",
      "Petal width": "6 mm",
    }),
  },
  {
    slug: "watermelon-slice-pendant",
    name: "Watermelon Slice Pendant",
    category: "necklaces",
    metal: "yellow-gold",
    stone: "tourmaline",
    material: "14k yellow gold, tourmaline",
    summary: "A slice of one tourmaline crystal, pink at the heart and green at the rind.",
    description:
      "Tourmaline can change color as it grows, so a crystal cut across its width looks like a slice of watermelon. This one is polished on both faces and held in a thin gold bezel with an open back, so daylight passes straight through and throws a little pink and green onto your skin. No two slices match. Yours will have its own inclusions and its own shade of pink.",
    price: 1380,
    optionName: "Chain length",
    variants: [
      { label: "16 in", stock: 3 },
      { label: "18 in", stock: 4 },
      { label: "20 in", stock: 2 },
    ],
    photos: [
      "Rounded triangular pendant with a raspberry pink center and dark green rim, hanging from a gold chain on white plaster",
      "Close view of the pink and green tourmaline slice in its thin gold bezel",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      Stone: "Watermelon tourmaline, about 8 ct",
      Pendant: "18 × 21 mm",
      Chain: "Cable, with spring ring clasp",
    }),
  },
  {
    slug: "avenue-radiant-ring",
    name: "Avenue Radiant Ring",
    category: "rings",
    metal: "yellow-gold",
    stone: "diamond",
    material: "18k yellow gold, diamonds",
    summary: "An elongated diamond held high in four claws above a band of small rounds.",
    description:
      "The long shape covers more of the finger than a round of the same weight. It sits high enough for a straight wedding band to fit flush underneath, and the pavé stops short of the palm so the ring can be resized.",
    price: 6400,
    optionName: "Ring size",
    variants: ringSizes(1, 2, 2, 1, 1),
    photos: [
      "Yellow gold ring standing upright, with an elongated diamond above a band set with small diamonds",
      "Close view of the elongated diamond in its four-claw setting",
    ],
    specs: specs({
      Metal: "18k yellow gold",
      "Center stone": "Elongated radiant-cut diamond, 1.8 ct",
      Band: "Pavé round diamonds, 0.3 ct total",
      Setting: "Four-claw",
      "Band width": "1.8 mm",
    }),
  },
  {
    slug: "capsule-pendant",
    name: "Capsule Pendant",
    category: "necklaces",
    metal: "rose-gold",
    stone: "diamond",
    material: "14k rose gold, diamonds, enamel",
    summary: "Baguette diamonds inside a track of teal enamel, framed by a line of rounds.",
    description:
      "The teal line is enamel, fired and polished until it sits level with the gold. Inside it, the baguette diamonds are set at an angle in an open window, so you see skin behind them. More small diamonds are spaced along the chain.",
    price: 1650,
    optionName: "Chain length",
    variants: [
      { label: "16 in", stock: 2 },
      { label: "18 in", stock: 3 },
    ],
    photos: [
      "Rose gold necklace with a pill-shaped diamond and teal enamel pendant on blue-grey marble",
      "Close view of the teal enamel track and the diamonds inside it",
    ],
    specs: specs({
      Metal: "14k rose gold",
      Stones: "Baguette and round diamonds, 0.7 ct total",
      Pendant: "8 × 20 mm",
      Chain: "Cable, set with small diamonds",
    }),
  },
  {
    slug: "sprint-chronograph",
    name: "Sprint Chronograph",
    category: "watches",
    metal: "steel",
    material: "Stainless steel",
    summary: "A silver-white dial with three black counters on a brushed steel bracelet.",
    description:
      "Two pushers start, stop, and reset the chronograph. The three counters keep running seconds, minutes, and hours, and the high contrast makes them quick to read. The bracelet has removable links, so any jeweler can fit it to your wrist in a few minutes.",
    price: 1480,
    variants: one(5),
    photos: [
      "Steel chronograph watch with a white dial and three black counters on pale blue",
      "Close view of the white dial, black counters, and steel pushers",
    ],
    specs: specs({
      Case: "40 mm wide, 12 mm thick",
      Movement: "Automatic chronograph, 48-hour power reserve",
      Crystal: "Sapphire",
      Bracelet: "Three-link steel, folding clasp",
      "Water resistance": "100 m",
    }),
  },
  {
    slug: "hive-necklace",
    name: "Hive Necklace",
    category: "necklaces",
    metal: "yellow-gold",
    material: "14k yellow gold",
    summary: "A small, solid hexagon on a fine chain with two gold beads.",
    description:
      "The hexagon is solid gold with a mirror polish on the face, and there is enough room on the back for an initial. The chain passes through the edges, so the pendant always sits flat and facing forward.",
    price: 390,
    optionName: "Chain length",
    variants: [
      { label: "16 in", stock: 7 },
      { label: "18 in", stock: 9 },
    ],
    photos: [
      "Fine gold necklace with a small hexagon pendant on tan leather",
      "Close view of the polished gold hexagon",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      Pendant: "7 mm across",
      Weight: "2.5 g",
      Chain: "Cable, with spring ring clasp",
    }),
  },
  {
    slug: "ivy-leaf-drops",
    name: "Ivy Leaf Drops",
    category: "earrings",
    metal: "yellow-gold",
    material: "14k yellow gold",
    summary: "Veined gold leaves hang from long, light ear wires.",
    description:
      "The leaves are textured on the front and smooth on the back, so they swing without catching your collar. The long wires hook closed behind the ear and carry the leaves just above the jaw.",
    price: 540,
    variants: one(6),
    photos: [
      "Pair of gold leaf earrings on long ear wires, laid on a white textured disc",
      "Close view of the veined gold leaves",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      Drop: "48 mm",
      Weight: "6 g for the pair",
      Closure: "Kidney wire",
    }),
  },
  {
    slug: "classic-pearl-strand",
    name: "Classic Pearl Strand",
    category: "necklaces",
    metal: "yellow-gold",
    stone: "pearl",
    material: "Akoya pearls, 14k yellow gold clasp",
    summary: "Round white Akoya pearls, knotted one by one on silk.",
    description:
      "A knot between every pearl keeps them from rubbing, and means that if the strand ever breaks you lose one pearl and not all of them. The gold ball clasp is the same size as the pearls, so it can sit at the back or show off at the side.",
    price: 1750,
    optionName: "Length",
    variants: [
      { label: "16 in", stock: 3 },
      { label: "18 in", stock: 4, extraCents: 250_00 },
      { label: "20 in", stock: 2, extraCents: 500_00 },
    ],
    photos: [
      "Strand of round white pearls with a gold ball clasp laid in a circle on pale blue",
      "Close view of the pearls on either side of the gold ball clasp",
    ],
    specs: specs({
      Pearls: "White Akoya, 7 to 7.5 mm",
      Clasp: "14k yellow gold ball",
      Stringing: "Silk, knotted by hand",
    }),
  },
  {
    slug: "evergreen-halo-ring",
    name: "Evergreen Halo Ring",
    category: "rings",
    metal: "white-gold",
    stone: "emerald",
    material: "18k white gold, emerald, diamonds",
    summary: "An oval emerald ringed with diamonds, with leaf shapes spreading down the shoulders.",
    description:
      "Round diamonds circle the emerald, and marquise diamonds fan out on either side like leaves on a stem. The emerald shows the fine inclusions natural emeralds are known for. Clean it with a soft cloth and warm water, never an ultrasonic bath.",
    price: 4950,
    optionName: "Ring size",
    variants: ringSizes(1, 2, 1, 1, 0),
    photos: [
      "White gold ring with an oval emerald and diamond halo on a sand-colored curved surface",
      "Close view of the oval emerald surrounded by round and marquise diamonds",
    ],
    specs: specs({
      Metal: "18k white gold",
      "Center stone": "Oval emerald, 1.5 ct",
      Stones: "Round and marquise diamonds, 1.1 ct total",
      Setting: "Claw",
      "Band width": "2 mm",
    }),
  },
  {
    slug: "open-heart-necklace",
    name: "Open Heart Necklace",
    category: "necklaces",
    metal: "yellow-gold",
    material: "14k yellow gold",
    summary: "A heart drawn in one uneven line of gold, as if by hand.",
    description:
      "The outline is deliberately a little crooked, thicker in some places than others, the way a pen line is. It hangs from a fine cable chain and weighs almost nothing. Wear it alone, or under a longer pendant.",
    price: 480,
    optionName: "Chain length",
    variants: [
      { label: "16 in", stock: 6 },
      { label: "18 in", stock: 8 },
      { label: "20 in", stock: 4 },
    ],
    photos: [
      "Gold necklace with an open, hand-drawn heart on a rippled white surface",
      "Close view of the uneven gold line that forms the heart",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      Pendant: "16 × 20 mm",
      Weight: "3 g",
      Chain: "Cable, with spring ring clasp",
    }),
  },
  {
    slug: "river-tennis-bracelet",
    name: "River Tennis Bracelet",
    category: "bracelets",
    metal: "white-gold",
    stone: "diamond",
    material: "18k white gold, diamonds",
    summary: "A single row of round diamonds that follows the wrist like water.",
    description:
      "Every diamond sits in its own hinged setting, so the bracelet bends in any direction and never kinks. The box clasp has a second safety catch. If the first one opens, the bracelet stays on.",
    price: 5900,
    optionName: "Length",
    variants: [
      { label: "6.5 in", stock: 1 },
      { label: "7 in", stock: 2 },
      { label: "7.5 in", stock: 1 },
    ],
    photos: [
      "White gold diamond tennis bracelet curving across pale blue with soft leaf shadows",
      "Close view of the diamonds in their individual settings",
    ],
    specs: specs({
      Metal: "18k white gold",
      Stones: "Round diamonds, 3.5 ct total",
      Clasp: "Box, with safety catch",
      Width: "3.6 mm",
    }),
  },
  {
    slug: "pearl-heart-studs",
    name: "Pearl Heart Studs",
    category: "earrings",
    metal: "rose-gold",
    stone: "pearl",
    material: "14k rose gold, pearls, diamonds",
    summary: "A small pearl and a single diamond tucked inside each rose gold heart.",
    description:
      "The hearts are made from one folded ribbon of gold that wraps around the pearl and holds the diamond at its edge. They are small enough for every day and light enough to forget about.",
    price: 420,
    variants: one(8),
    photos: [
      "Pair of rose gold heart earrings with pearls, set among clay-colored props",
      "Close view of the hearts, each holding a white pearl and a small diamond",
    ],
    specs: specs({
      Metal: "14k rose gold",
      Pearls: "Freshwater, 4 mm",
      Stones: "Round diamonds, 0.06 ct for the pair",
      Size: "10 × 10 mm",
      Backs: "Post and butterfly",
    }),
  },
  {
    slug: "dogwood-ring",
    name: "Dogwood Ring",
    category: "rings",
    metal: "yellow-gold",
    material: "14k yellow gold",
    summary: "Slim gold bands cross the finger, each finished with a four-petal flower.",
    description:
      "The petals are flat, brushed on the face and polished at the edges, so they stand out against the bright bands. The two flowers sit side by side without touching, and the open shape gives a little if your fingers swell in the heat.",
    price: 740,
    optionName: "Ring size",
    variants: ringSizes(3, 5, 5, 4, 2),
    photos: [
      "Gold ring with two four-petal flowers resting on sand-colored silk",
      "Close view of the brushed petals and polished bands",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      Finish: "Brushed petals, polished bands",
      "Flower width": "9 mm",
      "Band width": "1.5 mm each",
    }),
  },
  {
    slug: "moonstone-cuff",
    name: "Moonstone Cuff",
    category: "bracelets",
    metal: "yellow-gold",
    stone: "moonstone",
    material: "14k yellow gold, moonstone",
    summary: "An open gold cuff with a row of grey moonstones along the front.",
    description:
      "The stones are cut smooth and domed, so a soft glow moves across them as you turn your wrist. The cuff slips on from the side and can be gently squeezed to fit. Do it once, and do it slowly.",
    price: 1120,
    optionName: "Wrist size",
    variants: [
      { label: "Small", stock: 2 },
      { label: "Medium", stock: 3 },
      { label: "Large", stock: 1 },
    ],
    photos: [
      "Open gold cuff set with grey moonstones on a mirror",
      "Close view of the domed grey stones in their gold settings",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      Stones: "Grey moonstone cabochons",
      Width: "18 mm at the front",
      Fit: "Small 5.5 to 6 in, medium 6 to 7 in, large 7 to 7.5 in",
    }),
  },
  {
    slug: "openwork-watch",
    name: "Openwork Watch",
    category: "watches",
    metal: "steel",
    material: "Stainless steel, black leather",
    summary: "The dial is cut away, so you can watch every gear and jewel do its job.",
    description:
      "The bridges are cut back to show the going train, the barrel, and the balance. Stripes on the steel and polished edges on the brass help you tell one layer from the next. Turn it over and the caseback is glass too.",
    price: 2350,
    optionName: "Strap length",
    variants: [
      { label: "Regular", stock: 2 },
      { label: "Long", stock: 1 },
    ],
    photos: [
      "Steel watch with an open dial showing brass gears and red jewels, on a black leather strap",
      "Close view of the gears, bridges, and ruby bearings",
    ],
    specs: specs({
      Case: "42 mm wide, 11 mm thick",
      Movement: "Automatic, openworked, 42-hour power reserve",
      Crystal: "Sapphire, front and back",
      Strap: "Smooth calf leather, 22 mm",
      "Water resistance": "50 m",
    }),
  },
  {
    slug: "rosalind-solitaire",
    name: "Rosalind Solitaire",
    category: "rings",
    metal: "rose-gold",
    stone: "diamond",
    material: "14k rose gold, diamonds",
    summary: "Small diamonds set to look like one large round, on a band with flat, angled sides.",
    description:
      "Setting many small diamonds edge to edge gives the spread of a two-carat stone at a much lower price. The band is cut in flat planes instead of a curve, so the rose gold flashes as you move.",
    price: 1980,
    optionName: "Ring size",
    variants: ringSizes(2, 3, 4, 2, 1),
    photos: [
      "Rose gold ring with a round diamond cluster on warm grey",
      "Close view of the diamond cluster and the angled planes of the band",
    ],
    specs: specs({
      Metal: "14k rose gold",
      Stones: "Round diamonds, 0.8 ct total",
      "Cluster width": "8 mm",
      "Band width": "2.6 mm",
    }),
  },
  {
    slug: "two-way-halo-studs",
    name: "Two-Way Halo Studs",
    category: "earrings",
    metal: "rose-gold",
    stone: "diamond",
    material: "14k rose gold, diamonds",
    summary: "Diamond studs with a halo that comes off, so you get two pairs in one.",
    description:
      "Wear the small clusters on their own by day. In the evening, slide the halo onto the post behind them and the earring doubles in size. The halo locks between the stud and your ear, so it cannot rotate or fall forward.",
    price: 1890,
    variants: one(3),
    photos: [
      "Rose gold diamond stud, its separate halo, and the two worn together, lined up on blue marble",
      "Close view of the stud and halo assembled",
    ],
    specs: specs({
      Metal: "14k rose gold",
      Stones: "Round diamonds, 1.2 ct for the pair",
      Size: "6 mm alone, 13 mm with halo",
      Backs: "Screw",
    }),
  },
  {
    slug: "cross-wire-bangle",
    name: "Cross Wire Bangle",
    category: "bracelets",
    metal: "yellow-gold",
    material: "14k yellow or white gold",
    summary: "A fine wire bangle with a small cross and a loop catch.",
    description:
      "The wire springs open at the catch and closes with a hook, so it goes on without squeezing your hand. It is thin enough to stack. Order one of each color and wear them together.",
    price: 350,
    optionName: "Metal",
    variants: [
      { label: "Yellow gold", stock: 6 },
      { label: "White gold", stock: 5 },
    ],
    photos: [
      "Two fine wire bangles with small crosses, one yellow gold and one white gold, on pale sand",
      "Close view of the small crosses and loop catches",
    ],
    specs: specs({
      Metal: "14k gold, yellow or white",
      "Wire width": "1.3 mm",
      "Inside width": "58 mm",
      Closure: "Hook and loop",
    }),
  },
  {
    slug: "first-frost-pendant",
    name: "First Frost Pendant",
    category: "necklaces",
    metal: "yellow-gold",
    stone: "diamond",
    material: "14k yellow gold, diamonds",
    summary: "Small diamonds spread out from a center stone, like frost on a window.",
    description:
      "Baguettes and rounds alternate around the middle diamond on fine gold arms. The gaps between them are part of the design, so the pendant looks bright against a dark sweater and delicate on bare skin.",
    price: 890,
    optionName: "Chain length",
    variants: [
      { label: "16 in", stock: 3 },
      { label: "18 in", stock: 4 },
    ],
    photos: [
      "Yellow gold pendant with diamonds radiating from the center, on white silk",
      "Close view of the diamonds spreading out from the center stone",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      Stones: "Round and baguette diamonds, 0.45 ct total",
      Pendant: "13 mm across",
      Chain: "Cable, with lobster clasp",
    }),
  },
  {
    slug: "open-drop-cuff",
    name: "Open Drop Cuff",
    category: "bracelets",
    metal: "yellow-gold",
    material: "14k yellow gold",
    summary: "Rounded bars of gold curve around the wrist and finish in smooth, heavy drops.",
    description:
      "The ends are the thickest part, so the cuff stays where you put it instead of spinning. There are no edges or stones to catch, which makes it easy to wear next to a watch.",
    price: 980,
    optionName: "Wrist size",
    variants: [
      { label: "Small", stock: 3 },
      { label: "Medium", stock: 4 },
      { label: "Large", stock: 2 },
    ],
    photos: [
      "Open gold cuff with rounded, drop-shaped ends on a mirror",
      "Close view of the polished drops at the ends of the cuff",
    ],
    specs: specs({
      Metal: "14k yellow gold",
      Weight: "18 g in medium",
      Opening: "26 mm",
      Fit: "Small 5.5 to 6 in, medium 6 to 7 in, large 7 to 7.5 in",
    }),
  },
];

/** Close-ups of studio renders are exported a little smaller than the rest. */
export const smallCloseUps = new Set([
  "watermelon-slice-pendant",
  "three-stone-sapphire-ring",
  "three-stone-ruby-ring",
  "classic-pearl-strand",
  "curb-chain-bracelet",
  "terracotta-dress-watch",
  "sprint-chronograph",
  "harbor-diver",
  "aurora-watch",
  "marquee-watch",
  "openwork-watch",
]);

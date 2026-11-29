// Every pack on the site: a fictional brand, its pack, its look, and why it looks that way.
// style / palette / fonts / pattern / border feed Wrapt's design engine.
export const WORLDS = [
  {
    id: 'hero', title: 'Hello', bg: '#f6e7dc', arch: '#efcfbf', plinth: '#fbefe7', confetti: ['#f06a9b', '#5fb4e6', '#f3c12b', '#2f8f5b'],
    items: [],
  },
  {
    id: 'cafe', title: 'The café counter', bg: '#f8d6d0', arch: '#f1b5aa', plinth: '#fff1ec', confetti: ['#f06a9b', '#fff3e2', '#e9a36b', '#2f8f5b'],
    blurb: 'Boxes for bakes, cups for slow mornings and tins you keep long after the cookies are gone.',
    items: [
      { name: 'Butter Bun', kind: 'Bakery takeout box', product: 'takeout', style: 'label', palette: { pack: '#e9a36b', accent: '#7a3b1f' }, fonts: { display: 'Young Serif', body: 'Inter' }, pattern: { type: 'dots', opacity: 0.12 }, border: 'none', tagline: 'Freshly baked buns', detail: 'Baked this morning',
        why: 'Toasty orange and a jar-style oval label make it feel homemade, like a sticker the baker pressed on by hand. The warm serif is friendly but still tidy.' },
      { name: 'Matcha Moon', kind: 'Takeaway cup', product: 'cup', style: 'poster', palette: { pack: '#d7e8bf', accent: '#2f5d3a' }, fonts: { display: 'Fraunces', body: 'Space Grotesk' }, pattern: { type: 'none', opacity: 0 }, border: 'none', tagline: 'Ceremonial matcha latte', detail: 'Whisked to order',
        why: 'A pale matcha top and a deep tea-green block below keep it calm. The words sit on the solid block, so they stay readable even while someone walks off with it.' },
      { name: 'Choux Choux', kind: 'Pastry gift box', product: 'lidbox', dims: { w: 1.1, h: 0.42, d: 1.1 }, style: 'folk', palette: { pack: '#f6a5c0', accent: '#2f8f5b' }, fonts: { display: 'Shrikhand', body: 'Space Grotesk' }, pattern: { type: 'folk', opacity: 1 }, border: 'none', motifs: 'cute', tagline: 'Little French pastries', detail: 'Box of six',
        why: 'Covered edge to edge in tiny cherries, hearts and daisies, so the box itself feels like a gift. Pink and green clash on purpose, which makes it pop in a photo.' },
      { name: 'Crumb Club', kind: 'Cookie tin', product: 'tin', style: 'matchbox', palette: { pack: '#f6e9cf', accent: '#c2410c' }, fonts: { display: 'Bebas Neue', body: 'Space Grotesk' }, pattern: { type: 'none', opacity: 0 }, border: 'none', tagline: 'Brown butter cookies', detail: 'Small batch',
        why: 'An old biscuit tin: one orange ink on warm paper, tiny text running round the edge and a sunburst seal. It should end up holding buttons on someone’s shelf.' },
      { name: 'Cocoa Loco', kind: 'Chocolate bar wrap', product: 'bar', style: 'editorial', palette: { pack: '#f4efe6', accent: '#5b2a1a' }, fonts: { display: 'Abril Fatface', body: 'Inter' }, pattern: { type: 'none', opacity: 0 }, border: 'none', tagline: '70% dark, a little wild', detail: 'Single origin',
        why: 'The name set huge, like a magazine cover. Chocolate brown on paper white feels grown-up, and the fat serif gives it a wink.' },
    ],
  },
  {
    id: 'sneakers', title: 'The sneaker wall', bg: '#cfe0f5', arch: '#a9c6ea', plinth: '#eef4fc', confetti: ['#ef4e23', '#c8f169', '#6b7cff', '#ffffff'],
    blurb: 'Shoe boxes people don’t throw away. Each one should feel like part of the shoe.',
    items: [
      { name: 'Stompers', kind: 'Shoe box', product: 'lidbox', dims: { w: 1.45, h: 0.5, d: 0.9 }, style: 'folk', palette: { pack: '#5fb4e6', accent: '#ef4e23' }, fonts: { display: 'Shrikhand', body: 'Space Grotesk' }, pattern: { type: 'folk', opacity: 1 }, border: 'none', motifs: 'folk', tagline: 'Boots for loud days', detail: 'Size 7',
        why: 'Sky blue and orange fight for attention, and the folk motifs turn a plain shoe box into something to collect. Inspired by hand-printed festival posters.' },
      { name: 'Cloud Nine', kind: 'Sliding shoe box', product: 'drawer', dims: { w: 1.45, h: 0.5, d: 0.9 }, style: 'minimal', palette: { pack: '#6b7cff', accent: '#6b7cff' }, fonts: { display: 'Syne', body: 'Inter' }, pattern: { type: 'none', opacity: 0 }, border: 'none', tagline: 'Running shoes', detail: 'Feels like nothing',
        why: 'Near white with one soft periwinkle line, so it feels as light as the shoe. The tray slides out like a drawer: tap “Open the box”.' },
      { name: 'Kick Club', kind: 'Shoe box', product: 'lidbox', dims: { w: 1.45, h: 0.5, d: 0.9 }, style: 'poster', palette: { pack: '#c8f169', accent: '#1d1d1f' }, fonts: { display: 'Unbounded', body: 'Space Grotesk' }, pattern: { type: 'dots', opacity: 0.12 }, border: 'none', tagline: 'Street skate shoes', detail: 'Built to scuff',
        why: 'Acid lime with a black colour block: loud streetwear energy you can read from across the store. A wide, chunky font matches the chunky soles.' },
    ],
  },
  {
    id: 'retro', title: 'The retro shelf', bg: '#f5dd8f', arch: '#ebc35a', plinth: '#fbf0cf', confetti: ['#d7263d', '#1d3f8c', '#2f8f5b', '#fbf3e0'],
    blurb: 'Matchboxes, tins and jars that look like they were found in a grandparent’s cupboard, in a good way.',
    items: [
      { name: 'Lucky Leopard', kind: 'Matchbox', product: 'drawer', dims: { w: 1.0, h: 0.3, d: 0.68 }, style: 'matchbox', palette: { pack: '#1d3f8c', accent: '#f2b705' }, fonts: { display: 'Bebas Neue', body: 'Space Grotesk' }, pattern: { type: 'none', opacity: 0 }, border: 'none', tagline: 'Safety matches', detail: 'Strike on box',
        why: 'Old Indian matchbox labels: a double frame, tiny text all the way round, a sunburst seal and a ribbon banner. Yellow ink on navy feels both vintage and bold.' },
      { name: 'Aam Papad Co.', kind: 'Glass jar', product: 'jar', style: 'folk', palette: { pack: '#f6b73c', accent: '#2f8f5b' }, fonts: { display: 'Shrikhand', body: 'Space Grotesk' }, pattern: { type: 'folk', opacity: 1 }, border: 'none', motifs: 'food', tagline: 'Sun-dried mango bites', detail: 'Net wt. 250 g',
        why: 'Mango yellow and leaf green, covered in fruit, chillies and stars. It should feel like a summer-holiday snack from childhood.' },
      { name: 'Chai Tapri', kind: 'Tea tin', product: 'tin', style: 'heritage', palette: { pack: '#8b1e3f', accent: '#f2c14e' }, fonts: { display: 'Rozha One', body: 'Inter' }, pattern: { type: 'blockprint', opacity: 0.16 }, border: 'jali', tagline: 'Masala chai', detail: 'Roadside recipe',
        why: 'Jewel maroon and marigold with a jali border: the roadside chai stall, dressed up as a festive gift. The heavy Indian display type carries the warmth.' },
      { name: 'Moon Soda', kind: 'Soda can', product: 'can', style: 'matchbox', palette: { pack: '#f7b2bd', accent: '#5b2a86' }, fonts: { display: 'Bebas Neue', body: 'Space Grotesk' }, pattern: { type: 'none', opacity: 0 }, border: 'none', tagline: 'Rose & cardamom soda', detail: 'Served cold',
        why: 'A 1960s soda-shop label: plum ink on candy pink, with a checker strip and ribbon. The retro frame makes a new flavour feel trusted.' },
    ],
  },
  {
    id: 'modern', title: 'The modern studio', bg: '#e9e6f6', arch: '#d3cdef', plinth: '#ffffff', confetti: ['#2a6f62', '#8c3b56', '#ffd23f', '#3a0ca3'],
    blurb: 'Clean, calm and confident: skincare and drinks that let one idea do all the talking.',
    items: [
      { name: 'Dew Lab', kind: 'Serum dropper', product: 'dropper', style: 'minimal', palette: { pack: '#2a6f62', accent: '#2a6f62' }, fonts: { display: 'Syne', body: 'Inter' }, pattern: { type: 'none', opacity: 0 }, border: 'none', tagline: 'Hydrating serum', detail: '30 ml',
        why: 'Almost white with one deep green: clinical but kind. Lots of empty space signals “nothing extra in here”.' },
      { name: 'Kind Skin', kind: 'Pump bottle', product: 'pump', style: 'monogram', palette: { pack: '#f4e3dc', accent: '#8c3b56' }, fonts: { display: 'Cormorant Garamond', body: 'Inter' }, pattern: { type: 'none', opacity: 0 }, border: 'none', tagline: 'Gentle body wash', detail: '250 ml',
        why: 'The brand’s own mark repeats softly as a pattern, like a luxury monogram, behind a clean panel. Blush and plum feel soft and premium.' },
      { name: 'Bloom', kind: 'Hair oil bottle', product: 'bottle', style: 'label', palette: { pack: '#3d5a4a', accent: '#7a4a33' }, fonts: { display: 'Young Serif', body: 'Inter' }, pattern: { type: 'none', opacity: 0 }, border: 'none', tagline: 'Cold-pressed hair oil', detail: '100 ml',
        why: 'A deep botanical green bottle with a cream oval label, like an apothecary jar. It feels natural without looking rustic.' },
      { name: 'Fizz Theory', kind: 'Slim can', product: 'slimcan', style: 'poster', palette: { pack: '#ffd23f', accent: '#3a0ca3' }, fonts: { display: 'Unbounded', body: 'Space Grotesk' }, pattern: { type: 'dots', opacity: 0.14 }, border: 'none', tagline: 'Yuzu sparkling water', detail: 'Zero sugar',
        why: 'Sunny yellow and electric indigo, one big colour block and nothing else. It’s modern because it’s confident, not because it’s plain.' },
    ],
  },
  {
    id: 'hello', title: 'Say hello', bg: '#f6e7dc', arch: '#efcfbf', plinth: '#fbefe7', confetti: ['#f06a9b', '#5fb4e6', '#f3c12b', '#2f8f5b'],
    items: [
      { name: 'Samya', kind: 'A box for you', product: 'lidbox', dims: { w: 1.25, h: 0.55, d: 1.25 }, style: 'folk', palette: { pack: '#f06a9b', accent: '#1f8a4c' }, fonts: { display: 'Shrikhand', body: 'Space Grotesk' }, pattern: { type: 'folk', opacity: 1 }, border: 'none', motifs: 'cute', tagline: 'Let’s make something', detail: 'Open for internships',
        why: 'If you’ve scrolled this far, this one’s for you. I’m looking for product, design and creative-tech internships, so let’s talk.' },
    ],
  },
];
// featured on the first screen (rebuilt as their own copies)
export const HERO = [['cafe', 2], ['sneakers', 0], ['retro', 0], ['modern', 3], ['retro', 1]];

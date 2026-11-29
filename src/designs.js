// Each design: the 3D file, where it sits in the box, and what the card says about it.
// palette: the main colours, picked from the artwork itself.
export const PRODUCTS = [
  {
    model: 'models/knott-bag.glb', name: 'KNOTT', kind: 'Shoe store bag', row: 'back',
    note: 'The rope handles become the shoelaces, so the bag itself turns into the shoe.',
    palette: [['#FFF5EB', 'Off-white'], ['#1F2A44', 'Navy ink'], ['#929396', 'Steel grey'], ['#1C1A17', 'Rope black']],
    type: 'Spaced, geometric caps; the two O’s are lace eyelets.',
    details: ['One-line drawing, no fill, so the bag stays light and clean.', 'Handles line up with the laces at the top edge.'],
  },
  {
    model: 'models/ora-tube.glb', name: 'ORA', kind: 'Face wash tube', row: 'back',
    note: 'Bright, illustrated skincare that feels fun and friendly, not clinical.',
    palette: [['#FCE4CA', 'Peach cream'], ['#CB2C63', 'Hibiscus pink'], ['#808F27', 'Leaf green'], ['#DF8C69', 'Warm coral']],
    type: 'Bold rounded logo with a hand-lettered script for the product name.',
    details: ['A full illustrated character instead of a plain label.', 'Black cap grounds all the colour.'],
  },
  {
    model: 'models/mellow-bag.glb', name: 'Mellow', kind: 'Café bag', row: 'back',
    note: 'The steam from the cup loops around the name, like a slow afternoon daydream.',
    palette: [['#74130D', 'Brick red'], ['#FFF1E2', 'Cream line'], ['#CB9986', 'Dusty pink'], ['#B4875A', 'Kraft handles']],
    type: 'Soft, loopy lowercase that matches the line drawing.',
    details: ['Single cream line art on one deep colour: cheap to print, easy to spot.', 'Awning and cake details tell you it’s a bakery too.'],
  },
  {
    model: 'models/brio-cup.glb', name: 'Brio', kind: 'Coffee cup', row: 'middle',
    note: 'Arched café windows, a croissant rising like the sun, and a soft olive band.',
    palette: [['#F7DCB7', 'Butter cream'], ['#7F6D33', 'Olive'], ['#BB9F62', 'Toasted gold'], ['#5A4426', 'Coffee brown']],
    type: 'Classic serif with a gentle italic feel, like an old bakery sign.',
    details: ['The croissant sits over the name as a little sunrise.', 'A bow on the band makes it feel like a gift.'],
  },
  {
    model: 'models/saanjh-cup.glb', name: 'Saanjh Chai', kind: 'Chai cup', row: 'middle',
    note: 'Mughal arches and block-print borders for an evening chai house.',
    palette: [['#FEE7BF', 'Ivory'], ['#1E3A6E', 'Indigo'], ['#B3261E', 'Sindoor red'], ['#DFAC81', 'Chai tan']],
    type: 'Decorative display caps inspired by vintage Indian signage.',
    details: ['Borders borrowed from block-printed textiles.', '“Saanjh” means evening, the time chai tastes best.'],
  },
  {
    model: 'models/dolce-cup.glb', name: 'Dolce', kind: 'Coffee cup', row: 'middle',
    note: 'Dusty-rose waves, and a cinnamon roll standing in for the O.',
    palette: [['#F5E7DC', 'Milk'], ['#B78E87', 'Dusty rose'], ['#8C5F58', 'Cocoa rose'], ['#E9CFC4', 'Blush']],
    type: 'Thin, elegant caps with wide letter spacing.',
    details: ['Two colours only, so it feels calm and premium.', 'Wavy edges top and bottom frame the name.'],
  },
  {
    model: 'models/mori-cup.glb', name: 'Mori', kind: 'Coffee cup', row: 'middle',
    note: 'Calm sage, a latte heart inside the O, and a little story on the back.',
    palette: [['#586744', 'Sage'], ['#F4EFE3', 'Oat milk'], ['#6F7957', 'Moss'], ['#3E4A30', 'Deep forest']],
    type: 'Chunky rounded lowercase that feels soft and friendly.',
    details: ['Almost all one colour, so the logo does all the talking.', 'The back carries a short brand story.'],
  },
  {
    model: 'models/acin-box.glb', name: 'ACIN', kind: 'Running shoe box', row: 'front',
    note: 'A cheetah’s stare down an open road: you feel the speed before you open it.',
    palette: [['#0D0B07', 'Night black'], ['#E8621B', 'Burnt orange'], ['#4A2916', 'Fur brown'], ['#F3E2C4', 'Road line']],
    type: 'Wide, slanted italic caps that lean forward like they’re running.',
    details: ['The road’s centre line leads your eye straight to the logo.', 'Orange speed streaks wrap around the sides.'],
  },
  {
    model: 'models/mova-box.glb', name: 'MOVA', kind: 'Sneaker box', row: 'front',
    note: 'A cool streetwear cat and racing checks for a loud, limited sneaker drop.',
    palette: [['#3A033E', 'Grape'], ['#E0389A', 'Hot pink'], ['#C8F03C', 'Acid lime'], ['#0B0B0B', 'Black']],
    type: 'Heavy italic caps with a lime swoosh underline.',
    details: ['Checkered flag runs from the front onto the side.', 'Bright neon on dark purple makes it pop on a shelf.'],
  },
];

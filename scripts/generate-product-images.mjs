import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const products = require('./seed-products.js').filter(product => product.image);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = path.join(root, 'public', 'images', 'products');

const palettes = {
  makeup: [
    ['#fff1f3', '#f8d7df', '#b73862', '#7d2445'],
    ['#f8f0ff', '#e7d4f5', '#8652a8', '#593474'],
    ['#fff5e8', '#f5ddc1', '#c36d3f', '#87452c'],
    ['#f4f1ff', '#dcd7f4', '#6759a8', '#403878']
  ],
  skincare: [
    ['#effaf5', '#cfeade', '#398b72', '#205d4c'],
    ['#f1f8ff', '#d4e6f4', '#477ea0', '#2c546f'],
    ['#fbf7ee', '#e9dfc8', '#8d9b62', '#5d683d'],
    ['#fff3f0', '#f1d6ce', '#bd7565', '#824c41']
  ],
  haircare: [
    ['#f6f0ff', '#e1d3f0', '#79579c', '#503666'],
    ['#fff8ed', '#efdcbf', '#a87842', '#6f4d29'],
    ['#eef8f5', '#cde5dc', '#4e8876', '#315c4e'],
    ['#f9f2f0', '#ead7d1', '#95675d', '#62443e']
  ],
  fragrance: [
    ['#f6f0ff', '#ddd0ef', '#6e4c91', '#432d5c'],
    ['#fff1e7', '#efd2bd', '#ac6541', '#713e29'],
    ['#eef5fa', '#d1e2ed', '#466f8d', '#2b485d'],
    ['#fff7df', '#eee0b6', '#a48636', '#6e5724']
  ],
  accessories: [
    ['#fff1f4', '#efd4dc', '#aa6078', '#733d50'],
    ['#f5f2ed', '#e2dbce', '#8d7b62', '#5e5140'],
    ['#eff6f7', '#d2e3e6', '#5d8992', '#3b5c63'],
    ['#f7f1fa', '#e5d7ee', '#87689d', '#5b4370']
  ],
  women: [
    ['#fff0f4', '#f2ceda', '#c35d7f', '#813752'],
    ['#faf2ff', '#e7d5f1', '#9865ae', '#623f75'],
    ['#fff7ec', '#f0dfc7', '#b8844d', '#785630'],
    ['#f3f1ff', '#ddd8f2', '#7766aa', '#493e7a']
  ],
  men: [
    ['#eef4f8', '#cedde7', '#4e748d', '#2c485b'],
    ['#f2f1ee', '#d9d6cd', '#7b796b', '#49483f'],
    ['#edf5f1', '#cde1d7', '#4d806b', '#2e5142'],
    ['#f4f0f4', '#ddd3df', '#806783', '#513e55']
  ]
};

const categoryLabels = {
  makeup: 'MAKEUP',
  skincare: 'SKINCARE',
  haircare: 'HAIRCARE',
  fragrance: 'FRAGRANCE',
  accessories: 'BEAUTY TOOLS',
  women: 'WOMEN',
  men: 'MEN'
};

function escapeXml(value) {
  return String(value).replace(/[<>&'"]/g, character => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;'
  })[character]);
}

function productType(product) {
  const name = product.name.toLowerCase();
  if (name.includes('brush set')) return 'brushes';
  if (name.includes('vanity mirror')) return 'mirror';
  if (name.includes('headband')) return 'headband';
  if (name.includes('blender set')) return 'sponges';
  if (name.includes('lash curler')) return 'curler';
  if (name.includes('pouch') || name.includes('beauty bag') || name.includes('toiletry bag')) return 'pouch';
  if (name.includes('eyebrow trimmer') || name.includes('nose & ear trimmer')) return 'trimmer';
  if (name.includes('safety razor')) return 'razor';
  if (name.includes('shaving brush')) return 'shavingbrush';
  if (name.includes('hair clipper')) return 'clipper';
  if (name.includes('tweezers')) return 'tweezers';
  if (name.includes('roller')) return 'roller';
  if (name.includes('gua sha')) return 'guasha';
  if (name.includes('scrunchie')) return 'scrunchie';
  if (name.includes('powder puff')) return 'puff';
  if (name.includes('lash comb') || name.includes('eyelash comb')) return 'comb';
  if (name.includes('sponge holder') || name.includes('travel case')) return 'case';
  if (name.includes('scissors')) return 'scissors';
  if (name.includes('nail file')) return 'file';
  if (name.includes('facial pads')) return 'pads';
  if (name.includes('remover pads')) return 'pads';
  if (name.includes('cleansing brush')) return 'cleanser';
  if (name.includes('massager')) return 'massager';
  if (name.includes('bobby pin')) return 'pins';
  if (name.includes('claw clip') || name.includes('hair clip')) return 'clip';
  if (name.includes('comb')) return 'comb';
  if (name.includes('compact mirror')) return 'compact';
  if (name.includes('stencil')) return 'stencils';
  if (name.includes('beauty blender')) return 'sponge';
  if (name.includes('spray set')) return 'sprayset';
  if (name.includes('palette') || name.includes('eye quad')) return 'palette';
  if (name.includes('compact')) return 'compact';
  if (name.includes('lipstick')) return 'lipstick';
  if (name.includes('lip liner') || name.includes('brow pencil') || name.includes('kajal')) return 'pencil';
  if (name.includes('mascara')) return 'mascara';
  if (name.includes('eyeliner')) return 'eyeliner';
  if (name.includes('lip gloss')) return 'gloss';
  if (name.includes('lip balm')) return 'balm';
  if (name.includes('highlighter stick') || name.includes('contour stick') || name.includes('sunscreen stick')) return 'stick';
  if (name.includes('cream') || name.includes('butter') || name.includes('pomade') || name.includes('wax') || name.includes('clay mask') || name.includes('hair mask')) return 'jar';
  if (name.includes('blush')) return 'blush';
  if (name.includes('foundation')) return 'foundation';
  if (name.includes('perfume balm') || name.includes('solid perfume')) return 'compact';
  if (name.includes('attar') || name.includes('perfume oil')) return 'attar';
  if (name.includes('perfume') || name.includes('eau de')) return 'perfume';
  if (name.includes('body mist') || name.includes('hair mist') || name.includes('face mist')) return 'mist';
  if (name.includes('shampoo') || name.includes('conditioner')) return 'bottle';
  if (name.includes('serum') || name.includes('facial oil') || name.includes('scalp oil') || name.includes('hair oil') || name.includes('root oil') || name.includes('beard oil')) return 'dropper';
  if (name.includes('spray') || name.includes('mousse')) return 'spray';
  if (name.includes('sheet mask') || name.includes('nose strips')) return 'maskpack';
  if (name.includes('pads')) return 'padjar';
  if (name.includes('scrub')) return 'jar';
  if (name.includes('facewash') || name.includes('cleanser') || name.includes('sunscreen') || name.includes('balm') || name.includes('moisturizer') || name.includes('bb beauty') || name.includes('cc color')) return 'tube';
  if (name.includes('toner') || name.includes('essence') || name.includes('gel') || name.includes('lotion')) return 'bottle';
  return 'bottle';
}

function labelText(type) {
  return ({
    brushes: 'PRO BRUSH COLLECTION', mirror: 'VANITY MIRROR', headband: 'SILK HEADBAND', sponges: 'BEAUTY BLENDERS',
    curler: 'LASH CURLER', pouch: 'TRAVEL POUCH', tweezers: 'PRECISION TWEEZERS', roller: 'FACIAL ROLLER',
    trimmer: 'PRECISION TRIMMER', razor: 'SAFETY RAZOR', shavingbrush: 'SHAVING BRUSH', clipper: 'HAIR CLIPPER',
    guasha: 'GUA SHA', scrunchie: 'SATIN SCRUNCHIES', puff: 'VELVET POWDER PUFF', comb: 'PRECISION COMB',
    case: 'TRAVEL CASE', scissors: 'GROOMING SCISSORS', file: 'CRYSTAL NAIL FILES', pads: 'COTTON PADS',
    cleanser: 'SONIC CLEANSER', massager: 'SCALP MASSAGER', pins: 'BOBBY PINS', clip: 'PEARL HAIR CLIP',
    stencils: 'BROW STENCILS', sponge: 'BEAUTY BLENDER', sprayset: 'TRAVEL SPRAY SET', palette: 'SHADE PALETTE',
    compact: 'GLOW COMPACT', lipstick: 'VELVET LIPSTICK', pencil: 'PRECISION PENCIL', mascara: 'VOLUME MASCARA',
    eyeliner: 'LIQUID EYELINER', gloss: 'LIP GLOSS', balm: 'NOURISHING BALM', stick: 'SCULPT STICK',
    jar: 'DAILY CARE', attar: 'CONCENTRATED ATTAR', perfume: 'EAU DE PARFUM', mist: 'REFRESHING MIST',
    bottle: 'DAILY ESSENTIAL', dropper: 'HYDRA SERUM', spray: 'FINISHING SPRAY', maskpack: 'SHEET MASK',
    foundation: 'DEWY FOUNDATION', blush: 'CREAM BLUSH', padjar: 'EXFOLIATING PADS', tube: 'DAILY CARE'
  })[type];
}

function art(type, accent, deep, light) {
  const label = labelText(type);
  const bottle = (width = 150, height = 240, cap = 'cap') => `
    <rect x="${-width / 2}" y="-95" width="${width}" height="${height}" rx="28" fill="url(#glass)" stroke="${deep}" stroke-opacity=".18" stroke-width="3"/>
    <path d="M${-width / 2 + 22} -68 Q${-width / 2 + 22} -88 ${-width / 2 + 43} -88 H${width / 2 - 43}" fill="none" stroke="white" stroke-opacity=".7" stroke-width="8" stroke-linecap="round"/>
    <rect x="-38" y="-142" width="76" height="48" rx="10" fill="${deep}"/>
    <rect x="${cap === 'pump' ? -26 : -42}" y="-170" width="${cap === 'pump' ? 70 : 84}" height="30" rx="8" fill="${accent}"/>
    <rect x="-54" y="-12" width="108" height="92" rx="12" fill="white" fill-opacity=".88"/>
    <text x="0" y="18" text-anchor="middle" fill="${deep}" font-size="13" font-weight="700" letter-spacing="2">DAILY</text>
    <text x="0" y="42" text-anchor="middle" fill="${accent}" font-size="9" font-weight="600" letter-spacing="1">${label}</text>
    <path d="M-42 61 H42" stroke="${accent}" stroke-opacity=".35"/>`;

  switch (type) {
    case 'lipstick':
      return `<rect x="-58" y="-30" width="116" height="190" rx="18" fill="${deep}"/><rect x="-42" y="-105" width="84" height="92" rx="8" fill="${accent}"/><path d="M-42 -105 V-152 Q-42 -180 -20 -180 H20 Q42 -180 42 -152 V-105 Z" fill="${accent}"/><path d="M-24 -163 H20 V-112 H-24 Z" fill="white" fill-opacity=".18"/><rect x="-58" y="122" width="116" height="16" rx="6" fill="#d9b777"/><text x="0" y="82" text-anchor="middle" fill="white" font-size="12" font-weight="700" letter-spacing="2">DAILY</text>`;
    case 'pencil':
      return `<g transform="rotate(24)"><rect x="-25" y="-165" width="50" height="285" rx="14" fill="${deep}"/><path d="M-25 -165 L0 -218 L25 -165 Z" fill="${accent}"/><path d="M-7 -188 L0 -218 L7 -188 Z" fill="#3c2b2b"/><rect x="-25" y="82" width="50" height="38" rx="8" fill="#d9b777"/><text x="0" y="38" text-anchor="middle" fill="white" font-size="10" font-weight="700" transform="rotate(-90 0 38)">DAILY</text></g>`;
    case 'mascara':
      return `<rect x="-49" y="-45" width="98" height="208" rx="22" fill="${deep}"/><rect x="-35" y="-104" width="70" height="65" rx="10" fill="${accent}"/><g transform="translate(88 -96) rotate(18)"><rect x="-11" y="-105" width="22" height="192" rx="9" fill="${deep}"/><path d="M-17 -105 Q0 -170 17 -105" fill="${accent}"/><path d="M-12 -103 V-139 M0 -103 V-151 M12 -103 V-139" stroke="#332a31" stroke-width="5" stroke-linecap="round"/></g><text x="0" y="88" text-anchor="middle" fill="white" font-size="12" font-weight="700" letter-spacing="2">DAILY</text>`;
    case 'eyeliner':
      return `<g transform="rotate(18)"><rect x="-34" y="-150" width="68" height="255" rx="18" fill="${deep}"/><rect x="-34" y="-150" width="68" height="68" rx="16" fill="${accent}"/><path d="M-11 -150 L0 -204 L11 -150 Z" fill="#27222b"/><rect x="-22" y="25" width="44" height="62" rx="8" fill="white" fill-opacity=".9"/><text x="0" y="62" text-anchor="middle" fill="${deep}" font-size="9" font-weight="700">DAILY</text></g>`;
    case 'gloss':
    case 'dropper':
      if (type === 'dropper') return `<g>${bottle(154, 238)}<rect x="-29" y="-209" width="58" height="42" rx="14" fill="${deep}"/><path d="M-19 -209 V-248 Q0 -266 19 -248 V-209" fill="${accent}"/></g>`;
      return `<rect x="-61" y="-95" width="122" height="228" rx="24" fill="${accent}" stroke="${deep}" stroke-opacity=".2" stroke-width="3"/><rect x="-39" y="-153" width="78" height="62" rx="10" fill="${deep}"/><rect x="-24" y="-181" width="48" height="31" rx="8" fill="#d9b777"/><path d="M-37 -62 Q0 -90 37 -62 V72 Q0 94 -37 72 Z" fill="white" fill-opacity=".22"/><text x="0" y="74" text-anchor="middle" fill="white" font-size="11" font-weight="700" letter-spacing="2">DAILY</text>`;
    case 'compact':
    case 'blush':
      return `<ellipse cx="0" cy="105" rx="118" ry="28" fill="${deep}" fill-opacity=".12"/><circle cx="0" cy="0" r="128" fill="${deep}"/><circle cx="0" cy="-8" r="111" fill="${accent}"/><circle cx="0" cy="-8" r="92" fill="${light}" stroke="white" stroke-opacity=".6" stroke-width="4"/><path d="M-64 12 Q0 -69 64 12" fill="none" stroke="white" stroke-opacity=".4" stroke-width="7"/><text x="0" y="104" text-anchor="middle" fill="white" font-size="12" font-weight="700" letter-spacing="3">DAILY</text>`;
    case 'palette': {
      const colors = [accent, deep, light, '#d9b777', '#f2c6cf', '#b79acb', '#e9a58e', '#8f5068', '#f5e6cf'];
      return `<g transform="rotate(-7)"><rect x="-170" y="-112" width="340" height="238" rx="22" fill="${deep}"/><rect x="-155" y="-96" width="310" height="198" rx="15" fill="#f8f1ed"/>${colors.map((color, index) => `<circle cx="${-103 + (index % 3) * 103}" cy="${-49 + Math.floor(index / 3) * 64}" r="37" fill="${color}"/><circle cx="${-113 + (index % 3) * 103}" cy="${-59 + Math.floor(index / 3) * 64}" r="12" fill="white" fill-opacity=".18"/>`).join('')}<text x="0" y="151" text-anchor="middle" fill="white" font-size="12" font-weight="700" letter-spacing="3">DAILY</text></g>`;
    }
    case 'jar':
      return `<ellipse cx="0" cy="111" rx="129" ry="24" fill="${deep}" fill-opacity=".12"/><rect x="-120" y="-55" width="240" height="165" rx="35" fill="url(#glass)" stroke="${deep}" stroke-opacity=".2" stroke-width="3"/><rect x="-128" y="-104" width="256" height="65" rx="20" fill="${deep}"/><rect x="-112" y="-92" width="224" height="12" rx="6" fill="${accent}" fill-opacity=".65"/><rect x="-78" y="2" width="156" height="70" rx="12" fill="white" fill-opacity=".9"/><text x="0" y="34" text-anchor="middle" fill="${deep}" font-size="13" font-weight="700" letter-spacing="2">DAILY</text><text x="0" y="53" text-anchor="middle" fill="${accent}" font-size="9">${label}</text>`;
    case 'tube':
      return `<path d="M-82 -142 H82 L61 135 Q0 158 -61 135 Z" fill="url(#glass)" stroke="${deep}" stroke-opacity=".18" stroke-width="3"/><path d="M-61 -115 H61" stroke="white" stroke-opacity=".65" stroke-width="7"/><rect x="-63" y="126" width="126" height="42" rx="9" fill="${deep}"/><rect x="-59" y="-54" width="118" height="132" rx="12" fill="white" fill-opacity=".88"/><text x="0" y="-5" text-anchor="middle" fill="${deep}" font-size="14" font-weight="700" letter-spacing="2">DAILY</text><text x="0" y="22" text-anchor="middle" fill="${accent}" font-size="10">${label}</text><path d="M-35 48 H35" stroke="${accent}" stroke-opacity=".4"/>`;
    case 'bottle':
      return `<g>${bottle(166, 252, 'pump')}<path d="M26 -170 H74 Q91 -170 91 -153" fill="none" stroke="${deep}" stroke-width="13" stroke-linecap="round"/></g>`;
    case 'foundation':
      return `<g>${bottle(166, 252)}<rect x="-58" y="22" width="116" height="38" rx="8" fill="${accent}" fill-opacity=".45"/></g>`;
    case 'spray':
      return `<g>${bottle(154, 236)}<rect x="-30" y="-193" width="75" height="35" rx="9" fill="${deep}"/><path d="M30 -188 H66" stroke="${accent}" stroke-width="12" stroke-linecap="round"/><circle cx="68" cy="-188" r="7" fill="${accent}"/></g>`;
    case 'mist':
      return `<g>${bottle(148, 230)}<rect x="-34" y="-188" width="93" height="30" rx="8" fill="${deep}"/><circle cx="65" cy="-188" r="7" fill="${accent}"/></g>`;
    case 'stick':
      return `<g transform="rotate(-12)"><rect x="-54" y="-70" width="108" height="215" rx="22" fill="${deep}"/><rect x="-44" y="-153" width="88" height="94" rx="12" fill="${accent}"/><path d="M-44 -153 Q0 -177 44 -153 V-70 H-44 Z" fill="${light}" fill-opacity=".75"/><text x="0" y="70" text-anchor="middle" fill="white" font-size="12" font-weight="700" letter-spacing="2">DAILY</text></g>`;
    case 'balm':
      return `<g transform="rotate(-10)"><rect x="-78" y="-98" width="156" height="208" rx="28" fill="${accent}"/><rect x="-78" y="-130" width="156" height="55" rx="18" fill="${deep}"/><rect x="-55" y="-18" width="110" height="83" rx="10" fill="white" fill-opacity=".88"/><text x="0" y="17" text-anchor="middle" fill="${deep}" font-size="12" font-weight="700" letter-spacing="2">DAILY</text></g>`;
    case 'perfume':
      return `<path d="M-112 -73 Q-112 -112 -76 -112 H76 Q112 -112 112 -73 V130 Q112 158 84 158 H-84 Q-112 158 -112 130 Z" fill="url(#glass)" stroke="${deep}" stroke-opacity=".28" stroke-width="4"/><path d="M-87 -67 Q0 -108 87 -67 V116 Q0 145 -87 116 Z" fill="${accent}" fill-opacity=".35"/><rect x="-42" y="-161" width="84" height="50" rx="8" fill="#d9b777"/><rect x="-60" y="-212" width="120" height="55" rx="12" fill="${deep}"/><rect x="-72" y="-16" width="144" height="98" rx="10" fill="white" fill-opacity=".9"/><text x="0" y="28" text-anchor="middle" fill="${deep}" font-size="15" font-weight="700" letter-spacing="3">DAILY</text><text x="0" y="53" text-anchor="middle" fill="${accent}" font-size="10" letter-spacing="1">${label}</text>`;
    case 'attar':
      return `<g transform="rotate(-8)"><rect x="-62" y="-104" width="124" height="222" rx="24" fill="${accent}" stroke="${deep}" stroke-opacity=".25" stroke-width="3"/><rect x="-43" y="-154" width="86" height="55" rx="10" fill="#d9b777"/><rect x="-25" y="-188" width="50" height="38" rx="12" fill="${deep}"/><rect x="-46" y="-15" width="92" height="82" rx="10" fill="white" fill-opacity=".88"/><text x="0" y="17" text-anchor="middle" fill="${deep}" font-size="11" font-weight="700" letter-spacing="2">DAILY</text><text x="0" y="39" text-anchor="middle" fill="${accent}" font-size="8">ATTAR</text></g>`;
    case 'sprayset':
      return [-92, 0, 92].map((x, index) => `<g transform="translate(${x} ${index === 1 ? -18 : 12})"><rect x="-38" y="-95" width="76" height="196" rx="18" fill="${index === 1 ? deep : accent}" fill-opacity="${index === 2 ? '.72' : '1'}"/><rect x="-23" y="-135" width="46" height="43" rx="7" fill="#d9b777"/><rect x="-16" y="-160" width="54" height="27" rx="6" fill="${deep}"/><rect x="-27" y="-12" width="54" height="70" rx="8" fill="white" fill-opacity=".85"/><text x="0" y="18" text-anchor="middle" fill="${deep}" font-size="8" font-weight="700">DAILY</text></g>`).join('');
    case 'maskpack':
      return `<g transform="rotate(-6)"><rect x="-105" y="-150" width="210" height="300" rx="18" fill="white" stroke="${deep}" stroke-opacity=".2" stroke-width="3"/><path d="M-62 -82 Q0 -142 62 -82 Q91 -27 55 39 Q42 91 0 119 Q-42 91 -55 39 Q-91 -27 -62 -82 Z" fill="${light}" stroke="${accent}" stroke-opacity=".35" stroke-width="3"/><circle cx="-25" cy="-18" r="8" fill="${deep}" fill-opacity=".5"/><circle cx="25" cy="-18" r="8" fill="${deep}" fill-opacity=".5"/><path d="M-18 36 Q0 50 18 36" fill="none" stroke="${deep}" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/><text x="0" y="-112" text-anchor="middle" fill="${deep}" font-size="11" font-weight="700" letter-spacing="2">DAILY</text></g>`;
    case 'padjar':
    case 'pads':
      return `<ellipse cx="0" cy="110" rx="126" ry="25" fill="${deep}" fill-opacity=".12"/><rect x="-112" y="-50" width="224" height="162" rx="30" fill="url(#glass)" stroke="${deep}" stroke-opacity=".2" stroke-width="3"/><rect x="-122" y="-98" width="244" height="60" rx="18" fill="${deep}"/><ellipse cx="0" cy="-99" rx="92" ry="22" fill="${light}"/>${[-54, -18, 18, 54].map(x => `<ellipse cx="${x}" cy="-102" rx="24" ry="15" fill="white" stroke="${accent}" stroke-opacity=".25" stroke-width="2"/>`).join('')}<rect x="-72" y="10" width="144" height="64" rx="10" fill="white" fill-opacity=".88"/><text x="0" y="40" text-anchor="middle" fill="${deep}" font-size="12" font-weight="700" letter-spacing="2">DAILY</text><text x="0" y="58" text-anchor="middle" fill="${accent}" font-size="8">${label}</text>`;
    case 'brushes':
      return `<g transform="rotate(-10)">${[-104, -52, 0, 52, 104].map((x, index) => `<g transform="translate(${x} ${index % 2 ? 12 : -8})"><rect x="-12" y="-70" width="24" height="220" rx="12" fill="${index % 2 ? deep : accent}"/><rect x="-16" y="-89" width="32" height="42" rx="8" fill="#d9b777"/><path d="M-16 -89 Q-34 -142 0 -174 Q34 -142 16 -89 Z" fill="${index % 2 ? light : accent}"/></g>`).join('')}</g><rect x="-153" y="121" width="306" height="69" rx="24" fill="${deep}" fill-opacity=".9"/><text x="0" y="164" text-anchor="middle" fill="white" font-size="12" font-weight="700" letter-spacing="3">DAILY</text>`;
    case 'mirror':
      return `<circle cx="0" cy="-47" r="139" fill="${deep}"/><circle cx="0" cy="-47" r="122" fill="url(#mirror)"/><path d="M-80 -117 Q-20 -160 65 -113" fill="none" stroke="white" stroke-opacity=".6" stroke-width="10" stroke-linecap="round"/><rect x="-17" y="86" width="34" height="80" rx="12" fill="${deep}"/><ellipse cx="0" cy="169" rx="105" ry="24" fill="${deep}"/>`;
    case 'headband':
      return `<path d="M-142 62 Q-145 -161 0 -171 Q145 -161 142 62" fill="none" stroke="${deep}" stroke-width="42" stroke-linecap="round"/><path d="M-142 62 Q-145 -161 0 -171 Q145 -161 142 62" fill="none" stroke="${accent}" stroke-width="25" stroke-linecap="round"/><path d="M-128 28 Q0 -129 128 28" fill="none" stroke="white" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/>`;
    case 'sponges':
    case 'sponge':
      return `<g transform="rotate(-15)"><path d="M0 -156 C75 -156 105 -55 82 42 C62 127 17 165 -25 139 C-92 101 -105 21 -78 -70 C-60 -127 -34 -156 0 -156 Z" fill="${accent}"/><path d="M-38 -92 Q-7 -130 27 -94" fill="none" stroke="white" stroke-opacity=".45" stroke-width="9" stroke-linecap="round"/></g>${type === 'sponges' ? `<g transform="translate(105 72) rotate(24) scale(.72)"><path d="M0 -156 C75 -156 105 -55 82 42 C62 127 17 165 -25 139 C-92 101 -105 21 -78 -70 C-60 -127 -34 -156 0 -156 Z" fill="${light}" stroke="${deep}" stroke-opacity=".2" stroke-width="3"/></g>` : ''}`;
    case 'curler':
      return `<path d="M-113 94 Q-139 -71 -39 -139 Q61 -207 123 -104 Q169 -27 107 40" fill="none" stroke="${deep}" stroke-width="24" stroke-linecap="round"/><path d="M-113 94 Q-111 -36 -24 -89 Q58 -139 106 -77" fill="none" stroke="${accent}" stroke-width="18" stroke-linecap="round"/><rect x="-135" y="70" width="70" height="34" rx="14" fill="${deep}" transform="rotate(-26 -100 87)"/>`;
    case 'pouch':
      return `<g transform="rotate(-5)"><rect x="-164" y="-104" width="328" height="236" rx="35" fill="${accent}"/><path d="M-146 -74 H146 M-146 -40 H146 M-146 -6 H146 M-146 28 H146 M-146 62 H146" stroke="${deep}" stroke-opacity=".18" stroke-width="3"/><rect x="-150" y="-124" width="300" height="45" rx="17" fill="${deep}"/><path d="M-127 -102 H127" stroke="#d9b777" stroke-width="6" stroke-linecap="round"/><circle cx="127" cy="-102" r="11" fill="#d9b777"/><text x="0" y="86" text-anchor="middle" fill="white" font-size="13" font-weight="700" letter-spacing="3">DAILY</text></g>`;
    case 'tweezers':
      return `<g transform="rotate(24)"><path d="M-78 -154 Q-42 -76 0 148 Q42 -76 78 -154 Q31 -58 0 174 Q-31 -58 -78 -154 Z" fill="${deep}"/><path d="M-58 -130 Q-26 -41 0 148" fill="none" stroke="${accent}" stroke-opacity=".55" stroke-width="6"/><path d="M-24 -115 H24 M-17 -79 H17" stroke="white" stroke-opacity=".3" stroke-width="4"/></g>`;
    case 'roller':
      return `<g transform="rotate(-28)"><rect x="-34" y="-30" width="68" height="218" rx="30" fill="${deep}"/><circle cx="0" cy="-111" r="83" fill="${accent}" stroke="${deep}" stroke-opacity=".25" stroke-width="4"/><ellipse cx="-23" cy="-137" rx="25" ry="32" fill="white" fill-opacity=".23"/><rect x="-22" y="60" width="44" height="66" rx="10" fill="#d9b777"/></g>`;
    case 'guasha':
      return `<path d="M-123 -105 Q-41 -165 53 -129 Q127 -105 119 -34 Q113 19 67 25 Q37 29 46 69 Q59 125 8 151 Q-66 188 -123 112 Q-153 72 -128 25 Q-105 -18 -137 -57 Q-151 -82 -123 -105 Z" fill="${accent}" stroke="${deep}" stroke-opacity=".25" stroke-width="4"/><path d="M-99 -81 Q-26 -123 60 -96" fill="none" stroke="white" stroke-opacity=".38" stroke-width="8" stroke-linecap="round"/>`;
    case 'scrunchie':
      return `${[-62, 0, 62].map((x, index) => `<g transform="translate(${x} ${index === 1 ? -24 : 22})"><path d="M-62 -18 Q0 -85 62 -18 Q83 39 34 61 Q-21 86 -54 42 Q-76 12 -62 -18 Z" fill="${index === 1 ? accent : deep}"/><path d="M-37 -4 Q0 -43 37 -4" fill="none" stroke="white" stroke-opacity=".35" stroke-width="8" stroke-linecap="round"/></g>`).join('')}`;
    case 'puff':
      return `<ellipse cx="-58" cy="20" rx="101" ry="112" fill="${accent}"/><ellipse cx="70" cy="40" rx="101" ry="112" fill="${light}" stroke="${deep}" stroke-opacity=".18" stroke-width="3"/><path d="M-107 -24 Q-67 -76 -21 -50" fill="none" stroke="white" stroke-opacity=".4" stroke-width="9" stroke-linecap="round"/><rect x="-31" y="-58" width="62" height="30" rx="12" fill="${deep}"/>`;
    case 'comb':
      return `<g transform="rotate(12)"><rect x="-146" y="-90" width="292" height="44" rx="18" fill="${deep}"/>${Array.from({ length: 18 }, (_, index) => `<rect x="${-135 + index * 16}" y="-49" width="8" height="164" rx="4" fill="${index % 2 ? deep : accent}"/>`).join('')}<path d="M-125 -78 H125" stroke="white" stroke-opacity=".25" stroke-width="5"/></g>`;
    case 'case':
      return `<g transform="rotate(-8)"><rect x="-137" y="-103" width="274" height="225" rx="42" fill="${accent}" stroke="${deep}" stroke-opacity=".2" stroke-width="3"/><circle cx="0" cy="-4" r="91" fill="${light}" stroke="white" stroke-opacity=".45" stroke-width="4"/><path d="M-55 14 Q0 -65 55 14 M-42 37 Q0 -27 42 37" fill="none" stroke="${deep}" stroke-opacity=".25" stroke-width="5"/><rect x="-34" y="-134" width="68" height="32" rx="12" fill="${deep}"/></g>`;
    case 'scissors':
      return `<g transform="rotate(16)"><circle cx="-69" cy="103" r="53" fill="none" stroke="${deep}" stroke-width="18"/><circle cx="69" cy="103" r="53" fill="none" stroke="${accent}" stroke-width="18"/><path d="M-42 73 L99 -154 L112 -126 L-15 93 Z" fill="${deep}"/><path d="M42 73 L-99 -154 L-112 -126 L15 93 Z" fill="${accent}"/><circle cx="0" cy="60" r="17" fill="#d9b777"/></g>`;
    case 'trimmer':
      return `<g transform="rotate(-14)"><rect x="-43" y="-118" width="86" height="250" rx="28" fill="${deep}"/><rect x="-33" y="-157" width="66" height="52" rx="12" fill="${accent}"/><rect x="-47" y="-181" width="94" height="28" rx="8" fill="${accent}"/>${[-30, -15, 0, 15, 30].map(x => `<path d="M${x} -181 V-198" stroke="${deep}" stroke-width="5" stroke-linecap="round"/>`).join('')}<rect x="-28" y="-38" width="56" height="70" rx="10" fill="white" fill-opacity=".9"/><text x="0" y="2" text-anchor="middle" fill="${deep}" font-size="9" font-weight="700">DAILY</text><path d="M-16 56 H16" stroke="#d9b777" stroke-width="6"/></g>`;
    case 'razor':
      return `<g transform="rotate(-18)"><path d="M-150 25 Q-171 -4 -143 -29 L127 -29 Q157 -28 159 2 Q157 31 128 30 L-143 30 Q-169 28 -150 25 Z" fill="${deep}"/><rect x="-83" y="-58" width="166" height="34" rx="8" fill="${accent}"/><path d="M-69 -58 V-75 H69 V-58" fill="none" stroke="${deep}" stroke-width="8"/><rect x="-92" y="-3" width="184" height="12" rx="5" fill="white" fill-opacity=".75"/><text x="0" y="17" text-anchor="middle" fill="white" font-size="9" font-weight="700" letter-spacing="2">DAILY</text></g>`;
    case 'shavingbrush':
      return `<g transform="rotate(18)"><rect x="-25" y="-12" width="50" height="218" rx="22" fill="${deep}"/><rect x="-31" y="113" width="62" height="44" rx="15" fill="${accent}"/><path d="M-68 -20 Q-94 -101 0 -137 Q94 -101 68 -20 Q42 26 0 29 Q-42 26 -68 -20 Z" fill="${light}" stroke="${deep}" stroke-opacity=".2" stroke-width="3"/>${[-46, -23, 0, 23, 46].map(x => `<path d="M${x} -102 Q${x * 1.3} -55 ${x * .7} -18" fill="none" stroke="${accent}" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>`).join('')}<rect x="-32" y="46" width="64" height="55" rx="9" fill="#d9b777"/></g>`;
    case 'clipper':
      return `<g transform="rotate(-10)"><rect x="-58" y="-87" width="116" height="264" rx="38" fill="${deep}"/><rect x="-48" y="-133" width="96" height="58" rx="18" fill="${accent}"/><rect x="-65" y="-162" width="130" height="33" rx="8" fill="${accent}"/>${[-48, -32, -16, 0, 16, 32, 48].map(x => `<path d="M${x} -162 V-181" stroke="${deep}" stroke-width="5" stroke-linecap="round"/>`).join('')}<rect x="-35" y="-10" width="70" height="80" rx="12" fill="white" fill-opacity=".9"/><text x="0" y="17" text-anchor="middle" fill="${deep}" font-size="9" font-weight="700">DAILY</text><text x="0" y="38" text-anchor="middle" fill="${accent}" font-size="8">CORDLESS</text><circle cx="0" cy="105" r="19" fill="#d9b777"/><path d="M-7 105 H7 M0 98 V112" stroke="${deep}" stroke-width="3"/></g>`;
    case 'file':
      return `<g transform="rotate(-13)">${[-84, 0, 84].map((x, index) => `<g transform="translate(${x} ${index % 2 ? 12 : -10})"><path d="M-22 -148 H22 Q31 -148 31 -137 V119 Q31 150 0 162 Q-31 150 -31 119 V-137 Q-31 -148 -22 -148 Z" fill="${index === 1 ? accent : light}" stroke="${deep}" stroke-opacity=".25" stroke-width="3"/><path d="M-14 -111 H14 M-14 -91 H14 M-14 -71 H14 M-14 -51 H14" stroke="${deep}" stroke-opacity=".23" stroke-width="3"/></g>`).join('')}</g>`;
    case 'cleanser':
      return `<g transform="rotate(-18)"><ellipse cx="0" cy="0" rx="79" ry="157" fill="${deep}"/><ellipse cx="0" cy="-52" rx="69" ry="98" fill="${accent}"/>${Array.from({ length: 6 }, (_, row) => Array.from({ length: 4 }, (_, col) => `<circle cx="${-42 + col * 28}" cy="${-121 + row * 28}" r="7" fill="white" fill-opacity=".75"/>`).join('')).join('')}<rect x="-30" y="91" width="60" height="82" rx="25" fill="${deep}"/><circle cx="0" cy="131" r="14" fill="#d9b777"/></g>`;
    case 'massager':
      return `<g transform="rotate(17)"><rect x="-28" y="-15" width="56" height="212" rx="28" fill="${deep}"/><circle cx="0" cy="-91" r="91" fill="${accent}"/><circle cx="0" cy="-91" r="67" fill="${light}"/>${Array.from({ length: 12 }, (_, index) => { const angle = index * Math.PI / 6; return `<circle cx="${Math.cos(angle) * 48}" cy="${-91 + Math.sin(angle) * 48}" r="10" fill="${deep}" fill-opacity=".55"/>`; }).join('')}<path d="M-13 63 H13" stroke="#d9b777" stroke-width="7"/></g>`;
    case 'pins':
      return `<g transform="rotate(-8)">${[-88, -44, 0, 44, 88].map((x, index) => `<g transform="translate(${x} ${index % 2 ? 12 : -12}) rotate(${index * 5 - 10})"><path d="M0 -145 Q42 -84 0 130 Q-42 -84 0 -145 Z" fill="${index % 2 ? deep : accent}"/><path d="M-12 96 H12" stroke="#d9b777" stroke-width="12" stroke-linecap="round"/></g>`).join('')}</g>`;
    case 'clip':
      return `<g transform="rotate(-12)"><path d="M-123 100 Q-169 -25 -85 -119 Q-23 -193 45 -149 Q99 -113 80 -51 Q66 -6 22 -19 Q-21 -31 -26 -66 Q-31 -98 -2 -105" fill="none" stroke="${deep}" stroke-width="28" stroke-linecap="round"/><path d="M-116 92 Q-145 -11 -80 -95" fill="none" stroke="${accent}" stroke-width="13" stroke-linecap="round"/>${[-70, -24, 22, 68].map((x, index) => `<circle cx="${x}" cy="${-122 + Math.abs(index - 1.5) * 20}" r="18" fill="white" stroke="${light}" stroke-width="3"/>`).join('')}</g>`;
    case 'stencils':
      return `<g transform="rotate(-6)">${[-102, -51, 0, 51, 102].map((x, index) => `<g transform="translate(${x} ${index % 2 ? 15 : -15})"><rect x="-20" y="-125" width="40" height="250" rx="17" fill="${index % 2 ? accent : light}" stroke="${deep}" stroke-opacity=".18" stroke-width="2"/><path d="M-11 -65 Q0 -91 11 -65 Q15 -35 0 -22 Q-15 -35 -11 -65 Z" fill="${deep}" fill-opacity=".6"/></g>`).join('')}</g>`;
    default:
      return bottle();
  }
}

function createSvg(product) {
  const categoryPalettes = palettes[product.category];
  const palette = categoryPalettes[(product.id - 1) % categoryPalettes.length];
  const [background, backgroundDeep, accent, deep] = palette;
  const type = productType(product);
  const title = escapeXml(product.name.split(' - ')[0].slice(0, 42));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" role="img" aria-labelledby="title desc">
  <title id="title">${title}</title>
  <desc id="desc">Daily Mart ${escapeXml(categoryLabels[product.category])} product illustration</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${background}"/><stop offset="1" stop-color="${backgroundDeep}"/></linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="white" stop-opacity=".92"/><stop offset=".52" stop-color="${accent}" stop-opacity=".34"/><stop offset="1" stop-color="${accent}" stop-opacity=".7"/></linearGradient>
    <linearGradient id="mirror" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset=".45" stop-color="${backgroundDeep}"/><stop offset="1" stop-color="${accent}" stop-opacity=".55"/></linearGradient>
    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="20" stdDeviation="18" flood-color="${deep}" flood-opacity=".18"/></filter>
  </defs>
  <rect width="640" height="640" rx="36" fill="url(#bg)"/>
  <circle cx="88" cy="112" r="118" fill="white" fill-opacity=".25"/>
  <circle cx="574" cy="514" r="176" fill="${accent}" fill-opacity=".08"/>
  <path d="M494 83 Q548 48 584 91 Q545 137 494 83 Z" fill="white" fill-opacity=".28"/>
  <path d="M62 482 Q97 426 143 465 Q126 521 62 482 Z" fill="${accent}" fill-opacity=".1"/>
  <text x="42" y="54" fill="${deep}" font-family="Arial, sans-serif" font-size="20" font-weight="700" letter-spacing="4">DAILY MART</text>
  <text x="598" y="52" text-anchor="end" fill="${deep}" fill-opacity=".62" font-family="Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="2">${categoryLabels[product.category]}</text>
  <ellipse cx="320" cy="507" rx="145" ry="28" fill="${deep}" fill-opacity=".12"/>
  <g transform="translate(320 319)" filter="url(#shadow)">${art(type, accent, deep, background)}</g>
  <text x="320" y="566" text-anchor="middle" fill="${deep}" font-family="Arial, sans-serif" font-size="11" font-weight="700" letter-spacing="2.4">${escapeXml(labelText(type))}</text>
  <path d="M274 585 H366" stroke="${accent}" stroke-opacity=".38" stroke-width="2"/>
</svg>`;
}

await mkdir(outputDir, { recursive: true });
await Promise.all(products.map(product => writeFile(path.join(outputDir, path.basename(product.image)), createSvg(product), 'utf8')));
console.log(`Generated ${products.length} product illustrations in ${outputDir}`);

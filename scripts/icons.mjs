/*
 * サイトで使うアイコンを src/icons/ に書き出す。元は Phosphor Icons（MIT）。
 * 1つずつ別のファイルにし、ページで使う絵だけを読む。足すときは ICONS に1行足して `npm run icons`。
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const assets = join(root, 'node_modules', '@phosphor-icons', 'core', 'assets');
const out = join(root, 'src', 'icons', 'set');

/** 絵柄：線に淡い面を重ねた2色調 */
const ICONS = {
  Anchor: 'anchor', Baby: 'baby', BadgePercent: 'seal-percent', Banknote: 'money', BarChart3: 'chart-bar', Beer: 'beer-stein', Bike: 'moped',
  BookOpen: 'book-open', BookOpenCheck: 'book-open-text', Braces: 'brackets-curly', Briefcase: 'briefcase', BriefcaseBusiness: 'briefcase-metal',
  Building: 'building-office', Building2: 'buildings', Bus: 'bus', Calculator: 'calculator', Calendar: 'calendar-blank', CalendarClock: 'calendar-check',
  CalendarRange: 'calendar-dots', Car: 'car-profile', CarFront: 'car', Castle: 'castle-turret', ChartArea: 'chart-line', ChartNoAxesColumn: 'chart-bar',
  ChartPie: 'chart-pie-slice', Cigarette: 'cigarette', CigaretteOff: 'cigarette-slash', CircleHelp: 'question', CirclePause: 'pause-circle',
  ClipboardCheck: 'list-checks', ClipboardList: 'clipboard-text', Clock: 'clock', Cog: 'gear-six', Coins: 'coins', Compass: 'compass', CreditCard: 'credit-card',
  Download: 'download-simple', Droplets: 'drop', Factory: 'factory', Fence: 'wall', FileCheck2: 'certificate', FileCode: 'file-md', FileCsv: 'file-csv',
  FilePen: 'note-pencil', FileSearch: 'file-magnifying-glass', FileSignature: 'signature', FileSpreadsheet: 'notebook', FileText: 'file-text', FileXls: 'file-xls',
  Flame: 'fire', FolderOpen: 'folder-open', Fuel: 'gas-pump', Gift: 'gift', Globe: 'globe', GraduationCap: 'graduation-cap', Hammer: 'hammer',
  HandCoins: 'hand-coins', HandHeart: 'hand-heart', HandTap: 'hand-tap', HeartPulse: 'heartbeat', Home: 'house-line', Hourglass: 'hourglass-medium', House: 'house-line',
  Info: 'info', KeyRound: 'key', LandPlot: 'map-trifold', Landmark: 'bank', Laptop: 'laptop', Layers: 'stack', LayoutGrid: 'squares-four', LayoutList: 'list-dashes',
  LineChart: 'chart-line-up', Link2: 'link-simple', ListOrdered: 'list-numbers', Mailbox: 'mailbox', Map: 'map-trifold', MapPin: 'map-pin', MapPinned: 'map-pin-area',
  MessagesSquare: 'chats-circle', Mountain: 'mountains', Package: 'package', PauseCircle: 'pause-circle', Pickaxe: 'shovel', PiggyBank: 'piggy-bank', Plane: 'airplane-tilt',
  PlugZap: 'plugs-connected', Printer: 'printer', Rabbit: 'rabbit', Receipt: 'receipt', ReceiptText: 'invoice', RefreshCw: 'arrows-clockwise', Rocket: 'rocket-launch',
  RotateCcw: 'arrow-counter-clockwise', Sailboat: 'sailboat', Scale: 'scales', ScanLine: 'scan', ScrollText: 'scroll', Send: 'paper-plane-tilt', Share2: 'share-network',
  Shield: 'shield', ShieldCheck: 'shield-check', Ship: 'boat', ShoppingBag: 'shopping-bag', ShoppingCart: 'shopping-cart', Signature: 'signature', Signpost: 'signpost',
  SlidersHorizontal: 'sliders-horizontal', Smartphone: 'device-mobile', Snowflake: 'snowflake', Sofa: 'couch', Sprout: 'plant', Star: 'star', Store: 'storefront',
  Table: 'table', Table2: 'table', TicketsPlane: 'airplane-takeoff', TrafficCone: 'traffic-cone', TreePalm: 'tree-palm', Trees: 'tree-evergreen', TrendingDown: 'trend-down',
  TrendingUp: 'trend-up', Truck: 'truck', Umbrella: 'umbrella', Undo2: 'arrow-u-up-left', User: 'user', UserCheck: 'user-check', Users: 'users-three',
  Volleyball: 'golf', Wallet: 'wallet', Warehouse: 'warehouse', Waves: 'waves', Weight: 'barbell', Wind: 'wind', Zap: 'lightning',
  Basket: 'basket', Books: 'books', DoorOpen: 'door-open', FirstAid: 'first-aid-kit', Handshake: 'handshake', IdCard: 'identification-card', Percent: 'percent', Pill: 'pill',
  Stethoscope: 'stethoscope', Warning: 'warning', Wheelchair: 'wheelchair', Newspaper: 'newspaper', Timer: 'timer', Wrench: 'wrench',
};

/** 押す・開く・進むを表す小さな記号は、太い線だけ */
const GLYPHS = {
  ArrowLeft: 'arrow-left', ArrowRight: 'arrow-right', Check: 'check', ChevronDown: 'caret-down', ChevronRight: 'caret-right', ExternalLink: 'arrow-up-right',
  Menu: 'list', Search: 'magnifying-glass', X: 'x',
};

const read = (weight, name) => {
  const svg = readFileSync(join(assets, weight, `${name}-${weight}.svg`), 'utf8');
  const paths = [...svg.matchAll(/<path\b([^>]*?)\/?>/g)].map(([, attrs]) => ({ d: / d="([^"]+)"/.exec(attrs)[1], soft: /opacity="0?\.2"/.test(attrs) }));
  const pick = (soft) => paths.filter((p) => p.soft === soft).map((p) => p.d).join('');
  if (/<(circle|rect|line|poly)/.test(svg.replace('<rect width="256" height="256" fill="none"/>', ''))) throw new Error(`path 以外の図形: ${name}`);
  return [pick(false), pick(true)];
};

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const all = [...Object.entries(ICONS).map(([k, n]) => [k, n, 'duotone']), ...Object.entries(GLYPHS).map(([k, n]) => [k, n, 'bold'])];
for (const [key, name, weight] of all) {
  const [main, soft] = read(weight, name);
  writeFileSync(join(out, `${key}.ts`), `import { icon } from '../icon';\n\nexport const ${key} = /* @__PURE__ */ icon('${main}'${soft ? `, '${soft}'` : ''});\n`);
}
writeFileSync(
  join(out, '..', 'index.ts'),
  `/* scripts/icons.mjs が書き出す。手で直さない。元の絵：Phosphor Icons（MIT License, Copyright (c) 2020 Phosphor Icons） */
export type { IconType } from './icon';
${all.map(([key]) => `export { ${key} } from './set/${key}';`).join('\n')}
`,
);
console.log(`icons: ${all.length} 個を書き出しました`);

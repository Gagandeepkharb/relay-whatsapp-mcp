// WhatsApp chat themes that everyone in the chat sees ("Everyone" on WhatsApp's own theme screen). WhatsApp carries them
// as a message in the chat. A theme set for "You" only is not one: phones keep it to themselves, so Relay cannot set that.
// The names are WhatsApp's own; they are what its apps look up, so anything else would be ignored. The rules follow
// Baileys' reading of WhatsApp for Android (WhiskeySockets/Baileys#3340).
export const THEME_TYPE = 34; // ProtocolMessage.Type.CHAT_THEME_SETTING

export const THEMES_KEY = 'chat-themes'; // the owner's saved themes, in the store

export const COLORS = ['Default', 'WhatsApp-Green', 'Pearl-Indigo', 'Tyrian-Purple', 'Sunset-Orange', 'Merino-Teal', 'Royal-Blue', 'Dark-Cerulean',
  'Charcoal-Green', 'Persian-Plum', 'Dune-Mono', 'Default-Blue', 'Default-Mono', 'Sky-Blue', 'Brown', 'Cream', 'Emerald', 'Lemon', 'Lime', 'Pink',
  'Red', 'Sunrise-Orange', 'Warm-Yellow'];
// Phones only know these three as "<name>@Minimal".
const MINIMAL = ['Default-Blue', 'Default-Mono', 'Sky-Blue'];
const colorId = color => MINIMAL.includes(color) ? color + '@Minimal' : color;

// WhatsApp calls these wallpaper_<name>_001.
const STILL = ['agave_cactus_orange_stucco_wall', 'airplane_palm_tree', 'beach_palm_trees', 'beach_top_view_bileffahi', 'black_sand_beach_hawaii',
  'bloom', 'blue_gray', 'blue_stars_karol_g', 'burger_hotdog_floaties', 'buttes_in_monument_valley_arizona', 'charcoal_heart', 'chrome_cherry', 'chrome_metal',
  'clear_organic_resin_in_dark', 'clear_resin_sculpture', 'copper_blue', 'dark_iridescent_liquid', 'daytime_snow_covered_desert', 'disco_tomato', 'dusk',
  'fall_grand_teton_mountains_wyoming', 'fresh_rose', 'glossy_heart', 'glossy_star', 'green_meadow_on_hill', 'happy_new_year_2027', 'heart_and_bubble',
  'heart_necklace', 'hexagon_mercedes', 'icebergs_floating_over_sea_greenland', 'joshua_tree_moon', 'kauai_shore_hawaii', 'laser', 'late_night', 'leak', 'lilac',
  'looking_up_palm_trees', 'mesa_arch_utah', 'midnight_2027', 'migrating_bird_sun', 'moon_maple_tree', 'morning', 'muk', 'neon_dusk', 'night', 'orange', 'peach',
  'pink_ribbons_loveshackfancy', 'prism_cake', 'rhinestone_stickers', 'rock_joshua_tree_national_park', 'soft_grape', 'soft_lemon', 'space', 'star_shape_balloons',
  'sunrise_yosemite_national_park', 'sunset', 'sunset_icebergs_greenland', 'sunset_snowy_mountain_ridge_alaska', 'vermilion_cliffs_national_monument', 'violet',
  'winding_road_utah'];
const MOVING = { moving_gradient: 'gradient', moving_iridescent: 'iridescent', moving_aurora: 'aurora', moving_lava_lamp: 'lavaLamp' };
export const PICTURES = [...STILL, ...Object.keys(MOVING)];

// WhatsApp's own solid backgrounds: [light mode, dark mode].
export const BACKGROUNDS = {
  'Soft teal': ['#C7E9EB', '#2E7B80'], 'Soft mint': ['#CCEBDC', '#587D6B'], 'Sage': ['#AED8C7', '#39765D'], 'Pale teal': ['#A9DBD8', '#30726E'],
  'Sky cyan': ['#68D5D9', '#0F6E72'], 'Muted cyan': ['#6EC3D4', '#297A8B'], 'Emerald': ['#7ACBA5', '#2E7553'], 'Soft green': ['#73C780', '#327C3D'],
  'Olive': ['#D0DEB1', '#657C34'], 'Pale olive': ['#DEE0B4', '#767932'], 'Warm tan': ['#E6DFA8', '#686543'], 'Pale yellow': ['#F7E9A8', '#846F0C'],
  'Yellow green': ['#E6E365', '#817E00'], 'Peach': ['#FFD1A4', '#A54733'], 'Blush': ['#F2DAD5', '#933F2E'], 'Rose blush': ['#F2D5E1', '#9D315E'],
  'Lavender': ['#D7D3EB', '#5F4FAF'], 'Periwinkle': ['#CBDAEC', '#3F70AC'], 'Orchid': ['#E5C0EB', '#8F329E'], 'Baby pink': ['#FBCAD2', '#6E2A38'],
  'Coral': ['#FFA7A8', '#63202B'], 'Salmon': ['#FF8A8C', '#4D0808'], 'Warm red': ['#F56056', '#5A1916'], 'Rose red': ['#FF5978', '#570F1D'],
  'Terracotta': ['#DC6E4F', '#571800'], 'Dark plum': ['#48324D', '#36263A'], 'Grey brown': ['#74676A', '#2A2627'], 'Steel blue': ['#7E90A3', '#2C3136'],
  'Indigo': ['#7A77D9', '#2C2A63'], 'Royal blue': ['#2B5AA6', '#122747'], 'Sky blue': ['#219ED9', '#00405E'], 'Deep teal': ['#2293A4', '#003C40'],
  'Blue gray': ['#55626F', '#1E262F'], 'Light gray': ['#C0C1C4', '#4E4B4B'], 'Silver': ['#D9DADE', '#6D6D6E'], 'Charcoal': ['#243640', '#1B262D'],
};

const words = value => String(value).toLowerCase().replace(/^wallpaper_|_\d{3}$/g, '').split(/[^a-z0-9]+/).filter(Boolean);
export const label = value => { const s = words(value).join(' '); return s && s[0].toUpperCase() + s.slice(1); };

// An exact name, or words that fit only one of them ("joshua tree moon", "royal blue").
function pick(list, wanted, what) {
  const w = words(wanted), exact = list.find(x => words(x).join() === w.join());
  if (exact) return exact;
  const found = w.length ? list.filter(x => w.every(p => words(x).includes(p))) : [];
  if (found.length === 1) return found[0];
  throw new Error((found.length ? 'More than one ' + what + ' fits "' + wanted + '": ' + found.map(label).join(', ') : 'WhatsApp has no ' + what + ' called "' + wanted + '". Choose from: ' + list.map(label).join(', ')) + '.');
}

// Whether the call changes something; with only a chat it lists the choices.
// A theme "just for me" stays in Relay, which draws only the bubble and background colors, so it has nothing else.
export function chooseOwnTheme(a, { current, mine, saved = [] } = {}) {
  if (a.reset) return null;
  if (a.picture || a.photo || typeof a.pattern === 'boolean') throw new Error('A theme just for you can have a bubble color and a background color. Pictures, photos and the pattern only show in WhatsApp, for everyone.');
  const from = a.theme && findSaved(saved, a.theme);
  if (from?.theme.picture && !a.background) throw new Error('That saved theme has a WhatsApp picture, which Relay can\'t show just for you. Give a background color with it.');
  const { color, background } = chooseTheme(a, { current: mine || current, saved });
  return { ...(color && color !== 'other' ? { color } : {}), ...(background ? { background } : {}) };
}
export const changesTheme = a => Boolean(a?.reset || a?.color || a?.picture || a?.background || a?.photo || a?.theme || typeof a?.pattern === 'boolean');

const HEX = /^#?([0-9a-f]{6})$/i;
function pickBackground(wanted) {
  const hex = String(wanted).trim().match(HEX);
  if (hex) return { light: '#' + hex[1].toUpperCase(), dark: '#' + hex[1].toUpperCase() };
  const [light, dark] = BACKGROUNDS[pick(Object.keys(BACKGROUNDS), wanted, 'background color')];
  return { light, dark };
}

// A theme is { color, and one wallpaper }. The wallpaper is a picture, a photo, a background with or without the pattern, or
// just the pattern on WhatsApp's plain background. `color: 'other'`, `photo: true` and `other: true` stand for what someone else set
// and Relay can't name. They are never sent: WhatsApp keeps whatever a theme message leaves out.
const WALLPAPER = ['picture', 'photo', 'other', 'background', 'pattern'];
const hasWallpaper = theme => WALLPAPER.some(k => theme?.[k] !== undefined);
// `change` on top of `base`: a new wallpaper replaces the old one whole.
function overlay(base, change) {
  const from = base && !base.reset ? base : {}, drop = hasWallpaper(change), out = {};
  for (const k of ['color', ...WALLPAPER]) if (from[k] !== undefined && !(drop && k !== 'color')) out[k] = from[k];
  return { ...out, ...change };
}

// The theme a call asks for. Anything left out stays as it is in the chat now, so "make the background teal" keeps the
// bubble color. `saved` is the owner's own list; a saved theme can be changed in the same call.
export function chooseTheme(a, { current, saved = [] } = {}) {
  const parts = a.color || a.picture || a.background || a.photo || typeof a.pattern === 'boolean';
  if (a.reset && (parts || a.theme)) throw new Error('Use reset on its own.');
  if (a.reset) return { reset: true };
  if ([a.picture, a.background, a.photo].filter(Boolean).length > 1) throw new Error('Choose one wallpaper: a picture, a background color or a photo, not both.');
  let theme = overlay(current, {});
  if (a.theme) {
    const found = findSaved(saved, a.theme);
    if (!found) throw new Error('No saved theme is called "' + a.theme + '". ' + (saved.length ? 'Saved: ' + saved.map(s => s.name).join(', ') + '.' : 'None are saved yet; save one with saved_themes.'));
    theme = overlay(theme, found.theme);
  }
  if (a.color) theme.color = pick(COLORS, a.color, 'theme color');
  if (a.picture) theme = overlay(theme, { picture: pick(PICTURES, a.picture, 'theme picture') });
  else if (a.photo) theme = overlay(theme, { photo: a.photo });
  else if (a.background) {
    const plain = words(a.background).join() === 'plain';
    theme = overlay(theme, { ...(plain ? {} : { background: pickBackground(a.background) }), pattern: a.pattern ?? theme.pattern ?? plain });
  } else if (a.pattern !== undefined && !theme.picture && !theme.photo && !theme.other) theme.pattern = a.pattern;
  if (theme.pattern === undefined && (a.pattern || (a.pattern === false && !a.picture && !a.photo))) throw new Error('A picture or photo has no pattern. Use the pattern with a plain or colored background.');
  return theme;
}

const sameName = (a, b) => a.normalize('NFKC').toLowerCase() === b.normalize('NFKC').toLowerCase();
export const cleanName = value => String(value ?? '').replace(/[\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/[\p{Cc}\u2028\u2029\s]+/gu, ' ').trim();
export const findSaved = (saved, name) => saved.find(s => sameName(s.name, cleanName(name)));

const backgroundName = b => Object.keys(BACKGROUNDS).find(n => BACKGROUNDS[n][0] === b.light && BACKGROUNDS[n][1] === b.dark);
// Everything that is sent, in words: the Send card shows this, and a send stops if it no longer matches.
export function describeTheme(theme) {
  if (theme.reset) return 'Back to the default theme';
  const b = theme.background, color = theme.color && theme.color !== 'other' ? label(theme.color) + ' bubbles' : 'bubble color stays as it is';
  const wallpaper = theme.picture ? label(theme.picture) + ' picture' : theme.photo === true ? 'the photo stays as it is' : theme.photo ? 'your own photo'
    : theme.other || theme.pattern === undefined ? 'wallpaper stays as it is'
    : (b ? (backgroundName(b) || 'Custom') + ' background (' + b.light + (b.dark === b.light ? '' : ', in dark mode ' + b.dark) + ')' : 'plain background') + (theme.pattern ? ' with WhatsApp\'s pattern' : ', no pattern');
  return color + ', ' + wallpaper;
}
// A photo stays on WhatsApp's servers for a while only, and what Relay can't name can't be sent again.
export const savable = theme => !theme.photo && !theme.other && theme.color !== 'other';

const argb = hex => 0xff000000 + parseInt(hex.slice(1), 16);
const unargb = n => Number.isInteger(n) ? '#' + (n & 0xffffff).toString(16).padStart(6, '0').toUpperCase() : undefined;
function wallpaperOf(theme, image) {
  if (MOVING[theme.picture]) return { animatedWallpaper: { animatedWallpaperId: MOVING[theme.picture] } };
  if (theme.picture) return { stockImage: { stockImageId: 'wallpaper_' + theme.picture + '_001' } };
  if (theme.photo && theme.photo !== true) { if (!image) throw new Error('The photo was not uploaded'); return { customImage: image }; }
  if (theme.background) return { solidColor: { backgroundLightArgb: argb(theme.background.light), backgroundDarkArgb: argb(theme.background.dark), isDoodleEnabled: Boolean(theme.pattern) } };
  return theme.pattern === undefined ? {} : { defaultWallpaper: { isDoodleEnabled: theme.pattern } };
}
// `image` is the uploaded photo: { directPath, mediaKey, fileEncSha256, fileSha256 }.
export function themeMessage(theme, { at = Date.now(), image } = {}) {
  const color = theme.color && theme.color !== 'other' ? { colorSchemeId: colorId(theme.color) } : {};
  return { protocolMessage: { type: THEME_TYPE, chatThemeSetting: { settingTimestampMs: at, ...(theme.reset ? { clearTheme: true } : { ...color, ...wallpaperOf(theme, image) }) } } };
}

// Another person's app wrote this, so only names on WhatsApp's own lists are kept: anything else would be their text in front
// of the AI.
function readColor(id) {
  const [, base, look = ''] = String(id).match(/^([A-Za-z-]{1,40})((?:@Tonal)?(?:@Minimal)?)$/) || [];
  if (!COLORS.includes(base)) return 'other';
  return look === '@Minimal' && MINIMAL.includes(base) ? base : base + look;
}
function readWallpaper(s) {
  const solid = s.solidColor, light = unargb(solid?.backgroundLightArgb), dark = unargb(solid?.backgroundDarkArgb), pattern = w => ({ pattern: w.isDoodleEnabled !== false });
  if (s.defaultWallpaper) return pattern(s.defaultWallpaper);
  if (light && dark) return { background: { light, dark }, ...pattern(solid) };
  if (s.customImage) return { photo: true };
  const picture = s.stockImage ? STILL.find(p => 'wallpaper_' + p + '_001' === s.stockImage.stockImageId) : s.animatedWallpaper && Object.keys(MOVING).find(k => MOVING[k] === s.animatedWallpaper.animatedWallpaperId);
  return picture ? { picture } : solid || s.stockImage || s.animatedWallpaper ? { other: true } : {};
}
// The chat's theme after a theme message, or null when phones would ignore the message: it has no time, it is dated over
// five minutes ahead, it is older than the last change, or it changes nothing. A reset stays as a record, so an
// older message that arrives late can't bring a theme back.
export function applyTheme(old, setting, fromMe, now = Date.now()) {
  const at = Number(setting?.settingTimestampMs) || 0;
  if (!at || at > now + 5 * 60 * 1000 || at < (old?.at || 0)) return null;
  const by = fromMe ? 'you' : 'contact';
  if (setting.clearTheme) return { reset: true, at, by };
  const change = { ...(setting.colorSchemeId ? { color: readColor(setting.colorSchemeId) } : {}), ...readWallpaper(setting) };
  return Object.keys(change).length ? { ...overlay(old, change), at, by } : null;
}

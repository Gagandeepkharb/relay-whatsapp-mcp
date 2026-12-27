// WhatsApp chat themes that everyone in the chat sees ("Everyone" on WhatsApp's own theme screen). WhatsApp carries them
// as a message in the chat. A theme set for "You" only stays inside each app, so a linked device cannot set that one.
// The names are WhatsApp's own; they are what its apps look up, so anything else would be ignored.
export const THEME_TYPE = 34; // ProtocolMessage.Type.CHAT_THEME_SETTING

export const THEMES_KEY = 'chat-themes'; // the owner's saved themes, in the store

export const COLORS = ['Default', 'WhatsApp-Green', 'Pearl-Indigo', 'Tyrian-Purple', 'Sunset-Orange', 'Merino-Teal', 'Royal-Blue', 'Dark-Cerulean',
  'Charcoal-Green', 'Persian-Plum', 'Dune-Mono', 'Default-Blue', 'Default-Mono', 'Sky-Blue', 'Brown', 'Cream', 'Emerald', 'Lemon', 'Lime', 'Pink',
  'Red', 'Sunrise-Orange', 'Warm-Yellow'];

// WhatsApp calls these wallpaper_<name>_001.
export const PICTURES = ['agave_cactus_orange_stucco_wall', 'airplane_palm_tree', 'beach_palm_trees', 'beach_top_view_bileffahi', 'black_sand_beach_hawaii',
  'bloom', 'blue_gray', 'blue_stars_karol_g', 'burger_hotdog_floaties', 'buttes_in_monument_valley_arizona', 'charcoal_heart', 'chrome_cherry', 'chrome_metal',
  'clear_organic_resin_in_dark', 'clear_resin_sculpture', 'copper_blue', 'dark_iridescent_liquid', 'daytime_snow_covered_desert', 'disco_tomato', 'dusk',
  'fall_grand_teton_mountains_wyoming', 'fresh_rose', 'glossy_heart', 'glossy_star', 'green_meadow_on_hill', 'happy_new_year_2027', 'heart_and_bubble',
  'heart_necklace', 'hexagon_mercedes', 'icebergs_floating_over_sea_greenland', 'joshua_tree_moon', 'kauai_shore_hawaii', 'laser', 'late_night', 'leak', 'lilac',
  'looking_up_palm_trees', 'mesa_arch_utah', 'midnight_2027', 'migrating_bird_sun', 'moon_maple_tree', 'morning', 'muk', 'neon_dusk', 'night', 'orange', 'peach',
  'pink_ribbons_loveshackfancy', 'prism_cake', 'rhinestone_stickers', 'rock_joshua_tree_national_park', 'soft_grape', 'soft_lemon', 'space', 'star_shape_balloons',
  'sunrise_yosemite_national_park', 'sunset', 'sunset_icebergs_greenland', 'sunset_snowy_mountain_ridge_alaska', 'vermilion_cliffs_national_monument', 'violet',
  'winding_road_utah'];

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
export const changesTheme = a => Boolean(a?.reset || a?.color || a?.picture || a?.background || a?.theme || typeof a?.pattern === 'boolean');

const HEX = /^#?([0-9a-f]{6})$/i;
function pickBackground(wanted) {
  const hex = String(wanted).trim().match(HEX);
  if (hex) return { light: '#' + hex[1].toUpperCase(), dark: '#' + hex[1].toUpperCase() };
  const [light, dark] = BACKGROUNDS[pick(Object.keys(BACKGROUNDS), wanted, 'background color')];
  return { light, dark };
}

// The whole theme a call asks for. Anything left out stays as it is in the chat now, so "make the background teal" keeps
// the bubble color. `saved` is the owner's own list of themes.
export function chooseTheme(a, { current, saved = [] } = {}) {
  const parts = a.color || a.picture || a.background || typeof a.pattern === 'boolean';
  if (a.reset && (parts || a.theme)) throw new Error('Use reset on its own.');
  if (a.reset) return { reset: true };
  if (a.theme) {
    if (parts) throw new Error('Use a saved theme on its own, or give a color, background or picture instead.');
    const found = findSaved(saved, a.theme);
    if (!found) throw new Error('No saved theme is called "' + a.theme + '". ' + (saved.length ? 'Saved: ' + saved.map(s => s.name).join(', ') + '.' : 'None are saved yet; save one with saved_themes.'));
    return found.theme;
  }
  if (a.picture && a.background) throw new Error('Choose a picture or a background color, not both.');
  const now = current && !current.reset ? current : {}, theme = { color: a.color ? pick(COLORS, a.color, 'theme color') : now.color || 'Default' };
  // Someone's own photo, or something newer than Relay's lists: it can't be sent again, so never drop it without being asked.
  if (now.unknown?.includes('wallpaper') && !a.picture && !a.background) throw new Error('This chat has a wallpaper Relay cannot send again (someone\'s own photo, or a new one). Give a background or picture as well, which replaces it for everyone.');
  if (now.unknown?.includes('color') && !a.color) throw new Error('This chat has a bubble color Relay does not know. Give a color as well, which replaces it for everyone.');
  const plain = a.background && words(a.background).join() === 'plain';
  if (a.picture) theme.picture = pick(PICTURES, a.picture, 'theme picture');
  else if (a.background) { if (!plain) theme.background = pickBackground(a.background); }
  else if (now.picture) theme.picture = now.picture;
  else if (now.background) theme.background = now.background;
  if (theme.picture) { if (a.pattern) throw new Error('A picture has no pattern. Use the pattern with a plain or colored background.'); }
  else theme.pattern = a.pattern ?? now.pattern ?? !theme.background;
  return theme;
}

const sameName = (a, b) => a.normalize('NFKC').toLowerCase() === b.normalize('NFKC').toLowerCase();
export const cleanName = value => String(value ?? '').replace(/[\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/[\p{Cc}\u2028\u2029\s]+/gu, ' ').trim();
export const findSaved = (saved, name) => saved.find(s => sameName(s.name, cleanName(name)));

const backgroundName = b => Object.keys(BACKGROUNDS).find(n => BACKGROUNDS[n][0] === b.light && BACKGROUNDS[n][1] === b.dark);
// Everything that is sent, in words: the Send card shows this, and a send stops if it no longer matches.
export function describeTheme(theme) {
  if (theme.reset) return 'Back to the default theme';
  const b = theme.background, wallpaper = theme.picture ? label(theme.picture) + ' picture'
    : (b ? (backgroundName(b) || 'Custom') + ' background (' + b.light + (b.dark === b.light ? '' : ', in dark mode ' + b.dark) + ')' : 'plain background') + (theme.pattern ? ' with WhatsApp\'s pattern' : ', no pattern');
  return label(theme.color) + ' bubbles, ' + wallpaper;
}

const argb = (hex, alpha = 255) => alpha * 0x1000000 + parseInt(hex.slice(1), 16);
const unargb = n => Number.isInteger(n) && n >>> 24 === 255 ? '#' + (n & 0xffffff).toString(16).padStart(6, '0').toUpperCase() : undefined;
function wallpaperOf(theme) {
  if (theme.picture) return { stockImage: { stockImageId: 'wallpaper_' + theme.picture + '_001' } };
  if (!theme.background) return { defaultWallpaper: { isDoodleEnabled: Boolean(theme.pattern) } };
  return { solidColor: { backgroundLightArgb: argb(theme.background.light), backgroundDarkArgb: argb(theme.background.dark), isDoodleEnabled: Boolean(theme.pattern),
    ...(theme.pattern ? { doodleLightArgb: argb('#000000', 31), doodleDarkArgb: argb('#FFFFFF', 26) } : {}) } };
}
export function themeMessage(theme, now = Date.now()) {
  return { protocolMessage: { type: THEME_TYPE, chatThemeSetting: { settingTimestampMs: now, ...(theme.reset ? { clearTheme: true } : { colorSchemeId: theme.color, ...wallpaperOf(theme) }) } } };
}

// A theme setting from WhatsApp, as Relay keeps it with the chat. Another person's app wrote it, so only names on WhatsApp's
// own lists are kept: anything else would be their text in front of the AI. What Relay can't name is marked in `unknown`.
// `reset` stays as a record, so an older message that arrives late can't bring a theme back. A time in the future counts
// as now; otherwise one wrong clock would block every later change.
export function readTheme(setting, fromMe, { now = Date.now(), sentAt = 0 } = {}) {
  const at = Math.min(Number(setting?.settingTimestampMs) || sentAt || 0, now), by = fromMe ? 'you' : 'contact';
  if (!setting || setting.clearTheme) return { reset: true, at, by };
  const color = setting.colorSchemeId ? COLORS.find(c => c === String(setting.colorSchemeId).replace(/@(Tonal|Minimal)$/, '')) : 'Default';
  const stock = setting.stockImage?.stockImageId, picture = stock && PICTURES.find(p => 'wallpaper_' + p + '_001' === stock), solid = setting.solidColor;
  const light = unargb(solid?.backgroundLightArgb), dark = unargb(solid?.backgroundDarkArgb), one = light || dark;
  const other = !picture && (stock || setting.customImage || setting.animatedWallpaper || (solid && !one)), unknown = [!color && 'color', other && 'wallpaper'].filter(Boolean);
  return { ...(color ? { color } : {}), ...(picture ? { picture } : one ? { background: { light: light || one, dark: dark || one } } : {}),
    ...(unknown.length ? { unknown } : {}), ...(picture || other ? {} : { pattern: Boolean((solid || setting.defaultWallpaper)?.isDoodleEnabled) }), at, by };
}

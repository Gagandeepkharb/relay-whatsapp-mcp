// WhatsApp chat themes that everyone in the chat sees ("Everyone" on WhatsApp's own theme screen). WhatsApp carries them
// as a message in the chat. A theme set for "You" only stays inside each app, so a linked device cannot set that one.
// The names are WhatsApp's own; they are what its apps look up, so anything else would be ignored.
export const THEME_TYPE = 34; // ProtocolMessage.Type.CHAT_THEME_SETTING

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
export const changesTheme = a => Boolean(a?.reset || a?.color || a?.picture);

export function chooseTheme({ color, picture, reset }) {
  if (reset && (color || picture)) throw new Error('Use reset on its own, or choose a color and picture.');
  if (reset) return { reset: true };
  return { color: color ? pick(COLORS, color, 'theme color') : 'Default', ...(picture ? { picture: pick(PICTURES, picture, 'theme picture') } : {}) };
}

export function describeTheme(theme) {
  return theme.reset ? 'Back to the default theme' : label(theme.color) + ' color, ' + (theme.picture ? label(theme.picture) + ' picture' : 'plain wallpaper');
}

export function themeMessage(theme, now = Date.now()) {
  return { protocolMessage: { type: THEME_TYPE, chatThemeSetting: { settingTimestampMs: now, ...(theme.reset ? { clearTheme: true }
    : { colorSchemeId: theme.color, ...(theme.picture ? { stockImage: { stockImageId: 'wallpaper_' + theme.picture + '_001' } } : { defaultWallpaper: { isDoodleEnabled: true } }) }) } } };
}

// A theme setting from WhatsApp, as Relay keeps it with the chat. Another person's app wrote it, so names are only kept
// when they look like names. `reset` stays as a record, so an older message that arrives late can't bring a theme back.
export function readTheme(setting, fromMe) {
  const name = v => typeof v === 'string' && /^[\w@-]{1,80}$/.test(v) ? v : undefined;
  const at = Number(setting?.settingTimestampMs) || 0, by = fromMe ? 'you' : 'contact';
  if (!setting || setting.clearTheme) return { reset: true, at, by };
  const picture = name(setting.stockImage?.stockImageId)?.replace(/^wallpaper_|_\d{3}$/g, '');
  return { color: name(setting.colorSchemeId) || 'Default', ...(picture ? { picture } : {}), ...(setting.customImage ? { ownPhoto: true } : {}), at, by };
}

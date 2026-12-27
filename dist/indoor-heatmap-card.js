/*
 * indoor-heatmap-card: a weather-map style temperature map of your home, for Home Assistant.
 * No dependency, no build step. See README.md.
 *
 * Units: rooms are in metres (x, y, w, h). Sensor positions are relative to their
 * room (0 to 1), so they follow the room when it is moved or resized.
 */

// From cold to hot, evenly spread over the scale.
const PALETTES = {
  weather: ["#b08cd8", "#7e8ce6", "#54a0ec", "#54cae4", "#52cea8", "#76cc60", "#c2de50", "#fada46", "#f8a43a", "#ee7048", "#e6648a"],
  classic: ["#5aa0f0", "#6cd0c0", "#a8d860", "#f8d848", "#f09040", "#e86050"],
  colorblind: ["#5b8fd6", "#8db7e6", "#c3dcf0", "#f2ecd8", "#f6cf82", "#e8a24a", "#d07c34"],
};

const GRID = 0.1; // field resolution, in metres
const SNAP = 0.25; // editor grid when away from other rooms, in metres
const MAGNET = 0.35; // distance at which an edge snaps to another room, in metres
const MIN_ROOM = 1;
const AUTO_SPAN = 10; // widest automatic scale, in °C
const DARK_INK = "#14202a";
const LIGHT_INK = "#ffffff";

const plural = (count) => (count > 1 ? "s" : "");

const TEXTS = {
  en: {
    card_name: "Indoor Heatmap",
    card_description: "Weather-map style view of your home's temperatures, room by room",
    default_title: "Home temperatures",
    labelled: (name, value) => `${name}: ${value}`,
    unavailable: "unavailable",
    heating: "heating",
    cooling: "cooling",
    idle: "idle",
    valve_waiting: "valve open, heat source idle",
    no_floor: "No floor",
    empty: "No temperature sensor is assigned to an area. Assign your sensors to areas in Settings → Devices & services, or edit this card to draw your floor plan.",
    note_no_data: "No sensor on this floor is reporting a value.",
    note_heating: (n) => `White halo: ${n > 1 ? `${n} radiators` : "radiator"} heating.`,
    note_cooling: (n) => `Blue icon: ${n > 1 ? `${n} units` : "unit"} cooling.`,
    note_waiting: (n) => `Orange icon: ${n > 1 ? `${n} valves` : "valve"} open, but the heat source is idle.`,
    note_auto: "Automatic scale: colours follow the current temperatures.",
    note_estimated: "≈: room without a reading, estimated from nearby sensors.",
    note_offline: (n) => `${n} sensor${plural(n)} unavailable (crossed-out thermometer).`,
    note_draft: "Draft layout: edit the card to place your rooms.",
    error_rooms: "“rooms” must be a list of rooms",
    error_room: (name) => `Room “${name}”: x, y, w and h must be numbers, w and h above 0`,
    error_scale: "“min” must be lower than “max”",
    error_palette: "“palette” must be weather, classic, colorblind, or a list of at least 2 colours such as \"#3366cc\"",
    title: "Title",
    scale_min: "Scale minimum",
    scale_max: "Scale maximum",
    auto_scale: "Automatic scale (follows the current temperatures)",
    walls: "Account for walls (each room or zone keeps its own temperature)",
    shown_floor: "Floor shown",
    heat_source: "Boiler or heat source",
    other_entities: "Other entities (on = heating)",
    none: "None",
    add_room: "Add a room",
    plan_help: "Drag a room to move it. Select it to resize it from its four corners. Edges snap to other rooms (pink line). You can also drag the orange dots (temperature sensors), red squares (radiators) and black circle (heat source). One square = 1 m.",
    appearance: "Appearance",
    language: "Language",
    language_auto: "Same as Home Assistant",
    palette: "Colours",
    palette_weather: "Weather map",
    palette_classic: "Blue to red",
    palette_colorblind: "Colour-blind friendly",
    palette_custom: "Custom",
    palette_color: (n) => `Colour ${n}`,
    color_add: "Add a colour",
    color_remove: "Remove the last one",
    decimals: "Decimals",
    show_names: "Room names",
    show_temperatures: "Room temperatures",
    show_sensors: "Temperature sensors",
    show_radiators: "Radiators",
    show_isotherms: "Isotherm lines",
    show_scale: "Colour scale",
    show_notes: "Notes under the map",
    first_room: "Add a room to start the floor plan.",
    unnamed_room: "Unnamed room",
    new_room: "New room",
    name: "Name",
    floor: "Floor",
    area: "Home Assistant area",
    room_x: "Left (m)",
    room_y: "Top (m)",
    room_w: "Width (m)",
    room_h: "Depth (m)",
    zone: "Zone without walls",
    zone_help: "Give adjoining rooms the same zone name to ignore the walls between them.",
    zone_with: (names) => `Continuous gradient with: ${names}.`,
    zone_alone: "No adjoining room in this zone: this room stays on its own.",
    no_sensor: "No temperature sensor here: the temperature will be estimated from other rooms.",
    radiator: "radiator or thermostat",
    use_measure: "Use its temperature reading",
    attach: "Add a sensor or a radiator",
    choose: "Choose…",
    remove_room: "Delete this room",
  },
  fr: {
    card_name: "Heatmap de la maison",
    card_description: "Les températures de la maison, pièce par pièce, façon carte météo",
    default_title: "Températures de la maison",
    labelled: (name, value) => `${name} : ${value}`,
    unavailable: "indisponible",
    heating: "en chauffe",
    cooling: "en refroidissement",
    idle: "au repos",
    valve_waiting: "vanne ouverte, chaudière au repos",
    no_floor: "Sans étage",
    empty: "Aucun capteur de température n'est rattaché à une pièce. Attribuez une pièce à vos capteurs dans Paramètres → Appareils et services, ou modifiez cette carte pour dessiner le plan.",
    note_no_data: "Aucun capteur de cet étage ne renvoie de mesure.",
    note_heating: (n) => `Halo blanc : ${n > 1 ? `${n} radiateurs` : "radiateur"} en chauffe.`,
    note_cooling: (n) => `Icône bleue : ${n > 1 ? `${n} appareils` : "appareil"} en refroidissement.`,
    note_waiting: (n) => `Icône orange : ${n > 1 ? `${n} vannes ouvertes` : "vanne ouverte"}, mais chaudière au repos.`,
    note_auto: "Échelle automatique : les couleurs s'adaptent aux températures du moment.",
    note_estimated: "≈ : pièce sans mesure, valeur estimée d'après les capteurs voisins.",
    note_offline: (n) => `${n} capteur${plural(n)} indisponible${plural(n)} (thermomètre barré).`,
    note_draft: "Plan provisoire : modifiez la carte pour placer vos pièces.",
    error_rooms: "« rooms » doit être une liste de pièces",
    error_room: (name) => `Pièce « ${name} » : x, y, w et h doivent être des nombres, w et h supérieurs à 0`,
    error_scale: "« min » doit être inférieur à « max »",
    error_palette: "« palette » doit être weather, classic, colorblind ou une liste d'au moins 2 couleurs comme \"#3366cc\"",
    title: "Titre",
    scale_min: "Bas de l'échelle",
    scale_max: "Haut de l'échelle",
    auto_scale: "Échelle automatique (suit les températures du moment)",
    walls: "Tenir compte des murs (chaque pièce ou zone garde sa propre température)",
    shown_floor: "Étage affiché",
    heat_source: "Chaudière ou source de chaleur",
    other_entities: "Autres entités (activé = en chauffe)",
    none: "Aucune",
    add_room: "Ajouter une pièce",
    plan_help: "Glissez une pièce pour la déplacer. Sélectionnez-la pour la redimensionner par ses quatre coins. Les bords s'accrochent à ceux des autres pièces (trait rose). Glissez aussi les points orange (sondes), les carrés rouges (radiateurs) et le rond noir (chaudière). Un carreau = 1 m.",
    appearance: "Apparence",
    language: "Langue",
    language_auto: "Comme Home Assistant",
    palette: "Couleurs",
    palette_weather: "Carte météo",
    palette_classic: "Du bleu au rouge",
    palette_colorblind: "Adaptée aux daltoniens",
    palette_custom: "Personnalisées",
    palette_color: (n) => `Couleur ${n}`,
    color_add: "Ajouter une couleur",
    color_remove: "Retirer la dernière",
    decimals: "Décimales",
    show_names: "Noms des pièces",
    show_temperatures: "Températures des pièces",
    show_sensors: "Sondes de température",
    show_radiators: "Radiateurs",
    show_isotherms: "Lignes isothermes",
    show_scale: "Échelle de couleurs",
    show_notes: "Notes sous la carte",
    first_room: "Ajoutez une pièce pour commencer le plan.",
    unnamed_room: "Pièce sans nom",
    new_room: "Nouvelle pièce",
    name: "Nom",
    floor: "Étage",
    area: "Pièce Home Assistant",
    room_x: "Gauche (m)",
    room_y: "Haut (m)",
    room_w: "Largeur (m)",
    room_h: "Profondeur (m)",
    zone: "Zone sans murs",
    zone_help: "Donnez le même nom de zone à des pièces attenantes pour ignorer les murs entre elles.",
    zone_with: (names) => `Dégradé continu avec : ${names}.`,
    zone_alone: "Aucune pièce attenante dans cette zone : cette pièce reste isolée.",
    no_sensor: "Aucune sonde ici : la température sera estimée d'après les autres pièces.",
    radiator: "radiateur ou thermostat",
    use_measure: "Utiliser sa mesure de température",
    attach: "Ajouter une sonde ou un radiateur",
    choose: "Choisir…",
    remove_room: "Supprimer la pièce",
  },
};

/** Card language: the option, else the user's Home Assistant language, else English. */
function languageOf(hass, config) {
  const wanted = config?.language || hass?.locale?.language || hass?.language || document.documentElement.lang || navigator.language;
  const short = String(wanted).slice(0, 2).toLowerCase();
  return TEXTS[short] ? short : "en";
}

/** Translation function: t(key) or t(key, ...values). */
function translator(hass, config) {
  const texts = TEXTS[languageOf(hass, config)];
  return (key, ...values) => {
    const text = texts[key] ?? TEXTS.en[key];
    return typeof text === "function" ? text(...values) : text;
  };
}

const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round3 = (v) => Math.round(v * 1000) / 1000;

/**
 * Offset for edges dragged by "moved" metres: to another room's edge first, else none
 * if the axis barely moved, else to the grid.
 */
function snapOffset(edges, targets, moved) {
  let best = null;
  for (const edge of edges) {
    for (const target of targets) {
      const delta = target - (edge + moved);
      if (Math.abs(delta) <= MAGNET && (!best || Math.abs(delta) < Math.abs(best.delta))) best = { delta, target };
    }
  }
  if (best) return { offset: moved + best.delta, guide: best.target };
  if (Math.abs(moved) < SNAP / 2) return { offset: 0, guide: null };
  return { offset: Math.round((edges[0] + moved) / SNAP) * SNAP - edges[0], guide: null };
}

const isHex = (color) => /^#[0-9a-f]{6}$/i.test(color);
const paletteOf = (config) => (Array.isArray(config.palette) ? config.palette : PALETTES[config.palette || "weather"]);
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hexOf = (rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;

/** Colour at a ratio (0 to 1) of a palette given as [r, g, b] stops. */
function colorAt(stops, ratio) {
  const position = clamp(ratio, 0, 1) * (stops.length - 1);
  const i = Math.min(Math.floor(position), stops.length - 2);
  return stops[i].map((v, n) => Math.round(v + (stops[i + 1][n] - v) * (position - i)));
}

/** Dark or light text, whichever contrasts most with the background (WCAG luminance). */
function inkOn(rgb) {
  const [red, green, blue] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.19 ? DARK_INK : LIGHT_INK;
}

/* ---------- Reading Home Assistant ---------- */

const systemUnit = (hass) => hass.config?.unit_system?.temperature || "°C";

function convert(value, from, to) {
  if (!from || from === to) return value;
  if (from === "°F" && to === "°C") return ((value - 32) * 5) / 9;
  if (from === "°C" && to === "°F") return (value * 9) / 5 + 32;
  if (from === "K") return convert(value - 273.15, "°C", to);
  return value;
}

function isTemperature(hass, id) {
  return id.startsWith("sensor.") && hass.states[id]?.attributes.device_class === "temperature";
}

function readTemperature(hass, id) {
  const state = hass.states[id];
  if (!state || state.state === "") return null;
  const value = Number(state.state);
  if (!Number.isFinite(value)) return null;
  return convert(value, state.attributes.unit_of_measurement, systemUnit(hass));
}

function areaOf(hass, id) {
  const entity = hass.entities?.[id];
  return entity?.area_id || hass.devices?.[entity?.device_id]?.area_id || null;
}

const friendlyName = (hass, id) => hass.states[id]?.attributes.friendly_name || id;

/** Hidden, configuration or diagnostic entity (CPU, chips...). */
function isInternal(hass, id) {
  const entity = hass.entities?.[id];
  return Boolean(entity?.hidden || entity?.entity_category);
}

/** Climate entity of each device: a radiator valve also exposes a temperature sensor. */
function thermostatsByDevice(hass) {
  const map = new Map();
  for (const id of Object.keys(hass.states)) {
    const device = id.startsWith("climate.") && hass.entities?.[id]?.device_id;
    if (device) map.set(device, id);
  }
  return map;
}

/**
 * Separates real sensors from radiators. A valve measures next to its radiator, so by
 * default its reading counts neither in the gradient nor in the room temperature.
 */
function detectEntities(hass) {
  const thermostats = thermostatsByDevice(hass);
  const thermostatOf = (id) =>
    id.startsWith("climate.") ? id : thermostats.get(hass.entities?.[id]?.device_id) || null;
  const visible = Object.keys(hass.states).filter((id) => !isInternal(hass, id));
  return {
    thermostatOf,
    sensors: visible.filter((id) => isTemperature(hass, id) && !thermostatOf(id)),
    radiators: visible.filter((id) => id.startsWith("climate.")),
  };
}

/** Sensors and radiators of a room: those of its HA area, plus those added by hand. */
function roomEntities(hass, room, detected) {
  const inArea = (ids) => (room.area ? ids.filter((id) => areaOf(hass, id) === room.area) : []);
  const manual = room.entities || [];
  const unique = (ids) => [...new Set(ids)];
  return {
    sensors: unique([...inArea(detected.sensors), ...manual.filter((id) => !detected.thermostatOf(id))]),
    radiators: unique([...inArea(detected.radiators), ...manual.map(detected.thermostatOf).filter(Boolean)]),
  };
}

/** Draft layout: one room per area with a sensor or a radiator, grouped by floor. */
function autoRooms(hass) {
  const { sensors, radiators } = detectEntities(hass);
  const areas = new Set([...sensors, ...radiators].map((id) => areaOf(hass, id)).filter(Boolean));
  const floors = new Map();
  for (const id of areas) {
    const area = hass.areas?.[id];
    if (!area) continue;
    const key = area.floor_id || "";
    if (!floors.has(key)) floors.set(key, []);
    floors.get(key).push(area);
  }
  const level = (key) => hass.floors?.[key]?.level ?? 0;
  const rooms = [];
  for (const key of [...floors.keys()].sort((a, b) => level(a) - level(b))) {
    const list = floors.get(key).sort((a, b) => a.name.localeCompare(b.name));
    const cols = Math.ceil(Math.sqrt(list.length));
    const width = cols * 4;
    list.forEach((area, i) => {
      const row = Math.floor(i / cols);
      const inRow = Math.min(cols, list.length - row * cols);
      const w = width / inRow;
      const room = { name: area.name, area: area.area_id, x: (i % cols) * w, y: row * 3, w, h: 3 };
      const floor = hass.floors?.[key]?.name;
      if (floor) room.floor = floor;
      rooms.push(room);
    });
  }
  return rooms;
}

const roomsOf = (config, hass) => (config.rooms?.length ? config.rooms : autoRooms(hass));
const floorOf = (item) => item?.floor || "";
const floorsOf = (rooms) => [...new Set(rooms.map(floorOf))];

function boundsOf(rooms) {
  const x0 = Math.min(...rooms.map((r) => r.x));
  const y0 = Math.min(...rooms.map((r) => r.y));
  const x1 = Math.max(...rooms.map((r) => r.x + r.w));
  const y1 = Math.max(...rooms.map((r) => r.y + r.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

function defaultPosition(index, count) {
  return [(index + 1) / (count + 1), 0.68];
}

/** Whether the reading of a thermostat is used (good for a wall thermostat, not for a valve). */
function usesReading(config, id) {
  const setting = config.thermostat_temperatures;
  return setting === true || (Array.isArray(setting) && setting.includes(id));
}

function readThermostat(hass, id) {
  const value = hass.states[id]?.attributes.current_temperature;
  return hass.states[id]?.state !== "unavailable" && Number.isFinite(value) ? value : null;
}

/** Activity of a thermostat, or of a switch or binary sensor used as the heat source. */
function heatingState(hass, id) {
  const state = hass.states[id];
  const action = state?.attributes.hvac_action;
  const onOff = Boolean(id) && !id.startsWith("climate.");
  return {
    heating: onOff ? state?.state === "on" : action === "heating" || action === "preheating",
    cooling: action === "cooling",
    offline: !state || state.state === "unavailable",
  };
}

/** Heat source of the floor: placed freely on the plan, in metres, not tied to a room. */
function buildBoiler(hass, config, floor, bounds) {
  const boiler = config.boiler;
  if (!boiler?.entity || floorOf(boiler) !== floor) return null;
  const keepInside = (v, start, size) => clamp(v ?? start + size / 2, start + 0.3, start + size - 0.3);
  return {
    id: boiler.entity,
    x: keepInside(boiler.x, bounds.x, bounds.w),
    y: keepInside(boiler.y, bounds.y, bounds.h),
    ...heatingState(hass, boiler.entity),
  };
}

/** Saved positions; one saved for a valve's temperature sensor also applies to the valve. */
function savedPositions(config, detected) {
  const saved = { ...config.positions };
  for (const [id, position] of Object.entries(config.positions || {})) {
    const thermostat = detected.thermostatOf(id);
    if (thermostat && !config.positions[thermostat]) saved[thermostat] = position;
  }
  return saved;
}

/** Everything the card shows, read in one pass: sensors and radiators placed in metres. */
function readHome(hass, config, rooms = roomsOf(config, hass)) {
  const detected = detectEntities(hass);
  const excluded = new Set(config.exclude || []);
  const saved = savedPositions(config, detected);
  const boilerId = config.boiler?.entity;
  // An open valve only heats if the heat source runs; without a declared source, trust the valve.
  const boilerOn = boilerId ? heatingState(hass, boilerId).heating : true;
  const sensors = [];
  const radiators = [];
  rooms.forEach((room, roomIndex) => {
    const inRoom = ([fx, fy]) => ({ roomIndex, x: room.x + fx * room.w, y: room.y + fy * room.h });
    const found = roomEntities(hass, room, detected);
    const usable = found.radiators.filter((id) => !excluded.has(id));
    // "key" is the saved position: a thermostat can have two icons, reading and radiator.
    const probes = [
      ...found.sensors.filter((id) => !excluded.has(id)).map((id) => ({ id, key: id, value: readTemperature(hass, id) })),
      ...usable
        .filter((id) => usesReading(config, id))
        .map((id) => ({ id, key: `${id}#temperature`, value: readThermostat(hass, id) })),
    ];
    probes.forEach((probe, i) => {
      sensors.push({ ...probe, ...inRoom(config.positions?.[probe.key] || defaultPosition(i, probes.length)) });
    });
    const heaters = usable.filter((id) => id !== boilerId);
    heaters.forEach((id, i) => {
      const { heating: open, cooling, offline } = heatingState(hass, id);
      const position = saved[id] || [(i + 1) / (heaters.length + 1), 0.9];
      radiators.push({ id, ...inRoom(position), open, heating: open && boilerOn, cooling, offline });
    });
  });
  return { rooms, sensors, radiators };
}

/** The part of the home on one floor, with room indexes relative to that floor. */
function onFloor(home, floor) {
  const rooms = home.rooms.filter((room) => floorOf(room) === floor);
  const keep = (items) =>
    items
      .map((item) => ({ ...item, roomIndex: rooms.indexOf(home.rooms[item.roomIndex]) }))
      .filter((item) => item.roomIndex !== -1);
  return { rooms, sensors: keep(home.sensors), radiators: keep(home.radiators) };
}

/** Two rooms of the same floor touch (a shared corner is not enough). */
function touching(a, b) {
  if (floorOf(a) !== floorOf(b)) return false;
  const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const overlapY = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  // 5 cm tolerance for plans typed with rounded values.
  return Math.min(overlapX, overlapY) > -0.05 && Math.max(overlapX, overlapY) > 0.05;
}

/**
 * Open-space number of each room: adjoining rooms with the same zone share a number,
 * any other room is alone in its own.
 */
function openSpaces(rooms) {
  const space = rooms.map(() => -1);
  rooms.forEach((_, start) => {
    if (space[start] !== -1) return;
    space[start] = start;
    const queue = [start];
    while (queue.length) {
      const current = rooms[queue.pop()];
      rooms.forEach((other, i) => {
        if (space[i] !== -1 || !current.zone || other.zone !== current.zone) return;
        if (!touching(current, other)) return;
        space[i] = start;
        queue.push(i);
      });
    }
  });
  return space;
}

/**
 * Inverse distance interpolation. With "walls", a closed space only uses its own
 * readings; if it has none, it is estimated from the whole floor.
 */
function makeField(sensors, rooms, walls) {
  const live = sensors.filter((s) => s.value !== null);
  if (!live.length) return null;
  const space = walls ? openSpaces(rooms) : null;
  const sources = rooms.map((_, i) => {
    const own = space ? live.filter((s) => space[s.roomIndex] === space[i]) : live;
    return own.length ? own : live;
  });
  return (x, y, roomIndex) => {
    let sum = 0;
    let weights = 0;
    for (const s of sources[roomIndex]) {
      const w = 1 / ((x - s.x) ** 2 + (y - s.y) ** 2 + 0.15);
      sum += w * s.value;
      weights += w;
    }
    return sum / weights;
  };
}

/**
 * Scale fitted to the current readings, in whole degrees to stay stable. It covers every
 * reading as long as it fits in AUTO_SPAN. Beyond that (a balcony in winter), values far
 * from the median take the end colour instead of flattening the contrast between rooms.
 */
function autoScale(values, fahrenheit) {
  if (!values.length) return null;
  const unit = fahrenheit ? 1.8 : 1;
  const median = (list) => {
    const sorted = [...list].sort((a, b) => a - b);
    const mid = sorted.length >> 1;
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  };
  const center = median(values);
  const spread = median(values.map((v) => Math.abs(v - center)));
  const limit = Math.max(2.5 * unit, spread * 4.5);
  const kept = values.filter((v) => Math.abs(v - center) <= limit);
  // Two equal groups: the median falls between them, nothing to leave out.
  const used = kept.length ? kept : values;
  const lo = Math.min(...used);
  const hi = Math.max(...used);
  let min = Math.floor(lo);
  let max = Math.ceil(hi);
  while (max - min < Math.round(3 * unit)) {
    if (lo - min < max - hi) min--;
    else max++;
  }
  // Widen one degree at a time towards the left-out values, nearest first.
  const span = Math.round(AUTO_SPAN * unit);
  while (max - min < span) {
    const below = Math.max(...values.filter((v) => v < min));
    const above = Math.min(...values.filter((v) => v > max));
    if (below === -Infinity && above === Infinity) break;
    if (min - below <= above - max) min--;
    else max++;
  }
  return { min, max };
}

/** Bounds of the colour scale, and the step between isotherms. */
function scaleOf(config, values, fahrenheit) {
  const auto = config.auto_scale ? autoScale(values, fahrenheit) : null;
  const min = auto?.min ?? config.min ?? Math.min(fahrenheit ? 57 : 14, (config.max ?? Infinity) - 1);
  const max = auto?.max ?? config.max ?? Math.max(fahrenheit ? 82 : 28, min + 1);
  const step = (fahrenheit ? 2 : 1) * (max - min <= (fahrenheit ? 11 : 6) ? 0.5 : 1);
  return { auto: Boolean(auto), min, max, step };
}

/* ---------- Drawing ---------- */

function drawRoom(ctx, room, roomIndex, field, view) {
  const { scale, origin, min, max, step, stops, isotherms } = view;
  // One extra node on each side avoids a seam between neighbouring rooms.
  const cols = Math.ceil(room.w / GRID) + 3;
  const rows = Math.ceil(room.h / GRID) + 3;
  const gx = (i) => room.x + (i - 1) * GRID;
  const gy = (j) => room.y + (j - 1) * GRID;
  const px = (x) => (x - origin.x) * scale;
  const py = (y) => (y - origin.y) * scale;

  const values = new Float32Array(cols * rows);
  const tile = document.createElement("canvas");
  tile.width = cols;
  tile.height = rows;
  const tileCtx = tile.getContext("2d");
  const image = tileCtx.createImageData(cols, rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const n = j * cols + i;
      const value = field(gx(i), gy(j), roomIndex);
      values[n] = value;
      const [r, g, b] = colorAt(stops, (value - min) / (max - min));
      image.data.set([r, g, b, 255], n * 4);
    }
  }
  tileCtx.putImageData(image, 0, 0);

  ctx.save();
  ctx.beginPath();
  ctx.rect(px(room.x), py(room.y), room.w * scale, room.h * scale);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  // Each tile pixel is centred on its node, hence the half-step offset.
  ctx.drawImage(
    tile,
    px(gx(0) - GRID / 2),
    py(gy(0) - GRID / 2),
    cols * GRID * scale,
    rows * GRID * scale
  );

  if (!isotherms) {
    ctx.restore();
    return;
  }
  // Isotherms (marching squares).
  ctx.beginPath();
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const n = j * cols + i;
      const corners = [
        [gx(i), gy(j), values[n]],
        [gx(i + 1), gy(j), values[n + 1]],
        [gx(i + 1), gy(j + 1), values[n + cols + 1]],
        [gx(i), gy(j + 1), values[n + cols]],
      ];
      const lo = Math.min(...corners.map((c) => c[2]));
      const hi = Math.max(...corners.map((c) => c[2]));
      for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) {
        const cuts = [];
        for (let e = 0; e < 4; e++) {
          const a = corners[e];
          const b = corners[(e + 1) % 4];
          if (a[2] < t === b[2] < t) continue;
          const k = (t - a[2]) / (b[2] - a[2]);
          cuts.push([px(a[0] + (b[0] - a[0]) * k), py(a[1] + (b[1] - a[1]) * k)]);
        }
        for (let c = 0; c + 1 < cuts.length; c += 2) {
          ctx.moveTo(...cuts[c]);
          ctx.lineTo(...cuts[c + 1]);
        }
      }
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,.6)";
  ctx.lineWidth = Math.max(1, view.dpr);
  ctx.stroke();
  ctx.restore();
}

const CARD_CSS = `
  :host { display: block; }
  ha-card { padding: 16px; color: var(--primary-text-color); }
  header { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; margin-bottom: 12px; }
  h2 { font-size: 20px; font-weight: 500; line-height: 1.3; margin: 0; flex: 1 1 auto; }
  .floors { display: flex; flex-wrap: wrap; gap: 4px; }
  .floors button {
    font: inherit; font-size: 14px; min-height: 36px; padding: 0 14px; border-radius: 18px; cursor: pointer;
    border: 1px solid var(--divider-color); background: none; color: inherit;
  }
  .floors button[aria-pressed="true"] {
    background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff);
  }
  .plan { position: relative; margin: 0 auto; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  button:focus-visible { outline: 3px solid var(--primary-color); outline-offset: 1px; z-index: 3; }
  .room {
    position: absolute; box-sizing: border-box; margin: 0; padding: 8px 10px; overflow: hidden;
    display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start;
    border: 0; outline: 2px solid #26323c; outline-offset: -1px; border-radius: 0; background: none;
    color: var(--ink, #14202a); font: inherit; text-align: left; cursor: pointer; container-type: size;
  }
  .room.empty { background: var(--secondary-background-color); color: var(--secondary-text-color); }
  .room:disabled { cursor: default; }
  .room .name, .room .temp { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .label { display: flex; flex-direction: column; max-width: 100%; }
  .name { font-size: 13px; line-height: 1.25; }
  .temp { font-size: 24px; font-weight: 500; line-height: 1.15; font-variant-numeric: tabular-nums; }
  .temp { flex-shrink: 0; }
  .small .room { padding: 3px 5px; }
  .dot, .rad, .boiler { scale: var(--icon-scale, 1); }
  .estimated .temp { font-size: 18px; font-weight: 400; }
  @container (max-width: 90px) { .name { font-size: 11px; } .temp, .estimated .temp { font-size: 16px; } }
  @container (max-height: 50px) { .label { flex-direction: row; gap: 6px; align-items: baseline; } .temp, .estimated .temp { font-size: 14px; } }
  @container (max-width: 40px) { .room .temp, .estimated .temp { font-size: 12px; overflow: visible; } }
  @container (max-width: 30px) {
    .small .name { display: none; }
    .small .room .temp { font-size: 10px; overflow: visible; }
  }
  .dot {
    position: absolute; width: 28px; height: 28px; margin: -14px 0 0 -14px; padding: 0; z-index: 2;
    border: 0; background: none; cursor: pointer; font: inherit; color: #14202a; border-radius: 50%;
  }
  .dot svg { display: block; width: 28px; height: 28px; }
  .dot circle { fill: #fff; stroke: currentColor; stroke-width: 1.5; }
  .dot .tube { fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linejoin: round; }
  .dot .mercury { fill: none; stroke: #c8102e; stroke-width: 2.4; stroke-linecap: round; }
  .dot .bulb { fill: #c8102e; stroke: none; }
  .dot .slash { stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
  .dot span {
    position: absolute; top: 28px; left: 50%; transform: translateX(-50%);
    font-size: 12px; white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--ink, #14202a);
  }
  .rad {
    position: absolute; width: 32px; height: 32px; margin: -16px 0 0 -16px; padding: 5px; z-index: 2;
    border: 0; background: none; cursor: pointer; color: #14202a;
  }
  .rad svg { display: block; width: 22px; height: 22px; }
  .rad rect { fill: #fff; stroke: currentColor; stroke-width: 1.5; }
  .rad path { stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
  .rad.offline { opacity: .5; }
  .rad.open rect { fill: #ff9d1c; }
  .rad.open svg { border-radius: 5px; box-shadow: 0 0 0 2px #fff; }
  .rad.heating { color: #fff; }
  .rad.heating rect { fill: #c8102e; }
  .rad.cooling { color: #fff; }
  .rad.cooling rect { fill: #1660c0; }
  .boiler {
    position: absolute; width: 44px; height: 44px; margin: -22px 0 0 -22px; padding: 0; z-index: 2;
    border: 0; background: none; cursor: pointer; font: inherit; color: #14202a;
  }
  .boiler svg { display: block; width: 44px; height: 44px; }
  .boiler circle { fill: #fff; stroke: currentColor; stroke-width: 2; }
  .boiler path { fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; }
  .boiler.heating circle { fill: #c8102e; stroke: #fff; }
  .boiler.heating path { fill: #ffd84a; stroke: #fff; stroke-width: 1.5; }
  .boiler.offline { opacity: .6; }
  .boiler span {
    position: absolute; left: 50%; top: 46px; transform: translateX(-50%); padding: 1px 7px; border-radius: 9px;
    background: #fff; font-size: calc(12px / max(var(--icon-scale, 1), .75)); line-height: 1.4; white-space: nowrap;
  }
  .boiler.up span { top: auto; bottom: 46px; }
  .halo {
    position: absolute; aspect-ratio: 1; min-width: 84px; transform: translate(-50%, -50%); pointer-events: none;
    border-radius: 50%;
    background: radial-gradient(closest-side, rgba(255,252,235,1) 0, rgba(255,250,225,.85) 35%, rgba(255,248,215,.35) 70%, rgba(255,248,215,0) 100%);
    animation: glow 2.4s ease-in-out infinite;
  }
  .halo::after {
    content: ""; position: absolute; inset: 0; border-radius: 50%; border: 2px solid #fff; opacity: 0;
    animation: wave 2.4s ease-out infinite;
  }
  @keyframes glow { 50% { opacity: .65; } }
  @keyframes wave { 0% { transform: scale(.25); opacity: .9; } 100% { transform: scale(1); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) {
    .halo { animation: none; }
    .halo::after { animation: none; opacity: .7; transform: scale(.7); }
  }
  footer:empty { display: none; }
  footer { margin-top: 14px; font-size: 13px; color: var(--secondary-text-color); }
  .scale { height: 10px; border-radius: 5px; }
  .ticks { display: flex; justify-content: space-between; margin-top: 4px; font-variant-numeric: tabular-nums; }
  footer p { margin: 8px 0 0; line-height: 1.45; }
  .message { padding: 24px 0; line-height: 1.5; }
`;

/* ---------- Card content ---------- */

const percent = (v) => `${(v * 100).toFixed(3)}%`;
const placeAt = ({ x, y }, bounds) => `left:${percent((x - bounds.x) / bounds.w)};top:${percent((y - bounds.y) / bounds.h)}`;

const DOT_ICON = (offline) => `<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="12"/>
  <path class="tube" d="M11.5 15.2V8a2.5 2.5 0 0 1 5 0v7.2a4 4 0 1 1-5 0z"/>${
    offline
      ? '<path class="slash" d="M7 21 21 7"/>'
      : '<path class="mercury" d="M14 11v7"/><circle class="bulb" cx="14" cy="18.3" r="2.4"/>'
  }</svg>`;
const RADIATOR_ICON = `<svg viewBox="0 0 22 22" aria-hidden="true">
  <rect x="1" y="3" width="20" height="16" rx="3"/><path d="M6 7v8M11 7v8M16 7v8"/></svg>`;
const BOILER_ICON = `<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/>
  <path d="M23 9c1 6 8 9 8 16a9 9 0 0 1-18 0c0-4 3-6 4-9 2 1 3 3 3 5 2-3 3-7 3-12z"/></svg>`;

/** Status of a radiator or heat source, as a translation key. */
function statusOf({ offline, heating, open, cooling }) {
  if (offline) return "unavailable";
  if (heating) return "heating";
  if (open) return "valve_waiting";
  return cooling ? "cooling" : "idle";
}

/** Button of an entity on the plan. "classes" maps a class name to whether it applies. */
function iconHtml(scene, item, { classes, status, content, style = "" }) {
  const text = esc(scene.t("labelled", friendlyName(scene.hass, item.id), status));
  const names = Object.keys(classes).filter((name) => classes[name]);
  const room = item.roomIndex === undefined ? "" : `data-in="${item.roomIndex}"`;
  return `<button class="${names.join(" ")}" ${room} data-entity="${esc(item.id)}"
    title="${text}" aria-label="${text}" style="${placeAt(item, scene.bounds)};${style}">${content}</button>`;
}

/** Value shown in a room: the mean of its sensors, else an estimate at its centre. */
function readRoom(scene, room, index) {
  const own = scene.sensors.filter((s) => s.roomIndex === index);
  const live = own.filter((s) => s.value !== null);
  const guess = !live.length && Boolean(scene.field);
  let value = null;
  if (live.length) value = live.reduce((sum, s) => sum + s.value, 0) / live.length;
  else if (guess) value = scene.field(room.x + room.w / 2, room.y + room.h / 2, index);
  const ink =
    value === null ? "" : `--ink:${inkOn(colorAt(scene.stops, (value - scene.min) / (scene.max - scene.min)))}`;
  return { room, value, guess, ink, entity: own[0]?.id, count: own.length };
}

function roomHtml(scene, { room, value, guess, ink, entity }) {
  const { bounds, shown, format } = scene;
  const name = room.name && shown("names") ? `<span class="name">${esc(room.name)}</span>` : "";
  const hidden = value === null || !shown("temperatures") || (guess && !room.name);
  const temp = hidden ? "" : `<span class="temp">${guess ? "≈ " : ""}${format(value)}</span>`;
  const style = `${placeAt(room, bounds)};width:${percent(room.w / bounds.w)};height:${percent(room.h / bounds.h)};${ink}`;
  return `<button class="room${guess ? " estimated" : ""}${scene.field ? "" : " empty"}" style="${style}"
    ${entity ? `data-entity="${esc(entity)}"` : "disabled"}><span class="label">${name}${temp}</span></button>`;
}

function sensorHtml(scene, sensor) {
  const { ink, count } = scene.readings[sensor.roomIndex];
  const offline = sensor.value === null;
  const reading = offline ? scene.t("unavailable") : scene.format(sensor.value);
  return iconHtml(scene, sensor, {
    classes: { dot: true },
    status: reading,
    style: ink,
    content: DOT_ICON(offline) + (count > 1 && !offline ? `<span>${reading}</span>` : ""),
  });
}

function radiatorHtml(scene, radiator) {
  const { heating, open, cooling, offline } = radiator;
  return iconHtml(scene, radiator, {
    classes: { rad: true, heating, open: open && !heating, cooling, offline },
    status: scene.t(statusOf(radiator)),
    content: RADIATOR_ICON,
  });
}

function boilerHtml(scene, boiler) {
  const { heating, offline } = boiler;
  const status = scene.t(statusOf(boiler));
  return iconHtml(scene, boiler, {
    classes: { boiler: true, heating, offline, up: (boiler.y - scene.bounds.y) / scene.bounds.h > 0.85 },
    status,
    content: `${BOILER_ICON}<span>${status[0].toUpperCase() + status.slice(1)}</span>`,
  });
}

/** One halo per heat emitter, hidden when idle, so that the others keep their animation. */
function haloHtml(scene, item) {
  const width = percent(2.4 / scene.bounds.w);
  return `<div class="halo" style="${placeAt(item, scene.bounds)};width:${width}" ${item.heating ? "" : "hidden"}></div>`;
}

function tabsHtml(scene, floors, current) {
  if (floors.length < 2) return "";
  const tabs = floors.map(
    (f) => `<button data-floor="${esc(f)}" aria-pressed="${f === current}">${esc(f || scene.t("no_floor"))}</button>`
  );
  return `<div class="floors">${tabs.join("")}</div>`;
}

function scaleHtml(scene, palette) {
  const { min, max, auto, values, format } = scene;
  const parts = auto && max - min <= AUTO_SPAN ? max - min : 4;
  const ticks = Array.from({ length: parts + 1 }, (_, i) => {
    const v = min + ((max - min) * i) / parts;
    const below = i === 0 && values.some((x) => x < min) ? "≤ " : "";
    const above = i === parts && values.some((x) => x > max) ? "≥ " : "";
    return `<span>${below}${above}${format(v, Number.isInteger(v) ? 0 : 1)}</span>`;
  });
  return `<div class="scale" style="background:linear-gradient(90deg,${palette.join(",")})"></div>
    <div class="ticks">${ticks.join("")}</div>`;
}

function notesHtml(scene, draft) {
  const { t, shown, field, radiators, sensors, readings, auto } = scene;
  const heating = radiators.filter((o) => o.heating).length;
  const cooling = radiators.filter((o) => o.cooling).length;
  const waiting = radiators.filter((o) => o.open && !o.heating).length;
  const offline = sensors.filter((s) => s.value === null).length;
  const estimated = shown("temperatures") && readings.some(({ guess, room }) => guess && room.name);
  return [
    !field && t("note_no_data"),
    heating && t("note_heating", heating),
    cooling && t("note_cooling", cooling),
    waiting && t("note_waiting", waiting),
    auto && shown("scale") && t("note_auto"),
    estimated && t("note_estimated"),
    field && offline && shown("sensors") && t("note_offline", offline),
    draft && t("note_draft"),
  ]
    .filter(Boolean)
    .map((note) => `<p>${note}</p>`)
    .join("");
}

/**
 * Updates the children of "current" to match "next", keeping the elements that did not
 * change: keyboard focus and running animations survive a new temperature.
 */
function patch(current, next) {
  const before = [...current.childNodes];
  const after = [...next.childNodes];
  after.forEach((node, i) => {
    const old = before[i];
    if (!old) return current.append(node);
    if (old.nodeName !== node.nodeName) return old.replaceWith(node);
    if (node.nodeType !== Node.ELEMENT_NODE) {
      if (old.nodeValue !== node.nodeValue) old.nodeValue = node.nodeValue;
      return undefined;
    }
    // The canvas is painted, and its size set, outside of the HTML.
    if (node.nodeName === "CANVAS") return undefined;
    for (const { name } of [...old.attributes]) if (!node.hasAttribute(name)) old.removeAttribute(name);
    for (const { name, value } of node.attributes) if (old.getAttribute(name) !== value) old.setAttribute(name, value);
    return patch(old, node);
  });
  before.slice(after.length).forEach((node) => node.remove());
}

class IndoorHeatmapCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${CARD_CSS}</style><ha-card></ha-card>`;
    // The observer also fires when it starts: skip a size that is already painted.
    this._resize = new ResizeObserver(() => {
      if (this._sizeKey() !== this._painted) this._paint();
    });
    this.shadowRoot.addEventListener("click", (event) => {
      const target = event.target.closest("[data-floor],[data-entity]");
      if (!target) return;
      if (target.dataset.floor !== undefined) {
        this._floor = target.dataset.floor;
        this._render();
      } else {
        this.dispatchEvent(
          new CustomEvent("hass-more-info", {
            detail: { entityId: target.dataset.entity },
            bubbles: true,
            composed: true,
          })
        );
      }
    });
  }

  static getConfigElement() {
    return document.createElement("indoor-heatmap-card-editor");
  }

  static getStubConfig(hass) {
    const config = { title: translator(hass)("default_title"), auto_scale: true };
    // Homes whose only readings come from thermostats would otherwise start with an empty map.
    if (hass?.states && !detectEntities(hass).sensors.some((id) => areaOf(hass, id))) config.thermostat_temperatures = true;
    return config;
  }

  setConfig(config) {
    const t = translator(this._hass, config);
    if (config.rooms !== undefined && !Array.isArray(config.rooms)) {
      throw new Error(t("error_rooms"));
    }
    for (const room of config.rooms || []) {
      const valid = ["x", "y", "w", "h"].every((k) => Number.isFinite(room[k]));
      if (!valid || room.w <= 0 || room.h <= 0) {
        throw new Error(t("error_room", room.name || "?"));
      }
    }
    if (config.min !== undefined && config.max !== undefined && !(config.min < config.max)) {
      throw new Error(t("error_scale"));
    }
    const palette = paletteOf(config);
    if (!Array.isArray(palette) || palette.length < 2 || !palette.every(isHex)) throw new Error(t("error_palette"));
    this._config = config;
    this._signature = null;
    if (this._hass) this.hass = this._hass;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    // hass changes on every event in the home: only redraw when needed.
    const home = readHome(hass, this._config);
    const signature = JSON.stringify([home, heatingState(hass, this._config.boiler?.entity), hass.locale]);
    if (signature === this._signature) return;
    this._signature = signature;
    this._home = home;
    this._render();
  }

  connectedCallback() {
    this._watch();
  }

  disconnectedCallback() {
    this._resize.disconnect();
    this._watched = null;
  }

  /** Follows the size of the plan, which is replaced when the layout of the card changes. */
  _watch() {
    const plan = this.shadowRoot.querySelector(".plan");
    if (!this.isConnected || plan === this._watched) return;
    this._resize.disconnect();
    if (plan) this._resize.observe(plan);
    this._watched = plan;
  }

  _sizeKey() {
    const width = this.shadowRoot.querySelector("canvas")?.getBoundingClientRect().width || 0;
    return `${width}@${window.devicePixelRatio || 1}`;
  }

  getCardSize() {
    return 8;
  }

  getGridOptions() {
    return { columns: "full", min_columns: 6 };
  }

  _format(value, digits = clamp(Math.round(Number(this._config.decimals ?? 1)) || 0, 0, 2)) {
    return (
      new Intl.NumberFormat(this._config.language ? languageOf(this._hass, this._config) : this._hass.locale?.language || "en", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value) + "°"
    );
  }

  /** Everything needed to show one floor. */
  _scene(floor) {
    const hass = this._hass;
    const config = this._config;
    const { rooms, sensors, radiators } = onFloor(this._home, floor);
    const shown = (part) => config[`show_${part}`] !== false;
    // Every floor counts, to keep the same colours from one tab to the next.
    const values = this._home.sensors.map((s) => s.value).filter((v) => v !== null);
    const bounds = boundsOf(rooms);
    const scene = {
      hass,
      shown,
      rooms,
      bounds,
      sensors,
      values,
      t: translator(hass, config),
      format: (...args) => this._format(...args),
      radiators: shown("radiators") ? radiators : [],
      boiler: buildBoiler(hass, config, floor, bounds),
      field: makeField(sensors, rooms, config.walls),
      stops: paletteOf(config).map(rgbOf),
      isotherms: shown("isotherms"),
      ...scaleOf(config, values, systemUnit(hass) === "°F"),
    };
    scene.readings = rooms.map((room, i) => readRoom(scene, room, i));
    return scene;
  }

  _render() {
    const config = this._config;
    const title = config.title ? `<h2>${esc(config.title)}</h2>` : "";
    const floors = floorsOf(this._home.rooms);
    if (!floors.length) {
      this._view = null;
      this._update(`${title}<div class="message">${translator(this._hass, config)("empty")}</div>`);
      return;
    }
    if (!floors.includes(this._floor)) this._floor = floors[0];
    const scene = this._scene(this._floor);
    this._view = scene;

    const { bounds, sensors, radiators, boiler, readings, shown } = scene;
    const tabs = tabsHtml(scene, floors, this._floor);
    const emitters = boiler ? [...radiators, boiler] : radiators;
    const group = (items, html) => `<div>${items.map((item) => html(scene, item)).join("")}</div>`;
    const ratio = (bounds.w / bounds.h).toFixed(4);
    // Halos come before the rooms: they hide neither walls nor labels.
    this._update(`${title || tabs ? `<header>${title}${tabs}</header>` : ""}
      <div class="plan" style="aspect-ratio:${bounds.w}/${bounds.h};max-width:calc(74vh * ${ratio})">
        <canvas aria-hidden="true"></canvas>
        ${group(emitters, haloHtml)}${group(readings, roomHtml)}
        ${group(shown("sensors") ? sensors : [], sensorHtml)}${group(radiators, radiatorHtml)}
        ${group(boiler ? [boiler] : [], boilerHtml)}
      </div>
      <footer>${shown("scale") ? scaleHtml(scene, paletteOf(config)) : ""}${
        shown("notes") ? notesHtml(scene, !config.rooms?.length) : ""
      }</footer>`);
  }

  _update(html) {
    const next = document.createElement("template");
    next.innerHTML = html;
    patch(this.shadowRoot.querySelector("ha-card"), next.content);
    this._watch();
    this._paint();
  }

  /** Moves icons away from their room's name and temperature; the gradient is not affected. */
  _avoidLabels() {
    const rooms = this.shadowRoot.querySelectorAll(".room");
    for (const icon of this.shadowRoot.querySelectorAll("[data-in]")) {
      icon.style.translate = "";
      icon.style.visibility = "";
      const room = rooms[icon.dataset.in];
      const label = room.querySelector(".label").getBoundingClientRect();
      const box = icon.getBoundingClientRect();
      const limit = room.getBoundingClientRect();
      const overlaps =
        label.width > 0 && box.left < label.right && box.right > label.left && box.top < label.bottom && box.bottom > label.top;
      if (!overlaps) continue;
      const right = label.right - box.left + 2;
      const down = label.bottom - box.top + 2;
      const moves = [];
      if (box.right + right <= limit.right + 1) moves.push([right, `${right}px 0`]);
      if (box.bottom + down <= limit.bottom + 1) moves.push([down, `0 ${down}px`]);
      if (moves.length) icon.style.translate = moves.sort((a, b) => a[0] - b[0])[0][1];
      // Room too small on screen: the value wins, and clicking the room opens the sensor.
      else if (icon.classList.contains("dot")) icon.style.visibility = "hidden";
    }
  }

  _paint() {
    const plan = this.shadowRoot.querySelector(".plan");
    if (plan?.clientWidth) {
      const scale = clamp(plan.clientWidth / 700, 0.6, 1);
      plan.style.setProperty("--icon-scale", scale);
      plan.classList.toggle("small", scale < 0.75);
      this._avoidLabels();
    }
    const canvas = this.shadowRoot.querySelector("canvas");
    this._painted = this._sizeKey();
    if (!canvas) return;
    if (!this._view.field) {
      // Resizing a canvas clears it: no colours are left when every sensor is offline.
      canvas.width = 0;
      return;
    }
    const { width } = canvas.getBoundingClientRect();
    if (!width) return;
    const { rooms, bounds, field } = this._view;
    const dpr = window.devicePixelRatio || 1;
    const scale = (width * dpr) / bounds.w;
    canvas.width = Math.round(bounds.w * scale);
    canvas.height = Math.round(bounds.h * scale);
    const ctx = canvas.getContext("2d");
    rooms.forEach((room, i) =>
      drawRoom(ctx, room, i, field, { ...this._view, scale, origin: bounds, dpr })
    );
  }
}

/* ---------- Visual editor ---------- */

const ZONE_COLORS = ["#8e5bd0", "#2f9e6e", "#d0782a", "#c8457f", "#3f7fd6", "#8a8a1f"];

const SHOW_KEYS = ["names", "temperatures", "sensors", "radiators", "isotherms", "scale", "notes"].map((k) => `show_${k}`);

const zonesOf = (rooms) => [...new Set(rooms.map((r) => r.zone).filter(Boolean))];

const EDITOR_CSS = `
  :host { display: block; color: var(--primary-text-color); font-size: 14px; }
  svg { display: block; width: 100%; touch-action: none; user-select: none; border: 1px solid var(--divider-color);
        border-radius: 8px; background: var(--card-background-color, #fff); }
  .grid { stroke: var(--divider-color); stroke-width: .015; }
  .r { fill: var(--primary-color); fill-opacity: .14; stroke: var(--primary-text-color); stroke-width: .05; cursor: move; }
  .r.on { fill-opacity: .36; stroke: var(--primary-color); stroke-width: .09; }
  .t { font-size: .38px; fill: var(--primary-text-color); pointer-events: none; }
  .z { font-size: .28px; fill: var(--primary-text-color); pointer-events: none; }
  .h { fill: var(--primary-color); stroke: #fff; stroke-width: .04; }
  .nw, .se { cursor: nwse-resize; }
  .ne, .sw { cursor: nesw-resize; }
  .g { stroke: #d6006c; stroke-width: .06; stroke-dasharray: .2 .12; pointer-events: none; }
  .s { fill: #d9480f; stroke: #fff; stroke-width: .05; cursor: grab; }
  .bo { fill: #1c2329; stroke: #ffd84a; stroke-width: .09; cursor: grab; }
  .rd { fill: #c8102e; stroke: #fff; stroke-width: .05; cursor: grab; }
  p { margin: 8px 0; color: var(--secondary-text-color); line-height: 1.45; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; align-items: end; }
  label.f { display: flex; flex-direction: column; gap: 4px; flex: 1 1 130px; min-width: 0; }
  label.c { display: flex; gap: 8px; align-items: center; min-height: 32px; }
  input:not([type=checkbox]), select, button {
    font: inherit; min-height: 38px; box-sizing: border-box; width: 100%; padding: 0 10px; border-radius: 6px;
    border: 1px solid var(--divider-color); background: var(--card-background-color, #fff); color: inherit;
  }
  input:disabled { opacity: .5; }
  button { width: auto; cursor: pointer; padding: 0 14px; }
  button.del { color: var(--error-color, #c62828); }
  label.c.sub { padding-left: 28px; }
  .colors { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 8px 0; }
  .colors input { width: 44px; padding: 2px; }
  summary { cursor: pointer; font-size: 16px; font-weight: 500; padding: 10px 0; }
  .checks { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); }
  h3 { font-size: 16px; font-weight: 500; margin: 20px 0 4px; }
`;

/** Sets an option, or removes it when it is empty or off, to keep the configuration short. */
function setOption(target, key, value) {
  const empty = value === undefined || value === "" || value === false || (Array.isArray(value) && !value.length);
  if (empty) delete target[key];
  else target[key] = value;
}

/** The list with "item" added or removed. */
const toggled = (list, item, on) => (on ? [...new Set([...list, item])] : list.filter((other) => other !== item));

class IndoorHeatmapCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._selected = 0;
    this.shadowRoot.innerHTML = `<style>${EDITOR_CSS}</style>
      <div id="top"></div><svg></svg><div id="panel"></div>`;
    this._svg = this.shadowRoot.querySelector("svg");
    this._svg.addEventListener("pointerdown", (e) => this._down(e));
    this._svg.addEventListener("pointermove", (e) => this._move(e));
    this._svg.addEventListener("pointerup", () => this._up());
    this._svg.addEventListener("pointercancel", () => this._up());
    this.shadowRoot.addEventListener("change", (e) => this._change(e));
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
  }

  setConfig(config) {
    // HA sends our own change back: do not rebuild fields while the user is typing.
    if (this._config && JSON.stringify(config) === JSON.stringify(this._config)) return;
    this._config = structuredClone(config);
    this._draw();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._draw();
  }

  get _t() {
    return translator(this._hass, this._config);
  }

  get _rooms() {
    return this._config.rooms;
  }

  _draw() {
    if (!this._config || !this._hass) return;
    // Working copy: the draft layout is only saved on the first change.
    if (!this._rooms?.length) this._config.rooms = autoRooms(this._hass);
    this._selected = clamp(this._selected, 0, Math.max(0, this._rooms.length - 1));
    const floors = floorsOf(this._rooms);
    if (!floors.includes(this._floor)) this._floor = floorOf(this._rooms[this._selected]);
    this._drawTop(floors);
    this._drawPlan();
    this._drawPanel();
  }

  _drawTop(floors) {
    const c = this._config;
    const t = this._t;
    const field = (key, label, type = "text") =>
      `<label class="f">${label}<input data-key="${key}" type="${type}" step="any" value="${esc(c[key])}" ${type === "number" && c.auto_scale ? "disabled" : ""}></label>`;
    const floorSelect =
      floors.length > 1
        ? `<label class="f">${t("shown_floor")}<select data-act="floor">${floors
            .map((f) => `<option value="${esc(f)}" ${f === this._floor ? "selected" : ""}>${esc(f || t("no_floor"))}</option>`)
            .join("")}</select></label>`
        : "";
    const option = ([value, name], current) =>
      `<option value="${esc(value)}" ${value === (current ?? "") ? "selected" : ""}>${esc(name)}</option>`;
    const listOf = (...domains) =>
      Object.keys(this._hass.states)
        .filter((id) => domains.includes(id.split(".")[0]))
        .map((id) => [id, friendlyName(this._hass, id)])
        .sort((a, b) => a[1].localeCompare(b[1]))
        .map((o) => option(o, c.boiler?.entity))
        .join("");
    const boilerSelect = `<label class="f">${t("heat_source")}<select data-act="boiler"><option value="">${t("none")}</option>${listOf("climate")}
      <optgroup label="${t("other_entities")}">${listOf("switch", "binary_sensor")}</optgroup></select></label>`;
    const check = (key, checked) =>
      `<label class="c"><input type="checkbox" data-act="${key}" ${checked ? "checked" : ""}>${t(key)}</label>`;
    const custom = Array.isArray(c.palette);
    const palettes = [...Object.keys(PALETTES), "custom"].map((name) => [name, t(`palette_${name}`)]);
    const languages = [["", t("language_auto")], ["en", "English"], ["fr", "Français"]];
    const colors = custom
      ? `<div class="colors">${c.palette
          .map((color, i) => `<input type="color" data-color="${i}" value="${esc(color)}" aria-label="${t("palette_color", i + 1)}">`)
          .join("")}<button data-act="color_add">${t("color_add")}</button>${
          c.palette.length > 2 ? `<button data-act="color_remove">${t("color_remove")}</button>` : ""
        }</div>`
      : "";
    const top = this.shadowRoot.getElementById("top");
    const open = top.querySelector("details")?.open;
    top.innerHTML = `
      <div class="row">${field("title", t("title"))}${field("min", t("scale_min"), "number")}${field("max", t("scale_max"), "number")}</div>
      ${check("auto_scale", c.auto_scale)}${check("walls", c.walls)}
      <details ${open ? "open" : ""}><summary>${t("appearance")}</summary>
        <div class="row">
          <label class="f">${t("palette")}<select data-act="palette">${palettes.map((o) => option(o, custom ? "custom" : c.palette || "weather")).join("")}</select></label>
          <label class="f">${t("decimals")}<select data-act="decimals">${["0", "1", "2"].map((n) => option([n, n], String(c.decimals ?? 1))).join("")}</select></label>
          <label class="f">${t("language")}<select data-act="language">${languages.map((o) => option(o, c.language)).join("")}</select></label>
        </div>${colors}
        <div class="checks">${SHOW_KEYS.map((key) => check(key, c[key] !== false)).join("")}</div>
      </details>
      <div class="row">${boilerSelect}${floorSelect}<button data-act="add">${t("add_room")}</button></div>
      <p>${t("plan_help")}</p>`;
  }

  _drawPlan() {
    const visible = this._rooms
      .map((room, index) => ({ room, index }))
      .filter(({ room }) => floorOf(room) === this._floor);
    if (!this._drag) {
      const b = visible.length ? boundsOf(visible.map((v) => v.room)) : { x: 0, y: 0, w: 8, h: 6 };
      this._box = { x: Math.floor(b.x) - 1, y: Math.floor(b.y) - 1, w: Math.ceil(b.w) + 4, h: Math.ceil(b.h) + 4 };
    }
    const { x, y, w, h } = this._box;
    this._svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
    const zones = this._config.walls ? zonesOf(this._rooms) : [];
    let out = "";
    for (let i = x; i <= x + w; i++) out += `<line class="grid" x1="${i}" x2="${i}" y1="${y}" y2="${y + h}"/>`;
    for (let j = y; j <= y + h; j++) out += `<line class="grid" y1="${j}" y2="${j}" x1="${x}" x2="${x + w}"/>`;
    for (const { room, index } of visible) {
      const on = index === this._selected;
      const zone = zones.indexOf(room.zone);
      const fill = zone < 0 ? "" : `style="fill:${ZONE_COLORS[zone % ZONE_COLORS.length]}"`;
      out += `<rect class="r${on ? " on" : ""}" ${fill} data-room="${index}" x="${room.x}" y="${room.y}" width="${room.w}" height="${room.h}"/>
        <text class="t" x="${room.x + 0.2}" y="${room.y + 0.5}">${esc(room.name)}</text>
        ${zone < 0 ? "" : `<text class="z" x="${room.x + 0.2}" y="${room.y + 0.88}">${esc(room.zone)}</text>`}`;
    }
    const { sensors, radiators } = readHome(this._hass, this._config, this._rooms);
    const here = (item) => floorOf(this._rooms[item.roomIndex]) === this._floor;
    for (const s of sensors.filter(here)) {
      out += `<circle class="s" data-sensor="${esc(s.key)}" data-in="${s.roomIndex}" cx="${s.x}" cy="${s.y}" r=".2"><title>${esc(friendlyName(this._hass, s.id))}</title></circle>`;
    }
    for (const o of radiators.filter(here)) {
      out += `<rect class="rd" data-sensor="${esc(o.id)}" data-in="${o.roomIndex}" x="${o.x - 0.19}" y="${o.y - 0.19}" width=".38" height=".38" rx=".06"><title>${esc(friendlyName(this._hass, o.id))}</title></rect>`;
    }
    const boiler = visible.length
      ? buildBoiler(this._hass, this._config, this._floor, boundsOf(visible.map((v) => v.room)))
      : null;
    if (boiler) {
      out += `<circle class="bo" data-boiler="1" cx="${boiler.x}" cy="${boiler.y}" r=".28"><title>${esc(friendlyName(this._hass, boiler.id))}</title></circle>`;
    }
    // Handles and guides on top: a sensor placed in a corner must not hide them.
    const selected = this._rooms[this._selected];
    if (selected && floorOf(selected) === this._floor) {
      for (const corner of ["nw", "ne", "sw", "se"]) {
        const cx = selected.x + (corner[1] === "e" ? selected.w : 0);
        const cy = selected.y + (corner[0] === "s" ? selected.h : 0);
        out += `<rect class="h ${corner}" data-resize="${this._selected}" data-corner="${corner}" x="${cx - 0.2}" y="${cy - 0.2}" width=".4" height=".4"/>`;
      }
    }
    const { x: gx, y: gy } = this._drag?.guides || {};
    if (gx != null) out += `<line class="g" x1="${gx}" x2="${gx}" y1="${y}" y2="${y + h}"/>`;
    if (gy != null) out += `<line class="g" y1="${gy}" y2="${gy}" x1="${x}" x2="${x + w}"/>`;
    this._svg.innerHTML = out;
  }

  _drawPanel() {
    const t = this._t;
    const panel = this.shadowRoot.getElementById("panel");
    const room = this._rooms[this._selected];
    if (!room) {
      panel.innerHTML = `<p>${t("first_room")}</p>`;
      return;
    }
    const hass = this._hass;
    const byName = (a, b) => a[1].localeCompare(b[1]);
    const areas = Object.values(hass.areas || {}).map((a) => [a.area_id, a.name]).sort(byName);
    const excluded = new Set(this._config.exclude || []);
    const detected = detectEntities(hass);
    const { sensors, radiators } = roomEntities(hass, room, detected);
    const own = [...sensors, ...radiators];
    const others = Object.keys(hass.states)
      .filter((id) => (isTemperature(hass, id) && !detected.thermostatOf(id)) || id.startsWith("climate."))
      .filter((id) => !own.includes(id))
      .map((id) => [id, friendlyName(hass, id)])
      .sort(byName);
    const spaces = openSpaces(this._rooms);
    const mates = this._rooms.filter((r, i) => i !== this._selected && spaces[i] === spaces[this._selected]);
    let zoneNote = t("zone_help");
    if (mates.length) {
      zoneNote = t("zone_with", mates.map((r) => esc(r.name || t("unnamed_room"))).join(", "));
    } else if (room.zone) {
      zoneNote = t("zone_alone");
    }
    const zoneHtml = this._config.walls
      ? `<div class="row"><label class="f">${t("zone")}<input data-room-key="zone" list="zones" value="${esc(room.zone)}">
          <datalist id="zones">${zonesOf(this._rooms).map((z) => `<option value="${esc(z)}"></option>`).join("")}</datalist></label></div>
        <p>${zoneNote}</p>`
      : "";
    panel.innerHTML = `
      <h3>${esc(room.name || t("unnamed_room"))}</h3>
      <div class="row">
        <label class="f">${t("name")}<input data-room-key="name" value="${esc(room.name)}"></label>
        <label class="f">${t("floor")}<input data-room-key="floor" value="${esc(room.floor)}"></label>
        <label class="f">${t("area")}<select data-room-key="area"><option value="">${t("none")}</option>${areas
          .map(([id, name]) => `<option value="${esc(id)}" ${id === room.area ? "selected" : ""}>${esc(name)}</option>`)
          .join("")}</select></label>
      </div>
      <div class="row">${["x", "y", "w", "h"]
        .map((k) => `<label class="f">${t(`room_${k}`)}<input type="number" step="0.05" ${k === "w" || k === "h" ? `min="${MIN_ROOM}"` : ""} data-size="${k}" value="${room[k]}"></label>`)
        .join("")}</div>
      ${zoneHtml}
      ${sensors.length || radiators.some((id) => usesReading(this._config, id)) ? "" : `<p>${t("no_sensor")}</p>`}
      ${own
        .map(
          (id) =>
            `<label class="c"><input type="checkbox" data-use="${esc(id)}" ${excluded.has(id) ? "" : "checked"}>${esc(friendlyName(hass, id))}${id.startsWith("climate.") ? ` (${t("radiator")})` : ""}</label>${
              id.startsWith("climate.") && !excluded.has(id)
                ? `<label class="c sub"><input type="checkbox" data-reading="${esc(id)}" ${usesReading(this._config, id) ? "checked" : ""}>${t("use_measure")}</label>`
                : ""
            }`
        )
        .join("")}
      <div class="row">
        <label class="f">${t("attach")}<select data-act="attach"><option value="">${t("choose")}</option>${others
          .map(([id, name]) => `<option value="${esc(id)}">${esc(name)}</option>`)
          .join("")}</select></label>
        <button class="del" data-act="remove">${t("remove_room")}</button>
      </div>`;
  }

  _commit() {
    this._draw();
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: structuredClone(this._config) },
        bubbles: true,
        composed: true,
      })
    );
  }

  _point(event) {
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(this._svg.getScreenCTM().inverse());
    return [p.x, p.y];
  }

  _down(event) {
    const { room, resize, sensor, boiler } = event.target.dataset;
    if (boiler) {
      event.preventDefault();
      this._svg.setPointerCapture(event.pointerId);
      this._drag = { mode: "boiler", start: this._point(event), moved: false };
      return;
    }
    const index = Number(room ?? resize ?? event.target.dataset.in ?? NaN);
    if (!Number.isInteger(index)) return;
    event.preventDefault();
    this._svg.setPointerCapture(event.pointerId);
    this._selected = index;
    this._drag = {
      mode: sensor ? "sensor" : resize !== undefined ? "resize" : "move",
      sensor,
      corner: event.target.dataset.corner,
      start: this._point(event),
      from: { ...this._rooms[index] },
      moved: false,
    };
    this._drawPlan();
    this._drawPanel();
  }

  _move(event) {
    const drag = this._drag;
    if (!drag) return;
    const [x, y] = this._point(event);
    const dx = x - drag.start[0];
    const dy = y - drag.start[1];
    if (!drag.moved && Math.hypot(dx, dy) < 0.05) return;
    drag.moved = true;
    if (drag.mode === "boiler") {
      this._config.boiler = { ...this._config.boiler, x: round3(x), y: round3(y) };
      this._drawPlan();
      return;
    }
    const room = this._rooms[this._selected];
    if (drag.mode !== "sensor") {
      const { from, corner } = drag;
      const others = this._rooms.filter((r) => r !== room && floorOf(r) === this._floor);
      // Moving drives both edges of the axis, resizing only one.
      const drive = (pos, size, moved, atEnd) => {
        const start = from[pos];
        const end = start + from[size];
        const edges = corner ? [atEnd ? end : start] : [start, end];
        const targets = others.flatMap((r) => [r[pos], r[pos] + r[size]]);
        const { offset, guide } = snapOffset(edges, targets, moved);
        const a = corner && atEnd ? start : Math.min(start + offset, corner ? end - MIN_ROOM : Infinity);
        const b = corner && !atEnd ? end : Math.max(end + offset, corner ? start + MIN_ROOM : -Infinity);
        room[pos] = round3(a);
        room[size] = round3(b - a);
        return guide;
      };
      drag.guides = {
        x: drive("x", "w", dx, corner?.[1] === "e"),
        y: drive("y", "h", dy, corner?.[0] === "s"),
      };
    } else {
      const ratio = (v) => Math.round(clamp(v, 0.03, 0.97) * 100) / 100;
      this._config.positions = {
        ...this._config.positions,
        [drag.sensor]: [ratio((x - room.x) / room.w), ratio((y - room.y) / room.h)],
      };
    }
    this._drawPlan();
  }

  _up() {
    const moved = this._drag?.moved;
    this._drag = null;
    if (moved) this._commit();
  }

  _change(event) {
    const el = event.target;
    const { key, roomKey, use, act, size, color, reading } = el.dataset;
    const config = this._config;
    if (act === "floor") {
      this._floor = el.value;
      this._selected = this._rooms.findIndex((r) => floorOf(r) === this._floor);
      this._draw();
      return;
    }
    if (key) setOption(config, key, el.type === "number" && el.value !== "" ? Number(el.value) : el.value);
    else if (roomKey) this._changeRoom(roomKey, el.value.trim());
    else if (size) this._changeSize(size, el.value);
    else if (color) config.palette = config.palette.map((c, i) => (i === Number(color) ? el.value : c));
    else if (use) setOption(config, "exclude", toggled(config.exclude || [], use, !el.checked));
    else if (reading) {
      // "true" means every thermostat: turn it into a list before changing one.
      const used = Object.keys(this._hass.states).filter((id) => id.startsWith("climate.") && usesReading(config, id));
      setOption(config, "thermostat_temperatures", toggled(used, reading, el.checked));
    } else if (!this._changeSetting(act, el)) return;
    this._commit();
  }

  _changeRoom(key, value) {
    const room = this._rooms[this._selected];
    setOption(room, key, value);
    if (key === "floor") this._floor = value;
    if (key === "area" && value && !room.name) room.name = this._hass.areas[value].name;
  }

  _changeSize(key, text) {
    const value = Number(text);
    const valid = text !== "" && Number.isFinite(value) && (key === "x" || key === "y" || value >= MIN_ROOM);
    if (valid) this._rooms[this._selected][key] = round3(value);
  }

  /** Applies a general setting. Returns whether there is something to save. */
  _changeSetting(act, el) {
    const config = this._config;
    if (SHOW_KEYS.includes(act)) {
      if (el.checked) delete config[act];
      else config[act] = false;
    } else if (act === "walls" || act === "auto_scale") {
      setOption(config, act, el.checked);
    } else if (act === "language") {
      setOption(config, act, el.value);
    } else if (act === "decimals") {
      config.decimals = Number(el.value);
    } else if (act === "palette") {
      const stops = paletteOf(config).map(rgbOf);
      // Custom colours start from the current ones, reduced to five.
      const custom = () => [0, 0.25, 0.5, 0.75, 1].map((k) => hexOf(colorAt(stops, k)));
      setOption(config, act, el.value === "custom" ? custom() : el.value === "weather" ? "" : el.value);
    } else if (act === "attach" && el.value) {
      const room = this._rooms[this._selected];
      room.entities = [...(room.entities || []), el.value];
    } else if (act === "boiler") {
      setOption(config, act, el.value && { ...config.boiler, entity: el.value });
      // New heat source: centred on the floor shown, to be dragged afterwards.
      if (el.value && config.boiler.x === undefined) setOption(config.boiler, "floor", this._floor);
    } else {
      return false;
    }
    return true;
  }

  _click(event) {
    const act = event.target.dataset?.act;
    if (act === "add") {
      const visible = this._rooms.filter((r) => floorOf(r) === this._floor);
      const b = visible.length ? boundsOf(visible) : { x: 0, y: 0, w: 0, h: 0 };
      const room = { name: this._t("new_room"), x: b.x + b.w, y: b.y, w: 3, h: 3 };
      if (this._floor) room.floor = this._floor;
      this._rooms.push(room);
      this._selected = this._rooms.length - 1;
      this._commit();
    } else if (act === "color_add") {
      this._config.palette = [...this._config.palette, this._config.palette.at(-1)];
      this._commit();
    } else if (act === "color_remove") {
      this._config.palette = this._config.palette.slice(0, -1);
      this._commit();
    } else if (act === "remove") {
      this._rooms.splice(this._selected, 1);
      this._selected = Math.max(0, this._rooms.findIndex((r) => floorOf(r) === this._floor));
      this._commit();
    }
  }
}

if (!customElements.get("indoor-heatmap-card")) {
  customElements.define("indoor-heatmap-card", IndoorHeatmapCard);
  customElements.define("indoor-heatmap-card-editor", IndoorHeatmapCardEditor);
  const t = translator();
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "indoor-heatmap-card",
    name: t("card_name"),
    description: t("card_description"),
    preview: true,
    documentationURL: "https://github.com/cyrmont/indoor-heatmap-card",
  });
}

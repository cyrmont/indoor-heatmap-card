// Run with: node --test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The card is a plain browser script: run it with the few globals it needs when loading.
const source = readFileSync(new URL("../dist/indoor-heatmap-card.js", import.meta.url), "utf8");
const names = "TEXTS, translator, snapOffset, autoScale, scaleOf, colorAt, inkOn, touching, openSpaces, makeField, readHome, onFloor, statusOf, setOption, toggled";
const card = new Function("HTMLElement", "customElements", "window", "document", "navigator", `${source}\nreturn { ${names} };`)(
  class {},
  { get: () => undefined, define: () => {} },
  {},
  { documentElement: { lang: "en" } },
  { language: "en" }
);

const climate = (hvac_action, extra = {}) => ({ state: "heat", attributes: { hvac_action, ...extra } });
const sensor = (value, unit = "°C") => ({
  state: String(value),
  attributes: { device_class: "temperature", unit_of_measurement: unit },
});
function home(states, areas = {}, devices = {}) {
  const entities = Object.fromEntries(
    Object.keys(states).map((id) => [id, { area_id: areas[id], device_id: devices[id] }])
  );
  return { states, entities, devices: {}, config: { unit_system: { temperature: "°C" } } };
}
const kitchen = { name: "Kitchen", area: "kitchen", x: 0, y: 0, w: 4, h: 4 };

test("every language has the same texts, of the same kind", () => {
  const { en, ...others } = card.TEXTS;
  for (const [language, texts] of Object.entries(others)) {
    assert.deepEqual(Object.keys(texts).sort(), Object.keys(en).sort(), language);
    for (const key of Object.keys(en)) assert.equal(typeof texts[key], typeof en[key], `${language}.${key}`);
  }
});

test("language: option first, then Home Assistant, then English", () => {
  assert.equal(card.translator({ locale: { language: "fr" } })("idle"), "au repos");
  assert.equal(card.translator({ locale: { language: "fr" } }, { language: "en" })("idle"), "idle");
  assert.equal(card.translator({ locale: { language: "de" } })("idle"), "idle");
});

test("a dragged room snaps to its neighbour, else to the grid", () => {
  const near = card.snapOffset([0, 3], [5.1], 2);
  assert.equal(near.guide, 5.1);
  assert.ok(Math.abs(near.offset - 2.1) < 1e-9);
  assert.deepEqual(card.snapOffset([0, 3], [], 2.05), { offset: 2, guide: null });
  assert.deepEqual(card.snapOffset([1.13, 4], [], 0.05), { offset: 0, guide: null });
});

test("the automatic scale covers the readings and leaves out a freezing balcony", () => {
  assert.deepEqual(card.autoScale([19.2, 20.4, 21.3], false), { min: 19, max: 22 });
  const winter = card.autoScale([19, 19.5, 20, 20.5, 21, -8], false);
  assert.ok(winter.min > 5 && winter.max >= 21 && winter.max - winter.min <= 10);
  assert.equal(card.autoScale([], false), null);
});

test("a fixed scale keeps min below max", () => {
  assert.deepEqual(card.scaleOf({}, [], false), { auto: false, min: 14, max: 28, step: 1 });
  assert.equal(card.scaleOf({ max: 10 }, [], false).min, 9);
  assert.equal(card.scaleOf({ min: 40 }, [], false).max, 41);
});

test("text stays readable on dark and light colours", () => {
  assert.equal(card.inkOn([16, 16, 64]), "#ffffff");
  assert.equal(card.inkOn([250, 218, 70]), "#14202a");
  assert.deepEqual(card.colorAt([[0, 0, 0], [100, 200, 50]], 0.5), [50, 100, 25]);
});

test("a radiator heats only if its valve is open and the heat source runs", () => {
  const read = (valve, boiler, config = { boiler: { entity: "switch.boiler" } }) => {
    const hass = home({ "climate.valve": climate(valve), "switch.boiler": { state: boiler, attributes: {} } }, { "climate.valve": "kitchen" });
    const [radiator] = card.readHome(hass, config, [kitchen]).radiators;
    return card.statusOf(radiator);
  };
  assert.equal(read("heating", "on"), "heating");
  assert.equal(read("heating", "off"), "valve_waiting");
  assert.equal(read("idle", "on"), "idle");
  assert.equal(read("cooling", "off"), "cooling");
  assert.equal(read("heating", "off", {}), "heating");
});

test("a valve's reading is ignored unless it is asked for", () => {
  const hass = home(
    { "climate.valve": climate("idle", { current_temperature: 25 }), "sensor.valve": sensor(25), "sensor.kitchen": sensor(19) },
    { "climate.valve": "kitchen", "sensor.valve": "kitchen", "sensor.kitchen": "kitchen" },
    { "climate.valve": "valve", "sensor.valve": "valve" }
  );
  const values = (config) => card.readHome(hass, config, [kitchen]).sensors.map((s) => s.value);
  assert.deepEqual(values({}), [19]);
  assert.deepEqual(values({ thermostat_temperatures: ["climate.valve"] }), [19, 25]);
  assert.deepEqual(values({ thermostat_temperatures: true, exclude: ["climate.valve"] }), [19]);
});

test("readings are converted and unavailable sensors have no value", () => {
  const hass = home({ "sensor.a": sensor(68, "°F"), "sensor.b": sensor("unavailable") }, { "sensor.a": "kitchen", "sensor.b": "kitchen" });
  assert.deepEqual(card.readHome(hass, {}, [kitchen]).sensors.map((s) => s.value), [20, null]);
});

test("each floor gets its own rooms and sensors", () => {
  const hass = home({ "sensor.a": sensor(20), "sensor.b": sensor(18) }, { "sensor.a": "kitchen", "sensor.b": "attic" });
  const rooms = [{ ...kitchen, floor: "Ground" }, { name: "Attic", area: "attic", floor: "Top", x: 0, y: 0, w: 4, h: 4 }];
  const top = card.onFloor(card.readHome(hass, {}, rooms), "Top");
  assert.deepEqual(top.sensors.map((s) => [s.id, s.roomIndex]), [["sensor.b", 0]]);
});

test("walls keep temperatures apart, except between adjoining rooms of a zone", () => {
  const rooms = [
    { x: 0, y: 0, w: 4, h: 4, zone: "open" },
    { x: 4, y: 0, w: 4, h: 4, zone: "open" },
    { x: 8, y: 0, w: 4, h: 4 },
  ];
  assert.deepEqual(card.openSpaces(rooms), [0, 0, 2]);
  assert.equal(card.touching(rooms[0], { x: 4, y: 4, w: 1, h: 1 }), false);
  const sensors = [{ roomIndex: 0, x: 2, y: 2, value: 22 }, { roomIndex: 2, x: 10, y: 2, value: 10 }];
  const field = card.makeField(sensors, rooms, true);
  assert.equal(field(6, 2, 1), 22);
  assert.equal(field(8.1, 2, 2), 10);
  assert.ok(card.makeField(sensors, rooms, false)(6, 2, 1) < 22);
  assert.equal(card.makeField([{ ...sensors[0], value: null }], rooms, true), null);
});

test("empty options are removed, but zero is kept", () => {
  const config = { title: "x", walls: true, exclude: ["a"] };
  card.setOption(config, "title", "");
  card.setOption(config, "walls", false);
  card.setOption(config, "exclude", card.toggled(config.exclude, "a", false));
  card.setOption(config, "min", 0);
  assert.deepEqual(config, { min: 0 });
});

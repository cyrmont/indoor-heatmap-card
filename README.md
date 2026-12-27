# Indoor Heatmap Card

A Home Assistant dashboard card that shows the temperatures of your home like a weather map: a colour gradient over your floor plan, with isotherm lines, sensors and radiators.

[Version française](README.fr.md)

![The card, with a house of five rooms](images/card.jpg)

- **Starts by itself.** It finds your temperature sensors through their Home Assistant areas and proposes a draft layout.
- **Visual editor.** Drag and resize rooms, which snap to each other, and place sensors where they really are.
- **Walls and open spaces.** Each room keeps its own temperature, and adjoining rooms in the same zone share a gradient.
- **Heating.** Radiators glow only when they really heat: valve open *and* heat source running.
- **Several floors, °C and °F, English and French.**

It works entirely in your browser, with no dependency.

## Installation

### Marketplace (Home Assistant 2026.11 or later)

[![Open this repository in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=cyrmont&repository=indoor-heatmap-card&category=plugin)

Use the button above, or:

1. In **Settings → Marketplace**, select **Add from link** (this needs a connected GitHub account).
2. Paste `https://github.com/cyrmont/indoor-heatmap-card` and select **Add**.
3. Open **Indoor Heatmap Card**, install it, then reload your browser.

### HACS (Home Assistant 2026.10 or earlier)

In HACS, open the menu ⋮ → **Custom repositories**, paste the same address and choose the type **Dashboard**.

### Manual

1. Copy `dist/indoor-heatmap-card.js` to `/config/www/`.
2. In **Settings → Dashboards → ⋮ → Resources**, add `/local/indoor-heatmap-card.js` as a **JavaScript module**.

Then edit a dashboard, add a card and look for **Indoor Heatmap**.

## Visual editor

![The visual editor](images/editor.jpg)

Everything can be set in the editor except `positions` in exact numbers. Until you change the layout, the card keeps following your areas.

## Options

| Option | Default | Description |
| --- | --- | --- |
| `title` | none | Title of the card |
| `rooms` | from your areas | List of rooms, see below |
| `walls` | `false` | Each room or zone only uses its own sensors |
| `auto_scale` | `false` (`true` for a card added from the picker) | Colours follow the current temperatures |
| `min`, `max` | `14`, `28` (°F: `57`, `82`) | Fixed scale, ignored with `auto_scale` |
| `palette` | `weather` | `weather`, `classic`, `colorblind`, or a list of at least two colours: `["#3366cc", "#ffcc00"]` |
| `decimals` | `1` | `0`, `1` or `2` |
| `language` | same as Home Assistant | `en` or `fr` |
| `boiler` | none | Heat source: `entity` (`climate`, `switch` or `binary_sensor`), `x`, `y` in metres, `floor` |
| `thermostat_temperatures` | none | `true`, or a list of `climate` entities whose reading is used as a sensor |
| `exclude` | none | Entities to leave out |
| `positions` | automatic | Place of each entity in its room, from 0 to 1: `sensor.kitchen: [0.5, 0.7]` |
| `show_names`, `show_temperatures`, `show_sensors`, `show_radiators`, `show_isotherms`, `show_scale`, `show_notes` | `true` | Set to `false` to hide that part |

Each room has:

| Option | Description |
| --- | --- |
| `x`, `y`, `w`, `h` | Position and size in metres (required) |
| `name` | Name shown |
| `area` | Home Assistant area id: its sensors and radiators are added |
| `entities` | Extra sensors or thermostats |
| `floor` | Floor name; each floor gets a tab |
| `zone` | With `walls`, adjoining rooms with the same zone share a gradient |

```yaml
type: custom:indoor-heatmap-card
title: Home temperatures
auto_scale: true
walls: true
boiler:
  entity: climate.boiler
  x: 7
  y: 1
rooms:
  - { name: Living room, area: living_room, zone: open, x: 0, y: 0, w: 6, h: 4 }
  - { name: Kitchen, area: kitchen, zone: open, x: 6, y: 0, w: 4, h: 4 }
  - { name: Bedroom, area: bedroom, x: 0, y: 4, w: 5, h: 3 }
```

## Good to know

- **Radiator valves are not used as sensors**, because they measure next to a hot radiator. If you only have a wall thermostat, tick **Use its temperature reading** under it in the editor.
- **Orange radiator icon:** the valve is open but the heat source is idle. Without a `boiler`, an open valve counts as heating.
- **Heating state** comes from the `hvac_action` attribute. Thermostats that do not provide it always look idle.
- **Between sensors, colours are an estimate** (inverse distance weighting), not a measurement. Rooms marked ≈ have no reading.

Tested on Home Assistant 2026.12. Older versions may work but have not been tried.

## Development

There is no build step: edit `dist/indoor-heatmap-card.js`, then run the tests with `node --test`. To try the demo, run `python -m http.server` in this folder and open `http://localhost:8000/demo/`. To add a language, add a block to `TEXTS` and an entry to `languages` in the editor.

## License

[MIT](LICENSE)

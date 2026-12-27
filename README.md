# Dynamic Entity Card for Home Assistant

Build dashboard cards around the information you care about. Combine live
entities, artwork, styled text and a status ribbon into a single card. Choose
a layout in the visual editor and use Home Assistant templates to make the
design respond to your home.

The examples below were rendered in Home Assistant with sample values.

| Saint of the day | Electric vehicle |
| --- | --- |
| <img src="examples/screenshots/03-saint.jpg" alt="Artwork-led Saint Stephen card in warm gold tones" width="440"> | <img src="examples/screenshots/02-ev.jpg" alt="Blue EV console with battery level and charging ribbon" width="440"> |
| [View YAML](examples/showcase/03-saint.yaml) | [View YAML](examples/showcase/02-ev.yaml) |
| Solar production | Picture scenes |
| <img src="examples/screenshots/04-solar.jpg" alt="Green solar card with large power reading and battery ribbon" width="440"> | <img src="examples/screenshots/09-picture-scenes.jpg" alt="Night scene artwork with violet typography" width="440"> |
| [View YAML](examples/showcase/04-solar.yaml) | [View YAML](examples/showcase/09-picture-scenes.yaml) |

## What you can do

- **Build a summary** with a main entity, several state or attribute rows,
  icons and optional artwork.
- **Choose a layout** from modern, classic, hero, centered and compact.
  Adjust picture size, borders and card size for your dashboard.
- **Style each row** with fonts, sizes, alignment, colors, bold and italic
  text. Set defaults for the whole card and override individual rows.
- **React to changes** with conditional colors, pictures and row visibility.
  Home Assistant Jinja templates also work in text and many style fields.
- **Add a status ribbon** for a short message or a scrolling ticker with
  adjustable speed and direction.
- **Choose what happens on tap** with more info, navigation, URLs, toggles or
  Home Assistant actions.

## Get started

### 1. Install the card

On recent Home Assistant versions, open **Settings → Marketplace**, select
**Add from link** and enter

`https://github.com/HPaulson/ha-dynamic-entity-card`

Choose **Dashboard** if asked, open **Dynamic Entity Card** and select
**Install**. Reload the browser when prompted.

On older installations, open HACS and add the repository as a custom
**Dashboard** repository, then install the card. See the
[Home Assistant Marketplace guide](https://www.home-assistant.io/integrations/marketplace/)
for the current interface.

For a manual installation, download `dynamic-entity-card.js` from the
[latest release](https://github.com/HPaulson/ha-dynamic-entity-card/releases/latest),
copy it to `config/www/`, and add `/local/dynamic-entity-card.js` as a
**JavaScript module** under **Settings → Dashboards → Resources**. Reload
the browser afterward.

### 2. Add a card

Open your dashboard, select **Edit dashboard → Add card**, and search for
**Dynamic Entity Card**. Pick an entity and layout in the editor.

You can also start in the code editor with this example and replace the
entity ID with one from your system.

```yaml
type: custom:dynamic-entity-card
entity: person.alex
```

### 3. Make it your own

The visual editor lets you add and reorder summary rows, select pictures,
change styles, set visibility and configure a ribbon or tap action. The
preview updates as you edit.

![Dynamic Entity Card visual editor with card settings and live preview](docs/visual-editor.jpg)

See the [visual editor guide](docs/visual-editor.md) for the available controls.

## Dashboard examples

Browse the [full example gallery](examples/README.md) for screenshots and
copyable YAML. Replace the example entity IDs with your own. Picture scenes
also need the [sample artwork](examples/assets/) copied to Home Assistant's
`www` directory as described in the gallery.

### Everyday summaries

| Presence | Laundry |
| --- | --- |
| <img src="examples/screenshots/01-presence.jpg" alt="Green presence card with avatar and home status" width="440"> | <img src="examples/screenshots/06-laundry.jpg" alt="Lavender laundry card with washing status and ribbon" width="440"> |
| [View YAML](examples/showcase/01-presence.yaml) | [View YAML](examples/showcase/06-laundry.yaml) |
| Server monitor | Reading room |
| <img src="examples/screenshots/05-server.jpg" alt="Dark server monitor with CPU and maintenance status" width="440"> | <img src="examples/screenshots/08-reading-room.jpg" alt="Purple reading room with elapsed time and quiet-hours ribbon" width="440"> |
| [View YAML](examples/showcase/05-server.yaml) | [View YAML](examples/showcase/08-reading-room.yaml) |

### Scrolling ribbons

![Animated status ribbon scrolling across a card in Home Assistant](examples/screenshots/12-audit-ticker.gif)

Long messages scroll within the available width. Set `speed` in CSS pixels
per second and `direction` to `left` or `right`. A speed of zero keeps the
message still. The ribbon respects reduced-motion preferences and pauses on
hover.

[View the option audit YAML](examples/option-audit.yaml) for ribbon and layout
examples.

### Templates and conditional styles

Use Home Assistant Jinja in display fields to change the card with the sun,
a sensor value or another state. This example changes its background, text
and ribbon as the sun crosses the horizon.

```yaml
type: custom:dynamic-entity-card
layout: centered
entity: sun.sun
background_color: "{{ '#25483c' if is_state('sun.sun', 'above_horizon') else '#30254b' }}"
content_items:
  - text: "{{ 'Daylight' if is_state('sun.sun', 'above_horizon') else 'Night watch' }}"
    font_family: Georgia, serif
    font_size: 20pt
    bold: true
    text_color: "{{ '#ffe4a4' if is_state('sun.sun', 'above_horizon') else '#d4c1ff' }}"
ticker:
  text: "{{ 'Sun above horizon' if is_state('sun.sun', 'above_horizon') else 'Sun below horizon' }}"
  speed: 0
```

[See the inline template example](examples/showcase/10-inline-templates.yaml)
and [the template reference](docs/yaml-reference.md#inline-templates).

## Configuration

Use the [card options guide](docs/card-options.md) for layouts, pictures,
sizing, rows, ribbons, conditions and tap actions. The
[complete YAML reference](docs/yaml-reference.md) lists every supported field
and compatibility alias.

The visual editor preserves additional YAML fields. Use the code editor for
nested logical conditions, ordered style overrides and advanced action data.

## Existing Person Card configurations

Existing `custom:ha-person-card` configurations remain supported. After
installing Dynamic Entity Card, remove the old card resource from
**Settings → Dashboards → Resources** and reload the browser. Keep one card
resource registered to avoid loading both versions.

You can keep your existing YAML or change its type to
`custom:dynamic-entity-card`. Existing `--ha-person-card-*` CSS variables
remain available as fallbacks for `--dynamic-entity-card-*`.

## Development

Run `npm ci` and `npm run check` to type-check, test and build the card.
See the [release guide](RELEASING.md) for the release workflow.

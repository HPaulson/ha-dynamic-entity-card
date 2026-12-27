# Dynamic Entity Card

A Home Assistant dashboard card for composed, templated entity summaries. Combine artwork, live values, styled rows and status ribbons in a focused visual editor. Developed from HA Person Card.

## Installation

For HACS, add the public card repository as a custom repository of type **Dashboard**, then install the card. HACS registers the resource when it manages dashboard resources. For manual installation, follow the steps below.

Build the JavaScript with `npm install` and `npm run build`, or obtain the built resource from a release. Copy `dist/dynamic-entity-card.js` to `www/dynamic-entity-card.js` in your Home Assistant configuration directory. In **Settings → Dashboards → Resources**, add `/local/dynamic-entity-card.js` as a JavaScript module. Reload the dashboard and add **Dynamic Entity Card**.

```yaml
type: custom:dynamic-entity-card
entity: person.alex
```

The visual editor supports layouts, artwork, ordered rows, styles, visibility, ribbons and tap actions. It preserves additional YAML fields. Use the YAML editor for advanced condition lists and nested logical rules. The [complete YAML reference](docs/yaml-reference.md) lists every field, including compatibility aliases and visibility conditions.

### Existing Person Card configurations

Existing `custom:ha-person-card` configurations remain supported. The card registers both card names and both editor names. You can keep your existing YAML or change its type to `custom:dynamic-entity-card`.

For a manual installation, replace the old resource entry with the new URL above and reload the dashboard. The build also produces `dist/ha-person-card.js` for installations that retain the legacy resource URL. Load only one resource entry to avoid unnecessary downloads.

CSS variables now support the `--dynamic-entity-card-*` prefix. Existing `--ha-person-card-*` variables remain available as fallbacks.

## Layout and card options

| Option | Description |
| --- | --- |
| `entity` | Main entity ID; supplies the name, state and picture in the modern layout and the default picture in other layouts. |
| `layout` | `modern`, `classic`, `hero`, `centered` or `compact`. Without a layout, an entity without `content_items` uses modern. |
| `name` | Override the name in modern layout. |
| `show_state` | Set to `false` to hide the modern layout's state row. |
| `icon` | Icon for the modern layout's fallback avatar when no custom picture is configured. |
| `picture` | Picture entity ID or picture configuration (below). |
| `picture_background`, `picture_background_conditions` | Default picture background and conditional colors. |
| `background_color`, `background_color_conditions` | Card background and conditional colors. `card_background` and `card_background_conditions` are aliases. |
| `border_color` | Picture border color. |
| `border` | Picture border settings: `color`, `color_conditions`, `entity` and entity visibility conditions. |
| `card_size` | In HA sections, `square` requests 6 columns and `wide` or `large` requests 12. Omit for the default 12. Other dashboard layouts control their own width. |
| `default` | Shared content row settings (below). |
| `content_items` | List of content rows. |
| `ticker` | Optional status strip. |
| `tap_action` | Action when the card is tapped or activated with the keyboard. |

Specify an entity, picture, content item or ticker.

### Pictures

A `picture` object accepts `entity`, `attribute` (defaults to `entity_picture`), `src`, `template`, `background_color`, `background_color_conditions`, `border_color`, `border_color_conditions` and `picture_conditions`. Use `src` for an image URL or local path such as `/local/portrait.png`. A template returns a picture URL. Picture conditions select a `src` or `template` using the same comparison fields as color conditions. Picture visibility can use the entity conditions described below.

### Sizing

Set `picture.size` to a CSS length such as `5rem` or a number of pixels to control the portrait diameter. The legacy `border.width` also sets the portrait diameter. Use `picture.border_width` or `border.thickness` for the frame thickness. Hero images use the available card width and the `--dynamic-entity-card-hero-ratio` aspect ratio (default `2.8 / 1`).

The ticker measures its available width after the icon and padding. Short messages are centered. Long messages repeat in a continuous track. `speed` is in CSS pixels per second, with zero disabling motion. The ticker respects reduced-motion preferences and pauses on hover. Adjust `--dynamic-entity-card-ticker-gap`, `--dynamic-entity-card-ticker-size` and `--dynamic-entity-card-img-size` in your theme as needed.

### Content rows

Each `content_items` entry accepts:

| Option | Description |
| --- | --- |
| `text`, `template`, `entity`, `attribute` | Static text, a Home Assistant template, or an entity value. A template takes precedence; otherwise text takes precedence over the entity. Attribute defaults to state. |
| `type` | `percentage` appends %, `temperature` appends °, `number` rounds to an integer. |
| `format` | Capitalize words and replace underscores when no `type` is set. |
| `icon` | MDI icon, entity ID whose icon is used, or an object with `value`, `name` or `template`. |
| `align`, `bold`, `italic`, `font_family`, `font_size` | Text style. Alignment is `left`, `center` or `right`; font size accepts a number in points or a CSS size such as `1.2rem`. |
| `text_color`, `background_color`, `icon_color` | CSS colors. Icon objects can also specify `icon_color`. |
| `*_conditions` | Conditional overrides for `align`, `bold`, `italic`, `font_size`, `text_color`, `background_color` and `icon_color`. |
| `condition_*` | Show or hide the row using the visibility fields below. |

The `default` object supplies `entity` and the row style fields and their conditional variants. Individual row values override these defaults.

### Ticker

`ticker` accepts `text`, `template`, `entity`, `attribute`, `icon`, `icon_color`, `bold`, `italic`, `font_family`, `font_size`, `text_color`, `background_color` and the corresponding conditional style fields. It also accepts the visibility fields below, `speed` and `direction` (`left` or `right`). The text scrolls when it overflows the available width.

### Conditions

Style condition lists are evaluated in order. Each entry supplies the property to apply, such as `color`, `bold`, `italic`, `align` or `font_size`, and a comparison:

```yaml
text_color_conditions:
  - entity: sensor.battery
    below: 20
    color: "#e35b64"
  - entity: sensor.battery
    color: "#42ad83"
```

Use `equals` for a state or value, or `above` and `below` for strict numeric bounds. `entity` overrides the context entity; `attribute` selects an attribute instead of state. The first matching entry wins.

For visibility, use an HA-style `visibility` list on a picture, border, content row or ticker. The list is combined with AND. State, numeric state, logical, user and template conditions are supported. See the [reference](docs/yaml-reference.md#visibility) for examples and legacy `condition_*` fields.

### Templates

Use HA Jinja directly in common text and style values. Templates update through HA’s template subscription.

```yaml
type: custom:dynamic-entity-card
entity: sun.sun
background_color: "{{ '#20324a' if is_state('sun.sun', 'above_horizon') else '#30254b' }}"
content_items:
  - text: "{{ 'Daylight' if is_state('sun.sun', 'above_horizon') else 'Night watch' }}"
    text_color: "{{ '#ffe4a4' if is_state('sun.sun', 'above_horizon') else '#d4c1ff' }}"
    bold: true
    font_size: 18
```

Inline templates also work for picture paths, icons, names, colors, alignment, font family and size, bold, italic, and ribbon speed and direction. See the [complete template field list](docs/yaml-reference.md#inline-templates). Explicit `template` fields and ordered `*_conditions` lists remain supported. Entity IDs and action targets stay literal.

### Tap actions

The default is `more-info` when the card has an entity. Set `action` to `none`, `more-info`, `toggle`, `navigate`, `url`, `perform-action` or `call-service`. Use `entity` to override the target for more-info or toggle, `navigation_path` for navigation, or `url_path` for a URL. Service actions accept `perform_action` or `service` as the domain and service name, plus optional `data` (or `service_data`) and `target`.

## When to use this card

Use Dynamic Entity Card for a compact, composed summary that combines a picture, several live values, custom typography and a status ribbon. A vehicle overview, solar dashboard or saint-of-the-day panel are good fits.

For a single entity with controls, start with the [Tile card](https://www.home-assistant.io/dashboards/tile/). Use the [Entities card](https://www.home-assistant.io/dashboards/entities/) for a conventional list and [Markdown](https://www.home-assistant.io/dashboards/markdown/) for flexible templated prose. HA’s dashboard visibility can show or hide any whole card. This card adds styling and visibility for individual rows and artwork. For highly customized buttons and CSS layouts, [button-card](https://github.com/custom-cards/button-card) is another established option. Dynamic Entity Card focuses on structured summaries and HA Jinja templates.

## Examples

### Saint of the day

![Saint of the day](examples/screenshots/03-saint.jpg)

[Dashboard YAML](examples/showcase/03-saint.yaml)

### Solar

![Solar](examples/screenshots/04-solar.jpg)

[Dashboard YAML](examples/showcase/04-solar.yaml)

[Browse the full example gallery](examples/README.md) for vehicle, presence, weather, laundry, reading room, picture scenes, layout samples and the animated ribbon.

## Development

Run `npm ci` and `npm run check` in this directory. See [release preparation](RELEASING.md) for the tag-based release workflow. The resource is written to `dist/dynamic-entity-card.js`. Configuration types are in `src/types/`.

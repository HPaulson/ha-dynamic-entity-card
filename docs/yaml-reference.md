# YAML reference

This reference is generated from the card's TypeScript interfaces. Run `node scripts/generate-yaml-reference.cjs` after changing the schema.

## Inline templates

Common display fields accept Jinja directly. Supported field names are picture, src, text, name, value, icon, color, background_color, picture_background, card_background, border_color, icon_color, text_color, font_family, font_size, align, bold, italic, size, border_width, width, thickness, speed and direction. Boolean results accept true, 1, yes or on. Numeric size results use the same units as numeric YAML values. Entity IDs and action targets remain literal. Explicit template fields continue to work.

## Visibility

Use `visibility` on a picture, border, content row or ticker. Conditions in the list must all pass. Supported HA-style conditions are `state` (entity, optional attribute, state and/or state_not), `numeric_state` (entity, optional attribute, above and/or below), `and`, `or`, `not` (nested conditions), and `user` (users list). Use `entity_id` for one entity or a list. The older `entity` spelling is also accepted. Numeric bounds can reference another entity. The card also supports `template` with `value_template`. Unknown conditions hide the item. Numeric bounds are exclusive. The card does not implement HA screen or location conditions.

```yaml
content_items:
  - text: Solar production
    visibility:
      - condition: numeric_state
        entity_id: sensor.solar_power
        above: 100
      - condition: or
        conditions:
          - condition: state
            entity_id: sun.sun
            state: above_horizon
          - condition: template
            value_template: "{{ is_state('input_boolean.show_solar', 'on') }}"
```

Legacy condition_* fields remain supported. When both forms are present, visibility must pass and the legacy rule must pass. A legacy condition_template replaces the other legacy checks. Template results true, 1, yes and on count as true.

Style and picture condition lists are evaluated in order. The first matching entry wins. An entry without comparison fields matches any available value. Specify entity to override the context entity and attribute to read an attribute. When no value matches, the static setting is used.

## Fields

### DynamicEntityCardConfig

| Field | Type | Meaning |
| --- | --- | --- |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `picture` | `string \| PictureConfig` | Image entity ID, URL, local path, or picture configuration. |
| `picture_background` | `string` | Legacy picture background color. Prefer picture.background_color. |
| `picture_background_conditions` | `ColorCondition[]` | Legacy picture background overrides. |
| `background_color` | `string` | CSS background color. |
| `background_color_conditions` | `ColorCondition[]` | Ordered color overrides for the background. |
| `card_background` | `string` | Legacy alias for background_color. |
| `card_background_conditions` | `ColorCondition[]` | Legacy alias for background_color_conditions. |
| `border` | `BorderConfig` | Legacy picture border configuration. |
| `border_color` | `string` | Picture border color. |
| `card_size` | `"square" \| "wide" \| "large"` | Section grid size. Square requests six columns; wide and large request twelve. |
| `layout` | `"modern" \| "classic" \| "hero" \| "centered" \| "compact"` | Card layout. Modern includes the entity name and state. |
| `show_state` | `boolean` | Show the state in the modern layout. |
| `name` | `string` | Card display name, or an alternate icon name or entity ID in an icon configuration. |
| `icon` | `string` | MDI icon, entity ID, or icon configuration. |
| `default` | `DefaultConfig` | Shared defaults for content rows. |
| `content_items` | `ContentItem[]` | Content rows in display order. |
| `ticker` | `TickerConfig` | Optional status ribbon. |
| `tap_action` | `CardActionConfig` | Action performed when the card is activated. |

### PictureConfig (extends BaseConditional)

| Field | Type | Meaning |
| --- | --- | --- |
| `template` | `string` | Home Assistant Jinja template. Its rendered result takes precedence over the static value. |
| `src` | `string` | Image URL or local path. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `attribute` | `string` | Read this attribute instead of the entity state. |
| `background_color` | `string` | CSS background color. |
| `background_color_conditions` | `ColorCondition[]` | Ordered color overrides for the background. |
| `size` | `string \| number` | Portrait diameter as a CSS length or a number of pixels. |
| `border_width` | `string \| number` | Picture border thickness as a CSS length or a number of pixels. |
| `border_color` | `string` | Picture border color. |
| `border_color_conditions` | `ColorCondition[]` | Ordered color overrides for the picture border. |
| `picture_conditions` | `PictureCondition[]` | Ordered image overrides. Each match supplies a URL or template. |

### BorderConfig (extends BaseConditional)

| Field | Type | Meaning |
| --- | --- | --- |
| `width` | `string \| number` | Legacy portrait diameter. Prefer picture.size. |
| `thickness` | `string \| number` | Legacy border thickness. Prefer picture.border_width. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `color` | `string` | Border color or the color to apply when a color condition matches. |
| `color_conditions` | `ColorCondition[]` | Ordered border-color overrides. |

### DefaultConfig

| Field | Type | Meaning |
| --- | --- | --- |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `align` | `"left" \| "center" \| "right"` | Text alignment. |
| `align_conditions` | `AlignCondition[]` | Ordered alignment overrides. |
| `bold` | `boolean` | Use bold text. |
| `bold_conditions` | `BoldCondition[]` | Ordered bold overrides. |
| `italic` | `boolean` | Use italic text. |
| `italic_conditions` | `ItalicCondition[]` | Ordered italic overrides. |
| `font_family` | `string` | CSS font family, including optional fallbacks. |
| `font_size` | `string \| number` | CSS font size or a number in points. |
| `font_size_conditions` | `FontSizeCondition[]` | Ordered font-size overrides. |
| `text_color` | `string` | CSS text color. |
| `text_color_conditions` | `ColorCondition[]` | Ordered text-color overrides. |
| `background_color` | `string` | CSS background color. |
| `background_color_conditions` | `ColorCondition[]` | Ordered color overrides for the background. |
| `icon_color` | `string` | CSS icon color. |
| `icon_color_conditions` | `ColorCondition[]` | Ordered icon-color overrides. |

### ContentItem (extends BaseConditional)

| Field | Type | Meaning |
| --- | --- | --- |
| `text` | `string` | Static text. Takes precedence over an entity value. |
| `template` | `string` | Home Assistant Jinja template. Its rendered result takes precedence over the static value. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `attribute` | `string` | Read this attribute instead of the entity state. |
| `icon` | `string \| IconConfig` | MDI icon, entity ID, or icon configuration. |
| `icon_color` | `string` | CSS icon color. |
| `icon_color_conditions` | `ColorCondition[]` | Ordered icon-color overrides. |
| `background_color` | `string` | CSS background color. |
| `background_color_conditions` | `ColorCondition[]` | Ordered color overrides for the background. |
| `type` | `"percentage" \| "temperature" \| "number"` | Format an entity value as percentage, temperature, or rounded number. |
| `format` | `boolean` | Capitalize words and replace underscores when type is absent. |
| `align` | `"left" \| "center" \| "right"` | Text alignment. |
| `align_conditions` | `AlignCondition[]` | Ordered alignment overrides. |
| `bold` | `boolean` | Use bold text. |
| `bold_conditions` | `BoldCondition[]` | Ordered bold overrides. |
| `italic` | `boolean` | Use italic text. |
| `italic_conditions` | `ItalicCondition[]` | Ordered italic overrides. |
| `font_family` | `string` | CSS font family, including optional fallbacks. |
| `font_size` | `number \| string` | CSS font size or a number in points. |
| `font_size_conditions` | `FontSizeCondition[]` | Ordered font-size overrides. |
| `text_color` | `string` | CSS text color. |
| `text_color_conditions` | `ColorCondition[]` | Ordered text-color overrides. |

### IconConfig

| Field | Type | Meaning |
| --- | --- | --- |
| `value` | `string` | MDI icon name or entity ID. |
| `name` | `string` | Card display name, or an alternate icon name or entity ID in an icon configuration. |
| `template` | `string` | Home Assistant Jinja template. Its rendered result takes precedence over the static value. |
| `icon_color` | `string` | CSS icon color. |
| `icon_color_conditions` | `ColorCondition[]` | Ordered icon-color overrides. |

### TickerConfig (extends BaseConditional)

| Field | Type | Meaning |
| --- | --- | --- |
| `text` | `string` | Static text. Takes precedence over an entity value. |
| `template` | `string` | Home Assistant Jinja template. Its rendered result takes precedence over the static value. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `attribute` | `string` | Read this attribute instead of the entity state. |
| `icon` | `string \| IconConfig` | MDI icon, entity ID, or icon configuration. |
| `icon_color` | `string` | CSS icon color. |
| `icon_color_conditions` | `ColorCondition[]` | Ordered icon-color overrides. |
| `bold` | `boolean` | Use bold text. |
| `bold_conditions` | `BoldCondition[]` | Ordered bold overrides. |
| `italic` | `boolean` | Use italic text. |
| `italic_conditions` | `ItalicCondition[]` | Ordered italic overrides. |
| `font_family` | `string` | CSS font family, including optional fallbacks. |
| `font_size` | `number \| string` | CSS font size or a number in points. |
| `font_size_conditions` | `FontSizeCondition[]` | Ordered font-size overrides. |
| `text_color` | `string` | CSS text color. |
| `text_color_conditions` | `ColorCondition[]` | Ordered text-color overrides. |
| `background_color` | `string` | CSS background color. |
| `background_color_conditions` | `ColorCondition[]` | Ordered color overrides for the background. |
| `speed` | `number` | Ticker speed in CSS pixels per second. Zero disables scrolling. |
| `direction` | `"left" \| "right"` | Ticker movement direction. |

### CardActionConfig

| Field | Type | Meaning |
| --- | --- | --- |
| `action` | `"none" \| "more-info" \| "toggle" \| "navigate" \| "url" \| "perform-action" \| "call-service"` | Action to perform. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `navigation_path` | `string` | Dashboard path for navigate. |
| `url_path` | `string` | URL for url. |
| `perform_action` | `string` | Domain and service name for perform-action. |
| `service` | `string` | Legacy service name for call-service. |
| `data` | `Record<string, unknown>` | Service data for a service action. |
| `service_data` | `Record<string, unknown>` | Legacy alias for data. |
| `target` | `Record<string, unknown>` | Home Assistant service target. |

### BaseConditional

| Field | Type | Meaning |
| --- | --- | --- |
| `visibility` | `VisibilityCondition[]` | HA-style conditions combined with AND. See visibility below. |
| `condition_entity` | `string` | Legacy visibility entity. |
| `condition_attribute` | `string` | Legacy visibility attribute. |
| `condition_state` | `string \| string[]` | Legacy allowed state or list of states. |
| `condition_not_state` | `string \| string[]` | Legacy excluded state or list of states. |
| `condition_above` | `number` | Legacy exclusive numeric lower bound. |
| `condition_below` | `number` | Legacy exclusive numeric upper bound. |
| `condition_template` | `string` | Legacy Jinja visibility override. Prefer visibility with a template condition. |

### ColorCondition

| Field | Type | Meaning |
| --- | --- | --- |
| `color` | `string` | Border color or the color to apply when a color condition matches. |
| `above` | `number` | Exclusive numeric lower bound. |
| `below` | `number` | Exclusive numeric upper bound. |
| `equals` | `number \| string` | State or numeric value to match, ignoring text case. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `attribute` | `string` | Read this attribute instead of the entity state. |

### BoldCondition

| Field | Type | Meaning |
| --- | --- | --- |
| `bold` | `boolean` | Use bold text. |
| `above` | `number` | Exclusive numeric lower bound. |
| `below` | `number` | Exclusive numeric upper bound. |
| `equals` | `number \| string` | State or numeric value to match, ignoring text case. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `attribute` | `string` | Read this attribute instead of the entity state. |

### ItalicCondition

| Field | Type | Meaning |
| --- | --- | --- |
| `italic` | `boolean` | Use italic text. |
| `above` | `number` | Exclusive numeric lower bound. |
| `below` | `number` | Exclusive numeric upper bound. |
| `equals` | `number \| string` | State or numeric value to match, ignoring text case. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `attribute` | `string` | Read this attribute instead of the entity state. |

### AlignCondition

| Field | Type | Meaning |
| --- | --- | --- |
| `align` | `"left" \| "center" \| "right"` | Text alignment. |
| `above` | `number` | Exclusive numeric lower bound. |
| `below` | `number` | Exclusive numeric upper bound. |
| `equals` | `number \| string` | State or numeric value to match, ignoring text case. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `attribute` | `string` | Read this attribute instead of the entity state. |

### FontSizeCondition

| Field | Type | Meaning |
| --- | --- | --- |
| `font_size` | `number \| string` | CSS font size or a number in points. |
| `above` | `number` | Exclusive numeric lower bound. |
| `below` | `number` | Exclusive numeric upper bound. |
| `equals` | `number \| string` | State or numeric value to match, ignoring text case. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `attribute` | `string` | Read this attribute instead of the entity state. |

### PictureCondition

| Field | Type | Meaning |
| --- | --- | --- |
| `src` | `string` | Image URL or local path. |
| `above` | `number` | Exclusive numeric lower bound. |
| `below` | `number` | Exclusive numeric upper bound. |
| `equals` | `number \| string` | State or numeric value to match, ignoring text case. |
| `entity` | `string` | Entity ID used as the value or comparison context. See the section for its role. |
| `attribute` | `string` | Read this attribute instead of the entity state. |
| `template` | `string` | Home Assistant Jinja template. Its rendered result takes precedence over the static value. |

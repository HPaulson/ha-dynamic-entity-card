# Dynamic Entity Card 1.0.0

First public release of the Dynamic Entity Card, developed from the earlier Person Card project.

## Highlights

- Compose pictures, live entity values, text and status ribbons in five layouts.
- Configure common summaries in the visual editor, including rows, pictures, visibility and tap actions.
- Use Home Assistant Jinja in display fields, including colors, typography and ribbon text.
- Use HA-style state, numeric, logical, user and template visibility conditions.
- Responsive portrait sizing and continuously scrolling ribbons.
- Browse the example gallery and complete YAML reference.

## Installation

Install the dashboard resource through HACS as a custom repository, or copy `dynamic-entity-card.js` from this release into Home Assistant’s `www` directory and register it as a JavaScript module. Reload the dashboard after installation.

The earlier `custom:ha-person-card` YAML name remains available for existing configurations. Keep only one resource entry for the card.

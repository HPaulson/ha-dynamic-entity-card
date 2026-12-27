# Dynamic Entity Card example gallery

[Back to the README](../README.md)

Each example links to YAML you can copy into a dashboard's code editor.
Replace the example entity IDs with your own. The displayed values and
conditional styles will follow your Home Assistant state.

## Presence

An avatar, a live presence state and a home ribbon. The card colors change with the person’s state.

![Presence](screenshots/01-presence.jpg)

[Dashboard YAML](showcase/01-presence.yaml)

## EV

A centered battery percentage, range and a charging ribbon. The battery color changes at the configured thresholds.

![EV](screenshots/02-ev.jpg)

[Dashboard YAML](showcase/02-ev.yaml)

## Saint of the day

A full-width artwork layout with the celebration, rank and season. This example uses the Liturgical Calendar integration.

![Saint of the day](screenshots/03-saint.jpg)

[Dashboard YAML](showcase/03-saint.yaml)

Artwork shown is *The Stoning of Saint Stephen* (1625) by Rembrandt van Rijn, [public domain via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rembrandt-Lapidation-Saint-%C3%89tienne-MBA-Lyon.jpg).

## Solar

A large power reading with grid import or export status and a battery ribbon.

![Solar](screenshots/04-solar.jpg)

[Dashboard YAML](showcase/04-solar.yaml)

## Server

A compact status panel with CPU usage and a maintenance ribbon.

![Server](screenshots/05-server.jpg)

[Dashboard YAML](showcase/05-server.yaml)

## Laundry

A lavender status card with remaining time and a ribbon shown when the wash is finished.

![Laundry](screenshots/06-laundry.jpg)

[Dashboard YAML](showcase/06-laundry.yaml)

## Weather

A large temperature reading with an icon and background that change with the weather.

![Weather](screenshots/07-weather.jpg)

[Dashboard YAML](showcase/07-weather.yaml)

## Reading room

Centered typography, reading time and a ribbon shown during evening quiet hours.

![Reading room](screenshots/08-reading-room.jpg)

[Dashboard YAML](showcase/08-reading-room.yaml)

## Picture scenes

Copy the [day](assets/scene-day.svg) and [night](assets/scene-night.svg) assets to HA’s `www` directory as `card-studio-scene-day.svg` and `card-studio-scene-night.svg`, or update the image paths.

![Picture scenes](screenshots/09-picture-scenes.jpg)

[Dashboard YAML](showcase/09-picture-scenes.yaml)

## Inline templates

A sun-aware panel uses HA Jinja for its text, colors, border and ribbon.

![Inline templates](screenshots/13-inline-templates.jpg)

[Dashboard YAML](showcase/10-inline-templates.yaml)

## Layouts and ribbons

The [layout and ribbon YAML](layout-and-ribbons.yaml) includes sizing, conditional
styles, visibility and ribbon directions.

### Modern layout

![Modern narrow card](screenshots/10-audit-modern.jpg)

### Hero layout

![Hero layout](screenshots/11-audit-hero.jpg)

### Scrolling ribbon

![Scrolling ribbon](screenshots/12-audit-ticker.gif)

Copy the scene assets described above before using the layout examples. They
use `sun.sun` and do not invoke service actions.

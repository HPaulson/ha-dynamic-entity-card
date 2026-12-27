# Example gallery

## Showcase

The screenshots show the card rendered in Home Assistant with sample values. The YAML files use live entities and conditional formatting where applicable. Replace the example entity IDs with your own.

### Presence

![Presence](screenshots/01-presence.jpg)

[Dashboard YAML](showcase/01-presence.yaml)

### EV

![EV](screenshots/02-ev.jpg)

[Dashboard YAML](showcase/02-ev.yaml)

### Saint of the day

![Saint of the day](screenshots/03-saint.jpg)

[Dashboard YAML](showcase/03-saint.yaml)

Artwork shown is *The Stoning of Saint Stephen* (1625) by Rembrandt van Rijn, [public domain via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rembrandt-Lapidation-Saint-%C3%89tienne-MBA-Lyon.jpg).

### Solar

![Solar](screenshots/04-solar.jpg)

[Dashboard YAML](showcase/04-solar.yaml)

### Server

![Server](screenshots/05-server.jpg)

[Dashboard YAML](showcase/05-server.yaml)

### Laundry

![Laundry](screenshots/06-laundry.jpg)

[Dashboard YAML](showcase/06-laundry.yaml)

### Weather

![Weather](screenshots/07-weather.jpg)

[Dashboard YAML](showcase/07-weather.yaml)

### Reading room

![Reading room](screenshots/08-reading-room.jpg)

[Dashboard YAML](showcase/08-reading-room.yaml)

### Picture scenes

Copy the [day](assets/scene-day.svg) and [night](assets/scene-night.svg) assets to HA’s `www` directory as `card-studio-scene-day.svg` and `card-studio-scene-night.svg`, or update the image paths.

![Picture scenes](screenshots/09-picture-scenes.jpg)

[Dashboard YAML](showcase/09-picture-scenes.yaml)

### Inline templates

A sun-aware panel uses HA Jinja for its text, colors, border and ribbon.

![Inline templates](screenshots/13-inline-templates.jpg)

[Dashboard YAML](showcase/10-inline-templates.yaml)

### Option audit

The [option audit YAML](option-audit.yaml) demonstrates the layouts, sizing, conditional styles, visibility and ribbon directions. These images were captured from the isolated Home Assistant preview.

![Modern narrow card](screenshots/10-audit-modern.jpg)
![Hero layout](screenshots/11-audit-hero.jpg)
![Scrolling ribbon](screenshots/12-audit-ticker.gif)

Copy the scene assets described above before using the audit view. The view uses `sun.sun` and does not invoke service actions.

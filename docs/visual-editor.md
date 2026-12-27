# Visual editor

Add **Dynamic Entity Card** from the dashboard card picker, or edit an existing card. The editor shows a live preview beside the settings in Home Assistant.

![Dynamic Entity Card visual editor](visual-editor.jpg)

## Build a summary

1. Choose an optional main entity, layout and card size in **Card summary**.
2. Open **Picture** to use an image URL, an entity picture or a Jinja template. Adjust the portrait size, border and background.
3. Add **Summary rows** for static text, entity states or attributes, and HA templates. Use the arrow buttons to reorder rows. Each row has its own icon, text style and visibility.
4. Set **Default row style** to share typography and colors across rows.
5. Enable **Status ribbon** for a short status or scrolling message. Set speed to zero to keep it still.
6. Choose a **Tap action** for more info, toggling, navigation, a URL or a service action.

Color fields support a color picker and CSS or Jinja text. Bold, italic, alignment and ribbon direction can also use templates. Use **Visibility** on a row, picture or ribbon for state, numeric, template and user conditions.

## Advanced YAML

Nested logical conditions, ordered style overrides, additional fields and service data remain available in the code editor. Visual edits preserve fields the editor does not expose. When a conditional style overrides a fixed value, change its rule in YAML.

See the [YAML reference](yaml-reference.md) and [example gallery](../examples/README.md) for details.

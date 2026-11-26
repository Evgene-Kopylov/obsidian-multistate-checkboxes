# Multistate Checkboxes

Extended checkbox states for Obsidian, theme-independent. SVG icons are embedded via `data:image/svg+xml`, colors use Obsidian CSS variables for automatic adaptation to any theme.

## Features

- **20 checkbox states** with unique SVG icons
- **Theme-independent** — all colors via Obsidian CSS variables
- **Flexible configuration** — enable/disable states, custom colors and icons
- **Cycling** — command to rotate through states in order
- **Click to cycle** — click a checkbox to rotate its state (configurable)
- Supports **Reading view** and **Live Preview**

## Default States

![example image](example.png)


## Installation

Search "Multistate Checkboxes" in Obsidian → Settings → Community plugins, or install from the [plugin directory](https://obsidian.md/plugins?id=multistate-checkboxes).

## Usage

### Creating a checkbox with a state

In a Markdown task, use the corresponding symbol inside the brackets:

```markdown
- [x] Done
- [X] Done (capital)
- [-] Cancelled
- [>] Deferred
- [<] Scheduled
- [?] Question
- [/] In progress
- [!] Important
- [*] Priority
- ["] Quote
- [l] Location
- [i] Info
- [I] Idea
- [f] Fire
- [k] Key
- [u] Up
- [d] Down
- [w] Win
- [p] Pro
- [c] Con
- [b] Bookmark
- [ ] Todo
```

### Cycling

1. Place the cursor on a checkbox line
2. Run the command `Multistate Checkboxes: Cycle checkbox state`
3. The state will change to the next one in order

You can also click a checkbox to cycle its state (works in Reading view and Live
Preview, on desktop and mobile). This is off by default — set **Click behavior →
Cycle state** in the settings to enable it; **Native toggle** keeps the standard
checkbox toggle.

The cycle order can be configured in Settings → Multistate Checkboxes.

### Settings

In Settings → Multistate Checkboxes you can:

- Enable/disable any state
- Override icon color (hex, rgb(), CSS variable)
- Replace the SVG icon with your own
- Configure the cycling order
- Choose what clicking a checkbox does (**Cycle state** or **Native toggle**)

## Development

```sh
npm install        # install dependencies
npm run dev        # watch mode build
npm run build      # production build
```

```sh
# Install the plugin in a vault
# Symlink the current folder (with the build output) into the vault's plugins
ln -s "$PWD" "/home/death/obsidian-vault/.obsidian/plugins/multistate-checkboxes"
```

## License

GPL-3.0 — see [LICENSE](LICENSE)

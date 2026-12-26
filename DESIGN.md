---
name: Life Dashboard
description: Light and calm. A warm paper-like background, white cards, one brown accent and quiet serif headings. The data is the decoration.
colors:
  background: "#faf7f2"      # sand-50
  surface: "#ffffff"
  surface-soft: "#f3ede3"    # sand-100: hover, empty bars, highlighted panels
  border: "#e8dfd0"          # sand-200
  accent: "#7a5c3e"          # brown-600: primary button, chosen chip, icons, secondary text
  text: "#4a3a2a"            # brown-800
  danger: "tailwind red-700" # errors, late items, deleting
  progress: ["#f3ede3", "#e3cfb4", "#c8a57b", "#a0774c", "#6b4a2c"] # heat-0 to heat-4
  chart-in: "#0f9384"
  chart-out: "#b5673a"
typography:
  display: "Iowan Old Style, Palatino, Georgia, serif" # greeting, card titles, big numbers
  body: "Tailwind default sans"
radius:
  card: 16px
  control: 6px
  chip: full
---

# Life Dashboard design

The tokens live in `frontend/src/index.css` and the shared parts in `frontend/src/components/ui` and
`components/charts`. Use those before making anything new.

## Principles

1. **Calm.** One accent colour, no gradients, no shadows except on dialogs and side panels. Space separates things.
2. **One or two taps.** What is done every day sits on the home screen and needs no form.
3. **One big number** per card at most, with a sentence that explains it.
4. **Kind words.** Say what is left or possible, not what failed. Red is only for errors, late items and deleting.

## Parts

- **Card:** white, 1px sand border, 16px corners, serif title, optional link on the right.
- **Button:** brown for the main action, sand for the others, red for deleting. One brown button per group.
- **Chip:** round; tabs and filters. Brown when chosen.
- **Tap button:** round with a border, for adding a fixed amount (+250 ml, +1 bottle).
- **Drawer:** adding and editing opens from the right. Every deletion asks first in a dialog.
- **Empty state:** one sentence and what to do next.

## Charts

- Progress uses the brown scale, light to dark. Two series use `chart-in` and `chart-out` with a legend.
- Text is never in a series colour. Every chart has a text alternative; bars have thin marks and rounded ends.
- Colours chosen by the user (habits, categories) appear only as a dot, a tick or a small mark.

## Layout

- Content is at most 1152px wide, two columns from 1024px, one below. Nothing scrolls sideways at 375px.
- Amounts use tabular figures. Bulgarian texts are longer: let them wrap, and shorten only titles.
- Visible focus outline, a label for every control, and no animation when reduced motion is asked for.

## Not used

Dark mode, emoji as buttons, stock illustrations, brand fonts.

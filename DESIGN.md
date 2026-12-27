---
name: Life Dashboard
description: A quiet study desk. Cream page, white cards with a line icon and a hairline, a sage menu, olive for what matters. The data is the decoration.
colors:
  background: "#fbfaf7"      # wash
  surface: "#ffffff"
  surface-soft: "#f1f0ea"    # soft: hover, empty bars, done habits
  border: "#e3e1d7"          # line
  text: "#2f3129"            # ink
  text-secondary: "#62655a"  # muted
  menu: "#69744f"            # sage, with white text
  menu-chosen: "#4b573a"     # sage-dark
  highlight: "#e4e9dc"       # sage-soft: panels, notes, blocks in a calendar
  paper: "#f4ebd9"           # warm note between the sage ones
  accent: "#4f5d3c"          # olive: main button, chosen, progress
  accent-pressed: "#3a462b"  # accent-strong
  priority: { high: "#f8dedb", medium: "#faecc8", low: "#f1f0ea" }
  danger: "tailwind red-700" # errors, late items, deleting
  progress: ["#f1f0ea", "#a9b596", "#839269", "#61714a", "#3f4c2e"] # heat-0 to heat-4
  chart-in: "#0f9384"
  chart-out: "#b5673a"
typography:
  all: "Avenir Next (part of macOS, has Cyrillic), Nunito Sans, Segoe UI, system sans"
  logo: "Snell Roundhand bold (part of macOS), only for the name of the app"
  display: "regular weight, slightly tight" # big numbers and page headings
radius:
  card: 16px
  control: 12px
  chip: full
---

# Life Dashboard design

The model is a picture chosen by the owner on 2026-12-26: a sage and cream study planner. The tokens live in
`frontend/src/index.css` and the shared parts in `frontend/src/components/ui` and `components/charts`. Use those
before making anything new.

## Principles

1. **Calm.** Green and cream only, no gradients, a barely visible shadow on cards. Space separates things.
2. **One or two taps.** What is done every day sits on the home screen and needs no form.
3. **One big number** per card at most, large but not bold, with a sentence that explains it.
4. **Kind words.** Say what is left or possible, not what failed. Red is only for errors, late items and deleting.

## Parts

- **Menu:** the areas of life are in a floating sage pill at the top (the "island"). It shrinks to the current page while scrolling and grows under the pointer, the keyboard or a tap. The pages of the area are in a sage panel on the left as tall as the page, which scrolls away with it, a row on a phone; an area with one page has no panel. The chosen one is dark sage, text is white. A page that is marked in the panel shows no title of its own.
- **Header:** the name of the app, the island and the settings on one line, straight on the page without a card.
- **Card:** white, 1px border, 16px corners. Olive line icon, title, optional link on the right, hairline below.
- **Button:** olive for the main action, white with a border for the others, red for deleting. 12px corners. One olive
  button per group. It says what it does ("Save task", not "Save"), and Delete stands on the other end of the row.
- **Empty card:** a short sentence and a white button that adds the first thing.
- **Chip:** fully round; tabs and filters. Olive when chosen.
- **Tap button:** round, white, for adding a fixed amount (+1 bottle, +5 min).
- **Check:** a circle that fills with olive.
- **Row of a habit:** icon, name in bold ink, its state in sage, buttons on the right, check at the end; a bar below only when there is a goal. The same on every page.
- **Link to another page:** grey in the corner of a card, olive and underlined with an arrow inside it. It never looks like a button.
- **List and table:** rows between hairlines, no boxes and no stripes; small grey headings in sentence case, never in capitals.
- **Week and month:** one white sheet with thin lines between the days, tasks as sage blocks, today in an olive circle.
- **Badge:** pastel with dark text: rose for high priority, yellow for medium, grey for low.
- **Highlighted panel:** light sage, for the one thing to look at first.
- **Banner:** the picture from the vision board on top of the home screen; a drawn landscape until there is one or while the board is off.
- **Note:** a saved thought on sage, warm or grey paper, without a border; the month stands before its notes as a dark sage tile.
- **Drawer:** adding and editing opens from the right. Every deletion asks first in a dialog.
- **Switch:** olive when on; for pages that can be turned off in Settings.
- **Little person:** on Body today only; flat shapes in sage and cream with a sprout on the head, skin and hair in warm tones. Needs show on the face, the clothes and in the hands, and always in words too. What to do about a need is a pill below its bubble. It waves when touched and cheers among leaves, never confetti; no movement with reduced motion.
- **Empty state:** one sentence and what to do next.

## Charts

- Progress uses the green scale, light to dark. Two series use `chart-in` and `chart-out` with a legend.
- The water drop and the sleep moon fill from the bottom, as much as the goal is reached.
- Text is never in a series colour. Every chart has a text alternative; bars have thin marks and rounded ends.
- Colours chosen by the user (habits, categories) appear only as a dot, a tick or a small mark.

## Layout

- Content fills the screen with 40px left on both sides (24px below 1280px), at most 1680px wide. Home has three columns from 1280px, two from 1024px, one below. Nothing scrolls
  sideways at 375px.
- Amounts use tabular figures. Bulgarian texts are longer: let them wrap, and shorten only titles.
- Visible focus outline, a label for every control, and no animation when reduced motion is asked for.

## Not used

Dark mode, emoji as buttons, stock photos, brand fonts.

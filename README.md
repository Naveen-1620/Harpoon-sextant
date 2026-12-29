# Harpoon Sextant

A playable 2D sea-navigation game. Open `index.html` in a modern browser to sail.

## Running with Wine

This is a browser game, not a Windows executable. On Linux, run `sh play-with-wine.sh` to open it through Wine's registered HTML handler. A browser must be installed or associated with `.html` in the Wine prefix. You can also open `index.html` directly in a modern Linux browser without Wine.

## Controls

- **WASD** or **arrow keys**: steer in sailing voyages; left/right turn the selected mirror in the mirror voyage
- **E**: lock a navigation mark or confirm a mirror
- **Q / R**: pay out or reel in the tether
- **Left / right buttons**: rotate the selected mirror
- **Click a mirror on the chart**: select it
- **FULL SCREEN / EXIT FULL SCREEN**: expand the game and controls, then return to the chart

Touchscreen sailing and lock controls are also available.

## Voyages

- **Three-Node Passage**: steer through the moving shoals and lock each mark in order before docking.
- **Tension in the Line**: adjust the tether, then align all three mirrors to light the harbor.
- **The Vanishing Channel**: navigate the shoals and unstable tether before the fog closes the route.

Each shoal collision damages the tow line; four hits end the run. Lost voyages can be restarted, and completions are saved in the browser.


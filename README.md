# OverRoot demo

The website and browser version of **OverRoot**, a neon team arena shooter where every player
also has a hacking terminal.

**Play it: https://j-acklen.github.io/overroot-demo/**

It needs a computer with a keyboard and mouse, and a recent Chrome, Edge or Firefox (tested most
in Chrome). Play against bots, or open a lobby and send friends its four-letter code.

## What this repository is

The finished files that GitHub Pages serves, and nothing else. They are generated from the game's
own project, which is private, so **don't edit them here: the next update overwrites them.** Only
this README belongs to this repository.

## Repository tree

```text
overroot-demo/
├── index.html            home page: what the game is, classes, modes, lobby code box
├── 404.html              "page not found"
├── style.css             looks of every page
├── site.js               plays the clips only while they are on screen
├── range.js              the firing range on the class pages
├── icon.svg              tab icon
├── classes/              one page per class
│   └── standard, melee, sniper, shotgun, hacker, engineer, medic, heavy, bomber, trapper (.html)
├── media/                clips of real matches, each an .mp4 with a .jpg still
│   ├── match, terminal   home page
│   └── <class>           one per class page
├── play/                 the game, exported from Godot 4.8 for browsers
│   ├── index.html        the page around the game: loading, fullscreen, invite links
│   ├── index.js          Godot's loader
│   ├── index.wasm.packed the engine, compressed; the page unpacks it (about 10 MB)
│   ├── index.pck         the game itself: scenes, scripts, sounds
│   ├── index.audio.*.js  sound
│   └── index*.png        icons and loading picture
├── .nojekyll             tells GitHub to serve the files as they are
└── README.md             this file
```

## Run this copy on your computer

The game can't run from a file, so it needs a small web server (Python has one):

```sh
git clone https://github.com/J-Acklen/overroot-demo.git
cd overroot-demo
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open http://localhost:8000. Matches against bots work there, and online lobbies too, as
long as the port is 8000. The "page not found" page only works on the real site.

## Build it (needs the private game project)

You need the Flatpak version of Godot 4.8 with its web export template, Node.js, rsync, and the
GitHub command line tool (`gh`), logged in. Keep both repositories in the same folder:

```text
some-folder/
├── OverRoot/             the game project (private)
└── overroot-demo/        this repository
```

In `OverRoot/`:

| Command | What it does |
|---|---|
| `tools/smoke_test.sh` | tests the game; run it before publishing |
| `tools/build_site.sh` | writes the pages from the game's class and mode data |
| `tools/export_all.sh Web` | exports the browser version |
| `tools/serve_site.sh` | shows the result at http://localhost:8000 |
| `DRY=1 tools/publish_site.sh` | builds everything and lists what would change here |
| `tools/publish_site.sh "What changed"` | builds everything, uploads it here and waits until it's live |

**Undo the last update**, in this repository:

```sh
git revert --no-edit HEAD && git push origin HEAD:main
```

## Online lobbies

A small server hands out the lobby codes and introduces the players to each other. After that the
match runs directly between their browsers, in the host's tab. Players' browsers can therefore
see each other's internet address, and some school, work or phone networks block it.

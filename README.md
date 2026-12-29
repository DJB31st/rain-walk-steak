# Rain, Walk, Steak

A cut-paper cartoon of a family Christmas in Kraków, followed everywhere by a small rain cloud. Plain HTML, canvas and Web Audio, no build step.

- Play: `python3 -m http.server` in this folder, then open `http://localhost:8000`
- Words: `lines.js`. Voices: run `tools/voices.py` after changing them (Kokoro, setup in the file header)
- Pictures: `art.js`. Music and sound effects: `audio.js`. Story: `story.js`
- `making.html` is the "How it was made" page. Its extra clips come from `tools/making.py`
- Testing: `?speed=9&auto=0` plays itself quickly and silently, `?from=salta` (names are in `DAYS`, `story.js`) starts at a chapter

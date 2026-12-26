# Daylong

One day told in eight short films, drawn in code. Every film starts and ends on the same yellow disc. In between it is a headlight, a yolk, the noon sun, the o in a word, a station, an umbrella and a bedside lamp.

**[Watch it](https://hammadashraf96.github.io/daylong/)** · [Take a film apart](https://hammadashraf96.github.io/daylong/films.html) · [Templates](https://hammadashraf96.github.io/daylong/templates.html) · [Make your own](https://hammadashraf96.github.io/daylong/cut.html) · [Download the 64-second video](https://hammadashraf96.github.io/daylong/video/daylong.mp4)

<img src="docs/screenshots/daylong.gif" alt="A second from each film: a bus, an egg, a bouncing disc, shadows spelling noon, a yawning word, a transit map, umbrellas and a building at night" width="640">

| Time | Film | The disc is |
| --- | --- | --- |
| 05:00 | [First bus](films/bus.js) | a headlight |
| 07:00 | [Sunny side](films/egg.js) | a yolk |
| 09:00 | [Down to work](films/stairs.js) | a ball on a staircase of desk things |
| 12:00 | [Noon](films/noon.js) | the sun, casting 435 shadows |
| 15:00 | [Soon](films/soon.js) | the first o in "soon" |
| 17:30 | [Home time](films/home.js) | the busiest station |
| 20:00 | [Two umbrellas](films/rain.js) | an umbrella |
| 23:00 | [Lights out](films/lights.js) | a lamp in one window of 91 |

## How it works

- A film is a function: give it a time from 0 to 8 seconds and it draws that moment on a 1920 x 1080 canvas. Nothing is kept between frames, so scrubbing, slow motion and video export all use the same code.
- Because the first and last frames match, every film loops, and any film cuts to any other.
- Sound is made in the browser from oscillators and noise. Each film has a cue list: `[time, instrument, pitch, level, length]`.
- Plain JavaScript modules. No library, no build step.

## Templates

[Pick one](https://hammadashraf96.github.io/daylong/templates.html), fill in the placeholders, and save a video or a file for your website. Each runs for 8 seconds, and several can go in one video. Every template and film comes wide (1920 x 1080) or vertical (1080 x 1920) for Reels, TikTok and Shorts.

| Template | What you put in |
| --- | --- |
| [Photos on the beat](films/beats.js) | as many pictures as you like (up to 600) and a song: the pictures change on its beats, each with an effect you choose; a title, or words timed to the sound |
| [Logo reveal](films/logo.js) | logo, brand name, tagline |
| [Big words](films/words.js) | up to four words, two colours |
| [Photo slideshow](films/photos.js) | four photos with captions |
| [Meet the speaker](films/speaker.js) | portrait, label, name, role |
| [Four numbers](films/numbers.js) | heading, four numbers and what they count |
| [Customer quote](films/quote.js) | quote, name, who they are, photo |
| [Sale](films/sale.js) | product photo, old and new price, sticker, what to do next |
| [Event ticket](films/ticket.js) | event, day, month, time, place |
| [Countdown](films/count.js) | the news it counts down to |
| [App promo](films/app.js) | screenshot, name, three features |
| [Title card](films/card.js) | headline, line under it, picture |

Every template also takes a background colour, a disc colour, and your music or voice. In the eight films you can change the word in [Noon](films/noon.js) and the name on the side of the [bus](films/bus.js).

**Save as video** records 1080p at 30 frames a second in real time: MP4 where the browser can write H.264, WebM otherwise. **Save for a website** gives one HTML file to put in an `<iframe>`; it loads the player from this site. Open that file in the editor to carry on. Pictures and sound are never uploaded.

## Beats

The timeline in the editor ([timeline.js](timeline.js)) crops the sound, adds pictures in bulk, puts them in order (drag, buttons, or Alt and an arrow key) and sets how each one comes in, how it looks, its zoom or fit, and how long it stays. Pictures can repeat, or show once each, spread over the whole sound. Or the music can fit the pictures and end after the last. One frame per beat changes the screen on every beat, whatever else is set. Press a picture in the video to select it, drag to move it, and scroll or pinch to zoom; each of four at once is framed on its own. Each frame can carry several texts, each with its own place, size and colour. iPhone photos (HEIC) open in every browser; where the browser cannot, [libheif](https://github.com/strukturag/libheif) does it (LGPL-3.0, in [heic](heic), loaded only then). The ball can be removed. The effects open in a panel ([effects.js](effects.js)) where each one plays slowly on a sample picture: 32 ways to come in and 21 looks. The video is as long as the part of the sound you keep.

The [beat finder](https://hammadashraf96.github.io/daylong/beats.html) takes a song from your device, marks every beat, and lets you check them by ear, tap to correct them, and download times and frame numbers. The song is not uploaded. [Photos on the beat](films/beats.js) uses the same code ([beat.js](beat.js)). Put that template in several times in a row for a longer video.

It works best on music with a clear, steady beat. On songs with a loose or very fast one it can settle on half, double or another speed: tap along to fix it. Only the first 10 minutes are read.

To show words as they are said or sung, make a file with [WhisperX](https://github.com/m-bain/whisperX) on your computer and add it in the editor under "Words in time with the sound" (`.srt` and `.vtt` work too):

```sh
pip install whisperx
whisperx song.mp3 --model small --output_format json
```

## Run it

```sh
git clone https://github.com/hammadashraf96/daylong && cd daylong
python3 -m http.server 8090   # then open http://localhost:8090
```

## Add a film

1. Copy a file in `films/`, change its `id`, `time`, `hour`, `title`, `bg`, `ink`, `note` and `brief`.
2. Write `draw(c, t)`. At `t = 0` and `t = 8` it must show only `disc(c, CX, CY, R)` on the `bg` colour. Return the disc's `{ x, y, r }`, which is what "Show the disc's path" draws.
3. Add it to `films/index.js`, and to the list in `tools/pages.py`, then run `python3 tools/pages.py`.

## Add a template

Same as a film, plus `fields`: the placeholders the editor shows. Each is `{ key, type, label, max, value, at }`, where `type` is `text`, `word`, `image`, `color` or `check`, and `at` is the second at which it can be seen. Read them in `draw` from `vals.<id>.<key>`. Add it to `TEMPLATES` in `films/index.js`, to `T` in `tools/pages.py` and to the `--posters` list in `tools/render.mjs`. For vertical, check `TALL`: the frame then runs from x 240 to 1680 and y -740 to 1820 around the same centre, and words should stay inside x 360 to 1540, y -450 to 1330, clear of the buttons apps put on top. Do not rename an `id` or `key` later: files people have saved use them.

## Tools

Run `python3 tools/pages.py` after any change to a script or style. It writes the pages and puts one version on every import, so a browser never mixes old and new files.

These need Node 20 or newer, `npm i playwright-core`, ffmpeg, and Chrome (`CHROME=/path/to/chrome`).

| Command | What it does |
| --- | --- |
| `node tools/sheet.mjs <dir>` | A 24-frame contact sheet per film, and a check that first and last frames match |
| `node tools/test.mjs <dir>` | Opens every page at desktop and phone size and uses the controls |
| `SAFARI=1 node tools/test.mjs <dir>` | The same in WebKit, the engine Safari uses (`WEBKIT=/path` if needed). Recording is not in that build |
| `node tools/still.mjs [film ...]` | Draws every frame and lists where a film stops moving (`TALL=1` for vertical) |
| `node tools/render.mjs [film ...]` | Writes the 1080p60 videos with motion blur and sound, and the posters |
| `node tools/render.mjs --posters` | Writes only the stills for the templates |

## Credits

Made by [Hammad Ashraf](https://hammadashraf96.github.io) with Claude. [Prompt Motion](https://prompt-motion.com/), [60fps](https://60fps.design), [Design Spells](https://www.designspells.com) and [MotionSites](https://motionsites.ai) were studied as references. Nothing from them is used here. The rule that a finished layout should keep moving came from [motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing), checking motion by measuring frames from [reanimate](https://github.com/NiazMorshed2007/reanimate), and tapping along to mark beats from [frempo](https://github.com/couplandjosh92/frempo). No code from them is used.

Code: MIT. Typefaces: [Familjen Grotesk](fonts/OFL.txt), [Big Shoulders Display](fonts/OFL-big-shoulders.txt) and [Young Serif](fonts/OFL-young-serif.txt), SIL Open Font License. The kinds of template came from the categories on [VideoHive](https://videohive.net/); no template there was copied.

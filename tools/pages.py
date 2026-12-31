# writes the HTML pages from one shell: python3 tools/pages.py
import hashlib, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
# One version, made from the contents, on every script and style address. Browsers keep files for 10 minutes,
# so without it a visitor can get a new page with an old player, and the page breaks.
CODE = sorted([*R.glob("*.js"), *R.glob("films/*.js"), *R.glob("*.css")])
bare = {f: re.sub(r'((?:from|import) "\./[\w/]+\.js)\?v=\w+', r"\1", f.read_text()) for f in CODE}
V = hashlib.sha256("".join(bare.values()).encode()).hexdigest()[:8]
for f, t in bare.items(): f.write_text(re.sub(r'((?:from|import) "\./[\w/]+\.js)"', rf'\1?v={V}"', t))
U = "https://hammadashraf96.github.io/daylong/"
F = [("bus","05:00","First bus"),("egg","07:00","Sunny side"),("stairs","09:00","Down to work"),("noon","12:00","Noon"),("soon","15:00","Soon"),("home","17:30","Home time"),("rain","20:00","Two umbrellas"),("lights","23:00","Lights out")]
T = [("beats","Photos on the beat"),("logo","Logo reveal"),("words","Big words"),("photos","Photo slideshow"),("speaker","Meet the speaker"),("numbers","Four numbers"),("quote","Customer quote"),("sale","Sale"),("ticket","Event ticket"),("count","Countdown"),("app","App promo"),("card","Title card")]
TABS = [("index.html","Watch"),("films.html","Films"),("templates.html","Templates"),("cut.html","Make<span class=\"full\"> your own</span>"),("beats.html","Beats"),("about.html","About")]
# the o that is the disc
O, OO = '<span class="o">o</span>', '<span class="o big">O</span>'
FOOT = '<ul><li><a href="https://github.com/hammadashraf96/daylong/blob/main/LICENSE">License and price</a></li><li><a href="https://github.com/hammadashraf96/daylong">Code</a></li><li><a href="https://hammadashraf96.github.io/">My other work</a></li></ul>'
def page(name, title, desc, body, script="", cls="", base="", foot=True):
    nav = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h==name else ""}>{t}</a>' for h,t in TABS)
    url = U if name=="index.html" else U+name
    robots = '<meta name="robots" content="noindex">\n' if base else ""
    (R/name).write_text(f'''<!doctype html>
<html lang="en">
<head>
{base}<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{robots}<meta name="author" content="Hammad Ashraf">
<meta name="theme-color" content="#231D4F">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:url" content="{url}"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:image" content="{U}img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="favicon.svg">
<link rel="preload" href="fonts/gabarito.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css?v=VERSION">
<script>try {{ document.documentElement.style.cssText = sessionStorage.daylong || ""; }} catch {{ /* private window */ }}</script>
</head>
<body class="{cls}">
<a class="skip" href="#main">Skip to content</a>
<header><a class="brand" href="index.html" aria-label="Daylong"><span>Dayl{O}ng</span></a><nav aria-label="Pages">{nav}</nav></header>
<main id="main" class="{"" if cls == "watch" else "wrap"}">
{body}
</main>
{f'<footer class="land"><i class="sun" aria-hidden="true"></i><div class="foot"><p>© 2026 Hammad Ashraf. Free for people and small teams, paid for larger companies.</p>{FOOT}</div></footer>' if foot else ""}
{script}
</body>
</html>
'''.replace("VERSION", V))
days = "".join(f'<button type="button" data-i="{i}" aria-label="{t}, {n}"><b>{t}</b><span>{n}</span></button>' for i,(k,t,n) in enumerate(F))
page("index.html","Daylong: one day in eight short films","Eight looping films drawn in code. Each starts and ends on the same yellow disc: a headlight, a yolk, the noon sun, a bedside lamp.",f'''<noscript><style>.stage, #day {{ display: none !important; }} .hours, .sun, .intro .bar {{ visibility: hidden; }}</style><video src="video/daylong.mp4" controls preload="metadata" aria-label="The eight films as one video"></video></noscript>
<canvas class="stage" width="1920" height="1080" role="img" aria-label="The films, playing in order"></canvas>
<div class="land"><input id="day" type="range" min="0" max="63.99" step="0.01" value="0" aria-label="Time of day"><i class="sun" aria-hidden="true"></i><div class="hours" role="group" aria-label="Films">{days}</div>
<div class="intro"><div><h1>One day in eight sh{O}rt films</h1><p id="hello">Every film starts and ends on the same yellow disc. In between it’s a headlight, a yolk, the sun, and five other things.</p></div>
<div class="bar"><button class="btn play" type="button" data-do="play">Play</button><button class="btn line" type="button" data-do="sound" aria-pressed="false">Sound off</button><button class="btn line" type="button" data-do="full">Full screen</button><output id="clock" aria-live="off"></output></div></div>
<div class="foot"><p>© 2026 Hammad Ashraf. Free for people and small teams, paid for larger companies.</p>{FOOT}</div></div>''','<script type="module" src="watch.js?v=VERSION"></script>',"watch",foot=False)
pick = "".join(f'<button type="button" data-id="{k}" aria-pressed="false"><img src="img/{k}.webp" alt="" width="640" height="360"><b>{t}</b>{n}</button>' for k,t,n in F)
page("films.html","The eight films, up close | Daylong","Scrub through each film, slow it down, see the path the disc takes, copy the brief and download the video.",f'''<h1>Ch{O}ose a film and take it apart</h1>
<div class="pick round" role="group" aria-label="Films">{pick}</div>
<div class="film"><div><canvas class="stage" width="1920" height="1080" role="img" aria-label="The film you picked"></canvas>
<div class="reel"><canvas width="1280" height="90" aria-hidden="true"></canvas><input type="range" min="0" max="7.99" step="0.01" value="0" aria-label="Time in the film"></div>
<div class="bar"><button class="btn play" type="button" data-do="play">Play</button><button class="btn line" type="button" data-do="sound" aria-pressed="false">Sound off</button><button class="btn line" type="button" id="slow" aria-pressed="false">Quarter speed</button><button class="btn line" type="button" id="work" aria-pressed="false">Show the disc’s path</button><output>0.00 s</output></div></div>
<div class="about-film" aria-live="polite"><div><p class="time" id="f-time"></p><h2 id="f-title"></h2></div><p id="f-note"></p>
<div class="bar"><a class="btn line" id="f-mp4" download>Download MP4</a><a class="btn line" id="f-src">Read the code</a></div>
<div class="brief"><h3>The brief</h3><p class="how">The film described from start to finish. Give it to an AI as a prompt, or draw it yourself.</p><p id="f-brief"></p><div><button class="btn line" type="button" id="copy">Copy the brief</button></div></div></div></div>''','<script type="module" src="films.js?v=VERSION"></script>')
tick = "".join(f'<button type="button" data-id="{k}" aria-pressed="false"><img src="img/{k}.webp?v=3" alt="" width="640" height="360">{n}</button>' for k,n in T)
page("templates.html","Motion graphics templates | Daylong","Templates you fill in online: logo reveal, slideshow, quote, sale, countdown, event ticket and more. Add your words, pictures and sound.",f'''<h1>Pick a template and make it y{O}urs</h1>
<div class="pick" role="group" aria-label="Templates">{tick}</div>
<div class="film"><div><div class="bar shape" role="group" aria-label="Shape"><button class="btn line" type="button" data-shape="wide" aria-pressed="true">Wide</button><button class="btn line" type="button" data-shape="tall" aria-pressed="false">Vertical, for Reels and TikTok</button></div><canvas class="stage" width="1920" height="1080" role="img" aria-label="The template you picked"></canvas>
<div class="bar under"><button class="btn play" type="button" data-do="play">Play</button><button class="btn line" type="button" data-do="sound" aria-pressed="false">Sound off</button><button class="btn line" type="button" data-do="full">Full screen</button></div></div>
<div class="about-film" aria-live="polite"><h2 id="t-title"></h2><p id="t-note"></p><div><h3>What you can change</h3><ul id="t-list" class="dots"></ul></div><div class="bar"><a class="btn" id="use" href="cut.html">Use this template</a></div><p>Each one runs for 8 seconds, or as long as your sound for Photos on the beat, and comes wide or vertical. In the editor you can put several in a row, mix in the eight films, and save a video or a file for your website.</p></div></div>''','<script type="module" src="templates.js?v=VERSION"></script>')
def bank(items): return "".join(f'<button type="button" data-id="{k}" aria-label="Add {n}"><img src="img/{k}.webp?v=3" alt="" width="640" height="360" loading="lazy">{n}</button>' for k,n in items)
# the effects are listed once, in films/beats.js
def effects(name): return re.findall(r'(\w+): "([^"]+)"', re.search(rf"export const {name} = {{(.*?)}};", (R/"films/beats.js").read_text())[1])
INS, LOOKS = effects("INS"), effects("LOOKS")
GROUPS = {"in": [("Zoom and turn","auto punch dive pop shrink spin flip"),("Slide","right left up down corner drop swing meet doors"),("Wipe","wipe slant clock blinds bands check"),("Shapes","hole diamond star heart"),("Quick changes","fade black flash glitch four cut")],
  "look": [("Movement","none near away driftr driftl sway pulse shake calm"),("Colour","bw old warm cool vivid tint negative"),("On top","edges tv frame cinema mirror")]}
def tiles(k, o, hid=""):
    names = dict(o); assert sorted(names) == sorted(" ".join(g for _,g in GROUPS[k]).split()), "every effect needs a group"
    one = lambda v: f'<label><input type="radio" name="fx-{k}" value="{v}"><canvas data-kind="{k}" data-value="{v}" aria-hidden="true"></canvas><span>{names[v]}</span></label>'
    return f'<div class="group" data-kind="{k}" role="radiogroup" aria-label="{"How it comes in" if k=="in" else "While it shows"}"{hid}>' + "".join(f'<h3>{t}</h3><div class="tiles">{"".join(map(one, g.split()))}</div>' for t,g in GROUPS[k]) + "</div>"
page("cut.html","Make your own | Daylong","Fill the templates with your words, pictures, sound and colours, in your order. Save a video or a file for your website.",f'''<h1>Make it y{O}urs</h1>
<p>Pick your films, fill in your own words, pictures and sound, then save it as a video or for your website. Your files stay on this device.</p>
<div class="cut"><div><div class="bar shape" role="group" aria-label="Shape"><button class="btn line" type="button" data-shape="wide" aria-pressed="true">Wide</button><button class="btn line" type="button" data-shape="tall" aria-pressed="false">Vertical, for Reels and TikTok</button></div><div class="screen"><div class="box"><div class="view"><canvas class="stage" width="1920" height="1080" role="img" aria-label="Preview of your version"></canvas><i id="sel" aria-hidden="true" hidden></i></div>
<div id="framing" role="group" aria-label="Framing of the selected picture" hidden><p class="how" id="framehow"></p><div class="bar"><label class="rate zoom">Zoom<input id="fx-zoom" type="range" min="50" max="300" step="5" value="100"><output id="zoomed" aria-live="off">100%</output></label><label class="tick"><input id="fx-fit" type="checkbox">Fit whole picture</label><span class="nudge"><button class="btn line sq" type="button" data-nudge="-1,0" aria-label="Move the picture left">←</button><button class="btn line sq" type="button" data-nudge="0,-1" aria-label="Move the picture up">↑</button><button class="btn line sq" type="button" data-nudge="0,1" aria-label="Move the picture down">↓</button><button class="btn line sq" type="button" data-nudge="1,0" aria-label="Move the picture right">→</button><button class="btn line" type="button" id="reframe">Reset</button></span></div></div></div>
<div class="bar"><button class="btn play" type="button" data-do="play">Play</button><button class="btn line" type="button" data-do="sound" aria-pressed="false">Sound off</button><button class="btn line" type="button" id="shuffle">Shuffle</button><button class="btn line" type="button" id="share">Copy a link</button></div></div>
<section class="timeline" aria-labelledby="tl-h"><h2 id="tl-h">Timeline</h2>
<div id="cropbox" hidden><p class="how">Your sound. Drag either end to crop it. The video lasts as long as the part you keep.</p><canvas id="crop" aria-hidden="true"></canvas><label class="tick"><input id="match" type="checkbox">Fit the music to the pictures</label></div>
<div class="scrub"><input id="at" type="range" min="0" max="8" step="0.01" value="0" aria-label="Time in the video"><output id="clock" aria-live="off">0:00</output><button class="btn line sq" type="button" id="zoomout" aria-label="Show more of the timeline">−</button><button class="btn line sq" type="button" id="zoomin" aria-label="Show less, larger">+</button></div>
<div id="lanes" tabindex="-1"><canvas id="beatsline" aria-hidden="true"></canvas><div id="clips" role="group" aria-label="Clips in order. Arrow keys go from one to the next, Alt and an arrow key moves the picture."></div><i id="head" aria-hidden="true"></i></div>
<div id="pictools"><div class="bar"><label class="btn file"><span id="addpics">Add pictures</span><input id="pics" type="file" accept="image/*" multiple></label><button class="btn line" type="button" id="pickall">Select all</button><button class="btn line" type="button" id="pickmany" aria-pressed="false">Select several</button><label class="tick"><input id="each" type="checkbox">One frame per beat</label><label class="tick"><input id="once" type="checkbox">Do not repeat pictures</label><label class="tick"><input id="noball" type="checkbox">Remove the ball</label></div>
<p id="picks" role="status"></p>
<div class="bar"><button class="btn line" type="button" data-pick data-move="-2">To the start</button><button class="btn line" type="button" data-pick data-move="-1">Move back</button><button class="btn line" type="button" data-pick data-move="1">Move forward</button><button class="btn line" type="button" data-pick data-move="2">To the end</button><button class="btn line" type="button" data-pick id="pickrm">Remove</button></div>
<div class="fx"><div class="pickfx"><button class="btn" type="button" data-pick id="openfx" aria-haspopup="dialog">Effects</button><span id="fxnow"></span></div><label>Stays for<select id="fx-hold"><option value="" hidden>Mixed</option><option value="1">1 change</option><option value="2">2 changes</option><option value="3">3 changes</option><option value="4">4 changes</option><option value="8">8 changes</option></select></label></div>
<div class="texts" role="group" aria-labelledby="tx-h"><h3 id="tx-h">Texts on this frame</h3><p class="how" id="texthow"></p><ol id="textlist"></ol><div class="bar"><button class="btn line" type="button" id="addtext">Add text</button></div></div>
<dialog id="effects" aria-labelledby="fx-h"><div class="top"><h2 id="fx-h">Effects</h2><button class="btn" type="button" id="donefx">Done</button></div><div class="bar"><button class="btn line" type="button" data-tab="in" aria-pressed="true">How it comes in</button><button class="btn line" type="button" data-tab="look" aria-pressed="false">While it shows</button></div><p class="how" id="slowly">Shown slowly here so you can compare. In your video each one takes a third of a second.</p><div class="scroll">{tiles("in", INS)}{tiles("look", LOOKS, " hidden")}</div></dialog>
<p class="how">Select a picture to choose its effect. The first one <span id="opens">always opens from the ball</span>. Flashes are kept at least 1.4 seconds apart, because faster ones can make people ill.</p></div></section>
<form id="slots" class="slots"><fieldset><legend>Edit: <span id="which"></span></legend><p id="none" hidden>Nothing to fill in here except the disc colour. Press another film in the order to edit it.</p><div id="fields"></div></fieldset>
<fieldset><legend>The whole video</legend><div class="grid">
<label>Your music or voice<input name="music" type="file" accept="audio/*,.opus,.ogg"></label>
<label>The disc, in every film<input name="disc" type="color"></label>
<label class="tick"><input name="fx" type="checkbox"> Keep the films' own sounds</label>
<button class="btn line" type="button" id="nomusic" hidden>Remove music</button></div>
<div id="songbox" class="songbox" hidden><div class="two"><label>Sound starts at second<input name="from" type="number" min="0" step="0.1" inputmode="decimal"></label><label>and ends at<input name="to" type="number" min="0" step="0.1" inputmode="decimal"></label></div><div><p id="beat" role="status"></p><button class="btn line" type="button" id="tap">Tap the beat</button><p class="how">Beats off? Press it once to start, then tap along.</p></div></div>
<div class="grid"><label>Words in time with the sound<input name="words" type="file" accept=".json,.srt,.vtt"></label><div><p class="how">For Photos on the beat: a subtitle file, or a .json from <a href="https://github.com/m-bain/whisperX">WhisperX</a>, which finds when each word is said.</p><button class="btn line" type="button" id="nowords" hidden>Remove words</button></div></div></fieldset></form></div>
<div><h2>Order</h2><p id="len" aria-live="polite"></p><ol class="strip" id="strip"></ol><p class="how">Press a name to edit it. A film used twice shows the same words both times. Photos on the beat fills whatever part of your sound the other films leave.</p>
<h2>Take it with you</h2><div class="take"><p id="howsaved">The video is made one picture at a time, so none is ever skipped.</p><label class="tick"><input id="smooth" type="checkbox">Extra smooth: 60 pictures a second</label><div class="bar"><button class="btn" type="button" id="video">Save as video</button><button class="btn line" type="button" id="web">Save for a website</button></div>
<p>The website file is also your project file. Open it here later to keep editing.</p><label class="btn line file">Open a saved file<input id="open" type="file" accept=".html,text/html"></label><p id="msg" role="status"></p>
<div id="how" hidden><p>Upload the file next to your page, then paste this where the film should go:</p><pre><code id="code"></code></pre><button class="btn line" type="button" id="copycode">Copy the code</button></div></div><h2>Add a template</h2><div class="bank">{bank(T)}</div><h2>Add one of the eight films</h2><div class="bank">{bank((k,n) for k,t,n in F)}</div></div></div>''','<script type="module" src="cut.js?v=VERSION"></script>')
page("beats.html","Beat finder | Daylong","Find the beats in any song in your browser. See them, hear them, tap to correct them, and get the times and frame numbers.",f'''<h1>Find the beat in any s{O}ng</h1>
<p>Pick a song from this device. You get its speed and the time of every beat, to cut a video to. The song is not uploaded.</p>
<div class="finder"><label class="btn file">Choose a song<input id="song" type="file" accept="audio/*,.opus,.ogg,video/mp4"></label><p id="msg" role="status"></p>
<canvas role="img" aria-label="The song moving past, with a line on every beat and a disc that lands on each one"></canvas>
<div class="scrub"><input id="time" type="range" min="0" max="1" step="0.01" value="0" aria-label="Time in the song" data-song disabled><output id="now" aria-live="off">0:00.0</output></div>
<div class="bar"><button class="btn play" type="button" id="play" data-song disabled>Play</button><button class="btn line" type="button" id="tap" data-song disabled>Tap the beat</button><button class="btn line" type="button" id="half" data-song disabled>Half as many</button><button class="btn line" type="button" id="double" data-song disabled>Twice as many</button><label class="tick"><input id="click" type="checkbox" checked> Click on each beat</label></div>
<div class="found"><p><b id="bpm">0</b> beats a minute</p><p id="count">Pick a song to start</p></div>
<h2>Use the beats</h2><div class="bar"><button class="btn" type="button" id="use" data-song disabled>Put photos on this song</button><label class="rate">Frames a second <select id="fps"><option>24</option><option>25</option><option selected>30</option><option>50</option><option>60</option></select></label><button class="btn line" type="button" id="csv" data-song disabled>Download the beats</button><button class="btn line" type="button" id="copy" data-song disabled>Copy frame numbers</button></div>
<p class="how">Putting photos on the song starts the video where the song is now. The download is a table of times and frame numbers that opens in any spreadsheet, for placing markers in After Effects, Premiere or another editor.</p></div>''','<script type="module" src="finder.js?v=VERSION"></script>')
eight = "".join(f'<button type="button" aria-label="Play {n}"><canvas width="640" height="360"></canvas><span>{t} {n}</span></button>' for k,t,n in F)
page("about.html","About Daylong","Why eight films share one yellow disc, how they are made, and how you may use them.",f'''<h1>{OO}ne disc, eight films</h1><p class="lead">These are the first frames of all eight films. Press one: it plays for eight seconds and ends where it began.</p>
<div class="rule">{eight}</div>
<div class="text"><section><h2>What the rule buys</h2><div><p>Each film loops without a seam. Any film can also cut to any other, because your eye is already on the disc when the background changes. That’s why <a href="cut.html">your own order</a> works as well as mine.</p><p>It also gives each film a job: turn the disc into something, make it matter to the story, then give it back.</p></div></section>
<section><h2>How they’re made</h2><div><p>Each film is one JavaScript function that takes a time and draws that moment. Nothing is kept between frames, so you can drag to any point, play at quarter speed, or save a video from the same code.</p><p>The sounds are made in the browser too, from oscillators and filtered noise. So is the video file: I wrote the part that packs pictures and sound into an MP4. There’s no library behind the films, no build step and no stock art.</p></div></section>
<section><h2>Using them</h2><div><p>What you make with the <a href="templates.html">templates</a> and the <a href="cut.html">editor</a> is yours, on your channel or your website.</p><p>Daylong is free for people, freelancers, nonprofits and companies of up to 3. A company of 4 or more pays $25 a month for each person who uses it. Nobody may sell Daylong itself or post the films as their own. <a href="https://github.com/hammadashraf96/daylong/blob/main/LICENSE">Read the license</a>.</p><p>The typefaces are Gabarito, Familjen Grotesk, Big Shoulders Display and Young Serif, all under the Open Font License. iPhone photos are opened with libheif where the browser can’t.</p></div></section></div>''','<script type="module" src="rule.js?v=VERSION"></script>')
page("404.html","Not found | Daylong","This page is not here.",f'''<h1>This page r{O}lled away</h1><p>The disc is still here. Throw it around, or <a href="index.html">go back to the films</a>.</p><canvas tabindex="0" role="application" aria-label="A yellow disc. The arrow keys throw it."></canvas>''','<script src="lost.js?v=VERSION" defer></script><script type="module">import "./land.js?v=VERSION";</script>',"lost",base='<base href="/daylong/">\n')

# Eyes of the Universe

An interactive companion to [a short film about loops](https://www.youtube.com/watch?v=M_cSeqG8PEk): from a single point, around a circle, out to infinity, through eons of cosmic history, and back to the one looking.

**Open it: <https://sparkly-quasar.github.io/eyes-of-the-universe/>**

The aim is simple. Spend fifteen quiet minutes with these ideas and come away holding, even briefly, that we are the universe observing itself.

## The chapters

| | Chapter | What you can do |
|---|---|---|
| 0 | A point | Hold to fly toward a point that never changes size |
| 1 | The oldest machine | Watch a loop, press *Again*, breathe with it |
| 2 | Fences around pi | Double a polygon's sides up to 786,432 and watch pi appear between two fences |
| 3 | A loop unrolled | Turn a helix from circle to wave |
| 4 | Circles on circles | 41 epicycles draw infinity; draw your own shape for them to learn |
| 5 | Two loops | Lissajous figures that close, or are detuned and never close; listen to them |
| 6 | Some loops must be run | Run the 3n + 1 loop on any number |
| 7 | Feed it back | Explore the Mandelbrot set, trace a single orbit, dive 12 million times deeper to a copy of the set |
| 8 | The point at infinity | Walk to infinity along a line, wrap the plane onto a sphere |
| 9 | Linked circles | The Hopf fibration, turned through the fourth dimension |
| 10 | Eon after eon | Penrose's conformal diagram beside a scrubbable history of the cosmos |
| 11 | A process, not a thing | A whirlpool that holds its shape while every drop passes through |
| 12 | Looking for the thinker | Try to catch a thought; look for the one behind them |
| 13 | The universe looks back | Wheeler's U, a delayed-choice interferometer, an entangled pair |
| 14 | It is here | Turn space through the fourth dimension until infinity arrives where you are |

Each scientific chapter has a *Field note* with sources and an honest account of what is established and what is speculative. For example, conformal cyclic cosmology and the claimed "Hawking points" are contested, and "observed" in quantum physics means registered by a measurement, not necessarily seen by a mind.

## Run it

No build step and no dependencies. Open `index.html` through any static server:

```sh
python3 -m http.server
```

then visit <http://localhost:8000>. It also works on GitHub Pages: in the repository settings, set Pages to deploy from the `main` branch, root folder.

## How it's made

Plain HTML, CSS and JavaScript. Every picture is drawn live on a canvas by a loop, which fits the film. Sound is synthesized with the Web Audio API: the background drone is two tones a hair apart, so you hear them beat.

- `index.html`: the narration and controls
- `style.css`: layout and type
- `js/core.js`: the shared animation loop, sound, chapter ring, and the opening point
- `js/loops.js`: chapters 1–6
- `js/infinity.js`: chapters 7–9
- `js/cosmos.js`: chapter 10
- `js/mind.js`: chapters 11–14 and the full narration

A few numbers were computed rather than taken on faith. The minibrot at the end of the dive is a period-49 nucleus in seahorse valley, found with Newton's method. The "three quarters of the way to forever" is light's travel so far (46.2 billion light-years of comoving distance) divided by its total (62.8), from a flat ΛCDM model with Planck 2018 parameters: 0.736.

## Credit

The narration, and the journey it takes, come from [this film](https://www.youtube.com/watch?v=M_cSeqG8PEk). All credit for the words and the vision belongs to its creator; please watch the original. This app is a companion to it, made to help hold its ideas: the interactive visuals and code are original.

Licensed under the GNU GPL v2 (see `LICENSE`).

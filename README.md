# Emmadle

A daily guessing game built from my Letterboxd movie reviews. Each day you get five matchups of two of my reviews, and you pick which movie I rated higher.

**Play it:** https://emmanems.com/emmadle/

## How it works

1. **`createJson.py`** reads the `reviews.csv` file from a Letterboxd data export. For each review it:
   - looks up the movie on [TMDB](https://www.themoviedb.org/) to get an image for the card
   - skips reviews with no rating, reviews that are too short, and reviews that give away their own rating (like "4/5" or "★★★")
   - writes the usable reviews to `reviews.json`
2. **`pairings.py`** shuffles the reviews (with a fixed seed, so results are repeatable), pairs up reviews with *different* ratings so every matchup has a right answer, groups them into days of five rounds, assigns a date to each day, and writes `game/gameData.json`.
3. **`game/`** is a static HTML/CSS/JavaScript front end. It loads `gameData.json`, finds today's puzzle, scores your picks, and gives you a shareable result (✅/❌ per round).

Pushes to `main` deploy the `game/` folder to Cloudflare Pages via GitHub Actions.

## Running it yourself

Requirements: Python 3 with `requests` and `python-dotenv`.

```bash
pip install requests python-dotenv
```

1. Copy `.env.example` to `.env` and add your own [TMDB API key](https://developer.themoviedb.org/docs/getting-started).
2. Export your data from Letterboxd and put `reviews.csv` in the project folder.
3. Build the review data, then the puzzles:

```bash
python createJson.py reviews.csv
python pairings.py
```

4. Serve the `game/` folder with any static web server, for example:

```bash
cd game
python -m http.server
```

Your Letterboxd export, `reviews.json`, and `.env` are excluded from the repo via `.gitignore`.

## Credits

Movie images courtesy of TMDB. Emmadle is not endorsed or certified by TMDB.
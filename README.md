# Free For All

Five pass-the-phone party games in one free web app. No ads, no accounts, every category unlocked.

- **Imposter**: everyone gets the secret word except the imposter. Give one-word clues, then vote.
- **Vibe Check**: one clue giver sees a hidden target on a scale between two opposites and gives a clue; everyone else guesses where it is.
- **Bid Draft**: everyone gets the same budget, bids out loud on cards, builds a team, then votes on the best one.
- **Blind Rank**: rank each card the moment it shows up, with no take-backs. Rank together or pass the phone and compare.
- **Forehead Frenzy**: phone on your forehead, friends give clues, tap or tilt before time runs out.

55 categories and 4,490 cards are built in, plus 210 Vibe Check scales. You can add your own categories in the app.

## Put it on your phone

Open the site in Safari (iPhone) or Chrome (Android), then use **Share → Add to Home Screen** (or **Install app**). It opens full screen and works offline after the first visit.

## Files

- `index.html`: page, styles and drawings
- `app.js`: the five games
- `logic.js`: scoring and other rules, shared with the tests
- `content.js`: every category and scale
- `hints.js`: the imposter's hint word for every Imposter card (`Secret word>Hint`)
- `sw.js`, `manifest.webmanifest`, `icons/`: install and offline support
- `node test/check.js` checks the categories and rules; `node serve.js` previews it at http://localhost:8774

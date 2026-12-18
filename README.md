# Free For All

Six pass-the-phone party games in one free web app. No ads, no accounts, every category unlocked.

- **Imposter**: everyone gets the secret word except the imposter. Give one-word clues, then vote.
- **Vibe Check**: one clue giver secretly sees a hidden target on a dial between two opposites and says a clue out loud; everyone else guesses where it is.
- **Bid Draft**: 1v1 with $10 each. Take turns to bid $1 more, jump higher or pass, build your team, then go head to head: the AI judges best pick against best pick, or a friend picks the winner.
- **Blind Rank**: 1v1. You both rank the same cards in secret, each one the moment it shows up, with no take-backs. Whoever's list is closest to the AI's ranking wins.
- **Forehead Frenzy**: phone on your forehead, friends give clues, tap or tilt before time runs out.
- **Who Am I?**: a friend points the camera at you and a character pops up over your head, like a filter. Ask yes-or-no questions (or get clues) until you work out who you are. It finds your face on the phone itself and snaps a photo for every card, with the character over your head, to save or share after the turn. Photos stay on the phone and are gone when you leave the game unless you save them; nothing is sent anywhere. No camera? The card shows on a plain screen instead.

58 categories and 4,790 cards are built in, plus 210 Vibe Check scales. You can add your own categories in the app.

## Put it on your phone

Open the site in Safari (iPhone) or Chrome (Android), then use **Share → Add to Home Screen** (or **Install app**). It opens full screen and works offline after the first visit.

## Files

- `index.html`: page, styles and drawings
- `app.js`: the six games
- `face.js`: finds the guesser's face in the camera picture for Who Am I?, using the pico method (Markuš et al., 2013)
- `vendor/pico/facefinder`: pico's trained face finder, from [github.com/nenadmarkus/pico](https://github.com/nenadmarkus/pico) (MIT license, see `vendor/pico/LICENSE`)
- `logic.js`: scoring and other rules, shared with the tests
- `content.js`: every category and scale
- `hints.js`: the imposter's hint word for every Imposter card (`Secret word>Hint`)
- `ai.js`: the AI's ranking of every Blind Rank and Bid Draft card, written ahead of time so it works offline. Edit the lists in `ai-src/` (best first, one card per line), then run `node tools/build-ai.js`
- `sw.js`, `manifest.webmanifest`, `icons/`: install and offline support
- `node test/check.js` checks the categories and rules; `node serve.js` previews it at http://localhost:8774

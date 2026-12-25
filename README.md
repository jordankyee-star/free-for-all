# Free For All

Six pass-the-phone party games in one free web app. No ads, no accounts, every category unlocked.

- **Imposter**: everyone gets the secret word except the imposter. Give one-word clues, then vote.
- **Vibe Check**: one clue giver secretly sees a hidden target on a dial between two opposites and says a clue out loud; everyone else guesses where it is.
- **Bid Draft**: 1v1 with $10 each. Take turns to bid $1 more, jump higher or pass, build your team, then go head to head: the AI judges best pick against best pick, or a friend picks the winner.
- **Blind Rank**: 1v1. You both rank the same cards in secret, each one the moment it shows up, with no take-backs. Whoever's list is closest to the AI's ranking wins.
- **Forehead Frenzy**: phone on your forehead, friends give clues, tap or tilt before time runs out.
- **Who Am I?**: hold the phone like a selfie and a picture of a character pops up over your head, like the filter. Say who it is, tap, and the name shows; get as many as you can before time runs out. Or play Ask your friends: a friend points the phone at you, everyone sees who you are but you, and you ask yes-or-no questions. It finds your face on the phone itself and snaps a photo for every card, to save or share after the turn. Photos stay on the phone and are gone when you leave the game unless you save them; nothing is sent anywhere. No camera? The pictures show on a plain screen instead.

58 categories and 4,790 cards are built in, plus 210 Vibe Check scales. You can add your own categories in the app.

## Put it on your phone

Open the site in Safari (iPhone) or Chrome (Android), then use **Share → Add to Home Screen** (or **Install app**). It opens full screen and works offline after the first visit.

## Files

- `index.html`: page, styles and drawings
- `app.js`: the six games
- `face.js`: finds the guesser's face in the camera picture for Who Am I?, using the pico method (Markuš et al., 2013)
- `vendor/pico/facefinder`: pico's trained face finder, from [github.com/nenadmarkus/pico](https://github.com/nenadmarkus/pico) (MIT license, see `vendor/pico/LICENSE`)
- `pics.js`: where each Who Am I? character's picture is online (Wikimedia Commons, Wikipedia, TVmaze and others). They load while you play and none are stored in this repo; the last 300 stay saved on the phone for playing offline. **Picture credits** in the app links every one to its source
- `logic.js`: scoring and other rules, shared with the tests
- `content.js`: every category and scale
- `hints.js`: the imposter's hint word for every Imposter card (`Secret word>Hint`)
- `ai.js`: the AI's ranking of every Blind Rank and Bid Draft card, written ahead of time so it works offline. Edit the lists in `ai-src/` (best first, one card per line), then run `node tools/build-ai.js`
- `sw.js`, `manifest.webmanifest`, `icons/`: install and offline support
- `node test/check.js` checks the categories and rules; `node serve.js` previews it at http://localhost:8774

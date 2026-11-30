# coy-discover

A swipe-based Discover tab built for the Coy SDE intern assignment. It is a small standalone app with a bottom tab bar: **Home** is a blank placeholder and **Discover** has everything else: one profile card at a time, swipe right to like, swipe left to pass, an "It's a match!" screen, and a Matches list.

Stack: React + Vite on the front, Express on the back, and one JSON file for data.

## Run it

You need Node 20.19+ or 22.12+ (Vite 8 needs it).

```
npm run install:all
npm run server
```

Then in a second terminal:

```
npm run client
```

Open http://localhost:5173 and tap **Discover**. The API runs on port 3001 and Vite proxies `/feed`, `/swipe` and `/matches` to it.

On a phone-sized window you can drag the card left or right. On desktop use the **Pass** and **Like** buttons (both work everywhere).

## Reset the data

Swipes and matches are saved in `server/data/db.json`. To start fresh:

```
npm run reset
```

This copies `server/data/seed.json` over `db.json`. No restart needed, since the server reads the file on every request.

## Try a match

9 of the 32 seeded profiles have already liked you. The app never shows which ones, but they are spread through the first two thirds of the deck, so if you like the first few cards you will hit a match quickly (the second card is one of them). Passing on one of those people never creates a match and never reveals that they liked you.

## API

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/feed` | Profiles you have not swiped on yet |
| POST | `/swipe` | Body `{ "profileId": "p1", "action": "like" \| "pass" }`. Returns `{ "match": false }` or `{ "match": true, "profile": {...} }` |
| GET | `/matches` | Your mutual matches only, newest first |

The rule is one line in the `POST /swipe` handler: a swipe is saved, and it is a match only if `action` is `like` **and** that profile is in `likedBy`. Matches are saved to `matches`. The feed skips every profile already in `swipes`, and `/matches` only reads `matches`.

Errors: `400` for a bad body, missing fields, an action other than like/pass, or swiping on yourself. `404` for an unknown profile id. `409` if you already swiped on that profile. A repeat never adds a second row and never turns a pass into a like.

## Design decisions and tradeoffs

- **Vite + Express instead of Next.js.** The brief needs three plain endpoints and one screen. A separate Express server keeps the API easy to read and test with curl, and Vite gives a fast dev setup with no framework rules to learn. The tradeoff is two processes to start instead of one.
- **A JSON file instead of a database.** One user and 32 profiles fit easily in a file, and a reviewer can open `db.json` and see exactly what happened. Each swipe is read, changed and written in one synchronous step, so two quick requests cannot interleave. This would not scale to many users or many servers, where a real database would be needed.
- **Hand-written swipe instead of a library.** Pointer events cover both mouse and touch. The card follows the finger, tilts, shows LIKE or PASS, and either flies off past 100px (or on a quick flick) or snaps back. CSS transitions do the animation. Drag and the buttons call the same `swipe()` function, so they share one animation and one request. A ref blocks a second swipe while one is in flight.
- **Matches lives inside Discover.** A "Matches" button in the Discover header opens `/discover/matches`, so the tab bar stays Home + Discover as the brief asks.
- **One-sided likes stay on the server.** `likedBy` lives only in `db.json`. Every response is built from a fixed list of public fields (`id, name, age, photo, bio, city, college, interests`), so no secret field can slip out. The only signal the client ever gets is `match: true`, and only after a mutual like. The client code never mentions `likedBy`.
- **Failed swipes don't lose the card.** If `POST /swipe` fails, the card comes back and a short error shows.

## Project layout

```
server/
  index.js        Express app: /feed, /swipe, /matches
  db.js           read and write db.json
  reset.js        copy seed.json over db.json
  data/seed.json  original seed data, never written at runtime
  data/db.json    live data
client/src/
  App.jsx         routes and tab bar
  api.js          fetch wrappers
  pages/          Home, Discover, Matches
  components/     ProfileCard, TabBar, MatchModal
```

## Part A: two features I think Coy should have

I signed up on app.getcoy.com and went through phone login, adding a crush, email verification, the invite link and the extra slots screen. These two came straight from that.

### 1. A way to remove or swap a crush

On the Home screen each crush only has "More ways to reach" and "Write a note". I could not find any way to remove someone, fix their number, or swap them for someone else. That matters because slots are scarce: you get 3 free, and more cost ₹49 to ₹199. It is also easy to get a number wrong. I entered the wrong number at login and only caught it because the OTP never arrived. With a crush you never get that feedback, so a typo quietly uses up a slot and sends an anonymous message to a stranger. Feelings also change, and being stuck with an old crush on your list is a reason to stop using the app.

To keep it safe, removing should never notify the other person, and there should be a short cooldown before the same contact can be added again, so nobody can use add/remove to send someone a stream of anonymous alerts.

### 2. Delivery status for each crush's heads-up

The whole loop depends on the crush hearing about Coy, and the app hints at this itself: "Add more of their socials so your heads-up reaches them." But the green tick next to a contact only means it was saved, not that the SMS or email went out. If an email bounces, the slot sits there doing nothing and you never find out.

A simple status per contact ("Sent", "Delivered", "Couldn't deliver, try another way") would tell people when adding Instagram or a second email is actually worth it, and would make a paid slot feel less like a guess. It stays inside Coy's privacy promise because it only reports on your own message. It should stop at delivery and never show "opened" or "joined Coy", because "they joined but didn't add you" would quietly reveal a one-sided answer.

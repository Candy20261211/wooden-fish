# Burn The Chat — Wooden Fish (Mokugyo)

**One-liner:** Strike a wooden fish 3× in a row and the model writes you a Merit Card — live, token by token, as real OpenUI components.

## What it does
- Tap the wooden fish (big target + "TAP WOODEN FISH" button). Every strike: squash-and-stretch, shockwave ring, floating Karma +1 / Bug −1 / Zen Mode +99 chips, wooden knock sound, haptic buzz on mobile.
- **Strike 3× in a row** → the Merit Card pops out (popcorn burst of Lucky Pop / Jackpot / +1 Merit cards) in the corner panel.
- The card is **not written in code**: the prompt goes to the model with your real merit count and streak, and the UI is streamed back as **OpenUI Lang** and rendered live by `@openuidev/react-ui`'s `Renderer`.
- **Change Theme & Regenerate**: the model writes a new Theme Card (name, palette, mood) and picks an accent colour that repaints the page — 7 themes: Default Zen, Mushroom, Clockwork (strike → mouth opens), Dragon, Black Hole, Pixel Arcade, Micro Planet.
- Real data: strikes today / streak days from localStorage are passed into the prompt.

## Stack
- Static `public/zen_en.html` + `@openuidev/react-ui` / `react-lang` (bundled to `public/panel.js` + `panel.css`)
- Model: DeepSeek via `/api/chat/completions` streaming
- Art: AI-generated scenes (Volcano Ark Seedream 5.5), transparent mallet sprite aligned to the baked scene

## Run
Open `public/zen_en.html` (served by Vite on port 5199) — or `npm install && npm run dev`.

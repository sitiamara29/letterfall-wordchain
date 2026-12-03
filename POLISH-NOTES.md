# LETTERFALL Polish Notes

1. **Enhanced Visual Art & River Environment**: Added winding river water with animated ripple bands, grassy reed banks, wooden rafts with visible plank lines, and parchment letter tiles featuring serif typography and soft shadows.
2. **Chain Rule & Golden Thread Visualization**: Rewrote the Chain Rule panel (`hud.js` and `chainpanel.js`) to permanently name the previous word, track shared letter requirements, and render a glowing golden dashed curve linking previous word rafts to the screen.
3. **Robust Gameplay & Physics Fixes**: Ensured tiles correctly trigger life loss and particle splash effects upon reaching the waterfall, multiplier doubles on successful chains and resets on life loss, and the timer correctly ends the round.
4. **Particles & Feedback**: Added blue-white splash particle arcs, score popups, word clearance floaters, and Inkwell Bonus notifications for 6+ letter words.
5. **Clean Architecture & Input Management**: Rewrote `game.js`, `render.js`, `tiles.js`, `words.js`, and `hud.js` into clean, modular files with event listener cleanup to prevent memory leaks and robust input validation.

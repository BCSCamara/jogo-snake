# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Classic Snake game built in vanilla JavaScript with an arcade aesthetic. The game has not been implemented yet — the PRD lives in `.llm/prd.md`.

## Running the game

Since this is a browser-based vanilla JS project, open `index.html` directly in a browser or serve it with a local server:

```powershell
# Python (if available)
python -m http.server 8080

# Node (if available)
npx serve .
```

No build step required.

## Design direction

The PRD calls for a classic Snake game with a cool arcade-style design. A frontend design skill is available at `.claude/sklills/frontend/frontend-design/frontend-design/SKILL.md` — invoke it when making UI or visual decisions to get structured design guidance (palette, typography, signature element).

Key aesthetic target: arcade feel, not a generic browser game. Make deliberate choices about color, font, and animation that evoke the genre.

# Nutrition Journal — Deploy to Lovable

## Setup

1. Create a new project on Lovable.dev
2. Upload or paste all files from this directory into your Lovable project
3. In Lovable project settings, add this environment variable:
   - `VITE_ANTHROPIC_API_KEY` = your Anthropic API key (get it at console.anthropic.com)

## PWA Icons

The app needs two PNG icons for the home screen install:
- `public/icon-192.png` (192×192)
- `public/icon-512.png` (512×512)

You can use the SVG at `public/icon.svg` as a template. Convert it to PNG using:
- [Squoosh](https://squoosh.app) — paste SVG, export PNG at correct size
- [Canva](https://canva.com) — create 192×192 and 512×512 designs with dark background + NJ gold text
- Any image editor

## Installing on iPhone

1. Open the deployed Lovable URL in Safari on iPhone
2. Tap the Share button
3. Tap "Add to Home Screen"
4. Name it "Nutrition Journal" and tap Add

## Features

- Today view with calorie dashboard, water tracker, 4 meal cards
- AI meal suggestions via Claude (uses hotel menu + pantry context)
- Plate photo scanner — take a photo, get calorie breakdown instantly
- Hotel menu upload — Claude extracts all dishes
- Pantry manager — scan fridge or add items manually
- Apple Watch burned calories — manual input (from Apple Health)
- Week view — 7-day calorie breakdown
- Month view — calendar grid with color coding
- Daily 9am push notification reminder
- All data stored in localStorage (no account needed)

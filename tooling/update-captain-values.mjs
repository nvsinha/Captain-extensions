#!/usr/bin/env node

// Refreshes tooling/captain-values.json from a Captain checkout:
//
//   node tooling/update-captain-values.mjs <path to the Captain repository>
//
// The file holds what only Captain knows about the settings a theme may carry: the terminal
// palette names it lists, its own artworks, and each number's range and step. The theme check
// (tooling/theme-settings.mjs) reads it, so a misspelled palette or a number off its step is
// refused here instead of being left out by Captain without a word. Run it when Captain adds a
// palette, an artwork or changes a range; an older file only refuses what is new, never the
// other way round.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const captain = process.argv[2];
if (!captain) {
  console.error('Usage: node tooling/update-captain-values.mjs <path to the Captain repository>');
  process.exit(1);
}
const catalogPath = join(resolve(captain), 'server/src/captain_cli/guide/settings-catalog.json');
const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
const byKey = new Map(catalog.settings.map((entry) => [entry.key, entry]));
const options = (key) => (byKey.get(key)?.options ?? []).map((option) => option.value);

const { NUMBER_KEYS } = await import('./theme-settings.mjs');
const numbers = {};
for (const key of NUMBER_KEYS) {
  const entry = byKey.get(key);
  if (!entry) throw new Error(`Captain's settings catalog has no ${key}`);
  const range = {};
  for (const field of ['min', 'max', 'step']) if (typeof entry[field] === 'number') range[field] = entry[field];
  numbers[key] = range;
}
const values = {
  source: 'Captain server/src/captain_cli/guide/settings-catalog.json, written by tooling/update-captain-values.mjs',
  palettes: {
    terminalGhosttyTheme: options('terminalGhosttyTheme'),
    terminalGhosttyLightTheme: options('terminalGhosttyLightTheme'),
  },
  // "yourImage" is the person's own picture, which a theme cannot name.
  artworks: options('windowArt').filter((id) => id !== 'yourImage'),
  numbers,
};
const output = join(dirname(fileURLToPath(import.meta.url)), 'captain-values.json');
writeFileSync(output, `${JSON.stringify(values, null, 2)}\n`);
console.log(
  `Wrote ${output}: ${values.palettes.terminalGhosttyTheme.length} dark and ${values.palettes.terminalGhosttyLightTheme.length} light palettes, ${values.artworks.length} artworks, ${Object.keys(numbers).length} numbers.`
);

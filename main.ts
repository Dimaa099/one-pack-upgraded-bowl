// SPDX-License-Identifier: MIT
// One Pack, One Seriously Upgraded Bowl — entry program.
// Writes the authored recipe to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR)
// and validates the competition gate: UTF-8 text, 1-1000 characters,
// not only whitespace.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `MISO-BUTTER NOODLES
1 pack instant noodles + seasoning, 500 ml water.
Broth boost: 1 tbsp miso, 1 tsp peanut butter, 1 tsp sesame oil, 1 tsp vinegar, 1/2 tsp chilli.
Protein: 80 g chicken thigh. Veg: 60 g cabbage, 40 g spring onion, 30 g peas. Egg: 1 large egg. Toppings: 1 tbsp shallots, 1 tsp sesame, 1 lime wedge.
1) Boil 500 ml water on high; whisk miso and peanut butter in 3 tbsp hot water. 2) Add noodles and seasoning, cook 2 min medium-high. 3) Add chicken and peas, cook 2 min. 4) Add cabbage and spring onion, cook 1 min. 5) Soft-boil egg 6.5 min, cool, halve. 6) Off heat stir in miso mix, sesame oil, vinegar, chilli; rest 1 min. 7) Top with egg, shallots, sesame; squeeze lime over.
Variations: (A) Breakfast: bacon instead of chicken, plus butter. (B) Fiery green: green curry paste for miso, plus 40 g spinach.
Tips: 1) Stir miso in off heat; boiling kills its aroma. 2) Undercook noodles 1 min; they finish in the broth. 3) Acid last: lime and vinegar lift richness, not salt.`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Gate validation: 1-1000 characters, not only whitespace, valid UTF-8 text.
if (ENTRY.length < 1 || ENTRY.length > 1000) {
  console.error(`Gate failed: entry is ${ENTRY.length} characters (must be 1-1000).`);
  process.exit(1);
}
if (!ENTRY.trim()) {
  console.error("Gate failed: entry is only whitespace.");
  process.exit(1);
}

// Real UTF-8 check: encode to bytes and decode back with a fatal decoder.
// (Buffer.from(ENTRY, "utf8") alone never throws, so it proves nothing.)
const encoded = Buffer.from(ENTRY, "utf8");
const decoded = new TextDecoder("utf-8", { fatal: true }).decode(encoded);
if (decoded !== ENTRY) {
  console.error("Gate failed: entry is not valid UTF-8 text (round-trip mismatch).");
  process.exit(1);
}

// Required-sections check: the brief demands exact amounts for the broth
// boost, protein, vegetables, egg and toppings, timed steps, two variations
// and three tips. Every section must be present in the entry.
const REQUIRED_SECTIONS = [
  ["broth boost", /Broth boost:/],
  ["protein", /Protein:/],
  ["vegetables", /Veg:/],
  ["egg", /Egg:/],
  ["toppings", /Toppings:/],
  ["timed steps", /\d\) .*?\d+(\.\d+)? min/],
  ["two variations", /Variations: \(A\) .* \(B\)/],
  ["three tips", /Tips: 1\) .* 2\) .* 3\)/],
];
for (const [name, pattern] of REQUIRED_SECTIONS) {
  if (!pattern.test(ENTRY)) {
    console.error(`Gate failed: entry is missing its ${name} section.`);
    process.exit(1);
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY, "utf8");

// Read-back check: the file on disk must be byte-identical to the entry.
const written = readFileSync(join(outDir, "entry.txt"), "utf8");
if (written !== ENTRY) {
  console.error("Gate failed: entry.txt on disk does not match the entry.");
  process.exit(1);
}
console.log(`Wrote entry.txt (${ENTRY.length} characters).`);

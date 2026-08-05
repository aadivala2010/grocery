/* Guess an item icon from its name. Plain .mjs so `node lib/guessIcon.mjs`
   runs the self-check below without any test framework.
   Order matters: the first match wins, so specific patterns go above general ones. */

const GUESSES = [
  [/carrot/i, "🥕"], [/apple/i, "🍎"], [/banana/i, "🍌"], [/broccoli|sprout/i, "🥦"],
  [/lettuce|spinach|greens|salad|cabbage|kale/i, "🥬"], [/tomato|passata/i, "🍅"],
  [/onion|garlic|shallot/i, "🧅"], [/potato/i, "🥔"], [/lemon|lime|citrus/i, "🍋"],
  [/berr|blueberr|raspberr|strawberr/i, "🫐"], [/avocado|guac/i, "🥑"],
  [/cheese|halloumi|feta/i, "🧀"], [/milk|cream|yogh?urt/i, "🥛"], [/egg/i, "🥚"],
  [/bread|bagel|bun|toast|pitta|pita/i, "🍞"], [/rice|pasta|noodle|couscous/i, "🍚"],
  [/chicken|turkey/i, "🍗"], [/beef|steak|mince|lamb|pork|bacon|sausage/i, "🥩"],
  [/fish|salmon|tuna|prawn|shrimp/i, "🐟"], [/bean|\btins?\b|\bcanned?\b|soup|chickpea|lentil/i, "🥫"],
  [/honey|syrup|jam/i, "🍯"], [/salt|pepper|spice|season/i, "🧂"], [/\boils?\b|olive|vinegar/i, "🫒"],
  [/chocolate|candy|sweet|biscuit|cookie/i, "🍫"], [/juice|squash|smoothie/i, "🧃"],
  [/coffee|tea/i, "☕"], [/\bice\b|frozen|freeze/i, "🧊"], [/pizza/i, "🍕"],
  [/tissue|toilet|kitchen roll|paper|towel/i, "🧻"],
  [/shampoo|lotion|conditioner|moistur/i, "🧴"], [/soap|deterg|wash|clean/i, "🧼"],
];

/** @param {string} name @returns {string | null} */
export function guessIcon(name) {
  return GUESSES.find(([re]) => re.test(name))?.[1] ?? null;
}

/* ── self-check: `npm run check` ────────────────────────── */
export function demo() {
  const assert = (name, want) => {
    const got = guessIcon(name);
    if (got !== want) throw new Error(`guessIcon(${JSON.stringify(name)}) = ${got}, want ${want}`);
  };

  assert("Carrots", "🥕");
  assert("oat milk", "🥛");
  assert("Free range eggs", "🥚");
  assert("Chicken thighs", "🍗");

  // Word boundaries stop substrings from hijacking a match
  assert("Olive oil", "🫒");
  assert("Boiled sweets", "🍫"); // "boiled" must not match /oil/
  assert("Clementines", null); // must not match /tin/
  assert("Rice", "🍚"); // must not fall through to /ice/
  assert("Ice cubes", "🧊");

  // Earlier rules win when two could apply
  assert("Tinned tomatoes", "🍅"); // tomato is listed above tins

  assert("Batteries", null);
  assert("", null);

  console.log("guessIcon: all checks passed");
}

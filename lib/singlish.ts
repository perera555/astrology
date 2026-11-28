// Singlish → Sinhala transliteration (phonetic typing, similar to popular Sinhala keyboards).

const CONS: [string, string][] = [
  ["chh", "ඡ"], ["thh", "ථ"], ["dhh", "ධ"],
  ["kh", "ඛ"], ["gh", "ඝ"], ["ch", "ච"], ["jh", "ඣ"], ["ny", "ඤ"], ["th", "ත"], ["Th", "ථ"], ["dh", "ධ"], ["Dh", "ඪ"],
  ["ph", "ඵ"], ["bh", "භ"], ["sh", "ශ"], ["Sh", "ෂ"], ["ng", "ඟ"], ["nd", "ඳ"], ["mb", "ඹ"], ["Nd", "ඬ"], ["Gn", "ඥ"],
  ["k", "ක"], ["g", "ග"], ["c", "ච"], ["j", "ජ"], ["T", "ට"], ["t", "ට"], ["D", "ඩ"], ["d", "ද"], ["N", "ණ"], ["n", "න"],
  ["p", "ප"], ["b", "බ"], ["m", "ම"], ["y", "ය"], ["r", "ර"], ["L", "ළ"], ["l", "ල"], ["w", "ව"], ["v", "ව"],
  ["S", "ෂ"], ["s", "ස"], ["h", "හ"], ["f", "ෆ"], ["G", "ග"], ["K", "ඛ"], ["B", "බ"], ["P", "ඵ"], ["J", "ඣ"], ["C", "ඡ"], ["z", "ස"], ["q", "ක"],
];
// [roman, independent vowel, vowel sign]
const VOW: [string, string, string][] = [
  ["Aa", "ඈ", "ෑ"], ["aa", "ආ", "ා"], ["ae", "ඇ", "ැ"], ["A", "ඇ", "ැ"], ["ai", "ඓ", "ෛ"], ["au", "ඖ", "ෞ"],
  ["ii", "ඊ", "ී"], ["ee", "ඒ", "ේ"], ["ie", "ඊ", "ී"], ["oo", "ඕ", "ෝ"], ["uu", "ඌ", "ූ"], ["ru", "ඍ", "ෘ"],
  ["a", "අ", ""], ["i", "ඉ", "ි"], ["e", "එ", "ෙ"], ["o", "ඔ", "ො"], ["u", "උ", "ු"], ["I", "ඊ", "ී"], ["E", "ඒ", "ේ"], ["O", "ඕ", "ෝ"], ["U", "ඌ", "ූ"],
];
const HAL = "්";

const ZWJ = "‍";

export function singlishToSinhala(input: string): string {
  // Keep English acronyms (PR, UK, USA…) as they are
  return input.split(/(\s+)/).map((tok) => (/^[A-Z]{2,}[.,?!]*$/.test(tok) ? tok : convert(tok))).join("");
}

function convert(input: string): string {
  let out = "";
  let i = 0;
  while (i < input.length) {
    const rest = input.slice(i);
    if (rest[0] === "x") { out += "ං"; i++; continue; }
    if (rest[0] === "H") { out += "ඃ"; i++; continue; }
    const c = CONS.find(([r]) => rest.startsWith(r));
    if (c) {
      i += c[0].length;
      const after = input.slice(i);
      // "ru" after a consonant is the vowel sign ෘ only when not followed by another vowel
      const v = VOW.find(([r]) => after.startsWith(r) && !(r === "ru" && /^ru[aeiouAEIOU]/.test(after)));
      // rakaransaya / yansaya: consonant + r/y + vowel joins with ZWJ (ශ්‍රී, ව්‍යා)
      if (!v && (after[0] === "r" || after[0] === "y") && /^[ry][aeiouAEIOU]/.test(after) && out !== undefined) {
        out += c[1] + HAL + ZWJ;
        continue;
      }
      if (v) { out += c[1] + v[2]; i += v[0].length; }
      else out += c[1] + HAL;
      continue;
    }
    const v = VOW.find(([r]) => rest.startsWith(r));
    if (v) { out += v[1]; i += v[0].length; continue; }
    out += rest[0];
    i++;
  }
  return out;
}

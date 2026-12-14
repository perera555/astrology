// Written reading for the Japanese page (Kyūsei kigaku + Onmyōdō calendar lore).
import { DIR_JA, STARS9, STAR_TEXT, board, eho, yearBoard, type JapaneseChart } from "../japan/engine";
import { bi, type AreaReading, type Bi, type Score, type SystemReading, type TimingItem } from "./types";

const mod = (x: number, n: number) => ((x % n) + n) % n;
const CAREER: Record<number, Bi> = {
  1: ["Water: counselling, medicine, trade, logistics, night work, anything that connects people.", "ජලය: උපදේශන, වෛද්‍ය, වෙළඳාම, ලොජිස්ටික්, රාත්‍රී වැඩ, මිනිසුන් සම්බන්ධ කරන ඕනෑම දෙයක්."],
  2: ["Earth (field): service, nursing, agriculture, real estate, support and administration roles.", "පස (කෙත): සේවා, හෙද, කෘෂිකර්ම, ඉඩම්, සහායක හා පරිපාලන තනතුරු."],
  3: ["Wood (thunder): media, music, IT, sales, start-ups — fast-moving fields.", "දැව (අකුණු): මාධ්‍ය, සංගීතය, තොරතුරු තාක්ෂණය, විකුණුම්, නව ව්‍යාපාර — වේගවත් ක්ෂේත්‍ර."],
  4: ["Wood (wind): trade, travel, communications, design, diplomacy, export.", "දැව (සුළඟ): වෙළඳාම, සංචාරක, සන්නිවේදනය, නිර්මාණ, රාජ්‍යතාන්ත්‍රික, අපනයන."],
  5: ["Earth (centre): leadership, your own business, politics, crisis management.", "පස (මැද): නායකත්වය, ස්වයං ව්‍යාපාර, දේශපාලනය, අර්බුද කළමනාකරණය."],
  6: ["Metal (heaven): management, government, finance, law, engineering.", "ලෝහ (ස්වර්ගය): කළමනාකරණය, රජය, මූල්‍ය, නීතිය, ඉංජිනේරු."],
  7: ["Metal (lake): hospitality, food, entertainment, banking, sales, speaking.", "ලෝහ (විල): ආගන්තුක සත්කාර, ආහාර, විනෝදාස්වාද, බැංකු, විකුණුම්, කථනය."],
  8: ["Earth (mountain): property, construction, inheritance businesses, hotels, banking.", "පස (කන්ද): දේපළ, ඉදිකිරීම්, පවුලේ ව්‍යාපාර, හෝටල්, බැංකු."],
  9: ["Fire: arts, beauty, fashion, academia, publishing, law, anything in the spotlight.", "ගින්න: කලා, රූපලාවණ්‍ය, විලාසිතා, විද්‍යා, ප්‍රකාශන, නීතිය, ප්‍රසිද්ධියේ ඇති ඕනෑම දෙයක්."],
};
const MONEY: Record<number, Bi> = {
  1: ["Money flows like water — it comes through contacts but also slips away; keep a hidden saving.", "මුදල් ජලය මෙන් ගලයි — සම්බන්ධතා හරහා එන නමුත් ලිස්සා යයි; රහසිගත ඉතිරියක් තබාගන්න."],
  2: ["Slow and steady accumulation; patient saving makes you comfortable.", "සෙමින් හා ස්ථාවරව එකතු වීම; ඉවසිලිවන්ත ඉතිරිකිරීම සුවපහසුව දෙයි."],
  3: ["Quick gains from new ideas; avoid hasty investments.", "නව අදහස් වලින් ඉක්මන් ලාභ; ඉක්මන් ආයෝජන වළකින්න."],
  4: ["Money through trust and connections; trade and travel bring income.", "විශ්වාසය හා සම්බන්ධතා හරහා මුදල්; වෙළඳාම හා ගමන් ආදායම ගෙනේ."],
  5: ["Big ups and downs; great wealth is possible but needs control.", "විශාල උස්පහත්; විශාල ධනය හැකි නමුත් පාලනය අවශ්‍යයි."],
  6: ["Wealth through position and responsibility; good for large sums.", "තනතුර හා වගකීම හරහා ධනය; විශාල මුදල් සඳහා හොඳයි."],
  7: ["Enjoys money and attracts it; watch spending on pleasure.", "මුදල් විඳින අතර ආකර්ෂණය කරයි; විනෝදයට වියදම් ගැන සැලකිලිමත් වන්න."],
  8: ["Property and inheritance; wealth builds through change and saving.", "දේපළ සහ උරුමය; වෙනස හා ඉතිරිකිරීම හරහා ධනය ගොඩනැගේ."],
  9: ["Money follows recognition; spend on image wisely.", "පිළිගැනීම පසුපස මුදල්; ප්‍රතිරූපයට ප්‍රඥාවෙන් වියදම් කරන්න."],
};
const LOVE: Record<number, Bi> = {
  1: ["Deep and loyal in love, but slow to open up.", "ආදරයේ ගැඹුරු හා පක්ෂපාතී, නමුත් විවෘත වීමට සෙමින්."],
  2: ["A devoted, caring partner who builds a warm home.", "උණුසුම් නිවසක් ගොඩනඟන කැපවූ, සැලකිලිමත් සහකරුවෙක්."],
  3: ["Passionate and direct; needs a partner who forgives quick words.", "ආශාවෙන් පිරි හා සෘජු; ඉක්මන් වචන සමාව දෙන සහකරුවෙක් අවශ්‍යයි."],
  4: ["Gentle and romantic; marriage often through introductions or travel.", "මෘදු හා ආදරණීය; විවාහය බොහෝ විට හඳුන්වාදීම් හෝ ගමන් හරහා."],
  5: ["Strong and protective; must avoid controlling the partner.", "ශක්තිමත් හා ආරක්ෂක; සහකරු පාලනය කිරීම වළකින්න."],
  6: ["Responsible and proud; shows love by providing.", "වගකීම් සහිත හා ආඩම්බර; සැපයීමෙන් ආදරය පෙන්වයි."],
  7: ["Charming and sociable; many admirers, enjoys romance.", "ආකර්ෂණීය හා සමාජශීලී; බොහෝ ආකර්ෂකයන්, ආදරය විඳියි."],
  8: ["Family-minded and steady; relationships change at turning points.", "පවුලට ලැදි හා ස්ථාවර; හැරවුම් ලක්ෂ්‍යවලදී සබඳතා වෙනස් වේ."],
  9: ["Falls in love quickly with brilliance; needs admiration.", "දීප්තියට ඉක්මනින් ආදරය කරයි; ප්‍රශංසාව අවශ්‍යයි."],
};
const BODY: Record<number, Bi> = {
  1: ["kidneys, bladder and reproductive organs; cold", "වකුගඩු, මුත්‍රාශය සහ ප්‍රජනක අවයව; සීතල"],
  2: ["stomach and digestion", "ආමාශය සහ ආහාර දිරවීම"],
  3: ["liver, nerves and throat", "අක්මාව, ස්නායු සහ උගුර"],
  4: ["intestines, breathing and colds", "අන්ත්‍ර, ශ්වසනය සහ සෙම්ප්‍රතිශ්‍යාව"],
  5: ["overall stamina and digestion; illnesses that hide", "සමස්ත ශක්තිය සහ ආහාර දිරවීම; සැඟවුණු රෝග"],
  6: ["head, lungs and bones", "හිස, පෙනහළු සහ අස්ථි"],
  7: ["mouth, teeth and lungs", "මුඛය, දත් සහ පෙනහළු"],
  8: ["joints, back and spine", "සන්ධි, පිට සහ කොඳු ඇට පෙළ"],
  9: ["heart, eyes and blood pressure", "හදවත, ඇස් සහ රුධිර පීඩනය"],
};
/** Meaning of the palace your natal star occupies in a year board (the nine-year cycle). */
const CYCLE: Record<string, { s: Score; t: Bi }> = {
  N: { s: 0, t: ["Winter year (坎宮): quiet, rest and planning; not for big launches. Health and inner work.", "ශීත වසර (坎宮): නිහඬ, විවේකය සහ සැලසුම්; විශාල ආරම්භ සඳහා නොවේ. සෞඛ්‍යය සහ අභ්‍යන්තර වැඩ."] },
  SW: { s: 0, t: ["Preparation year (坤宮): steady, patient work; lay foundations, help others.", "සූදානම් වසර (坤宮): ස්ථාවර, ඉවසිලිවන්ත වැඩ; අඩිතාලම් දමන්න, අනුන්ට උදව් කරන්න."] },
  E: { s: 1, t: ["Sprouting year (震宮): new starts, energy and announcements; act boldly.", "පැළවන වසර (震宮): නව ආරම්භ, ශක්තිය සහ නිවේදන; නිර්භීතව ක්‍රියා කරන්න."] },
  SE: { s: 1, t: ["Growth year (巽宮): trust, relationships, marriage talks and trade flourish.", "වර්ධන වසර (巽宮): විශ්වාසය, සබඳතා, විවාහ කතා සහ වෙළඳාම සමෘද්ධිමත් වේ."] },
  C: { s: -1, t: ["Centre year (中宮, 八方塞がり 'blocked on all sides'): a turning point with pressure; avoid moving house and big risks, review your life.", "මැද වසර (中宮, 'සෑම පැත්තකින්ම අවහිර'): පීඩනය සහිත හැරවුම් ලක්ෂ්‍යයක්; නිවස මාරුව හා විශාල අවදානම් වළකින්න, ජීවිතය සමාලෝචනය කරන්න."] },
  NW: { s: 1, t: ["Reward year (乾宮): responsibility and promotion; hard work is recognised.", "ත්‍යාග වසර (乾宮): වගකීම සහ උසස්වීම; වෙහෙස පිළිගැනේ."] },
  W: { s: 1, t: ["Harvest year (兌宮): money, enjoyment and celebrations; watch overspending.", "අස්වනු වසර (兌宮): මුදල්, විනෝදය සහ උත්සව; අධික වියදම් ගැන සැලකිලිමත් වන්න."] },
  NE: { s: 0, t: ["Change year (艮宮): transitions — job, home or family changes; finish the old.", "වෙනස් වසර (艮宮): සංක්‍රාන්ති — රැකියා, නිවස හෝ පවුල් වෙනස්කම්; පැරණි දේ අවසන් කරන්න."] },
  S: { s: 0, t: ["Light year (離宮): recognition and clarity — things hidden come out; separations possible.", "ආලෝක වසර (離宮): පිළිගැනීම සහ පැහැදිලි බව — සැඟවුණු දේ එළියට එයි; වෙන්වීම් සිදු විය හැක."] },
};
const PALACE_DIR = ["SE", "S", "SW", "E", "C", "W", "NE", "N", "NW"];
// 厄年 (kazoe age): men 25, 42 (大厄), 61; women 19, 33 (大厄), 37, 61 — with 前厄/後厄 the year before/after.
const YAKU = { male: [25, 42, 61], female: [19, 33, 37, 61] };

export function japanReading(c: JapaneseChart, gender: "male" | "female" | "other", birthYear: number, now: number): SystemReading {
  const h = c.honmei, g = c.getsumei;
  const el = STARS9[h - 1].el;
  const compatible = STARS9.filter((s) => s.n !== 5 && s.n !== h && (s.el === el || mod(s.el + 1, 5) === el || mod(el + 1, 5) === s.el)).map((s) => s.n);
  const yb = yearBoard(now, h);
  const areas: AreaReading[] = [
    { area: "personality", score: 0, text: [bi(`Your natal star (本命星) is ${STARS9[h - 1].kanji} — ${STAR_TEXT[h][0]}`, `ඔබේ උපන් තරුව (本命星) ${STARS9[h - 1].kanji} — ${STAR_TEXT[h][1]}`), bi(`Your month star (月命星) ${STARS9[g - 1].kanji} shows your inner nature and childhood: ${STAR_TEXT[g][0]}`, `ඔබේ මාස තරුව (月命星) ${STARS9[g - 1].kanji} ඔබේ අභ්‍යන්තර ස්වභාවය හා ළමා කාලය පෙන්වයි: ${STAR_TEXT[g][1]}`)], why: [bi(`本命星 ${h}, 月命星 ${g}, born in the ${c.kigakuYear} Kyūsei year (from Risshun).`, `本命星 ${h}, 月命星 ${g}, ${c.kigakuYear} කියුසෙයි වසරේ (රිස්ෂුන් සිට) උපත.`)] },
    { area: "career", score: 1, text: [CAREER[h], bi(`Your inner star adds: ${CAREER[g][0]}`, `ඔබේ අභ්‍යන්තර තරුව එක් කරයි: ${CAREER[g][1]}`)], why: [bi(`Element of 本命星: ${["Wood", "Fire", "Earth", "Metal", "Water"][el]}.`, `本命星 මූලද්‍රව්‍යය: ${["දැව", "ගින්න", "පස", "ලෝහ", "ජලය"][el]}.`)] },
    { area: "money", score: h === 5 ? -1 : 0, text: [MONEY[h]], why: [bi(`From 本命星 ${STARS9[h - 1].kanji}.`, `本命星 ${STARS9[h - 1].kanji} අනුව.`)] },
    { area: "marriage", score: 0, text: [LOVE[h], bi(`Best-matching stars for a partner: ${compatible.map((n) => STARS9[n - 1].kanji).join(", ")} (same or supporting element).`, `සහකරුවෙකුට වඩාත් ගැළපෙන තරු: ${compatible.map((n) => STARS9[n - 1].kanji).join(", ")} (එකම හෝ සහාය දෙන මූලද්‍රව්‍යය).`)], why: [bi("Compatibility by the five-element cycle between natal stars.", "උපන් තරු අතර පංච මූලද්‍රව්‍ය චක්‍රය අනුව ගැළපීම.")] },
    { area: "health", score: 0, text: [bi(`Traditional Kyūsei links your star to the ${BODY[h][0]}; your month star adds the ${BODY[g][0]}. Protect these with good habits and check-ups.`, `සම්ප්‍රදායික කියුසෙයි ඔබේ තරුව ${BODY[h][1]} සමඟ සම්බන්ධ කරයි; මාස තරුව ${BODY[g][1]} එක් කරයි. හොඳ පුරුදු හා පරීක්ෂණ මඟින් මේවා රැකගන්න.`)], why: [bi("Traditional body associations of the nine stars (not a diagnosis).", "තරු නවයේ සම්ප්‍රදායික ශරීර සම්බන්ධතා (රෝග විනිශ්චයක් නොවේ).")] },
    { area: "foreign", score: yb.lucky.length ? 1 : -1, text: [yb.lucky.length ? bi(`This year your lucky directions for travel and moving are ${yb.lucky.map((l) => `${DIR_JA[l.dir]} (${l.dir})`).join(", ")}. Moving or long trips toward them are traditionally favoured.`, `මේ වසරේ ගමන් හා පදිංචිය සඳහා ඔබේ සුබ දිශා ${yb.lucky.map((l) => `${DIR_JA[l.dir]} (${l.dir})`).join(", ")}. ඒ දෙසට පදිංචිය හෝ දිගු ගමන් සම්ප්‍රදායිකව සුබයි.`) : bi("This year no direction is clearly lucky for you — postpone moving house if you can.", "මේ වසරේ ඔබට පැහැදිලි සුබ දිශාවක් නැත — හැකි නම් නිවස මාරුව කල් දමන්න."), bi(`Avoid: ${[yb.gooh, yb.anken, yb.saiha, yb.honmeiSatsu, yb.honmeiTeki].filter((d) => d !== "C").map((d) => `${DIR_JA[d]} (${d})`).join(", ")}.`, `වළකින්න: ${[yb.gooh, yb.anken, yb.saiha, yb.honmeiSatsu, yb.honmeiTeki].filter((d) => d !== "C").map((d) => `${DIR_JA[d]} (${d})`).join(", ")}.`)], why: [bi(`${now} year board, ${STARS9[yb.center - 1].kanji} in the centre.`, `${now} වසර පුවරුව, මැද ${STARS9[yb.center - 1].kanji}.`)] },
  ];

  const yakuAges = gender === "female" ? YAKU.female : YAKU.male;
  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    const b = board(yearBoard(y, h).center);
    const dir = PALACE_DIR[b.indexOf(h)];
    const ybY = yearBoard(y, h);
    let cyc = CYCLE[dir];
    const kazoe = y - birthYear + 1;
    const yaku = yakuAges.includes(kazoe) ? "hon" : yakuAges.includes(kazoe + 1) ? "mae" : yakuAges.includes(kazoe - 1) ? "ato" : null;
    const anken = dir === ybY.anken, saiha = dir === ybY.saiha;
    let s: number = cyc.s - (anken || saiha ? 1 : 0) - (yaku === "hon" ? 1 : 0);
    const e = eho(y);
    timing.push({
      when: bi(`${y} · ${STARS9[ybY.center - 1].kanji} year · your star in ${DIR_JA[dir]} · kazoe age ${kazoe}`, `${y} · ${STARS9[ybY.center - 1].kanji} වසර · ඔබේ තරුව ${DIR_JA[dir]} · කසෝඑ වයස ${kazoe}`),
      text: bi(`${cyc.t[0]}${anken ? " Your star carries 暗剣殺 (hidden sword) this year — unexpected trouble from others; be careful." : ""}${saiha ? " Your star sits in 歳破 (year-break) — plans may break; double-check agreements." : ""}${yaku ? ` ${yaku === "hon" ? "本厄 — a main yakudoshi (danger) year" : yaku === "mae" ? "前厄 — the year before a yakudoshi" : "後厄 — the year after a yakudoshi"}: visit a shrine for yakuyoke.` : ""} Ehō: ${e.ja}.`,
        `${cyc.t[1]}${anken ? " මේ වසරේ ඔබේ තරුවට 暗剣殺 (සැඟවුණු කඩුව) — අනුන්ගෙන් අනපේක්ෂිත කරදර; සැලකිලිමත් වන්න." : ""}${saiha ? " ඔබේ තරුව 歳破 (වසර බිඳීම) හි — සැලසුම් බිඳිය හැක; ගිවිසුම් දෙවරක් පරීක්ෂා කරන්න." : ""}${yaku ? ` ${yaku === "hon" ? "本厄 — ප්‍රධාන යකුදොෂි (අනතුරු) වසරක්" : yaku === "mae" ? "前厄 — යකුදොෂි වසරට පෙර වසර" : "後厄 — යකුදොෂි වසරට පසු වසර"}: යකුයෝකේ සඳහා දේවාලයකට යන්න.` : ""} ඒහෝ: ${e.ja}.`),
      score: (s >= 1 ? 1 : s <= -1 ? -1 : 0) as Score, current: y === now, past: y < now,
    });
  }

  return {
    id: "japan",
    name: bi("Japanese Kyūsei & Onmyōdō", "ජපන් කියුසෙයි සහ ඔන්මියෝදෝ"),
    overview: [
      bi(`You are ${STARS9[h - 1].kanji} (${STARS9[h - 1].en}) with ${STARS9[g - 1].kanji} inside. Each year your star moves to a new palace of the nine-palace board — a nine-year cycle of planting, growth, harvest and rest — shown year by year below.`, `ඔබ ${STARS9[h - 1].kanji} (${STARS9[h - 1].en}), ඇතුළත ${STARS9[g - 1].kanji}. සෑම වසරකම ඔබේ තරුව භාව නවයේ පුවරුවේ නව භාවයකට යයි — වැපිරීම, වර්ධනය, අස්වැන්න හා විවේකයේ අවුරුදු නවයේ චක්‍රයක් — පහත වසරින් වසර පෙන්වා ඇත.`),
    ],
    areas,
    timing,
    advice: [
      bi("Do important moves (new house, new job far away) toward your lucky directions of that year, never toward 五黄殺 or 暗剣殺.", "වැදගත් පියවර (නව නිවස, දුර නව රැකියාව) එම වසරේ සුබ දිශා දෙසට කරන්න, කිසිවිටෙක 五黄殺 හෝ 暗剣殺 දෙසට නොවේ."),
      bi("Use 大安 days for weddings and openings; avoid 仏滅; use 友引 for celebrations but not funerals.", "විවාහ හා විවෘත කිරීම් සඳහා 大安 දින භාවිතා කරන්න; 仏滅 වළකින්න; 友引 උත්සව සඳහා, අවමංගල්‍ය සඳහා නොවේ."),
    ],
    remedies: [
      bi("方位取り (kichihō-tori): travel toward a lucky direction for a few days, drink the local water and visit a shrine there to absorb good energy.", "方位取り: සුබ දිශාවකට දින කිහිපයක් ගමන් කර, එහි ජලය බී, දේවාලයකට ගොස් යහපත් ශක්තිය ලබාගන්න."),
      bi("厄除け (yakuyoke): in a yakudoshi year, receive a purification prayer at a shrine or temple near the new year or Setsubun, and keep its omamori.", "厄除け: යකුදොෂි වසරක, අලුත් අවුරුද්ද හෝ සෙට්සුබුන් අවට දේවාලයක/පන්සලක ශුද්ධ කිරීමේ යාච්ඤාවක් ලබා එහි ඔමමොරි තබාගන්න."),
      bi("節分 (Setsubun): throw roasted beans ('Oni wa soto, fuku wa uchi') and eat ehō-maki facing the year's ehō.", "節分: බැදපු බෝංචි විසි කර ('Oni wa soto, fuku wa uchi') වසරේ ඒහෝ දෙසට මුහුණලා ඒහෝ-මකි කන්න."),
    ],
    method: bi("Reading generated from your natal and month stars, the nine-palace year boards (natal star position, 暗剣殺, 歳破), traditional yakudoshi ages (kazoe) and ehō. Kyūsei kigaku is a 20th-century systematisation; yakudoshi and ehō are older folk traditions.", "ඔබේ උපන් හා මාස තරු, භාව නවයේ වසර පුවරු (උපන් තරුවේ ස්ථානය, 暗剣殺, 歳破), සම්ප්‍රදායික යකුදොෂි වයස් (කසෝඑ) සහ ඒහෝ වලින් සාදන ලද කියවීමකි."),
  };
}

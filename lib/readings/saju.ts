// Written reading for Korean Saju — built only from the calculated pillars (lib/saju/engine).
import { BRANCH_HANJA, DM_TEXT, ELEMENTS, HIDDEN, STEM_HANJA, TEN_GODS, seun, stemEl, strength, tenGod, type Saju } from "../saju/engine";
import { bi, scoreOf, type AreaReading, type Bi, type SystemReading, type TimingItem } from "./types";

const mod = (x: number, n: number) => ((x % n) + n) % n;
const ORGANS: Bi[] = [
  ["liver, gallbladder, eyes and tendons", "අක්මාව, පිත්තාශය, ඇස් සහ කණ්ඩරා"],
  ["heart, blood circulation and small intestine", "හදවත, රුධිර සංසරණය සහ කුඩා අන්ත්‍රය"],
  ["stomach, spleen and digestion", "ආමාශය, ප්ලීහාව සහ ආහාර දිරවීම"],
  ["lungs, skin and large intestine", "පෙනහළු, සම සහ මහා අන්ත්‍රය"],
  ["kidneys, bladder, bones and ears", "වකුගඩු, මුත්‍රාශය, අස්ථි සහ කන්"],
];
const EL_REMEDY: Bi[] = [
  ["Wood: wear green, face or travel East, keep living plants, walk in the morning among trees.", "දැව: කොළ පාට අඳින්න, නැගෙනහිරට මුහුණලා/ගමන් කරන්න, ජීවමාන පැළ තබාගන්න, උදේ ගස් අතර ඇවිදින්න."],
  ["Fire: wear red or purple, use the South, more sunlight and warm light, active exercise.", "ගින්න: රතු හෝ දම් අඳින්න, දකුණ භාවිතා කරන්න, වැඩි හිරු එළිය, ක්‍රියාශීලී ව්‍යායාම."],
  ["Earth: wear yellow or brown, keep regular meals and routines, pottery and natural stones at home.", "පස: කහ හෝ දුඹුරු අඳින්න, නිතිපතා ආහාර හා දිනචරියාව, නිවසේ මැටි භාණ්ඩ හා ස්වාභාවික ගල්."],
  ["Metal: wear white, gold or silver, use the West, keep things orderly, breathing exercises.", "ලෝහ: සුදු, රන් හෝ රිදී අඳින්න, බටහිර භාවිතා කරන්න, පිළිවෙළ, ශ්වසන ව්‍යායාම."],
  ["Water: wear black or blue, use the North, rest well, a small water feature, quiet reflection.", "ජලය: කළු හෝ නිල් අඳින්න, උතුර භාවිතා කරන්න, හොඳින් විවේක ගන්න, කුඩා ජල අලංකාරයක්, නිහඬ මෙනෙහි කිරීම."],
];
const GROUP: Bi[] = [
  ["Peers (비겁)", "සම මිතුරන් (비겁)"], ["Output (식상)", "ප්‍රකාශනය (식상)"], ["Wealth (재성)", "ධනය (재성)"], ["Officer (관성)", "නිලය (관성)"], ["Resource (인성)", "සම්පත (인성)"],
];
const elName = (i: number): Bi => [`${ELEMENTS[i].en} (${ELEMENTS[i].ko})`, `${ELEMENTS[i].si} (${ELEMENTS[i].ko})`];
const YEOKMA = [2, 11, 8, 5]; // 申子辰→寅, 巳酉丑→亥, 寅午戌→申, 亥卯未→巳 (by branch mod 4)

export function sajuReading(s: Saju, gender: "male" | "female" | "other", now: number): SystemReading {
  const st = strength(s);
  const dm = s.dmStem;
  const e = stemEl(dm);
  const P = s.pillars;
  // Ten-god counts: visible stems (not the day stem) + main hidden stem of every branch
  const gods = [P.hour.stem, P.month.stem, P.year.stem].map((x) => tenGod(dm, x)).concat([P.hour, P.day, P.month, P.year].map((p) => tenGod(dm, HIDDEN[p.branch][0])));
  const grp = [0, 0, 0, 0, 0];
  gods.forEach((g) => grp[Math.floor(g / 2)]++);
  const dominant = grp.indexOf(Math.max(...grp));
  const favourable = st.strong ? [mod(e + 1, 5), mod(e + 2, 5), mod(e + 3, 5)] : [mod(e + 4, 5), e];
  const unfavourable = [0, 1, 2, 3, 4].filter((x) => !favourable.includes(x));
  const T = (en: string, si: string) => bi(en, si);
  const male = gender !== "female";

  const areas: AreaReading[] = [];

  // Personality
  areas.push({
    area: "personality", score: 0,
    text: [
      bi(`Your Day Master is ${STEM_HANJA[dm]} — ${DM_TEXT[dm][0]}`, `ඔබේ දින ස්වාමියා ${STEM_HANJA[dm]} — ${DM_TEXT[dm][1]}`),
      st.strong
        ? T("Your Day Master is strong: you are self-driven, hold your own views and recover quickly. Your task in life is to use that strength — to produce, earn and lead — rather than to compete or be stubborn.", "ඔබේ දින ස්වාමියා ශක්තිමත්ය: ඔබ ස්වයං-පෙළඹවූ, තමන්ගේම අදහස් ඇති, ඉක්මනින් යථා තත්ත්වයට පත්වන අයෙකි. ඔබේ ජීවිත කාර්යය එම ශක්තිය නිෂ්පාදනයට, ඉපැයීමට සහ නායකත්වයට යෙදවීමයි — තරඟයට හෝ මුරණ්ඩුකමට නොවේ.")
        : T("Your Day Master is gentle (weak): you are sensitive to people and surroundings, adapt well and do best with support — good teachers, family and partners. Learning and rest give you strength; overwork drains you.", "ඔබේ දින ස්වාමියා මෘදුය (දුර්වල): ඔබ මිනිසුන්ට හා පරිසරයට සංවේදීය, හොඳින් අනුවර්තනය වේ, හොඳ ගුරුවරුන්, පවුල සහ සහකරුවන්ගේ සහාය ඇති විට වඩාත් සාර්ථක වේ. ඉගෙනීම සහ විවේකය ඔබට ශක්තිය දෙයි; අධික වැඩ ඔබව වෙහෙසයි."),
      bi(`The strongest group in your chart is ${GROUP[dominant][0]}: ${[
        "independence, friends and competition shape your life — you prefer to do things your own way.",
        "self-expression, talent and creativity shape your life — you need an outlet for ideas.",
        "money, practical results and dealing with the material world shape your life.",
        "responsibility, rules, status and pressure shape your life — you are tested and rewarded by duty.",
        "learning, support, documents and inner reflection shape your life — you think before you act.",
      ][dominant]}`, `ඔබේ කේන්දරයේ ප්‍රබලම කණ්ඩායම ${GROUP[dominant][1]}: ${[
        "ස්වාධීනත්වය, මිතුරන් සහ තරඟය ඔබේ ජීවිතය හැඩගස්වයි — ඔබ තමන්ගේම ආකාරයට දේ කිරීමට කැමතියි.",
        "ස්වයං ප්‍රකාශනය, දක්ෂතා සහ නිර්මාණශීලීත්වය ඔබේ ජීවිතය හැඩගස්වයි — අදහස් සඳහා මඟක් අවශ්‍යයි.",
        "මුදල්, ප්‍රායෝගික ප්‍රතිඵල සහ භෞතික ලෝකය ඔබේ ජීවිතය හැඩගස්වයි.",
        "වගකීම, නීති, තත්ත්වය සහ පීඩනය ඔබේ ජීවිතය හැඩගස්වයි — යුතුකමෙන් ඔබ පරීක්ෂා වී ත්‍යාග ලබයි.",
        "ඉගෙනීම, සහාය, ලේඛන සහ අභ්‍යන්තර මෙනෙහි කිරීම ඔබේ ජීවිතය හැඩගස්වයි — ක්‍රියා කිරීමට පෙර සිතයි.",
      ][dominant]}`),
    ],
    why: [
      bi(`Day Master ${STEM_HANJA[dm]} (${ELEMENTS[e].en}), support ${Math.round(st.ratio * 100)}%${st.monthSupport ? ", supported by the month branch" : ""}.`, `දින ස්වාමියා ${STEM_HANJA[dm]} (${ELEMENTS[e].si}), සහාය ${Math.round(st.ratio * 100)}%${st.monthSupport ? ", මාස ශාඛාවේ සහාය ඇත" : ""}.`),
      bi(`Ten-god groups: ${GROUP.map((g, i) => `${g[0]} ${grp[i]}`).join(", ")}.`, `දස දෙවි කණ්ඩායම්: ${GROUP.map((g, i) => `${g[1]} ${grp[i]}`).join(", ")}.`),
    ],
  });

  // Career
  const off = grp[3], out = grp[1];
  areas.push({
    area: "career", score: scoreOf((st.strong ? off + out : grp[4]) - 1, 1, -1),
    text: [
      off >= 2
        ? T("Officer stars are prominent: you suit structured careers — government, management, law, police, large companies — where rank and responsibility grow step by step.", "නිල තරු ප්‍රබලයි: රජය, කළමනාකරණය, නීතිය, පොලිසිය, විශාල සමාගම් වැනි ව්‍යුහගත වෘත්ති ඔබට සුදුසුයි — තනතුර හා වගකීම පියවරෙන් පියවර වැඩේ.")
        : out >= 2
          ? T("Output stars are prominent: you succeed through skill and expression — teaching, arts, writing, cooking, design, sales, technology or your own business.", "ප්‍රකාශන තරු ප්‍රබලයි: ඔබ දක්ෂතා සහ ප්‍රකාශනය හරහා සාර්ථක වේ — ඉගැන්වීම, කලා, ලේඛනය, ආහාර, නිර්මාණ, විකුණුම්, තාක්ෂණය හෝ ස්වයං ව්‍යාපාර.")
          : T("Your career is not fixed by one strong star group: you can change fields, and your luck pillars (대운) decide which decade favours promotion or a new path.", "ඔබේ වෘත්තිය එක් ප්‍රබල තරු කණ්ඩායමකින් සීමා නොවේ: ක්ෂේත්‍ර වෙනස් කළ හැකි අතර, උසස්වීමට හෝ නව මඟකට සුදුසු දශකය වාසනා කුළුණු (대운) තීරණය කරයි."),
      st.strong
        ? T("Because your Day Master is strong, pressure and responsibility help you — take on leadership and targets.", "ඔබේ දින ස්වාමියා ශක්තිමත් බැවින් පීඩනය හා වගකීම ඔබට හිතකරයි — නායකත්වය සහ ඉලක්ක භාර ගන්න.")
        : T("Because your Day Master is gentle, choose workplaces with good mentors and stability; avoid jobs with constant pressure and no support.", "ඔබේ දින ස්වාමියා මෘදු බැවින් හොඳ උපදේශකයන් සහ ස්ථාවරත්වය ඇති ස්ථාන තෝරන්න; සහාය නැති නිරන්තර පීඩන රැකියා වළකින්න."),
    ],
    why: [bi(`Officer stars ${off}, output stars ${out}; month pillar ${STEM_HANJA[P.month.stem]}${BRANCH_HANJA[P.month.branch]} is your career/society pillar (${TEN_GODS[tenGod(dm, P.month.stem)].ko}).`, `නිල තරු ${off}, ප්‍රකාශන තරු ${out}; මාස කුළුණ ${STEM_HANJA[P.month.stem]}${BRANCH_HANJA[P.month.branch]} වෘත්තීය/සමාජ කුළුණයි (${TEN_GODS[tenGod(dm, P.month.stem)].ko}).`)],
  });

  // Money
  const w = grp[2];
  areas.push({
    area: "money", score: w === 0 ? 0 : st.strong ? 1 : w >= 3 ? -1 : 0,
    text: [
      w === 0
        ? T("No wealth star stands out: money comes through your skills or position rather than through trading or speculation. Save steadily and avoid get-rich-quick offers.", "ධන තරුවක් කැපී නොපෙනේ: මුදල් ලැබෙන්නේ වෙළඳාමෙන් හෝ සමපේක්ෂණයෙන් නොව දක්ෂතා හෝ තනතුරෙනි. නිතිපතා ඉතිරි කරන්න, ඉක්මන් ධන යෝජනා වළකින්න.")
        : st.strong
          ? T("Wealth stars with a strong Day Master: you can earn and also hold money. Business, investment and property suit you, especially in favourable luck pillars.", "ශක්තිමත් දින ස්වාමියෙකු සමඟ ධන තරු: ඔබට මුදල් උපයා රඳවා ගත හැක. ව්‍යාපාර, ආයෝජන සහ දේපළ ඔබට ගැළපේ — විශේෂයෙන් සුබ වාසනා කුළුණු වලදී.")
          : T("Wealth stars with a gentle Day Master: opportunities to earn are many, but money can feel heavy or slip away. Partnerships, fixed savings and property in your name protect you.", "මෘදු දින ස්වාමියෙකු සමඟ ධන තරු: ඉපැයීමේ අවස්ථා බොහෝය, නමුත් මුදල් බරක් වී හෝ ලිස්සා යා හැක. හවුල්කාරිත්වය, ස්ථාවර ඉතිරිකිරීම් සහ ඔබේ නමින් දේපළ ඔබව ආරක්ෂා කරයි."),
      grp[0] >= 3 ? T("Many peer stars: friends and siblings may borrow or compete for money — keep finances separate.", "සම මිතුරු තරු බොහෝය: මිතුරන්/සහෝදරයන් මුදල් ණයට ගැනීමට හෝ තරඟයට ඉඩ ඇත — මුදල් වෙන්ව තබාගන්න.") : T("Peer stars are moderate, so money is less likely to be lost through friends.", "සම මිතුරු තරු මධ්‍යස්ථයි, එබැවින් මිතුරන් නිසා මුදල් අහිමි වීම අඩුයි."),
    ],
    why: [bi(`Wealth stars ${w}, peer stars ${grp[0]}, Day Master ${st.strong ? "strong" : "gentle"}.`, `ධන තරු ${w}, සම මිතුරු තරු ${grp[0]}, දින ස්වාමියා ${st.strong ? "ශක්තිමත්" : "මෘදු"}.`)],
  });

  // Marriage
  const spouseGroup = male ? 2 : 3;
  const sp = grp[spouseGroup];
  const dayHiddenGod = tenGod(dm, HIDDEN[P.day.branch][0]);
  const clashInChart = [P.hour.branch, P.month.branch, P.year.branch].some((b) => mod(b - P.day.branch, 12) === 6);
  areas.push({
    area: "marriage", score: scoreOf((sp >= 1 && sp <= 2 ? 1 : sp === 0 ? -0.5 : -0.5) + (clashInChart ? -1 : 0.5), 1, -1),
    text: [
      bi(`Your spouse palace is the day branch ${BRANCH_HANJA[P.day.branch]}, holding ${TEN_GODS[dayHiddenGod].ko} (${TEN_GODS[dayHiddenGod].en}) — your partner tends to bring ${TEN_GODS[dayHiddenGod].text[0]}.`, `ඔබේ සහකරු භාවය දින ශාඛාව ${BRANCH_HANJA[P.day.branch]} — එහි ${TEN_GODS[dayHiddenGod].ko} (${TEN_GODS[dayHiddenGod].si}) — ඔබේ සහකරු ගෙන එන්නේ ${TEN_GODS[dayHiddenGod].text[1]}.`),
      sp === 0
        ? T(`The ${male ? "wife (wealth)" : "husband (officer)"} star is not visible: marriage may come later or need conscious effort; the right luck pillar or year brings the meeting.`, `${male ? "බිරිඳගේ (ධන)" : "සැමියාගේ (නිල)"} තරුව නොපෙනේ: විවාහය ප්‍රමාද විය හැක හෝ උත්සාහය අවශ්‍යයි; සුදුසු වාසනා කුළුණ හෝ වසර හමුව ගෙනේ.`)
        : sp >= 3
          ? T(`The ${male ? "wife" : "husband"} star appears many times: many admirers or relationships; choose carefully and stay loyal for a stable marriage.`, `${male ? "බිරිඳගේ" : "සැමියාගේ"} තරුව බොහෝ වාරයක් පෙනේ: බොහෝ ආකර්ෂණ හෝ සබඳතා; ස්ථාවර විවාහයක් සඳහා පරිස්සමින් තෝරා පක්ෂපාතීව සිටින්න.`)
          : T(`The ${male ? "wife" : "husband"} star is present in a healthy amount — a good sign for a lasting partnership.`, `${male ? "බිරිඳගේ" : "සැමියාගේ"} තරුව නිසි ප්‍රමාණයෙන් ඇත — කල් පවතින සබඳතාවකට හොඳ ලකුණකි.`),
      clashInChart ? T("Another pillar clashes with your spouse palace: expect some distance, different opinions or busy schedules between you — patience and shared time are the cure.", "වෙනත් කුළුණක් සහකරු භාවය හා ගැටේ: ඔබ අතර දුරස්ථභාවය, මත වෙනස් හෝ කාර්යබහුල කාලසටහන් — ඉවසීම සහ එක්ව ගත කරන කාලය පිළියමයි.") : T("Nothing clashes with your spouse palace — home life tends to be steady.", "සහකරු භාවය සමඟ කිසිවක් නොගැටේ — ගෘහ ජීවිතය ස්ථාවරයි."),
    ],
    why: [bi(`${male ? "Wealth" : "Officer"} stars (spouse) ${sp}; day branch ${BRANCH_HANJA[P.day.branch]}${clashInChart ? " is clashed" : ""}.`, `${male ? "ධන" : "නිල"} තරු (සහකරු) ${sp}; දින ශාඛාව ${BRANCH_HANJA[P.day.branch]}${clashInChart ? " ගැටුමක ඇත" : ""}.`)],
  });

  // Health
  const missing = [0, 1, 2, 3, 4].filter((i) => s.count[i] === 0);
  const excess = [0, 1, 2, 3, 4].filter((i) => s.count[i] >= 4);
  areas.push({
    area: "health", score: missing.length + excess.length >= 2 ? -1 : missing.length + excess.length === 0 ? 1 : 0,
    text: [
      missing.length || excess.length
        ? bi(`Traditional Korean/Chinese medicine links each element to organs. ${missing.length ? `Missing: ${missing.map((i) => `${ELEMENTS[i].en} (${ORGANS[i][0]})`).join("; ")}. ` : ""}${excess.length ? `Excess: ${excess.map((i) => `${ELEMENTS[i].en} (${ORGANS[i][0]})`).join("; ")}. ` : ""}These are the areas to look after with regular check-ups and a balanced lifestyle.`,
          `සාම්ප්‍රදායික කොරියානු/චීන වෛද්‍ය ක්‍රමය එක් එක් මූලද්‍රව්‍යය අවයව සමඟ සම්බන්ධ කරයි. ${missing.length ? `නැති: ${missing.map((i) => `${ELEMENTS[i].si} (${ORGANS[i][1]})`).join("; ")}. ` : ""}${excess.length ? `අධික: ${excess.map((i) => `${ELEMENTS[i].si} (${ORGANS[i][1]})`).join("; ")}. ` : ""}නිතිපතා පරීක්ෂණ සහ සමබර ජීවන රටාවකින් රැකබලා ගත යුතු අංශ මේවායි.`)
        : T("All five elements are present without great excess — a balanced constitution; keep it with regular sleep and moderate food.", "මූලද්‍රව්‍ය පහම අධික නොවී පවතී — සමබර ශරීර ස්වභාවයක්; නිතිපතා නින්ද සහ මධ්‍යස්ථ ආහාරයෙන් එය රැකගන්න."),
      bi(`Your Day Master element ${ELEMENTS[e].en} governs ${ORGANS[e][0]} — these show strain first when you are stressed.`, `ඔබේ දින ස්වාමි මූලද්‍රව්‍යය ${ELEMENTS[e].si} — ${ORGANS[e][1]} පාලනය කරයි; ආතතියේදී මුලින්ම බලපෑම පෙනෙන්නේ මේවායේය.`),
    ],
    why: [bi(`Element count (8 characters): ${ELEMENTS.map((x, i) => `${x.en} ${s.count[i]}`).join(", ")}.`, `මූලද්‍රව්‍ය ගණන (අක්ෂර 8): ${ELEMENTS.map((x, i) => `${x.si} ${s.count[i]}`).join(", ")}.`)],
  });

  // Family
  const yg = tenGod(dm, P.year.stem), hg = tenGod(dm, P.hour.stem);
  areas.push({
    area: "family", score: scoreOf((favourable.includes(stemEl(P.year.stem)) ? 1 : -0.5) + (favourable.includes(stemEl(P.hour.stem)) ? 1 : -0.5), 1, -1),
    text: [
      bi(`Year pillar (ancestors, parents, early life) carries ${TEN_GODS[yg].ko} — ${TEN_GODS[yg].text[0]}. ${favourable.includes(stemEl(P.year.stem)) ? "It supports you: family background is a help." : "It is not your useful element: you build your own way, with less help from family."}`, `වසර කුළුණ (මුතුන්මිත්තන්, දෙමාපියන්, මුල් ජීවිතය) ${TEN_GODS[yg].ko} දරයි — ${TEN_GODS[yg].text[1]}. ${favourable.includes(stemEl(P.year.stem)) ? "එය ඔබට සහාය දෙයි: පවුල් පසුබිම උදව්වකි." : "එය ඔබේ ප්‍රයෝජනවත් මූලද්‍රව්‍යය නොවේ: පවුලේ උදව් අඩුවෙන් ඔබම ඔබේ මඟ ගොඩනඟයි."}`),
      bi(`Hour pillar (children, later life) carries ${TEN_GODS[hg].ko} — ${TEN_GODS[hg].text[0]}. ${favourable.includes(stemEl(P.hour.stem)) ? "Later life and children are a source of joy and support." : "Children may need more of your time and guidance; later life improves with planning."}`, `පැය කුළුණ (දරුවන්, පසු ජීවිතය) ${TEN_GODS[hg].ko} දරයි — ${TEN_GODS[hg].text[1]}. ${favourable.includes(stemEl(P.hour.stem)) ? "පසු ජීවිතය සහ දරුවන් සතුටට හා සහායට මූලාශ්‍රයකි." : "දරුවන්ට ඔබේ කාලය හා මඟපෙන්වීම වැඩිපුර අවශ්‍ය විය හැක; සැලසුම් සමඟ පසු ජීවිතය යහපත් වේ."}`),
    ],
    why: [bi(`Year stem ${STEM_HANJA[P.year.stem]}, hour stem ${STEM_HANJA[P.hour.stem]}; useful elements ${favourable.map((i) => ELEMENTS[i].en).join(", ")}.`, `වසර කඳ ${STEM_HANJA[P.year.stem]}, පැය කඳ ${STEM_HANJA[P.hour.stem]}; ප්‍රයෝජනවත් මූලද්‍රව්‍ය ${favourable.map((i) => ELEMENTS[i].si).join(", ")}.`)],
  });

  // Education
  const res = grp[4];
  areas.push({
    area: "education", score: res >= 1 || out >= 1 ? (res + out >= 2 ? 1 : 0) : -1,
    text: [
      res >= 2
        ? T("Resource stars are strong: you learn well from books, teachers and formal study; qualifications and certificates open doors for you.", "සම්පත් තරු ශක්තිමත්ය: පොත්, ගුරුවරුන් සහ විධිමත් අධ්‍යාපනයෙන් ඔබ හොඳින් ඉගෙන ගනී; සුදුසුකම් සහ සහතික ඔබට දොරටු විවෘත කරයි.")
        : out >= 2
          ? T("Output stars lead: you learn by doing — practical, creative and hands-on study suits you better than memorising.", "ප්‍රකාශන තරු ප්‍රමුඛයි: ඔබ ඉගෙන ගන්නේ කිරීමෙනි — කටපාඩම් කිරීමට වඩා ප්‍රායෝගික, නිර්මාණාත්මක අධ්‍යාපනය ගැළපේ.")
          : T("Study needs extra discipline: choose a field you enjoy, study in short regular sessions, and seek a mentor.", "අධ්‍යාපනයට අමතර විනය අවශ්‍යයි: ඔබ කැමති ක්ෂේත්‍රයක් තෝරා, කෙටි නිතිපතා වාරවල ඉගෙන ගෙන, උපදේශකයෙකු සොයන්න."),
    ],
    why: [bi(`Resource stars ${res}, output stars ${out}.`, `සම්පත් තරු ${res}, ප්‍රකාශන තරු ${out}.`)],
  });

  // Foreign (역마살)
  const ym = YEOKMA[P.year.branch % 4], ymd = YEOKMA[P.day.branch % 4];
  const hasYeokma = [P.hour.branch, P.day.branch, P.month.branch, P.year.branch].some((b) => b === ym || b === ymd);
  areas.push({
    area: "foreign", score: hasYeokma ? 1 : 0,
    text: [hasYeokma
      ? T("You have the travelling-horse star (역마살): movement, travel, work abroad or jobs with transport suit you; staying in one place too long makes you restless.", "ඔබට ගමන් අශ්ව තරුව (역마살) ඇත: චලනය, ගමන්, විදේශ රැකියා හෝ ප්‍රවාහන ආශ්‍රිත රැකියා ගැළපේ; එක තැනක දිගු කලක් සිටීම නොසන්සුන් කරයි.")
      : T("No travelling-horse star in the chart: you do well building roots where you are; foreign moves happen when a luck pillar or year activates travel.", "කේන්දරයේ ගමන් අශ්ව තරුවක් නැත: ඔබ සිටින තැන මුල් බැසගැනීම හොඳයි; වාසනා කුළුණක් හෝ වසරක් ගමන් සක්‍රිය කළ විට විදේශ ගමන් සිදු වේ.")],
    why: [bi(`역마 branch from year ${BRANCH_HANJA[ym]}, from day ${BRANCH_HANJA[ymd]} — ${hasYeokma ? "present" : "not present"} in your pillars.`, `역마 ශාඛාව වසරෙන් ${BRANCH_HANJA[ym]}, දිනයෙන් ${BRANCH_HANJA[ymd]} — ඔබේ කුළුණු වල ${hasYeokma ? "ඇත" : "නැත"}.`)],
  });

  // Timing: 10 years back, 10 forward (세운) with the running 대운
  const timing: TimingItem[] = [];
  for (let y = now - 10; y <= now + 10; y++) {
    const sy = seun(s, y);
    const yEl = stemEl(sy.stem);
    let sc = favourable.includes(yEl) ? 1 : -1;
    if (sy.clashDay || sy.clashYear) sc -= 1;
    if (sy.combineDay) sc += 1;
    const g = TEN_GODS[sy.god];
    const du = sy.daeun ? TEN_GODS[sy.daeun.god] : null;
    timing.push({
      when: bi(`${y} · ${STEM_HANJA[sy.stem]}${BRANCH_HANJA[sy.branch]} · age ${sy.internationalAge}`, `${y} · ${STEM_HANJA[sy.stem]}${BRANCH_HANJA[sy.branch]} · වයස ${sy.internationalAge}`),
      text: bi(
        `${g.ko} ${g.en} year — ${g.text[0]}. ${favourable.includes(yEl) ? `${ELEMENTS[yEl].en} is useful for you, so effort pays off.` : `${ELEMENTS[yEl].en} is not your useful element — move carefully.`}${sy.clashDay ? " Clash with your spouse palace: changes in home or relationship." : ""}${sy.clashYear ? " Clash with your year branch: an unsettled, moving year." : ""}${sy.combineDay ? " Combination with your day branch: good for partnerships and marriage." : ""}${du ? ` (Inside the ${du.en} luck pillar.)` : ""}`,
        `${g.ko} ${g.si} වසර — ${g.text[1]}. ${favourable.includes(yEl) ? `${ELEMENTS[yEl].si} ඔබට ප්‍රයෝජනවත් නිසා උත්සාහයට ඵල ලැබේ.` : `${ELEMENTS[yEl].si} ඔබේ ප්‍රයෝජනවත් මූලද්‍රව්‍යය නොවේ — පරිස්සමින් ගමන් කරන්න.`}${sy.clashDay ? " සහකරු භාවය සමඟ ගැටුම: නිවසේ හෝ සබඳතාවේ වෙනස්කම්." : ""}${sy.clashYear ? " වසර ශාඛාව සමඟ ගැටුම: නොසන්සුන්, චලනය වන වසරක්." : ""}${sy.combineDay ? " දින ශාඛාව සමඟ එකතුව: හවුල්කාරිත්වයට හා විවාහයට හොඳයි." : ""}${du ? ` (${du.si} වාසනා කුළුණ තුළ.)` : ""}`),
      score: scoreOf(sc, 1, -1), current: y === now, past: y < now,
    });
  }

  return {
    id: "saju",
    name: bi("Korean Saju", "කොරියානු සජු"),
    overview: [
      bi(`You are a ${ELEMENTS[e].en} Day Master (${STEM_HANJA[dm]}), ${st.strong ? "strong" : "gentle"}, with ${GROUP[dominant][0]} as the main theme of your life. Your useful elements are ${favourable.map((i) => ELEMENTS[i].en).join(", ")}; the elements to limit are ${unfavourable.map((i) => ELEMENTS[i].en).join(", ")}.`,
        `ඔබ ${ELEMENTS[e].si} දින ස්වාමියෙකි (${STEM_HANJA[dm]}), ${st.strong ? "ශක්තිමත්" : "මෘදු"}, ජීවිතයේ ප්‍රධාන තේමාව ${GROUP[dominant][1]}. ඔබට ප්‍රයෝජනවත් මූලද්‍රව්‍ය ${favourable.map((i) => ELEMENTS[i].si).join(", ")}; සීමා කළ යුත්තේ ${unfavourable.map((i) => ELEMENTS[i].si).join(", ")}.`),
      T("Below, every part of life is explained from your eight characters, followed by each year from ten years ago to ten years ahead, and the traditional remedies.", "පහත, ඔබේ අක්ෂර අටෙන් ජීවිතයේ සෑම අංශයක්ම පැහැදිලි කර, අවුරුදු දහයකට පෙර සිට ඉදිරි අවුරුදු දහය දක්වා සෑම වසරක්ම සහ සම්ප්‍රදායික පිළියම් දක්වා ඇත."),
    ],
    areas,
    timing,
    advice: [
      bi(`Favour work, colours and places of your useful elements (${favourable.map((i) => ELEMENTS[i].en).join(", ")}).`, `ඔබේ ප්‍රයෝජනවත් මූලද්‍රව්‍යවල (${favourable.map((i) => ELEMENTS[i].si).join(", ")}) රැකියා, වර්ණ සහ ස්ථාන ප්‍රිය කරන්න.`),
      st.strong ? T("Channel your energy into a clear goal; listen before you decide.", "ඔබේ ශක්තිය පැහැදිලි ඉලක්කයකට යොමු කරන්න; තීරණයට පෙර සවන් දෙන්න.") : T("Build a support circle; rest and study are your strength-builders.", "සහාය කවයක් ගොඩනඟන්න; විවේකය සහ ඉගෙනීම ඔබේ ශක්තිය වඩයි."),
      T("Plan major moves (marriage, business, moving house) in years marked ✅, and avoid them in clash years.", "ප්‍රධාන පියවර (විවාහය, ව්‍යාපාර, නිවස මාරුව) ✅ සලකුණු වසරවල සැලසුම් කර, ගැටුම් වසරවල වළකින්න."),
    ],
    remedies: [
      ...favourable.map((i) => EL_REMEDY[i]),
      T("Korean custom: in a clash or 'samjae' year, people visit a temple, give to charity and avoid big risks; a talisman (부적) from a temple is sometimes kept.", "කොරියානු සිරිත: ගැටුම් හෝ 'සම්ජේ' වසරක ජනයා පන්සලට යති, පුණ්‍ය දෙති, විශාල අවදානම් වළකිති; සමහරු පන්සලෙන් ආරක්ෂක පත්‍රිකාවක් (부적) තබා ගනිති."),
    ],
    method: T("Reading generated only from your calculated pillars: ten gods, hidden stems, element counts, a simple strength measure, 역마 and year clashes/combinations. It is a structured interpretation, not a full professional 격국/용신 analysis.", "ඔබේ ගණනය කළ කුළුණු වලින් පමණක් සාදන ලද කියවීමකි: දස දෙවිවරු, සැඟවුණු කඳන්, මූලද්‍රව්‍ය ගණන, සරල ශක්ති මිනුමක්, 역마 සහ වසර ගැටුම්/එකතු. සම්පූර්ණ වෘත්තීය 격국/용신 විශ්ලේෂණයක් නොවේ."),
  };
}


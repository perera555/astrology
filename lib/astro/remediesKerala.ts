import type { PlanetId } from "./constants";

/**
 * Traditional Kerala parihara (remedies) per planet, as commonly prescribed by Kerala jyotishis
 * (Prasna Marga tradition). Text = [English, Sinhala]. Temple names are well-known public shrines.
 * NOTE: content pending review by a Kerala astrologer (see docs/PHASE-1-AUDIT.md).
 */
export const KERALA_PARIHARA: Record<PlanetId, { deity: [string, string]; vazhipadu: [string, string]; temple: string; prayer: string }> = {
  Sun: {
    deity: ["Lord Shiva / Surya", "ශිව / සූර්ය දෙවියන්"],
    vazhipadu: ["Dhara (water abhishekam) to Shiva on Sundays; recite Aditya Hridayam at sunrise.", "ඉරිදා දිනවල ශිවට ධාරා (ජල අභිෂේකය); හිරු උදාවේදී ආදිත්‍ය හෘදයම් පාඨය."],
    temple: "Vaikom Mahadeva / Thrissur Vadakkunnathan",
    prayer: "Aditya Hridayam",
  },
  Moon: {
    deity: ["Devi (Bhagavathi / Durga)", "දේවි (භගවතී / දුර්ගා)"],
    vazhipadu: ["Pushpanjali to Bhagavathi on Mondays; offer milk payasam.", "සඳුදා දිනවල භගවතී දේවියට පුෂ්පාංජලි; කිරි පායසම් පූජාව."],
    temple: "Chottanikkara Bhagavathy / Attukal",
    prayer: "Lalitha Sahasranamam",
  },
  Mars: {
    deity: ["Lord Subrahmanya (Murugan)", "සුබ්‍රහ්මණ්‍ය (කතරගම / මුරුගන්)"],
    vazhipadu: ["Panchamritam abhishekam and Shashti vratham (6th lunar day) for Subrahmanya.", "සුබ්‍රහ්මණ්‍යට පංචාමෘත අභිෂේකය සහ ෂෂ්ඨි ව්‍රතය (තිථි 6)."],
    temple: "Haripad Subrahmanya / Payyannur",
    prayer: "Skanda Shashti Kavacham",
  },
  Mercury: {
    deity: ["Lord Vishnu / Sri Krishna", "විෂ්ණු / ශ්‍රී කෘෂ්ණ"],
    vazhipadu: ["Vishnu Sahasranamam on Wednesdays; Palpayasam offering to Krishna.", "බදාදා විෂ්ණු සහස්‍රනාමය; ශ්‍රී කෘෂ්ණට පාල්පායසම් පූජාව."],
    temple: "Guruvayur Sri Krishna",
    prayer: "Vishnu Sahasranamam",
  },
  Jupiter: {
    deity: ["Lord Vishnu / Dakshinamurthy", "විෂ්ණු / දක්ෂිණාමූර්ති"],
    vazhipadu: ["Thursday archana to Vishnu; offer yellow flowers and ghee lamp.", "බ්‍රහස්පතින්දා විෂ්ණුට අර්චනා; කහ මල් සහ ගිතෙල් පහන."],
    temple: "Guruvayur / Thiruvalla Sreevallabha",
    prayer: "Guru Stotram",
  },
  Venus: {
    deity: ["Goddess Lakshmi / Annapoorneshwari", "ලක්ෂ්මී / අන්නපූර්ණේශ්වරී"],
    vazhipadu: ["Friday pushpanjali to Devi; offer white flowers and sweets.", "සිකුරාදා දේවියට පුෂ්පාංජලි; සුදු මල් සහ පැණිරස."],
    temple: "Cherukunnu Annapoorneshwari",
    prayer: "Sri Suktam",
  },
  Saturn: {
    deity: ["Lord Sastha (Ayyappa)", "ශාස්තා (අයියප්පන්)"],
    vazhipadu: ["Neyyabhishekam (ghee) to Sastha on Saturdays; Ellu (sesame) thiri lamp.", "සෙනසුරාදා ශාස්තාට නෙය්‍යාභිෂේකය (ගිතෙල්); තල තෙල් පහන."],
    temple: "Sabarimala / any Sastha temple",
    prayer: "Sastha / Ayyappa Ashtothram",
  },
  Rahu: {
    deity: ["Naga devatas (Sarpa)", "නාග දෙවිවරු (සර්ප)"],
    vazhipadu: ["Noorum Palum (turmeric & milk) to the Sarpakavu; Sarpabali when advised.", "සර්පකාවුවට නූරුම් පාලුම් (කහ සහ කිරි); උපදෙස් ලැබුණොත් සර්පබලි."],
    temple: "Mannarasala / Pambummekkattu Mana",
    prayer: "Naga Stotram",
  },
  Ketu: {
    deity: ["Lord Ganapathi", "ගණපති දෙවියන්"],
    vazhipadu: ["Ganapathi Homam (often at dawn); offer modakam / appam.", "ගණපති හෝමය (උදෑසන); මෝදකම් / අප්පම් පූජාව."],
    temple: "Pazhavangadi / Kottarakkara Ganapathi",
    prayer: "Ganesha Pancharatnam",
  },
};

/** General Kerala remedies by life problem, independent of a single planet. */
export const KERALA_GENERAL: { when: [string, string]; what: [string, string] }[] = [
  { when: ["Health danger, long illness", "සෞඛ්‍ය අනතුරු, දිගු රෝග"], what: ["Mrityunjaya Homam / Mrityunjaya japa (Shiva).", "මෘත්‍යුංජය හෝමය / ජප (ශිව)."] },
  { when: ["Enemies, evil eye, legal trouble", "සතුරන්, ඇස් වහ, නඩු"], what: ["Sudarshana Homam (Vishnu's discus).", "සුදර්ශන හෝමය."] },
  { when: ["Ancestor (pitru) problems", "පිතෘ දෝෂ"], what: ["Thila Homam and Bali tharpanam (e.g. Thirunelli, Varkala Papanasam).", "තිල හෝමය සහ බලි තර්පණය (තිරුනෙල්ලි, වර්කල පාපනාශම්)."] },
  { when: ["Marriage delay", "විවාහ ප්‍රමාදය"], what: ["Swayamvara Parvathi pooja; Uma-Maheshwara pooja.", "ස්වයංවර පාර්වතී පූජාව; උමා-මහේශ්වර පූජාව."] },
  { when: ["Children (santhana)", "දරු සම්පත"], what: ["Santhana Gopala pooja / japa.", "සන්තාන ගෝපාල පූජාව / ජප."] },
  { when: ["Sarpa dosha (Rahu–Ketu)", "සර්ප දෝෂය"], what: ["Ayilyam (Ashlesha) day worship at a Naga shrine.", "ආයිල්‍යම් (ආශ්ලේෂා) නැකතේ නාග පූජාව."] },
];

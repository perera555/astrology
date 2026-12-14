"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { NAKSHATRAS, PLANETS, SIGNS, type PlanetId } from "./astro/constants";

export type Lang = "en" | "si" | "sl" | "ta" | "ml";
export const DEFAULT_LANG: Lang = "si";
export const LANGS: { id: Lang; label: string }[] = [
  { id: "si", label: "සිංහල" },
  { id: "en", label: "English" },
  { id: "sl", label: "Singlish" },
  { id: "ta", label: "தமிழ்" },
  { id: "ml", label: "മലയാളം" },
];

const D = {
  "nav.horoscope": ["Horoscope", "හඳහන", "ஜாதகம்"],
  "nav.nadi": ["Nadi", "නාඩි", "நாடி"],
  "nav.palm": ["Palm", "අත්ල", "கைரேகை"],
  "nav.tarot": ["Tarot", "ටැරෝ", "டாரட்"],
  "nav.updates": ["Updates", "පුවත්", "அறிவிப்புகள்"],
  "nav.western": ["Western", "බටහිර", "மேற்கத்திய"],
  "nav.eastern": ["Chinese", "චීන", "சீன"],
  "nav.pakistan": ["Pakistani", "පාකිස්තාන", "பாகிஸ்தான்"],
  "nav.mayan": ["Mayan", "මායා", "மாயன்"],
  "nav.future": ["Prashna", "ප්‍රශ්න", "பிரசன்னம்"],
  "nav.face": ["Face Reading", "ලක්ෂණ", "முக லட்சணம்"],
  "nav.yogi": ["Yogi Reading", "යෝගී අනාවැකි", "யோகி பலன்"],
  "nav.combined": ["All Together", "සියල්ල එක්ව", "அனைத்தும் ஒன்றாக"],
  "nav.american": ["American", "ඇමරිකානු", "அமெரிக்க"],
  "nav.nimitta": ["Nimitta", "නිමිති", "நிமித்தம்"],
  "nav.numerology": ["Numerology", "අංක විද්‍යාව", "எண் கணிதம்"],
  "nav.ptolemy": ["Ptolemy", "ටොලමි", "தாலமி"],
  "nav.aura": ["Aura", "ඕරාව", "ஒளிவட்டம்"],
  "grp.lanka": ["Sri Lankan", "ශ්‍රී ලාංකේය", "இலங்கை"],
  "grp.india": ["Indian", "ඉන්දියානු", "இந்திய"],
  "grp.world": ["World", "ලෝක", "உலக"],
  "nav.kp": ["KP (Krishnamurti)", "කේ.පී. (ක්‍රිෂ්ණමූර්ති)", "கே.பி."],
  "grp.eastasia": ["East Asian", "නැගෙනහිර ආසියා", "கிழக்கு ஆசிய"],
  "nav.ziwei": ["Zi Wei Dou Shu (Purple Star)", "සි වෙයි දෝ ෂූ (දම් තරුව)", "சி வெய் டூ ஷு"],
  "nav.tuvi": ["Tử Vi (Vietnamese)", "ටූ වී (වියට්නාම)", "து வி (வியட்நாம்)"],
  "nav.saju": ["Saju (Korean)", "සජු (කොරියානු)", "சாஜு (கொரிய)"],
  "nav.medieval": ["Medieval","මධ්‍යකාලීන","இடைக்கால"],
  "nav.renaissance": ["Renaissance (Lilly)","පුනරුද (ලිලී)","மறுமலர்ச்சி (லில்லி)"],
  "nav.uranian": ["Uranian (Hamburg)","යුරේනියන් (හැම්බර්ග්)","யுரேனியன் (ஹாம்பர்க்)"],
  "nav.evolutionary": ["Evolutionary","පරිණාමීය","பரிணாம"],
  "nav.sethkavi": ["Seth Kavi","සෙත් කවි","சேத் கவி"],
  "nav.persian": ["Persian","පර්සියානු","பாரசீக"],
  "grp.mideast": ["Middle Eastern","මැද පෙරදිග","மத்திய கிழக்கு"],
  "nav.arabic": ["Arabic","අරාබි","அரபு"],
  "nav.islamic": ["Islamic-era","ඉස්ලාමීය යුගය","இஸ்லாமிய காலம்"],
  "nav.babylonian": ["Babylonian","බැබිලෝනියානු","பாபிலோனிய"],
  "grp.ancient": ["Ancient","පුරාණ","பண்டைய"],
  "nav.egyptian": ["Egyptian decans","ඊජිප්තු දශාංශ","எகிப்திய தசாம்சங்கள்"],
  "nav.lunarreturn": ["Lunar Return","ලූනර් රිටර්න්","சந்திர மீள்வருகை"],
  "grp.tools": ["Tools","මෙවලම්","கருவிகள்"],
  "nav.astrocarto": ["Astrocartography","ඇස්ට්‍රෝකාටෝග්‍රැෆි","ஜோதிட வரைபடம்"],
  "nav.tibetan": ["Tibetan", "ටිබෙට්", "திபெத்திய"],
  "grp.europe": ["Classical Western", "සම්භාව්‍ය බටහිර", "பாரம்பரிய மேற்கத்திய"],
  "nav.hellenistic": ["Hellenistic", "හෙලනිස්ටික්", "ஹெலனிஸ்டிக்"],
  "nav.japan": ["Japanese (Onmyōdō)", "ජපන් (ඔන්මියෝදෝ)", "ஜப்பானிய"],
  "nav.tajika": ["Tajika (Annual)", "තාජික (වාර්ෂික)", "தாஜிக"],
  "nav.jaimini": ["Jaimini", "ජෛමිනි", "ஜைமினி"],
  "nav.kerala": ["Kerala", "කේරළ", "கேரளா"],
  "nav.muhurtham": ["Muhurtham", "මුහුර්තය", "முகூர்த்தம்"],
  "nav.porutham": ["Marriage Match", "විවාහ ගැළපීම", "திருமணப் பொருத்தம்"],
  "nav.remedies": ["Remedies", "පිළියම්", "பரிகாரம்"],
  "nav.karma": ["Past Karma", "පෙර කර්ම", "முன்ஜென்ம கர்மா"],
  "hero.tag": ["Sri Lankan · Vedic · Nadi · Tarot", "ශ්‍රී ලාංකේය · වෛදික · නාඩි · ටැරෝ", "இலங்கை · வேத · நாடி · டாரட்"],
  "hero.title1": ["Your Destiny,", "ඔබේ ඉරණම,", "உங்கள் விதி,"],
  "hero.title2": ["Written in the Stars", "තරු අතර ලියැවී ඇත", "நட்சத்திரங்களில் எழுதப்பட்டது"],
  "hero.sub": [
    "Create an accurate horoscope from your birth details anywhere in the world, and receive deep readings from Jyotisha, Nadi, palmistry and tarot.",
    "ලෝකයේ ඕනෑම තැනක උපන් විස්තර අනුව නිවැරදි හඳහනක් සාදා, ජ්‍යොතිෂය, නාඩි, අත්ල කියවීම සහ ටැරෝ මගින් ගැඹුරු පලාපල ලබා ගන්න.",
    "உலகின் எந்த இடத்திலும் பிறந்த விவரங்களிலிருந்து துல்லியமான ஜாதகத்தை உருவாக்கி, ஜோதிடம், நாடி, கைரேகை மற்றும் டாரட் மூலம் ஆழமான பலன்களைப் பெறுங்கள்.",
  ],
  "cta.horoscope": ["Create My Horoscope", "මගේ හඳහන සාදන්න", "என் ஜாதகத்தை உருவாக்கு"],
  "cta.tarot": ["Draw Tarot Cards", "ටැරෝ කාඩ් අදින්න", "டாரட் அட்டைகளை எடு"],
  "home.explore": ["Explore the Sacred Sciences", "පූජනීය ශාස්ත්‍ර ගවේෂණය කරන්න", "புனித சாஸ்திரங்களை ஆராயுங்கள்"],
  "open": ["Open", "විවෘත කරන්න", "திற"],
  "form.name": ["Full name", "සම්පූර්ණ නම", "முழு பெயர்"],
  "form.gender": ["Gender", "ස්ත්‍රී / පුරුෂ භාවය", "பாலினம்"],
  "form.gents": ["Gents", "පිරිමි", "ஆண்"],
  "form.ladies": ["Ladies", "ගැහැණු", "பெண்"],
  "form.date": ["Date of birth", "උපන් දිනය", "பிறந்த தேதி"],
  "form.time": ["Time of birth (local time)", "උපන් වේලාව (දේශීය වේලාව)", "பிறந்த நேரம் (உள்ளூர் நேரம்)"],
  "form.place": ["Birthplace — any city or town in the world", "උපන් ස්ථානය — ලෝකයේ ඕනෑම නගරයක්", "பிறந்த இடம் — உலகின் எந்த நகரமும்"],
  "form.placeholder": ["Start typing: Colombo, Kandy, Jaffna, London, Toronto…", "ටයිප් කරන්න: කොළඹ, මහනුවර, යාපනය, ලන්ඩන්…", "தட்டச்சு செய்யவும்: கொழும்பு, யாழ்ப்பாணம், லண்டன்…"],
  "form.manual": ["Enter coordinates manually", "ඛණ්ඩාංක අතින් ඇතුළත් කරන්න", "ஆயத்தொலைவுகளை கைமுறையாக உள்ளிடவும்"],
  "form.searchName": ["Search by name", "නමින් සොයන්න", "பெயரால் தேடு"],
  "form.saved": ["Details are saved only on this device.", "විස්තර මෙම උපාංගයේ පමණක් සුරැකේ.", "விவரங்கள் இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படும்."],
  "form.create": ["Create Horoscope", "හඳහන සාදන්න", "ஜாதகம் உருவாக்கு"],
  "form.nadi": ["Read My Nadi", "මගේ නාඩිය කියවන්න", "என் நாடியைப் படி"],
  "h.title": ["Create Your Horoscope", "ඔබේ හඳහන සාදන්න", "உங்கள் ஜாதகத்தை உருவாக்குங்கள்"],
  "h.sub": ["Enter birth details to calculate your kendaraya and receive the full reading.", "කේන්දරය ගණනය කර සම්පූර්ණ පලාපල ලබා ගැනීමට උපන් විස්තර ඇතුළත් කරන්න.", "உங்கள் ஜாதகக் கட்டத்தைக் கணக்கிட்டு முழு பலனைப் பெற பிறந்த விவரங்களை உள்ளிடவும்."],
  "tab.overview": ["Overview", "සාරාංශය", "சுருக்கம்"],
  "tab.planets": ["Planets", "ග්‍රහයින්", "கிரகங்கள்"],
  "tab.reading": ["Full Reading", "සම්පූර්ණ පලාපල", "முழு பலன்"],
  "tab.yogas": ["Yogas & Doshas", "යෝග සහ දෝෂ", "யோகங்கள் & தோஷங்கள்"],
  "tab.dasha": ["Dasha Periods", "දශා කාල", "தசா காலங்கள்"],
  "tab.transit": ["Transits Now", "වර්තමාන ගෝචර", "தற்போதைய கோசாரம்"],
  "lagna": ["Lagna", "ලග්නය", "லக்னம்"],
  "moonSign": ["Moon sign", "චන්ද්‍ර රාශිය", "ராசி"],
  "nakshatra": ["Nakshatra", "නැකත", "நட்சத்திரம்"],
  "chart.rasi": ["Rasi chart", "රාශි චක්‍රය", "ராசி கட்டம்"],
  "chart.navamsa": ["Navamsa (D9)", "නවාංශකය", "நவாம்சம்"],
  "chart.style": ["Chart style", "චක්‍ර ආකාරය", "கட்ட வகை"],
  "chart.sl": ["Sri Lankan", "ශ්‍රී ලාංකේය", "இலங்கை"],
  "chart.si": ["South Indian", "දකුණු ඉන්දියානු", "தென்னிந்திய"],
  "print": ["Print / Save PDF", "මුද්‍රණය / PDF", "அச்சிடு / PDF"],
  "edit": ["Edit details", "විස්තර වෙනස් කරන්න", "விவரங்களைத் திருத்து"],
  "n.title": ["Nadi Reading", "නාඩි කියවීම", "நாடி ஜோதிடம்"],
  "n.sub": ["Chapter-wise (Kandam) reading using Bhrigu Nandi Nadi principles — no thumbprint required.", "භෘගු නන්දි නාඩි මූලධර්ම අනුව කාණ්ඩ වශයෙන් කියවීම — ඇඟිලි සලකුණ අවශ්‍ය නැත.", "பிருகு நந்தி நாடி முறைப்படி காண்டம் வாரியான பலன் — கைரேகை அவசியமில்லை."],
  "topic.q": ["What would you like to know?", "ඔබට දැනගැනීමට අවශ්‍ය කුමක්ද?", "நீங்கள் எதை அறிய விரும்புகிறீர்கள்?"],
  "p.title": ["Palm Reading", "අත්ල කියවීම", "கைரேகை பலன்"],
  "p.sub": ["Guided Hasta Samudrika reading — choose what you see in your palm.", "හස්ත සාමුද්‍රිකා මඟපෙන්වීම — ඔබේ අත්ලේ පෙනෙන දේ තෝරන්න.", "ஹஸ்த சாமுத்திரிகா வழிகாட்டல் — உங்கள் உள்ளங்கையில் தெரிவதைத் தேர்வு செய்யவும்."],
  "p.read": ["Reveal My Palm Reading", "මගේ අත්ල කියවීම පෙන්වන්න", "என் கைரேகை பலனைக் காட்டு"],
  "t.title": ["Tarot Reading", "ටැරෝ කියවීම", "டாரட் பலன்"],
  "t.sub": ["Choose a topic, shuffle the 78-card deck and draw your cards.", "මාතෘකාවක් තෝරා, කාඩ් 78 කලවම් කර ඔබේ කාඩ් අදින්න.", "ஒரு தலைப்பைத் தேர்ந்தெடுத்து, 78 அட்டைகளைக் கலக்கி உங்கள் அட்டைகளை எடுங்கள்."],
  "t.random": ["Draw Random Cards", "අහඹු කාඩ් අදින්න", "சீரற்ற அட்டைகளை எடு"],
  "t.pick": ["or pick cards yourself from the deck below", "නැතහොත් පහත කට්ටලයෙන් ඔබම කාඩ් තෝරන්න", "அல்லது கீழே உள்ள அட்டைகளிலிருந்து நீங்களே தேர்வு செய்யுங்கள்"],
  "t.again": ["New Reading", "නව කියවීමක්", "புதிய பலன்"],
  "t.question": ["Your question (optional)", "ඔබේ ප්‍රශ්නය (අත්‍යවශ්‍ය නැත)", "உங்கள் கேள்வி (விருப்பத்தேர்வு)"],
  "t.cards": ["cards", "කාඩ්", "அட்டைகள்"],
  "u.title": ["App Updates", "යාවත්කාලීන පුවත්", "செயலி அறிவிப்புகள்"],
  "u.empty": ["No updates yet. Check back soon!", "තවම පුවත් නැත. ඉක්මනින් නැවත බලන්න!", "இன்னும் அறிவிப்புகள் இல்லை. விரைவில் பார்க்கவும்!"],
} as const satisfies Record<string, readonly [string, string, string]>;

export type DictKey = keyof typeof D;
const IDX: Record<Lang, number> = { en: 0, si: 1, sl: 0, ta: 2, ml: 0 };

// Malayalam — UI labels (others fall back to English; long texts are auto-translated). Pending native review.
const ML: Partial<Record<DictKey, string>> = {
  "nav.horoscope": "ജാതകം", "nav.nadi": "നാഡി", "nav.palm": "ഹസ്തരേഖ", "nav.tarot": "ടാരോ", "nav.updates": "അറിയിപ്പുകൾ",
  "nav.western": "പാശ്ചാത്യം", "nav.eastern": "ചൈനീസ്", "nav.pakistan": "പാകിസ്ഥാനി", "nav.mayan": "മായൻ", "nav.future": "പ്രശ്നം",
  "nav.face": "മുഖലക്ഷണം", "nav.yogi": "യോഗി", "nav.combined": "എല്ലാം ഒരുമിച്ച്", "nav.american": "അമേരിക്കൻ", "nav.nimitta": "നിമിത്തം",
  "nav.numerology": "സംഖ്യാശാസ്ത്രം", "nav.ptolemy": "ടോളമി", "nav.aura": "പ്രഭാവലയം", "nav.porutham": "വിവാഹപ്പൊരുത്തം", "nav.muhurtham": "മുഹൂർത്തം", "nav.kerala": "കേരള ജ്യോതിഷം", "nav.jaimini": "ജൈമിനി", "nav.tajika": "താജിക", "nav.kp": "കെ.പി.", "grp.lanka": "ശ്രീലങ്ക", "grp.india": "ഇന്ത്യൻ", "grp.world": "ലോകം", "grp.eastasia": "കിഴക്കൻ ഏഷ്യ", "nav.ziwei": "സി വെയ് ദൗ ഷു", "nav.tuvi": "തു വി (വിയറ്റ്നാം)", "nav.saju": "സാജു (കൊറിയൻ)", "nav.tibetan": "ടിബറ്റൻ", "nav.japan": "ജാപ്പനീസ്", "nav.astrocarto": "ആസ്ട്രോകാർട്ടോഗ്രഫി", "nav.lunarreturn": "ചന്ദ്ര മടക്കം", "grp.tools": "ഉപകരണങ്ങൾ", "nav.egyptian": "ഈജിപ്ഷ്യൻ ദശാംശങ്ങൾ", "nav.babylonian": "ബാബിലോണിയൻ", "grp.ancient": "പുരാതന", "nav.islamic": "ഇസ്ലാമിക കാലഘട്ടം", "nav.arabic": "അറബിക്", "nav.persian": "പേർഷ്യൻ", "grp.mideast": "മധ്യപൂർവ്വ", "nav.sethkavi": "സേത് കവി", "nav.evolutionary": "പരിണാമ", "nav.uranian": "യുറേനിയൻ (ഹാംബർഗ്)", "nav.renaissance": "നവോത്ഥാന (ലില്ലി)", "nav.medieval": "മധ്യകാല", "grp.europe": "ക്ലാസിക്കൽ പാശ്ചാത്യ", "nav.hellenistic": "ഹെല്ലനിസ്റ്റിക്",
  "nav.remedies": "പരിഹാരങ്ങൾ", "nav.karma": "പൂർവ്വജന്മ കർമ്മം",
  "lagna": "ലഗ്നം", "moonSign": "കൂറ് (ചന്ദ്രരാശി)", "nakshatra": "നക്ഷത്രം",
  "chart.rasi": "രാശിചക്രം", "chart.navamsa": "നവാംശം", "chart.style": "ചക്ര രീതി",
};
const SIGN_ML = ["മേടം", "ഇടവം", "മിഥുനം", "കർക്കടകം", "ചിങ്ങം", "കന്നി", "തുലാം", "വൃശ്ചികം", "ധനു", "മകരം", "കുംഭം", "മീനം"];
const PLANET_ML: Record<PlanetId, string> = { Sun: "സൂര്യൻ", Moon: "ചന്ദ്രൻ", Mars: "ചൊവ്വ", Mercury: "ബുധൻ", Jupiter: "വ്യാഴം", Venus: "ശുക്രൻ", Saturn: "ശനി", Rahu: "രാഹു", Ketu: "കേതു" };
const NK_ML = ["അശ്വതി", "ഭരണി", "കാർത്തിക", "രോഹിണി", "മകയിരം", "തിരുവാതിര", "പുണർതം", "പൂയം", "ആയില്യം", "മകം", "പൂരം", "ഉത്രം", "അത്തം", "ചിത്തിര", "ചോതി", "വിശാഖം", "അനിഴം", "തൃക്കേട്ട", "മൂലം", "പൂരാടം", "ഉത്രാടം", "തിരുവോണം", "അവിട്ടം", "ചതയം", "പൂരുരുട്ടാതി", "ഉത്രട്ടാതി", "രേവതി"];

// Singlish — Sinhala written in English letters
const SL: Partial<Record<DictKey, string>> = {
  "nav.horoscope": "Handahana", "nav.nadi": "Nadi", "nav.palm": "Athla", "nav.tarot": "Tarot", "nav.updates": "Puwath",
  "nav.western": "Batahira", "nav.eastern": "China", "nav.pakistan": "Pakistan",
  "hero.tag": "Sri Lankan · Vaidika · Nadi · Tarot",
  "hero.title1": "Oyage Iranama,", "hero.title2": "Tharu Athara Liyawila Thiyenawa",
  "hero.sub": "Lokaye ona thanaka upan wisthara anuwa niwaradi handahanak hadala, jyothishya, nadi, athla kiyaweema saha tarot walin gambura palapala ganna.",
  "cta.horoscope": "Mage Handahana Hadanna", "cta.tarot": "Tarot Card Adinna",
  "home.explore": "Pujaniya Shasthra Gawesahanaya Karanna", "open": "Open karanna",
  "form.name": "Sampurna nama", "form.gender": "Sthree / Purusha", "form.gents": "Pirimi", "form.ladies": "Gahanu",
  "form.date": "Upan dinaya", "form.time": "Upan welawa (deshiya welawa)", "form.place": "Upan sthanaya — lokaye ona nagarayak",
  "form.placeholder": "Type karanna: Colombo, Kandy, Galle, London…", "form.manual": "Coordinates athin danna", "form.searchName": "Namin hoyanna",
  "form.saved": "Wisthara me device eke vitharai save wenne.", "form.create": "Handahana Hadanna", "form.nadi": "Mage Nadiya Kiyawanna",
  "h.title": "Oyage Handahana Hadanna", "h.sub": "Kendaraya ganana karala sampurna palapala ganna upan wisthara danna.",
  "tab.overview": "Saransaya", "tab.planets": "Grahayo", "tab.reading": "Sampurna Palapala", "tab.yogas": "Yoga saha Dosha",
  "tab.dasha": "Dasha Kala", "tab.transit": "Dan Gochara", "lagna": "Lagnaya", "moonSign": "Chandra rashiya", "nakshatra": "Nekatha",
  "chart.rasi": "Rashi chakraya", "chart.navamsa": "Navanshakaya", "chart.style": "Chakra widiya", "chart.sl": "Lankan", "chart.si": "South Indian",
  "print": "Print / PDF", "edit": "Wisthara wenas karanna",
  "n.title": "Nadi Kiyaweema", "n.sub": "Bhrugu Nandi Nadi niti anuwa kandam wasayen kiyaweema — inggili salakuna ona nae.",
  "topic.q": "Oyata danaganna ona monawada?",
  "p.title": "Athla Kiyaweema", "p.sub": "Hastha Samudrika magapenweema — oyage athle penena de thoranna.", "p.read": "Mage Athla Kiyaweema Pennanna",
  "t.title": "Tarot Kiyaweema", "t.sub": "Mathrukawak thorala, card 78 kalawam karala oyage card adinna.", "t.random": "Ahambu Card Adinna",
  "t.pick": "nathnam pahala deck eken oyama card thoranna", "t.again": "Aluth Kiyaweemak", "t.question": "Oyage prashnaya (anivarya nae)", "t.cards": "card",
  "u.title": "App Puwath", "u.empty": "Thama puwath nae. Ikmanin aye balanna!",
};
const SIGN_SL = ["Mesha", "Vrushabha", "Mithuna", "Kataka", "Sinha", "Kanya", "Thula", "Vrushchika", "Dhanu", "Makara", "Kumbha", "Meena"];
const PLANET_SL: Record<PlanetId, string> = { Sun: "Iru", Moon: "Sandu", Mars: "Kuja", Mercury: "Budha", Jupiter: "Guru", Venus: "Sikuru", Saturn: "Senasuru", Rahu: "Rahu", Ketu: "Kethu" };
const NK_SL = ["Aswida", "Berana", "Kethi", "Rehena", "Muwasirasa", "Ada", "Punawasa", "Pusha", "Aslisa", "Maa", "Puwapal", "Uthrapal", "Hatha", "Sitha", "Saa", "Wisa", "Anura", "Deta", "Mula", "Puwasala", "Uthrasala", "Suwana", "Denata", "Siyawasa", "Puwaputupa", "Uthraputupa", "Rewathi"];

const SIGN_TA = ["மேஷம்", "ரிஷபம்", "மிதுனம்", "கடகம்", "சிம்மம்", "கன்னி", "துலாம்", "விருச்சிகம்", "தனுசு", "மகரம்", "கும்பம்", "மீனம்"];
const PLANET_TA: Record<PlanetId, string> = { Sun: "சூரியன்", Moon: "சந்திரன்", Mars: "செவ்வாய்", Mercury: "புதன்", Jupiter: "குரு", Venus: "சுக்கிரன்", Saturn: "சனி", Rahu: "ராகு", Ketu: "கேது" };
const PLANET_SI: Record<PlanetId, string> = { Sun: "ඉරු", Moon: "සඳු", Mars: "කුජ", Mercury: "බුධ", Jupiter: "ගුරු", Venus: "සිකුරු", Saturn: "සෙනසුරු", Rahu: "රාහු", Ketu: "කේතු" };
const NK_TA = ["அஸ்வினி", "பரணி", "கார்த்திகை", "ரோகிணி", "மிருகசீரிடம்", "திருவாதிரை", "புனர்பூசம்", "பூசம்", "ஆயில்யம்", "மகம்", "பூரம்", "உத்திரம்", "அஸ்தம்", "சித்திரை", "சுவாதி", "விசாகம்", "அனுஷம்", "கேட்டை", "மூலம்", "பூராடம்", "உத்திராடம்", "திருவோணம்", "அவிட்டம்", "சதயம்", "பூரட்டாதி", "உத்திரட்டாதி", "ரேவதி"];

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: DictKey) => string;
  sign: (i: number) => string;
  planet: (id: PlanetId) => string;
  nak: (i: number) => string;
}

const LangContext = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);
  useEffect(() => {
    const saved = localStorage.getItem("astro.lang") as Lang | null;
    if (saved && saved in IDX) setLangState(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("astro.lang", l);
  };
  const value: Ctx = {
    lang,
    setLang,
    t: (k) => (lang === "sl" ? (SL[k] ?? D[k][0]) : lang === "ml" ? (ML[k] ?? D[k][0]) : D[k][IDX[lang]]),
    sign: (i) => (lang === "si" ? SIGNS[i].sinhala : lang === "ta" ? SIGN_TA[i] : lang === "ml" ? SIGN_ML[i] : lang === "sl" ? SIGN_SL[i] : `${SIGNS[i].sanskrit} (${SIGNS[i].name})`),
    planet: (id) => (lang === "si" ? PLANET_SI[id] : lang === "ta" ? PLANET_TA[id] : lang === "ml" ? PLANET_ML[id] : lang === "sl" ? PLANET_SL[id] : id),
    nak: (i) => (lang === "si" ? NAKSHATRAS[i].sinhala : lang === "ta" ? NK_TA[i] : lang === "ml" ? NK_ML[i] : lang === "sl" ? NK_SL[i] : NAKSHATRAS[i].name),
  };
  return <LangContext value={value}>{children}</LangContext>;
}

export function useLang() {
  const c = useContext(LangContext);
  if (!c) throw new Error("useLang must be used inside LangProvider");
  return c;
}

export { PLANETS };

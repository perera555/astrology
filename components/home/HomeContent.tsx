"use client";
import Link from "next/link";
import { useLang, type DictKey } from "@/lib/i18n";
import CosmicScene from "@/components/CosmicScene";
import Tilt from "@/components/Tilt";
import LatestUpdates from "@/components/LatestUpdates";
import InstallApp from "@/components/InstallApp";
import { GROUPS } from "@/components/Nav";

const SECTIONS: { href: string; icon: string; key: DictKey; text: [string, string, string]; color: string }[] = [
  {
    href: "/combined", icon: "🔱", key: "nav.combined", color: "from-amber-300/40 to-rose-700/10",
    text: [
      "Every system together — Sri Lankan, Indian, Nadi, Western, Chinese, Pakistani, numerology, tarot and palm — tallied step by step into one best result.",
      "සියලු ක්‍රම එක්ව — ශ්‍රී ලාංකේය, ඉන්දියානු, නාඩි, බටහිර, චීන, පාකිස්තාන, සංඛ්‍යා, ටැරෝ සහ අත්ල — පියවරෙන් පියවර එකතු කර හොඳම ප්‍රතිඵලය.",
      "அனைத்து முறைகளும் ஒன்றாக — படிப்படியாகக் கணக்கிட்டு சிறந்த முடிவு.",
    ],
  },
  {
    href: "/horoscope", icon: "🪐", key: "nav.horoscope", color: "from-amber-400/30 to-orange-600/10",
    text: [
      "Create your kendaraya from date, time and place of birth — with the full reading: lagna, nakshatra, planets, yogas, Kuja dosha, dasha periods and current transits.",
      "උපන් දිනය, වේලාව සහ ස්ථානය අනුව කේන්දරය සාදා සම්පූර්ණ පලාපල — ලග්නය, නැකත, ග්‍රහයින්, යෝග, කුජ දෝෂය, දශා කාල සහ ගෝචර.",
      "பிறந்த தேதி, நேரம், இடம் கொண்டு ஜாதகம் — லக்னம், நட்சத்திரம், கிரகங்கள், யோகங்கள், செவ்வாய் தோஷம், தசா காலங்கள் உட்பட முழு பலன்.",
    ],
  },
  {
    href: "/nadi", icon: "📜", key: "nav.nadi", color: "from-violet-400/30 to-indigo-700/10",
    text: [
      "Full 14-chapter (Kandam) Nadi reading by Bhrigu Nandi Nadi rules — separate for ladies and gents, with or without a thumbprint.",
      "භෘගු නන්දි නාඩි නීති අනුව කාණ්ඩ 14ක සම්පූර්ණ නාඩි කියවීම — කාන්තා සහ පුරුෂ වෙන වෙනම, ඇඟිලි සලකුණ සමඟ හෝ නැතිව.",
      "பிருகு நந்தி நாடி விதிகளின்படி 14 காண்டங்களின் முழு நாடி பலன் — ஆண், பெண் தனித்தனியாக, கைரேகையுடன் அல்லது இல்லாமல்.",
    ],
  },
  {
    href: "/ptolemy", icon: "📖", key: "nav.ptolemy", color: "from-stone-300/30 to-amber-900/10",
    text: [
      "Ptolemy (Tetrabiblos): classical Greek method — dignities, temperament, mind, profession, marriage, wealth, Seven Ages of Man and 10-year profections.",
      "ටොලමි ක්‍රමය (ටෙට්‍රාබිබ්ලෝස්): සම්භාව්‍ය ග්‍රීක ක්‍රමය — ග්‍රහ බලය, ස්වභාවය, මනස, රැකියාව, විවාහය, ධනය, වයස් හත සහ වසර 10 ප්‍රොෆෙක්ෂන්.",
      "தாலமி (டெட்ராபிப்லோஸ்): பாரம்பரிய கிரேக்க முறை.",
    ],
  },
  {
    href: "/porutham", icon: "💞", key: "nav.porutham", color: "from-pink-400/30 to-rose-900/10",
    text: [
      "Marriage matching — Kerala Dasa Porutham (10 checks), Rajju, Vedha, Chovva Dosham and Papasamyam from both birth charts.",
      "විවාහ ගැළපීම — කේරළ දශ පොරුත්තම් (පරීක්ෂා 10), රජ්ජු, වේධ, කුජ දෝෂ සහ පාපසාම්‍යය.",
      "திருமணப் பொருத்தம் — பத்து பொருத்தங்கள், ரஜ்ஜு, வேதை, செவ்வாய் தோஷம்.",
    ],
  },
  {
    href: "/kerala", icon: "🌴", key: "nav.kerala", color: "from-lime-400/30 to-green-900/10",
    text: [
      "Kerala Jyothisham — Malayalam chart, Kollavarsham, Shadbala, Ashtakavarga, Dasha Sandhi and Kerala parihara.",
      "කේරළ ජ්‍යොතිෂය — මලයාලම් කේන්ද්‍රය, කොල්ලම් වර්ෂය, ෂඩ්බලය, අෂ්ටකවර්ගය, දශා සන්ධිය සහ කේරළ පරිහාර.",
      "கேரள ஜோதிடம் — மலையாள ஜாதகம், ஷட்பலம், அஷ்டகவர்க்கம், பரிகாரம்.",
    ],
  },
  {
    href: "/muhurtham", icon: "🗓️", key: "nav.muhurtham", color: "from-emerald-400/30 to-teal-900/10",
    text: [
      "Muhurtham — good days for marriage, house-warming and new work, from the sunrise panchanga and your birth star.",
      "මුහුර්තය — විවාහය, ගෘහ ප්‍රවේශය සහ නව කටයුතු සඳහා සුබ දින, හිරු උදාවේ පංචාංගය සහ ඔබේ උපන් නැකත අනුව.",
      "முகூர்த்தம் — திருமணம், கிரகப்பிரவேசம், புதிய தொழிலுக்கு நல்ல நாட்கள்.",
    ],
  },
  {
    href: "/remedies", icon: "🪔", key: "nav.remedies", color: "from-orange-400/30 to-rose-800/10",
    text: [
      "Remedies from your own chart — Sri Lankan, Kerala parihara and universal life changes, with the timing that matters now.",
      "ඔබේම හඳහනෙන් පිළියම් — ශ්‍රී ලාංකේය, කේරළ පරිහාර සහ පොදු ජීවන වෙනස්කම්, දැන් වැදගත් කාලය සමඟ.",
      "உங்கள் ஜாதகத்திலிருந்து பரிகாரங்கள் — இலங்கை, கேரளா மற்றும் பொது முறைகள்.",
    ],
  },
  {
    href: "/aura", icon: "🌈", key: "nav.aura", color: "from-fuchsia-400/30 to-sky-800/10",
    text: [
      "Aura reading without equipment — Japanese Reiki Byosen scan, Indian chakra check and Western aura-colour test, with your aura colour for 10 years.",
      "උපකරණ නැතිව ඕරා කියවීම — ජපන් රේකි බියෝසෙන් පරීක්ෂාව, ඉන්දියානු චක්‍ර පරීක්ෂාව සහ බටහිර ඕරා වර්ණ පරීක්ෂණය, වසර 10 ඕරා වර්ණ සමඟ.",
      "உபகரணம் இல்லாமல் ஒளிவட்டம் பார்த்தல் — ஜப்பான், இந்தியா, மேற்கு முறைகள்.",
    ],
  },
  {
    href: "/numerology", icon: "🔢", key: "nav.numerology", color: "from-cyan-400/30 to-blue-800/10",
    text: [
      "Numerology: Moolanka, Bhagyanka, name number, Lo Shu grid, past karma in numbers, life pinnacles, 10-year and monthly future, and merit by number.",
      "අංක විද්‍යාව: මූලාංකය, භාග්‍යාංකය, නාම අංකය, ලෝ ෂු කොටුව, අංකවල පෙර කර්ම, ජීවන ශිඛර, වසර 10 සහ මාසික අනාගතය, අංක අනුව පින් රැස් කිරීම.",
      "எண் கணிதம்: மூலாங்கம், பாக்யாங்கம், பெயர் எண், லோ ஷு, கர்ம கடன்கள், எதிர்காலம்.",
    ],
  },
  {
    href: "/karma", icon: "☸️", key: "nav.karma", color: "from-rose-400/30 to-amber-800/10",
    text: [
      "Past-life karma: what you brought from past lives (Ketu), this life’s lesson (Rahu), soul planet, past merit, karmic debts, when they ripen and how to resolve them.",
      "පෙර සසර කර්ම: පෙර ආත්මවලින් ගෙනා දේ (කේතු), මෙම ජීවිතයේ පාඩම (රාහු), ආත්ම කාරකයා, පෙර පින, කර්ම ඍණ, පල දෙන කාලය සහ විසඳුම්.",
      "முன்ஜென்ம கர்மா: கேது, ராகு, ஆத்மகாரகன், பூர்வ புண்ணியம், கர்ம கடன்கள் மற்றும் பரிகாரங்கள்.",
    ],
  },
  {
    href: "/nimiththa", icon: "🔮", key: "nav.nimitta", color: "from-purple-400/30 to-indigo-800/10",
    text: [
      "Nimitta — the Sri Lankan way of reading a question from the omen of the moment: Prashna lagna, star, tithi, weekday and your chosen number.",
      "නිමිති බැලීම — ප්‍රශ්නය අසන මොහොතේ නිමිත්ත අනුව පිළිතුරු දෙන ශ්‍රී ලාංකේය ක්‍රමය: ප්‍රශ්න ලග්නය, නැකත, තිථිය, වාරය සහ ඔබ තෝරන අංකය.",
      "நிமித்தம் — கேள்வி கேட்கும் தருணத்தின் சகுனத்திலிருந்து பதில் காணும் இலங்கை முறை.",
    ],
  },
  {
    href: "/yogi", icon: "🧘", key: "nav.yogi", color: "from-amber-300/30 to-violet-800/10",
    text: [
      "How meditating yogis see the future — meditate for one minute and the yogi reads your moment: the answer, when, and what to do.",
      "භාවනා කරන යෝගීන් අනාගතය දකින ආකාරය — විනාඩියක් භාවනා කරන්න, යෝගී තුමා ඔබේ මොහොත කියවා පිළිතුර, කාලය සහ කළ යුතු දේ කියයි.",
      "தியானிக்கும் யோகிகள் எதிர்காலத்தை எப்படி காண்கிறார்கள் — ஒரு நிமிடம் தியானியுங்கள், யோகி உங்கள் தருணத்தைப் படிப்பார்.",
    ],
  },
  {
    href: "/future", icon: "❓", key: "nav.future", color: "from-fuchsia-400/30 to-violet-800/10",
    text: [
      "No horoscope or birth time? Prashna answers your question from the moment you ask, and numerology gives a 10-year forecast from your date of birth.",
      "හඳහනක් හෝ උපන් වේලාවක් නැද්ද? ප්‍රශ්න ශාස්ත්‍රය ඔබ අසන මොහොත අනුව පිළිතුරු දෙයි; සංඛ්‍යා ශාස්ත්‍රය වසර 10ක අනාවැකි දෙයි.",
      "ஜாதகம் அல்லது பிறந்த நேரம் இல்லையா? பிரசன்னம் நீங்கள் கேட்கும் நேரத்திலிருந்து பதில் தரும்; எண் கணிதம் 10 ஆண்டு பலன் தரும்.",
    ],
  },
  {
    href: "/face", icon: "🧘", key: "nav.face", color: "from-orange-400/30 to-rose-800/10",
    text: [
      "Samudrika Lakshana Shastra — upload a face (and body) photo to read your character and future from your features.",
      "සාමුද්‍රිකා ලක්ෂණ ශාස්ත්‍රය — මුහුණේ (සහ සිරුරේ) ඡායාරූපයක් යවා ඔබේ ගතිගුණ සහ අනාගතය දැනගන්න.",
      "சாமுத்திரிகா லட்சண சாஸ்திரம் — முகம் (மற்றும் உடல்) புகைப்படத்தைப் பதிவேற்றி உங்கள் குணமும் எதிர்காலமும் அறியுங்கள்.",
    ],
  },
  {
    href: "/palm", icon: "✋", key: "nav.palm", color: "from-emerald-400/30 to-teal-700/10",
    text: [
      "Complete Samudrika palm reading — heart, head, life, fate and sun lines, mounts, marriage lines, thumb and hand shape.",
      "සම්පූර්ණ සාමුද්‍රිකා අත්ල කියවීම — හෘද, ශීර්ෂ, ආයු, භාග්‍ය රේඛා, පර්වත, විවාහ රේඛා සහ අතේ හැඩය.",
      "முழுமையான சாமுத்திரிகா கைரேகை — இதய, புத்தி, ஆயுள், விதி ரேகைகள், மேடுகள், திருமண ரேகைகள் மற்றும் கை வடிவம்.",
    ],
  },
  {
    href: "/tarot", icon: "🃏", key: "nav.tarot", color: "from-rose-400/30 to-fuchsia-700/10",
    text: [
      "Shuffle the full 78-card deck and draw random cards — marriage, job, money, health, whole life and Celtic Cross spreads.",
      "කාඩ් 78ක කට්ටලය කලවම් කර අහඹු කාඩ් අදින්න — විවාහය, රැකියාව, මුදල්, සෞඛ්‍යය සහ සම්පූර්ණ ජීවිතය.",
      "78 அட்டைகளைக் கலக்கி சீரற்ற அட்டைகளை எடுங்கள் — திருமணம், வேலை, பணம், ஆரோக்கியம், முழு வாழ்க்கை.",
    ],
  },
  {
    href: "/american", icon: "🇺🇸", key: "nav.american", color: "from-blue-500/30 to-red-700/10",
    text: [
      "American astrology — Sun-sign forecast, natal chart, transits with exact dates, progressions, and synastry & composite charts for couples.",
      "ඇමරිකානු ක්‍රමය — සූර්ය රාශි අනාවැකි, උපන් කේන්දරය, නිශ්චිත දින සහිත ගෝචර, ප්‍රගමන සහ යුවළ ගැළපීම (සිනැස්ට්‍රි සහ සංයුක්ත කේන්දර).",
      "அமெரிக்க ஜோதிடம் — சூரிய ராசி பலன், பிறப்பு ஜாதகம், கோசாரம், முன்னேற்றம், தம்பதி பொருத்தம்.",
    ],
  },
  {
    href: "/western", icon: "🏛", key: "nav.western", color: "from-sky-400/30 to-blue-800/10",
    text: [
      "Greek / Hellenistic astrology — Sun, Moon and Rising signs, ten planets, houses, aspects and an element balance.",
      "ග්‍රීක / බටහිර ජ්‍යොතිෂය — සූර්ය, චන්ද්‍ර සහ ලග්න රාශි, ග්‍රහයින් දහය, භාව සහ දෘෂ්ටි.",
      "கிரேக்க / மேற்கத்திய ஜோதிடம் — சூரிய, சந்திர, லக்ன ராசிகள், பத்து கிரகங்கள் மற்றும் பார்வைகள்.",
    ],
  },
  {
    href: "/eastern", icon: "🐉", key: "nav.eastern", color: "from-red-500/30 to-amber-700/10",
    text: [
      "Chinese zodiac animal, five elements and the Four Pillars of Destiny (BaZi), compatibility and 10-year forecast.",
      "චීන රාශි සත්වයා, පංච මූලද්‍රව්‍ය සහ ඉරණමේ කුලුනු හතර (BaZi), ගැළපීම සහ වසර 10ක අනාවැකි.",
      "சீன ராசி விலங்கு, ஐந்து மூலகங்கள், விதியின் நான்கு தூண்கள் (BaZi) மற்றும் 10 ஆண்டு பலன்.",
    ],
  },
  {
    href: "/pakistan", icon: "☪️", key: "nav.pakistan", color: "from-emerald-500/30 to-emerald-900/10",
    text: [
      "Ilm-e-Nujoom — Burj with Urdu names, ruling planet, lucky stone, day and number, Manzil al-Qamar and Abjad numerology.",
      "ඉල්ම්-එ-නුජූම් — උර්දු නම් සහිත බුර්ජ්, අධිපති ග්‍රහයා, වාසනාවන්ත මැණික, දිනය සහ අංකය.",
      "இல்ம்-எ-நுஜூம் — உருது பெயர்களுடன் புர்ஜ், அதிபதி கிரகம், அதிர்ஷ்டக் கல், நாள் மற்றும் எண்.",
    ],
  },
  {
    href: "/mayan", icon: "🗿", key: "nav.mayan", color: "from-teal-400/30 to-amber-800/10",
    text: [
      "Mayan Tzolk'in of the Americas — your day sign (nawal), galactic tone, Haab' date, Long Count and yearly themes.",
      "ඇමරිකාවේ මායා ට්සොල්කින් — ඔබේ දින ලකුණ, ස්වරය, හාබ් දිනය සහ වාර්ෂික තේමා.",
      "அமெரிக்காவின் மாயன் சோல்கின் — உங்கள் நாள் சின்னம், தொனி, ஹாப் தேதி மற்றும் ஆண்டு பலன்கள்.",
    ],
  },
  {
    href: "/jaimini", icon: "🔱", key: "nav.jaimini", color: "from-orange-400/30 to-red-900/10",
    text: [
      "Jaimini astrology — chara karakas (Atmakaraka and the soul's purpose), arudha padas, sign aspects and Chara Dasha periods.",
      "ජෛමිනි ජ්‍යොතිෂය — චර කාරක (ආත්මකාරක), ආරූඪ පද, රාශි දෘෂ්ටි සහ චර දශා කාල.",
      "ஜைமினி ஜோதிடம் — சர காரகர்கள், ஆரூட பதங்கள், ராசி திருஷ்டி, சர தசை.",
    ],
  },
  {
    href: "/tajika", icon: "📅", key: "nav.tajika", color: "from-yellow-400/30 to-orange-900/10",
    text: [
      "Tajika Varshaphal — your annual horoscope from the solar return: Muntha, year lords, Tajika aspects, Sahams and Mudda Dasha.",
      "තාජික වර්ෂඵල — සූර්ය ප්‍රත්‍යාගමනයෙන් වාර්ෂික කේන්දරය: මුන්තා, වසරේ අධිපතීන්, සහම් සහ මුද්දා දශාව.",
      "தாஜிக வருஷபலன் — ஆண்டு ஜாதகம், முந்தா, சகம்கள், முத்தா தசை.",
    ],
  },
  {
    href: "/kp", icon: "⭐", key: "nav.kp", color: "from-sky-400/30 to-indigo-900/10",
    text: [
      "KP (Krishnamurti Paddhati) — Placidus cusps, star-lord and sub-lord of every planet and house, significators and ruling planets for yes/no timing.",
      "කේ.පී. — ප්ලැසිඩස් භාව, සෑම ග්‍රහයෙකුගේම නක්ෂත්‍ර හා උප අධිපති, සංකේතක සහ පාලක ග්‍රහයින්.",
      "கே.பி. — பிளாசிடஸ் பாவங்கள், நட்சத்திர மற்றும் உப அதிபதிகள், காரகர்கள்.",
    ],
  },
  {
    href: "/ziwei", icon: "🟣", key: "nav.ziwei", color: "from-purple-500/30 to-fuchsia-900/10",
    text: [
      "Zi Wei Dou Shu (Chinese Purple Star) — 12-palace chart from your lunar birth date: 14 major stars, Four Transformations, 10-year decades and the annual palace.",
      "සි වෙයි දෝ ෂූ (චීන දම් තරුව) — චන්ද්‍ර උපන් දිනයෙන් භාව 12 කේන්දරය: ප්‍රධාන තරු 14, සිව් පරිවර්තන, දශක සහ වාර්ෂික භාවය.",
      "சி வெய் டூ ஷு — 12 பாவ சீன ஜாதகம், 14 முக்கிய நட்சத்திரங்கள்.",
    ],
  },
  {
    href: "/tuvi", icon: "🇻🇳", key: "nav.tuvi", color: "from-red-500/30 to-yellow-800/10",
    text: [
      "Tử Vi Đẩu Số (Vietnamese Purple Star) — lá số from the Vietnamese lunar calendar with Vietnamese star names, Tràng Sinh cycle and đại hạn.",
      "ටූ වී (වියට්නාම දම් තරුව) — වියට්නාම චන්ද්‍ර දින දර්ශනයෙන් කේන්දරය, වියට්නාම තරු නම් සහ දශක.",
      "து வி (வியட்நாம்) — வியட்நாம் சந்திர நாட்காட்டியில் ஜாதகம்.",
    ],
  },
  {
    href: "/saju", icon: "🇰🇷", key: "nav.saju", color: "from-blue-500/30 to-rose-800/10",
    text: [
      "Korean Saju (사주팔자) — four pillars with Ten Gods, hidden stems, 12 life stages, 10-year luck pillars (대운) and yearly pillars (세운).",
      "කොරියානු සජු — දස දෙවිවරු, සැඟවුණු කඳන්, ජීවිත අවධි 12, අවුරුදු 10 වාසනා කුළුණු සහ වාර්ෂික කුළුණු සහිත කුළුණු හතර.",
      "கொரிய சாஜு — நான்கு தூண்கள், பத்து தெய்வங்கள், 10 ஆண்டு அதிர்ஷ்ட தூண்கள்.",
    ],
  },
  {
    href: "/japan", icon: "⛩️", key: "nav.japan", color: "from-rose-400/30 to-red-900/10",
    text: [
      "Japanese Onmyōdō & Kyūsei (Nine Star Ki) — your natal star, the year's lucky and unlucky directions, ehō, rokuyō and day notes from the old calendar.",
      "ජපන් ඔන්මියෝදෝ සහ කියුසෙයි — උපන් තරුව, වසරේ සුබ/අසුබ දිශා, ඒහෝ, රොකුයෝ සහ පැරණි දින දර්ශන සටහන්.",
      "ஜப்பானிய ஒன்மியோடோ — ஒன்பது நட்சத்திரம், அதிர்ஷ்ட திசைகள், ரொகுயோ.",
    ],
  },
  {
    href: "/tibetan", icon: "🏔️", key: "nav.tibetan", color: "from-amber-500/30 to-red-950/10",
    text: [
      "Tibetan astrology — year animal and element, soul, life force, body and power elements, birth Mewa, obstacle years and your Tibetan calendar date.",
      "ටිබෙට් ජ්‍යොතිෂය — වසරේ සත්වයා හා මූලද්‍රව්‍යය, ආත්මය, ජීවන බලය, ශරීරය සහ බලය, මේවා අංකය සහ බාධක වසර.",
      "திபெத்திய ஜோதிடம் — ஆண்டு விலங்கு, மூலகங்கள், மேவா, தடை ஆண்டுகள்.",
    ],
  },
  {
    href: "/hellenistic", icon: "🏺", key: "nav.hellenistic", color: "from-orange-500/30 to-stone-900/10",
    text: [
      "Hellenistic astrology (reconstructed) — sect, whole-sign houses, bounds, the seven Hermetic Lots, annual profections and Zodiacal Releasing peaks.",
      "හෙලනිස්ටික් ජ්‍යොතිෂය (ප්‍රතිනිර්මාණය) — පක්ෂය, සම්පූර්ණ-රාශි භාව, සීමා, හර්මෙටික් ලක්ෂ්‍ය හත, වාර්ෂික ප්‍රොෆෙක්ෂන් සහ රාශි මුදාහැරීම.",
      "ஹெலனிஸ்டிக் ஜோதிடம் — பிரிவு, முழு ராசி பாவங்கள், ஏழு ஹெர்மெடிக் புள்ளிகள், ஆண்டு ப்ரொஃபெக்ஷன்.",
    ],
  },
  {
    href: "/medieval", icon: "🏰", key: "nav.medieval", color: "from-yellow-700/30 to-stone-900/10",
    text: [
      "Medieval Perso-Arabic & Latin astrology — Alcabitius houses, essential and accidental dignity scores, the Almuten Figuris (ruler of your nativity) and the Persian Firdaria periods.",
      "මධ්‍යකාලීන පර්සෝ-අරාබි සහ ලතින් ජ්‍යොතිෂය — අල්කබිටියස් භාව, ගෞරව ලකුණු, අල්මුටෙන් ෆිගුරිස් (උපතේ පාලකයා) සහ පර්සියානු ෆිර්දාරියා කාල.",
      "இடைக்கால பாரசீக-அரபு மற்றும் லத்தீன் ஜோதிடம் — அல்காபிடியஸ் பாவங்கள், கௌரவ மதிப்பெண்கள், அல்முடென், ஃபிர்தாரியா காலங்கள்.",
    ],
  },
  {
    href: "/renaissance", icon: "📜", key: "nav.renaissance", color: "from-rose-500/30 to-stone-900/10",
    text: [
      "Renaissance astrology of William Lilly and Morin — Regiomontanus houses, Lilly's fortitude scores, your temperament (four humours), primary directions and yearly solar revolutions.",
      "විලියම් ලිලී සහ මොරින්ගේ පුනරුද ජ්‍යොතිෂය — රෙජියොමොන්ටානස් භාව, ලිලීගේ ශක්ති ලකුණු, ඔබේ ස්වභාවය (හියුමර්ස් හතර), ප්‍රාථමික දිශානති සහ වාර්ෂික සූර්ය ප්‍රත්‍යාවර්තන.",
      "வில்லியம் லில்லி மற்றும் மோரின் ஜோதிடம் — ரெஜியோமொன்டானஸ் பாவங்கள், வலிமை மதிப்பெண்கள், மனோநிலை, முதன்மை திசைகள்.",
    ],
  },
  {
    href: "/uranian", icon: "🎯", key: "nav.uranian", color: "from-sky-500/30 to-slate-900/10",
    text: [
      "Uranian astrology (Hamburg School) — the 90° dial, midpoints, planetary pictures, solar-arc directions and the eight Trans-Neptunian Points.",
      "යුරේනියන් ජ්‍යොතිෂය (හැම්බර්ග් පාසල) — 90° ඩයලය, මධ්‍ය ලක්ෂ්‍ය, ග්‍රහ රූප, සූර්ය-චාප දිශානති සහ ට්‍රාන්ස්-නෙප්චූනියන් ලක්ෂ්‍ය අට.",
      "யுரேனியன் ஜோதிடம் — 90° டயல், நடுப்புள்ளிகள், கிரக படங்கள், சூரிய-வில் திசைகள்.",
    ],
  },
  {
    href: "/evolutionary", icon: "🦋", key: "nav.evolutionary", color: "from-emerald-500/30 to-slate-900/10",
    text: [
      "Evolutionary astrology (Jeffrey Wolf Green) — Pluto as the soul's desire, the Pluto Polarity Point, the lunar nodes and the transits that drive your growth.",
      "පරිණාමීය ජ්‍යොතිෂය (ජෙෆ්රි වුල්ෆ් ග්‍රීන්) — ආත්මයේ ආශාව ලෙස ප්ලූටෝ, ප්‍රතිධ්‍රැව ලක්ෂ්‍යය, චන්ද්‍ර පාත සහ ඔබේ වර්ධනය මෙහෙයවන ගෝචර.",
      "பரிணாம ஜோதிடம் — ஆன்மாவின் ஆசையாக புளூட்டோ, துருவ புள்ளி, சந்திர கணுக்கள்.",
    ],
  },
  {
    href: "/sethkavi", icon: "🪷", key: "nav.sethkavi", color: "from-pink-500/30 to-amber-900/10",
    text: [
      "Seth Kavi — compose traditional Sinhala blessing verses for a newborn, birthday, wedding, recovery, exams, a new home or a journey, using the name, nekatha and lagna.",
      "සෙත් කවි — නම, නැකත හා ලග්නය සමඟ උපන් දරුවෙකුට, උපන්දිනයකට, මංගල්‍යයකට, සුවය පතා, විභාගයට, නව නිවසකට හෝ ගමනකට සම්ප්‍රදායික සෙත් කවි රචනා කරන්න.",
      "சேத் கவி — பெயர், நட்சத்திரம், லக்னத்துடன் சிங்கள ஆசீர்வாத கவிதைகள்.",
    ],
  },
  {
    href: "/persian", icon: "🕌", key: "nav.persian", color: "from-sky-600/30 to-indigo-950/10",
    text: [
      "Persian astrology — your birth date in the Persian solar calendar with Zoroastrian guardian names, the great Jupiter–Saturn conjunction of your era and the yearly Nowruz chart.",
      "පර්සියානු ජ්‍යොතිෂය — සොරොස්ට්‍රියානු ආරක්ෂක නම් සමඟ පර්සියානු දින දර්ශනයේ ඔබේ උපන් දිනය, ඔබේ යුගයේ ගුරු-සෙනසුරු මහා යුතිය සහ වාර්ෂික නව්රූස් කේන්දරය.",
      "பாரசீக ஜோதிடம் — பாரசீக நாட்காட்டி, குரு-சனி பெரும் சேர்க்கை, நவ்ரூஸ் ஜாதகம்.",
    ],
  },
  {
    href: "/arabic", icon: "✨", key: "nav.arabic", color: "from-amber-500/30 to-emerald-950/10",
    text: [
      "Arabic astrology — al-Bīrūnī's Lot of Fortune and Lot of the Absent, and the fifteen Behenian fixed stars (Regulus, Spica, Algol, Aldebaran…) touching your chart.",
      "අරාබි ජ්‍යොතිෂය — අල්-බිරූනිගේ භාග්‍ය හා නොපෙනෙන දේ පිළිබඳ ලක්ෂ්‍ය, සහ ඔබේ කේන්දරය ස්පර්ශ කරන බෙහෙනියන් ස්ථාවර තාරකා පහළොව.",
      "அரபு ஜோதிடம் — அல்-பிரூனியின் புள்ளிகள், பெஹெனியன் நட்சத்திரங்கள்.",
    ],
  },
  {
    href: "/islamic", icon: "🌙", key: "nav.islamic", color: "from-emerald-500/30 to-teal-950/10",
    text: [
      "Islamic-era astrology — your Hijri birth date, the planetary day and hour of your birth, the Moon's lunar mansion (Picatrix) and yearly solar revolutions.",
      "ඉස්ලාමීය යුගයේ ජ්‍යොතිෂය — ඔබේ හිජ්රි උපන් දිනය, උපතේ ග්‍රහ දිනය හා හෝරාව, සඳුගේ චන්ද්‍ර මන්දිරය (පිකාට්‍රික්ස්) සහ වාර්ෂික සූර්ය ප්‍රත්‍යාවර්තන.",
      "இஸ்லாமிய கால ஜோதிடம் — ஹிஜ்ரி தேதி, கிரக ஹோரை, சந்திர மாளிகை.",
    ],
  },
  {
    href: "/babylonian", icon: "🏛️", key: "nav.babylonian", color: "from-amber-700/30 to-stone-950/10",
    text: [
      "Babylonian astrology — the world's oldest horoscopes: the sidereal zodiac with Akkadian names, the planets as stars of the gods (Marduk, Ištar, Nergal…), their visibility at your birth and eclipses.",
      "බැබිලෝනියානු ජ්‍යොතිෂය — ලෝකයේ පැරණිතම කේන්දර: අක්කාඩියානු නම් සහිත නාක්ෂත්‍රික රාශි චක්‍රය, දෙවිවරුන්ගේ තාරකා ලෙස ග්‍රහයින් (මාර්ඩුක්, ඉෂ්තාර්, නර්ගල්…), උපතේ දෘශ්‍යතාව හා ග්‍රහණ.",
      "பாபிலோனிய ஜோதிடம் — உலகின் பழமையான ஜாதகங்கள், அக்காடிய ராசிப் பெயர்கள், கிரகணங்கள்.",
    ],
  },
  {
    href: "/egyptian", icon: "𓂀", key: "nav.egyptian", color: "from-indigo-600/30 to-amber-900/10",
    text: [
      "Egyptian decans — the 36 star-groups of Egyptian star-clocks: your rising 'hour-star' and the decan of every planet, with Egyptian and Greek names and planetary rulers.",
      "ඊජිප්තු දශාංශ — ඊජිප්තු තාරකා-ඔරලෝසුවල තාරකා කණ්ඩායම් 36: ඔබේ උදා 'හෝරා-තාරකාව' හා ඊජිප්තු හා ග්‍රීක නම් සහිත සෑම ග්‍රහයෙකුගේම දශාංශය.",
      "எகிப்திய தசாம்சங்கள் — 36 நட்சத்திரக் குழுக்கள், உதய 'ஹோரை நட்சத்திரம்'.",
    ],
  },
  {
    href: "/lunarreturn", icon: "🌕", key: "nav.lunarreturn", color: "from-sky-600/30 to-indigo-900/10",
    text: [
      "Lunar Return — the exact moment each month the Moon returns to its birth position: the month ahead, the next year of returns and the best months to begin things.",
      "ලූනර් රිටර්න් — සෑම මාසයකම සඳු උපන් ස්ථානයට නැවත පැමිණෙන නිශ්චිත මොහොත: ඉදිරි මාසය, ඉදිරි වසරේ චක්‍ර හා දේවල් ආරම්භ කිරීමට හොඳම මාස.",
      "சந்திர மீள்வருகை — ஒவ்வொரு மாதமும் சந்திரன் பிறப்பு நிலைக்குத் திரும்பும் தருணம்: வரும் மாதம்.",
    ],
  },
  {
    href: "/astrocarto", icon: "🗺️", key: "nav.astrocarto", color: "from-emerald-600/30 to-sky-900/10",
    text: [
      "Astrocartography — your planet lines on the world map: the best cities for career, money, love, home and study, and where to be careful.",
      "ඇස්ට්‍රෝකාටෝග්‍රැෆි — ලෝක සිතියමේ ඔබේ ග්‍රහ රේඛා: වෘත්තිය, මුදල්, ආදරය, නිවස හා අධ්‍යාපනය සඳහා හොඳම නගර හා ප්‍රවේශම් විය යුතු ස්ථාන.",
      "ஜோதிட வரைபடம் — உலக வரைபடத்தில் உங்கள் கிரகக் கோடுகள்: சிறந்த நகரங்கள்.",
    ],
  },
];

const FEATURES: [string, [string, string, string], [string, string, string]][] = [
  ["🌍", ["Worldwide birthplaces", "ලොව පුරා උපන් ස්ථාන", "உலகளாவிய பிறந்த இடங்கள்"], ["Search any city or town in the world. Coordinates and historical time zones (including daylight saving) are found automatically.", "ලෝකයේ ඕනෑම නගරයක් සොයන්න. ඛණ්ඩාංක සහ කාල කලාප ස්වයංක්‍රීයව සොයා ගැනේ.", "உலகின் எந்த நகரத்தையும் தேடுங்கள். ஆயத்தொலைவுகள் மற்றும் நேர மண்டலங்கள் தானாகக் கண்டறியப்படும்."]],
  ["🔭", ["Astronomically precise", "තාරකා විද්‍යාත්මකව නිවැරදි", "வானியல் துல்லியம்"], ["Planet positions from a NASA-grade ephemeris, converted to the sidereal zodiac with the Lahiri ayanamsa used in Sri Lanka and India.", "ශ්‍රී ලංකාවේ භාවිත ලාහිරි අයනාංශය සමඟ නිවැරදි ග්‍රහ පිහිටීම්.", "இலங்கை மற்றும் இந்தியாவில் பயன்படுத்தப்படும் லாஹிரி அயனாம்சத்துடன் துல்லியமான கிரக நிலைகள்."]],
  ["🔒", ["Private by design", "පෞද්ගලිකත්වය ආරක්ෂිතයි", "தனியுரிமை பாதுகாப்பு"], ["Your birth details are calculated in your own browser and are never stored on our servers.", "ඔබේ උපන් විස්තර ඔබේම බ්‍රව්සරයේ ගණනය වන අතර අපගේ සේවාදායකයේ ගබඩා නොවේ.", "உங்கள் பிறந்த விவரங்கள் உங்கள் உலாவியிலேயே கணக்கிடப்படும்; எங்கள் சேவையகத்தில் சேமிக்கப்படாது."]],
];

export default function HomeContent() {
  const { t, lang } = useLang();
  const L = lang === "si" ? 1 : lang === "ta" ? 2 : 0;
  return (
    <>
      <section className="relative isolate min-h-[92vh] overflow-hidden">
        <CosmicScene className="absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-transparent to-[#07051a]" />
        <div className="mx-auto flex min-h-[92vh] max-w-7xl flex-col items-center justify-center px-4 text-center">
          <p className="fade-up rounded-full border border-amber-300/30 bg-black/30 px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-amber-200 backdrop-blur">
            {t("hero.tag")}
          </p>
          <h1 className="fade-up mt-6 font-display text-5xl leading-tight md:text-7xl" style={{ animationDelay: "0.1s" }}>
            <span className="gold-text">{t("hero.title1")}</span>
            <br />
            {t("hero.title2")}
          </h1>
          <p className="fade-up mt-5 max-w-2xl text-lg text-muted" style={{ animationDelay: "0.2s" }}>
            {t("hero.sub")}
          </p>
          <div className="fade-up mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: "0.3s" }}>
            <Link href="/horoscope" className="btn-gold">{t("cta.horoscope")} ✦</Link>
            <Link href="/tarot" className="btn-ghost backdrop-blur">{t("cta.tarot")}</Link>
            <InstallApp />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4">
        <LatestUpdates />
        <h2 className="mt-10 text-center font-display text-3xl md:text-4xl"><span className="gold-text">{t("home.explore")}</span></h2>
        {GROUPS.map((g) => (
          <div key={g.key} className="mt-12">
            <h3 className="font-display text-2xl text-amber-200 md:text-3xl">{g.icon} {t(g.key)}</h3>
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {g.links.map((l) => SECTIONS.find((s) => s.href === l.href)).filter((s) => s !== undefined).map((s) => (
                <Link key={s.href} href={s.href} className="block">
                  <Tilt>
                    <div className={`glass relative h-full overflow-hidden bg-gradient-to-br p-6 ${s.color}`}>
                      <div className="pop text-5xl drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">{s.icon}</div>
                      <h3 className="pop mt-4 font-display text-2xl text-amber-100">{t(s.key)}</h3>
                      <p className="mt-3 text-sm text-muted">{s.text[L]}</p>
                      <p className="mt-5 text-sm text-amber-200">{t("open")} →</p>
                    </div>
                  </Tilt>
                </Link>
              ))}
            </div>
          </div>
        ))}

        <div className="mt-20 grid gap-6 md:grid-cols-3">
          {FEATURES.map(([i, title, d]) => (
            <div key={title[0]} className="glass p-6">
              <div className="text-3xl">{i}</div>
              <h3 className="mt-3 font-display text-lg text-amber-100">{title[L]}</h3>
              <p className="mt-2 text-sm text-muted">{d[L]}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

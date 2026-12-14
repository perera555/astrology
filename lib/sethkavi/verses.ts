// Free (no-AI) Seth Kavi composer: a bank of hand-written four-line blessing stanzas. Each stanza is complete on its
// own, so stanzas can be combined freely. Slots: {name}, {nekatha}, {lagna}. Blessings only — no වස් කවි.
import { PURPOSES } from "./options";

export interface Stanza { id: string; lines: [string, string, string, string]; en: string }
const S = (id: string, lines: [string, string, string, string], en: string): Stanza => ({ id, lines, en });

export const INVOCATION: Record<string, Stanza[]> = {
  triple: [
    S("tri1", ["ශ්‍රී ගෞතම මුනිඳුන් මට සරණයි", "සදහම් රුවනද නිති මට සරණයි", "ආර්ය මහ සඟ රුවනද සරණයි", "තුනුරුවනේ ගුණ හැම විට සරණයි"], "The Buddha, the Dhamma and the noble Sangha are my refuge; the virtues of the Triple Gem protect me always."),
    S("tri2", ["බුදු ගුණ මහිමෙන් සැනසුම ලැබේවා", "දම් ගුණ බලයෙන් දුක් දුරු වේවා", "සඟ ගුණ තේජෙන් සෙත සැලසේවා", "තුනුරුවනේ ආසිරි ලැබේවා"], "By the Buddha's virtues may there be peace, by the Dhamma may sorrow go, by the Sangha may blessings come."),
  ],
  gods: [
    S("god1", ["උපුල්වන් විෂ්ණු දෙවි රකිනු මැනවි", "කතරගම දෙවිඳු බලය දෙනු මැනවි", "සමන් නාථ දෙවි සෙත් දෙනු මැනවි", "පත්තිනි මෑණියෝ ආසිරි දෙනු මැනවි"], "May Vishnu protect, Kataragama give strength, Saman and Natha give blessings, and Mother Pattini bless."),
  ],
  bodhi: [
    S("bo1", ["සම්බුදු රජුනට සෙවණ දුන් බෝ හිමි", "අනුරාධපුරේ වැඩ සිටි බෝ හිමි", "මල් පහනින් අපි පුදමු බෝ හිමි", "සෙත සලසනු මැන අප හට බෝ හිමි"], "Sacred Bo tree that shaded the Buddha, enshrined at Anuradhapura — we honour you with flowers and lamps; bring us blessings."),
    S("bo2", ["බෝ මළුවට සිසිල් පැන් පුදන්නේ", "පහන් දල්වා මල් පුද තබන්නේ", "ග්‍රහ අපලේ දුරු වී යන්නේ", "බෝධි පූජාවෙන් සෙත ලැබෙන්නේ"], "Offering cool water at the Bo terrace, lighting lamps and laying flowers — planetary troubles fade and the Bodhi puja brings blessings."),
  ],
  kataragama: [
    S("kat1", ["රුහුණු කතරගම වැඩ වසනා දෙවිඳුනි", "මොණර වාහනේ නැඟ සිටිනා දෙවිඳුනි", "සය මුහුණින් ලොව බලනා දෙවිඳුනි", "පින් අනුමෝදන් කර වඳිමු දෙවිඳුනි"], "O god of Ruhunu Kataragama, riding the peacock, watching the world with six faces — we share our merit with you and worship you."),
    S("kat2", ["කඳ කුමරුනි ජය දෙනු මැනවි", "බිය සැක දුරලා රකිනු මැනවි", "{name}ට සවිබල දෙනු මැනවි", "කතරගම දෙවිඳුනි සෙත් දෙනු මැනවි"], "Lord Skanda, grant victory, drive away fear and doubt, give {name} strength — God of Kataragama, bless us."),
  ],
  vishnu: [
    S("vis1", ["ලංකා දීපය නිති රකිනා", "බුදු සසුනට සෙවණ සලසනා", "දෙවිනුවර දෙවොලේ වසනා", "උපුල්වන් දෙවිඳුනි අප රකිනා"], "Guardian of Lanka, shelter of the Buddha's teaching, dwelling in the Devinuwara shrine — Lord Upulvan, protect us."),
    S("vis2", ["විෂ්ණු දෙවිඳුට පින් ලැබේවා", "ඒ පින් බලයෙන් සෙත සැලසේවා", "{name}ට නිති සුව ලැබේවා", "සැම බිය සැක දුරු වී යේවා"], "May merit reach God Vishnu; by that merit may blessings come, may {name} always be well and every fear depart."),
  ],
  pattini: [
    S("pat1", ["පත්තිනි මෑණියනි සුව දෙනු මැනවි", "රෝ දුක් බිය නැති කරනු මැනවි", "මව් දරු සැමදෙන රකිනු මැනවි", "පවුලට සතුට සලසනු මැනවි"], "Mother Pattini, grant health, remove illness and fear, protect mothers and children, and bring joy to the family."),
    S("pat2", ["සිලඹ හඬින් ලොව සනසන මෑණියෝ", "කන්නගී නමින් පුදනා මෑණියෝ", "වසංගත දුරලන මහ මෑණියෝ", "සෙත් සුව දෙනු මැන පත්තිනි මෑණියෝ"], "Mother whose anklet's sound comforts the world, honoured as Kannagi, who drives away epidemics — Pattini, give blessings and health."),
  ],
  saman: [
    S("sam1", ["සමනළ කඳු මුදුනේ වසනා", "බුදු පා සටහන නිති රකිනා", "මඟ යන අයහට මඟ පෙන්වනා", "සමන් දෙවිඳුනි සෙත සලසනා"], "Dwelling on the peak of Samanala, guarding the Buddha's footprint, guiding travellers — God Saman, bless us."),
    S("sam2", ["සුමන සමන් දෙවිඳුට පින් වේවා", "ගිරි කඳු ගංගා සිසිලස දේවා", "ගමනේ පියවර සැමදා රැකේවා", "{name}ට ආසිරි ලැබේවා"], "May merit reach Sumana Saman; may the mountains and rivers give coolness, every step be protected, and {name} be blessed."),
  ],
  natha: [
    S("nat1", ["නාථ දෙවිඳුනි ප්‍රඥාව දෙනු මැනවි", "කරුණා සිතකින් බලනු මැනවි", "නිවැරදි මඟ පෙන්වනු මැනවි", "{name}ට සෙත සලසනු මැනවි"], "God Natha, give wisdom, look upon us with compassion, show the right path, and bless {name}."),
    S("nat2", ["සෙංකඩගල පුර වැඩ වසනා", "දළදා මැඳුරට ළඟින් වසනා", "මෙත් කරුණාවෙන් ලොව බලනා", "නාථ දෙවිඳුනි සෙත සලසනා"], "Dwelling in Senkadagala (Kandy) beside the Temple of the Tooth, watching the world with loving-kindness — God Natha, bless us."),
  ],
  dadimunda: [
    S("dad1", ["අලුත්නුවර දෙවොලේ වසනා", "දේවතා බණ්ඩාර නමින් වඳිනා", "විපත් අනතුරු දුරු කර රකිනා", "දැඩිමුණ්ඩ දෙවිඳුනි සෙත සලසනා"], "Dwelling in the Alutnuwara shrine, worshipped as Devatha Bandara, keeping away misfortune and accidents — God Dadimunda, bless us."),
  ],
  ganadevi: [
    S("gan1", ["ගණ දෙවිඳුනි පළමුව වඳිමින්නේ", "බාධක සැම දුරු කර දෙන්නේ", "අකුරු කියවන නැණ වඩවන්නේ", "පටන් ගන්නා කටයුතු සරු වන්නේ"], "Worshipping Gana Deviyo first, who removes every obstacle and grows the wisdom to read and learn — may all we begin prosper."),
  ],
  navagraha: [
    S("nav1", ["රවි සඳු කුජ බුධ ගුරු ග්‍රහ දේවා", "සිකුරු සෙනසුරු රාහු කේතු දේවා", "නව ග්‍රහයින් සැම සුබ වේවා", "{name}ට ග්‍රහ අපල දුරු වේවා"], "Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu — may all nine planets be kind and may {name}'s planetary troubles go."),
  ],
  none: [
    S("gen1", ["ශ්‍රී සිරි සැප සෙත ලොව පැතිරේවා", "සැමට සතුට සාමය ලැබේවා", "සුබ පැතුම් මල් පිපී වැඩේවා", "{name}ට ආසිරි ලැබේවා"], "May glory, comfort and blessing spread through the world, may all have joy and peace, may good wishes bloom, and may {name} be blessed."),
  ],
};

export const PURPOSE_VERSES: Record<string, Stanza[]> = {
  birth: [
    S("bir1", ["මේ ලොවට ආ පුංචි බිළිඳුනේ", "{name} නමින් සැරසුණු බිළිඳුනේ", "දිගු ආයු ලැබ වැඩෙනු බිළිඳුනේ", "සුබ ආසිරි ඔබට බිළිඳුනේ"], "Little baby who came into this world, adorned with the name {name} — grow up with long life; every blessing to you."),
    S("bir2", ["සඳ මෙන් සිසිලැති මුහුණ දිලේවා", "හිරු මෙන් නැණ එළිය පැතිරේවා", "දෙමවුපියන්ට සතුට ගෙනේවා", "{name} දරුවට සෙත සැලසේවා"], "May your face shine cool like the moon, your wisdom spread like sunlight, may you bring joy to your parents — blessings to little {name}."),
    S("bir3", ["නිදුක් නිරෝගී සිරුරක් ලැබේවා", "හොඳ ගුණ නැණ නුවණින් වැඩේවා", "කිරි කැටියා සුරතල් වේවා", "ලොවට ආලෝකයක් {name} වේවා"], "May you have a healthy body, grow in goodness and wisdom, be a darling little one, and be a light to the world, {name}."),
  ],
  birthday: [
    S("bd1", ["උපන් දිනේ අද සුබ දවසේ", "{name}ට පතමු සෙත් මේ දවසේ", "දිගු දිවි ලැබේවා හැම දවසේ", "සතුට පිරේවා සෑම දවසේ"], "On this happy birthday we wish {name} blessings — may long life and joy fill every day."),
    S("bd2", ["වසරක් පසු කර නව වසරට එන", "සිනහව මුවගේ නිතර රැඳෙන", "නිරෝගී සුව සැප නිතර ලැබෙන", "ආයුබෝවන් {name}ට පතන"], "Passing one year into the next, with a smile always on the lips and health always near — we wish {name} long life."),
    S("bd3", ["වසර සියයක් ජීවත් වේවා", "ගිය තැන ගිය තැන ජය ලැබේවා", "මිතුරු ඥාතීන් සමඟ සැනසේවා", "{name}ට ආයුබෝවන් වේවා"], "May you live a hundred years, win wherever you go, find comfort with friends and family — long life to {name}."),
  ],
  wedding: [
    S("wed1", ["පෝරුවේ නැඟි යුවළට සෙත් වේවා", "අත්වැල් බැඳ ගිය ගමන සරු වේවා", "සමඟියෙන් ආදරය වැඩේවා", "දිගු කල් එක්ව සැපසේ ජීවත් වේවා"], "Blessings on the couple on the poruwa; may the journey they began hand in hand prosper, their love grow in harmony, and may they live long and happily together."),
    S("wed2", ["සඳ හා හිරු සේ එක්ව බබළන්නේ", "මල් හා සුවඳ සේ එක්ව රැඳෙන්නේ", "දුක සැප බෙදමින් ඉදිරියට යන්නේ", "{name} යුවළට සෙත් සැලසෙන්නේ"], "Shining together like moon and sun, inseparable like flower and fragrance, sharing joy and sorrow — blessings come to the couple {name}."),
    S("wed3", ["දරු මල් පල ලැබ නිවස සැරසේවා", "ධන ධාන්‍යයෙන් ගෙපැල පිරේවා", "දෙපවුලේ සැමට සතුට ලැබේවා", "නව යුවළට සෙත් ආසිරි වේවා"], "May the home be adorned with children, filled with wealth and harvest, may both families rejoice — blessings on the new couple."),
  ],
  health: [
    S("hea1", ["රෝ දුක් බිය සැම දුරු වී යේවා", "සිරුරට නව සවි බලය ලැබේවා", "නිදුක් නිරෝගී සුවය ලැබේවා", "{name}ට ඉක්මන් සුව වේවා"], "May illness, pain and fear go away, may the body gain new strength and full health — a speedy recovery to {name}."),
    S("hea2", ["ඔසු පැන් ගුණයෙන් සුවය ලැබෙන්නේ", "වෙදැදුරු සත්කාර ඵල දෙන්නේ", "දිනෙන් දිනේ සවිය වැඩෙන්නේ", "{name} සුවපත් වී නැගිටින්නේ"], "Healing comes through good medicine, the doctors' care bears fruit, strength grows day by day — {name} rises up well again."),
    S("hea3", ["සඳ එළිය සේ සිත සැනසේවා", "සුළඟ සේ සැහැල්ලු ඇඟ වේවා", "ආහාර පාන ගුණ දේවා", "නිරෝගී දිවියක් ලැබේවා"], "May the mind be soothed like moonlight, the body light as the breeze, food and drink nourish — may there be a life free of illness."),
  ],
  exam: [
    S("exa1", ["අකුරු කලාවට නැණ පහළ වේවා", "උගත් දේ සිහියට ඉක්මනින් ඒවා", "විභාගයේ හොඳ ප්‍රතිඵල ලැබේවා", "{name}ට ජය ශ්‍රී අත්වේවා"], "May wisdom dawn for learning, what was studied come quickly to mind, good results follow — victory to {name}."),
    S("exa2", ["පොත පත කියවා නැණ වඩමින්නේ", "ගුරු දෙගුරුන් හට ගරු කරමින්නේ", "සිහි නුවණින් පිළිතුරු ලියමින්නේ", "{name} විභාගය ජය ගන්නේ"], "Growing wise through books, honouring teachers and parents, writing answers with a clear mind — {name} wins the examination."),
    S("exa3", ["සරසවි මෑණියන් නැණ දෙනු මැනවි", "බිය නොමැතිව ලියන්නට සවි දෙනු මැනවි", "මතකය පැහැදිලි කරනු මැනවි", "ජයග්‍රහණ අත්කර දෙනු මැනවි"], "Mother Saraswati, give wisdom, give courage to write without fear, make the memory clear, and grant success."),
  ],
  house: [
    S("hou1", ["නව නිවසට සෙත් ආසිරි වේවා", "දොරටුවෙන් සතුට ගලා ඒවා", "කිරි උතුරන සේ සරු සැප පිරේවා", "නිවැසියන් සැම සුවපත් වේවා"], "Blessings on the new house; may joy flow in through the door, plenty overflow like the boiling milk, and all who live here be well."),
    S("hou2", ["මේ ගෙපැලේ නිති පහන් දැල්වේවා", "සමඟිය සාමය මෙහි රැඳේවා", "හොරු සතුරු බිය කිසිදා නොවේවා", "{name} පවුලට සෙත සැලසේවා"], "May a lamp always burn in this home, harmony and peace stay here, no fear of thieves or enemies ever come — blessings to {name}'s family."),
    S("hou3", ["උළුවස්සේ පටන් වහලය දක්වා", "ආරක්ෂාව සැම දෙස රැඳේවා", "ධන ධාන්‍ය නිවස පිරී යේවා", "දෙවි ආසිරි මේ නිවසට ලැබේවා"], "From the doorframe to the roof may protection stay on every side, may the house fill with wealth and harvest, and may the gods bless it."),
  ],
  business: [
    S("bus1", ["නව ව්‍යාපාරය සරු සාර වේවා", "ගනුදෙනුකරුවන් ගලා ඒවා", "ලාභ ප්‍රයෝජන දිනෙන් දින වැඩේවා", "{name}ට ධන සම්පත් ලැබේවා"], "May the new business flourish, customers flow in, profits grow day by day, and {name} gain wealth."),
    S("bus2", ["අවංක ලෙස වෙළඳාම් කරන්නේ", "සිහි නුවණින් තීරණ ගන්නේ", "සැමගේ විශ්වාසය දිනන්නේ", "{name} ජය මඟ ඉදිරියට යන්නේ"], "Trading honestly, deciding wisely, winning everyone's trust — {name} goes forward on the road to success."),
    S("bus3", ["සිරිකත ආසිරි මෙහි රැඳේවා", "කඩ සාප්පුව සරු වී වැඩේවා", "සේවකයන් සැම සතුටින් සිටේවා", "ගිය තැන ගිය තැන ජය ලැබේවා"], "May the goddess of fortune's blessing stay here, the shop prosper, every worker be happy, and success come wherever you go."),
  ],
  journey: [
    S("jou1", ["යන ගමනේ මඟ සුබ වේවා", "සැම බිය අනතුරු දුරු වේවා", "ගිය කටයුතු සාර්ථක වේවා", "{name} සුරක්ෂිතව නැවත ඒවා"], "May the road be good, every fear and accident be kept away, the purpose of the journey succeed — and may {name} come home safely."),
    S("jou2", ["මුහුද තරණය කර දුර රට යන්නේ", "ගුවනින් සැරිසර ගමන් කරන්නේ", "දෙවි දේවතා සැම රකින්නේ", "{name} සුවසේ ආපසු එන්නේ"], "Crossing the sea to a far country, travelling through the sky — all the gods protect, and {name} returns in good health."),
    S("jou3", ["ඈත රටේ ගියත් සිත ළඟ වේවා", "දෙමවුපියන්ගේ ආසිරි රැකේවා", "රැකියා අධ්‍යාපන සරු වේවා", "සතුටින් නැවත ගෙදර ඒවා"], "Though far away, may the heart stay close, the parents' blessings protect, work and studies prosper — and may you come home happy."),
  ],
  planets: [
    S("pla1", ["ග්‍රහ අපල සැම දුරු වී යේවා", "අසුබ කාලය පහව යේවා", "සුබ ග්‍රහ බලය නිතර ලැබේවා", "{name}ට සෙත් ශාන්ති වේවා"], "May all planetary troubles go, the unlucky period pass, the strength of good planets always come — peace and blessings to {name}."),
    S("pla2", ["සෙනසුරු ග්‍රහයා සැහැල්ලු වේවා", "රාහු කේතු බිය නැසී යේවා", "කුජ ග්‍රහ අපලය දුරු වේවා", "ගුරු සිකුරු සුබ බලය දේවා"], "May Saturn be light, the fear of Rahu and Ketu vanish, the trouble of Mars go away, and Jupiter and Venus give their good strength."),
    S("pla3", ["බෝධි පූජා පින් බලයෙන්නේ", "පිරිත් හඬින් සිත සැනසෙන්නේ", "දන් පැන් පින්කම් කරමින්නේ", "{name}ගේ අපල දුරු වන්නේ"], "By the merit of Bodhi puja, the mind calmed by pirith, and by giving alms — {name}'s troubles go away."),
  ],
  elder: [
    S("eld1", ["ගෙදර බුදුන් වැනි මව්පියන්නේ", "දිවි පුරා අප රැක ගන්නේ", "ඔබ ගුණ කිසිදා නොමැකෙන්නේ", "දිගු දිවි ලැබ සුව සේ සිටින්නේ"], "Parents, the Buddhas of our home, who protect us all our lives — your kindness is never forgotten; may you live long and well."),
    S("eld2", ["{name}ට ආයුබෝවන් වේවා", "සුදු කෙස් සේම යසස පිරේවා", "මුණුබුරු මිණිබිරියන් සමඟ සැනසේවා", "නිදුක් නිරෝගී දිගු දිවි වේවා"], "Long life to {name}; may honour grow like white hair, may they find comfort with their grandchildren and live long in good health."),
    S("eld3", ["පින් කළ ජීවිතයට සතුට ලැබේවා", "ගුණ කළ සැමගෙන් ආදර ලැබේවා", "සිත නිවී සැනසිලි ලැබේවා", "තෙරුවන් ආසිරි නිති ලැබේවා"], "May a life of merit be rewarded with joy, love return from all who were helped, the mind be calm and at peace, and the Triple Gem's blessing be always received."),
  ],
};

const STAR: Record<"both" | "nek" | "lag", Stanza> = {
  both: S("star", ["{nekatha} නැකතින් ලොවට එන්නේ", "{lagna} ලග්නය සුබ බල දෙන්නේ", "ඒ නැකතේ ගුණ නිති පිහිටන්නේ", "{name}ගේ දිවිය සරු වන්නේ"], "Born under the {nekatha} nekatha, the {lagna} lagna gives good strength; the virtues of that star stay always — {name}'s life will prosper."),
  nek: S("star", ["{nekatha} නැකතින් ලොවට එන්නේ", "සුබ ග්‍රහ බලය නිති ලැබෙන්නේ", "ඒ නැකතේ ගුණ නිති පිහිටන්නේ", "{name}ගේ දිවිය සරු වන්නේ"], "Born under the {nekatha} nekatha, with good planetary strength always near; the virtues of that star stay — {name}'s life will prosper."),
  lag: S("star", ["සුබ මොහොතක ලොවට එන්නේ", "{lagna} ලග්නය සුබ බල දෙන්නේ", "ඒ ලග්නයේ ගුණ නිති පිහිටන්නේ", "{name}ගේ දිවිය සරු වන්නේ"], "Born at an auspicious moment, the {lagna} lagna gives good strength; its virtues stay always — {name}'s life will prosper."),
};

const CLOSING: Stanza[] = [
  S("clo1", ["මේ සෙත් කවි පදයෙන් සෙත වේවා", "සැම දෙවි බඹුන් ආසිරි දේවා", "දුක් දොම්නස් බිය දුරු වේවා", "{name}ට නිති සෙත් වේවා"], "May these seth kavi verses bring blessing, may all gods and Brahmas bless, may sorrow and fear go — blessings always to {name}."),
  S("clo2", ["තෙරුවන් ගුණයෙන් සෙත සැලසේවා", "දෙවි පිහිටෙන් සැම බිය නැසේවා", "පතනා පැතුම් සැම ඉටු වේවා", "ආයුබෝවන් සෙත් වේවා"], "By the virtues of the Triple Gem may blessings come, by the gods' help may every fear end, may every wish come true — long life and blessings."),
  S("clo3", ["ආදරයෙන් ගෙතූ මේ කවි මාලා", "සුබ පැතුම් රැගෙන ඔබ වෙත ආවා", "සැම පැතුම් ඉටු වී සතුට ලැබේවා", "{name}ට නිති සෙත් වේවා"], "This garland of verses woven with love has come to you carrying good wishes — may every wish come true and bring joy; blessings always to {name}."),
];

export interface SethInput { name: string; purpose: string; invoke: string; nekatha?: string; lagna?: string; verses: number }
export interface SethPoem { title: string; verses: { id: string; lines: string[]; meaning: string }[]; max: number }
/** General form: several purposes and invocations, plus the user's own stanzas (kept exactly as written). */
export interface SethMulti { name: string; purposes: string[]; invokes: string[]; nekatha?: string; lagna?: string; own?: string[][]; verses: number }

const invStanzas = (k: string) => (k === "both" ? [INVOCATION.triple, INVOCATION.gods] : [INVOCATION[k] ?? INVOCATION.none]);
const multi = (i: Omit<SethInput, "verses" | "name">): Omit<SethMulti, "verses" | "name"> => ({ purposes: [i.purpose], invokes: [i.invoke], nekatha: i.nekatha, lagna: i.lagna });

export function maxMulti(i: Omit<SethMulti, "verses" | "name">) {
  const inv = (i.invokes.length ? i.invokes : ["none"]).flatMap(invStanzas).length;
  return inv + (i.nekatha || i.lagna ? 1 : 0) + i.purposes.reduce((a, k) => a + (PURPOSE_VERSES[k]?.length ?? 0), 0) + (i.own?.length ?? 0) + 1;
}
/** How many stanzas this combination can give at most. */
export const maxVerses = (i: Omit<SethInput, "verses" | "name">) => maxMulti(multi(i));

/** Compose: invocation(s) → (birth star) → your own stanzas → purpose stanzas (taken in turn from each purpose) →
 *  closing. `avoid` = stanza ids of the last poem, so "another combination" picks different ones where it can. */
export function composeMulti(i: SethMulti, rand: () => number = Math.random, avoid: string[] = []): SethPoem {
  const shuffle = (a: Stanza[]) => a.map((x) => [rand(), x] as const).sort((p, q) => p[0] - q[0]).map(([, x]) => x);
  const order = (xs: Stanza[]) => [...shuffle(xs.filter((x) => !avoid.includes(x.id))), ...shuffle(xs.filter((x) => avoid.includes(x.id)))];
  const invokes = i.invokes.length ? i.invokes : ["none"];
  const inv = invokes.flatMap(invStanzas).map((xs) => order(xs)[0]);
  const star = i.nekatha && i.lagna ? STAR.both : i.nekatha ? STAR.nek : i.lagna ? STAR.lag : null;
  const own = (i.own ?? []).map((lines, k) => S(`own${k}`, lines as Stanza["lines"], "(your own verse)"));
  const queues = i.purposes.map((k) => order(PURPOSE_VERSES[k] ?? []));
  const purpose: Stanza[] = [];
  for (let r = 0; queues.some((q) => q.length > r); r++) for (const q of queues) if (q[r]) purpose.push(q[r]);
  const max = maxMulti(i);
  const n = Math.max(2, Math.min(i.verses, max));
  const closing = order(invokes.every((k) => k === "none") ? CLOSING.filter((c) => c.id !== "clo2") : CLOSING)[0];
  const room = Math.max(0, n - inv.length - 1);
  const mid = [...(star ? [star] : []), ...own, ...purpose].slice(0, room);
  const body = [...inv, ...mid, closing].slice(0, Math.max(n, inv.length + 1));
  const fill = (s: string) => s.replaceAll("{name}", i.name.trim()).replaceAll("{nekatha}", i.nekatha ?? "").replaceAll("{lagna}", i.lagna ?? "");
  const labels = i.purposes.map((k) => PURPOSES[k]).filter(Boolean).map((p) => /\((.+)\)$/.exec(p)?.[1] ?? p);
  return {
    title: labels.length ? `${labels.join(" · ")} — සෙත් කවි` : "සෙත් කවි",
    verses: body.map((s) => ({ id: s.id, lines: s.id.startsWith("own") ? s.lines : s.lines.map(fill), meaning: fill(s.en) })),
    max,
  };
}

export const composeSethKavi = (i: SethInput, rand: () => number = Math.random, avoid: string[] = []) => composeMulti({ ...multi(i), name: i.name, verses: i.verses }, rand, avoid);

/** Words that point to each purpose / invocation in a free-text prompt (Sinhala, English and common Singlish). */
const PURPOSE_WORDS: Record<string, string[]> = {
  birth: ["බිළිඳ", "ළදරු", "කිරි කැටි", "අලුත උපන්", "අළුත උපන්", "newborn", "new born", "baby", "infant"],
  birthday: ["උපන්දින", "උපන් දින", "උපන්දිනය", "birthday", "b'day", "upandina"],
  wedding: ["විවාහ", "මංගල", "පෝරුව", "පොරුව", "wedding", "marriage", "married", "poruwa", "bride", "groom"],
  health: ["සුවය පත", "සුවපත්", "ඉක්මන් සුව", "රෝග", "ලෙඩ", "අසනීප", "රෝහල", "සැත්කම", "health", "sick", "ill", "recover", "hospital", "surgery", "operation", "leda"],
  exam: ["විභාග", "පාසල", "සරසවි", "විශ්වවිද්‍යාල", "අධ්‍යාපන", "ඉගෙන", "exam", "study", "studies", "school", "university", "campus", "a/l", "o/l", "scholarship", "wibhaga"],
  house: ["නිවස", "නිවසට", "ගෙදර", "ගෙවදින", "house", "home", "housewarming", "gewadina"],
  business: ["ව්‍යාපාර", "කඩය", "කඩේ", "වෙළඳ", "සාප්පු", "රැකියා", "business", "shop", "store", "company", "job", "work"],
  journey: ["ගමන", "විදේශ", "පිටරට", "රට යන", "ගුවන්", "journey", "travel", "trip", "abroad", "foreign", "flight", "gamana"],
  planets: ["අපල", "ග්‍රහ", "සෙනසුරු", "ශනි", "රාහු", "කේතු", "apala", "planet", "saturn", "sani", "senasuru"],
  elder: ["අම්මා", "තාත්තා", "ආච්චි", "සීයා", "මව", "පියා", "දෙමාපිය", "දෙමව්පිය", "වැඩිහිටි", "mother", "father", "parent", "grandmother", "grandfather", "grandma", "grandpa", "amma", "thaththa", "achchi", "seeya", "elder"],
};
const INVOKE_WORDS: Record<string, string[]> = {
  triple: ["තෙරුවන්", "තුනුරුවන්", "බුදු", "triple gem", "buddha", "theruwan"],
  bodhi: ["බෝධි", "බෝ ගස", "බෝ හිමි", "මහා බෝ", "bodhi", "bo tree", "bodhi puja"],
  kataragama: ["කතරගම", "කඳ කුමරු", "ස්කන්ද", "kataragama", "skanda", "murugan"],
  vishnu: ["විෂ්ණු", "උපුල්වන්", "vishnu", "wishnu", "upulvan"],
  pattini: ["පත්තිනි", "පත්තිණි", "කන්නගී", "pattini", "paththini"],
  saman: ["සමන්", "සමනළ", "saman"],
  natha: ["නාථ දෙවි", "natha"],
  dadimunda: ["දැඩිමුණ්ඩ", "දේවතා බණ්ඩාර", "dadimunda", "devatha bandara"],
  ganadevi: ["ගණ දෙවි", "ගණදෙවි", "ගණේශ", "ganesh", "gana deviyo", "ganadevi"],
  navagraha: ["නවග්‍රහ", "නව ග්‍රහ", "navagraha"],
  gods: ["සතර වරම්", "දෙවිවරු", "දෙවිවරුන්", "guardian gods", "all gods"],
};

// Loose Sinhala comparison, so Singlish-typed words still match (පට්ටිනි ≈ පත්තිනි, විශ්නු ≈ විෂ්ණු, උපඳින ≈ උපන්දින):
// drop vowel signs, virama, ZWJ and anusvara; fold aspirate / retroflex / sibilant pairs; long vowels to short.
const FOLD: Record<string, string> = { "ට": "ත", "ඨ": "ත", "ථ": "ත", "ඩ": "ද", "ඪ": "ද", "ධ": "ද", "ණ": "න", "ළ": "ල", "ෂ": "ස", "ශ": "ස", "ඛ": "ක", "ඝ": "ග", "ඡ": "ච", "ඣ": "ජ", "ඵ": "ප", "භ": "බ", "ඳ": "නද", "ඬ": "නද", "ඟ": "නග", "ඹ": "මබ", "ආ": "අ", "ඈ": "ඇ", "ඊ": "ඉ", "ඌ": "උ", "ඒ": "එ", "ඕ": "ඔ" };
const skel = (s: string) => [...s.normalize("NFC").replace(/[\u0D82\u0D83\u0DCA\u0DCF-\u0DDF\u0DF2\u0DF3\u200C\u200D\s]/g, "")].map((c) => FOLD[c] ?? c).join("");

/** Read a free-text prompt: which purposes, invocations, nekatha and lagna it mentions. */
export function readPrompt(text: string, stars: string[], signs: string[]) {
  const t = text.toLowerCase().normalize("NFC"), st = skel(t);
  const has = (w: string) => {
    const k = w.toLowerCase().normalize("NFC");
    if (/^[a-z0-9'/ ]+$/.test(k)) return new RegExp(`(^|[^a-z])${k.replace(/[/]/g, "\\/")}([^a-z]|$)`).test(t);
    return t.includes(k) || (skel(k).length >= 3 && st.includes(skel(k)));
  };
  const purposes = Object.keys(PURPOSE_WORDS).filter((k) => PURPOSE_WORDS[k].some(has));
  let invokes = Object.keys(INVOKE_WORDS).filter((k) => INVOKE_WORDS[k].some(has));
  if (invokes.includes("gods") && invokes.length > 1) invokes = invokes.filter((k) => k !== "gods");
  if (invokes.length > 1 && !invokes.includes("triple")) invokes = ["triple", ...invokes];
  return {
    purposes: purposes.includes("birth") && purposes.includes("birthday") ? purposes.filter((k) => k !== "birth") : purposes,
    invokes: invokes.slice(0, 4),
    nekatha: stars.find((s) => s && st.includes(skel(s) + skel("නැකත"))) ?? "",
    lagna: signs.find((s) => s && st.includes(skel(s) + skel("ලග්න"))) ?? "",
  };
}

/** Split typed verses into four-line stanzas (blank line between stanzas; a stanza of more than four lines is split). */
export function parseOwnVerses(text: string): string[][] {
  const out: string[][] = [];
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    for (let k = 0; k < lines.length; k += 4) out.push(lines.slice(k, k + 4));
  }
  return out.slice(0, 8);
}

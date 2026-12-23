import type { ContentItem, LText, SourceRef } from '../types';
import holyWeek from '../../assets/media/audio/molaetsa oa beke e halalelang.ogg';
import easter from '../../assets/media/audio/molaetsa oa qalong ea Paseka.ogg';
import comeHome from '../../assets/media/audio/tloho hae - khutlela ho Molimo.mp3';
import plusC from '../../assets/media/audio/Why Every Antiderivative Needs Plus C.mp3';
import mathsCover from '../../assets/media/academic_math_thumbnail.png';

/**
 * Preview catalogue. Stations, clubs, programmes and stories are invented to give the
 * layout its shape. Only the four audio messages are Motsamai's own recordings.
 * Items marked `placeholder` must be replaced before launch.
 */

const HOUR = 3_600_000;
const now = Date.now();
const L = (en: string, st?: string): LText => ({ en, st });

const S = {
  desk: { type: 'newsroom', id: 'desk', name: 'Motsamai' },
  lekhalo: { type: 'radio-partner', id: 'lekhalo-fm', name: 'Lekhalo FM' },
  mohokare: { type: 'radio-partner', id: 'mohokare-talk', name: 'Mohokare Talk' },
  sekama: { type: 'radio-partner', id: 'sekama-beats', name: 'Sekama Beats' },
  naleli: { type: 'radio-partner', id: 'naleli-gospel', name: 'Naleli Gospel' },
  creator: { type: 'creator', id: 'creators', name: 'Motsamai Creators' },
  school: { type: 'school', id: 'tsa-bana', name: 'Tsa-Bana' },
} satisfies Record<string, SourceRef>;

type Extra = Partial<ContentItem>;

const make = (
  id: string, module: string, kind: ContentItem['kind'], category: string,
  title: LText, summary: LText, hoursAgo: number, source: SourceRef, extra: Extra = {},
): ContentItem => ({
  id, module, kind, category, title, summary, source,
  publishedAt: now - hoursAgo * HOUR,
  rights: { owner: source.name, offline: false },
  status: 'published',
  placeholder: true,
  ...extra,
});

const article = (id: string, module: string, category: string, hoursAgo: number, title: LText, summary: LText, extra?: Extra) =>
  make(id, module, 'article', category, title, summary, hoursAgo, S.desk, extra);

const video = (id: string, category: string, min: number, hoursAgo: number, title: LText, summary: LText, extra?: Extra) =>
  make(id, 'mplayer', 'video', category, title, summary, hoursAgo, S.desk,
    { duration: min * 60, media: { src: '/media/motsamai-ident.webm', type: 'video/webm' }, watermark: { visual: true }, ...extra });

const audio = (id: string, category: string, min: number, hoursAgo: number, source: SourceRef, src: string, title: LText, summary: LText, extra?: Extra) =>
  make(id, 'mamela', 'audio', category, title, summary, hoursAgo, source, { duration: min * 60, media: { src }, ...extra });

const exclusive = (source: SourceRef): Extra => ({
  rights: { owner: source.name, exclusive: true, offline: false },
  watermark: { sound: true, visual: true },
});

const news: ContentItem[] = [
  article('maseru-mornings', 'litaba', 'maseru', 1,
    L('How Maseru wakes up: one hour on Kingsway', 'Maseru e tsoha joang: hora e le ’ngoe Kingsway'),
    L('Taxis, fat cakes and first shifts. A walk through the capital before eight.', 'Litekesi, makoenya le ba eang mosebetsing pele ho hora ea borobeli.'), { featured: 1 }),
  article('water-highlands', 'litaba', 'lesotho', 2,
    L('Where the highland water goes, explained simply', 'Metsi a lihlaba a ea kae? Tlhaloso e bonolo'),
    L('Dams, tunnels and rivers: a plain guide to a very big idea.', 'Matamo, likotopo le linoka: tataiso e hlakileng.'), { featured: 2 }),
  article('read-budget', 'litaba', 'business', 4,
    L('How to read a national budget in ten minutes', 'U ka bala tekanyetso ea naha joang ka metsotso e leshome'),
    L('Five pages matter most. Here is what to look for in each.', 'Maqephe a mahlano ke ona a bohlokoa.'), { featured: 3 }),
  article('radio-to-podcast', 'litaba', 'technology', 6,
    L('Radio taught us to listen. Podcasts let us choose when', 'Seea-le-moea se re rutile ho mamela. Podcast e re fa nako'),
    L('Why the studio next door may be your next favourite show.', 'Lebaka leo setudio se haufi e ka bang lenaneo la hau le latelang.')),
  article('clinic-questions', 'litaba', 'health', 8,
    L('Seven questions worth asking at the clinic', 'Lipotso tse supileng tseo u ka li botsang tleliniking'),
    L('Small questions that help you leave with a clear plan.', 'Lipotso tse nyane tse u thusang ho tloha u hlakiloe.')),
  article('region-borders', 'litaba', 'africa', 10,
    L('A country inside a country: what the border means day to day', 'Naha ka hare ho naha: moeli o bolelang letsatsi le letsatsi'),
    L('Work, school and Sunday lunch, on both sides of the Mohokare.', 'Mosebetsi, sekolo le lijo tsa Sontaha mahlakoreng a mabeli a Mohokare.')),
  article('verify-photo', 'litaba', 'technology', 13,
    L('Before you forward it: three ways to check a photo', 'Pele u e fetisa: litsela tse tharo tsa ho hlahloba foto'),
    L('A short habit that slows a rumour down.', 'Tloaelo e khuts’oane e emisang menyenyetsi.')),
  article('world-mountains', 'litaba', 'world', 20,
    L('Mountain nations and what they share', 'Linaha tsa lithaba le seo li ts’oanang ka sona'),
    L('Thin air, steep roads and strong wool, from the Maluti to the Andes.', 'Moea o mosesane, litsela tse moepa le boea bo tiileng.')),
];

const features: ContentItem[] = [
  article('fixture-guide', 'lipapali', 'football', 3, L('What makes a Saturday derby feel like a holiday', 'Ke eng e etsang derby ea Moqebelo mokete'), L('Colours, songs and a very long afternoon.', '’Mala, lipina le mots’eare o molelele.'), { featured: 1 }),
  article('altitude-running', 'lipapali', 'athletics', 9, L('Why altitude makes strong runners', 'Lebaka leo bophahamo bo hahang limathi'), L('Training high changes how the body carries oxygen.', 'Boikoetliso holimo bo fetola tsela eo ’mele o jarang oksijene ka eona.')),
  article('horse-racing', 'lipapali', 'horse-racing', 15, L('Race day in the highlands: the horses, the riders, the noise', 'Letsatsi la mojaho lihlabeng: lipere, bapalami, lerata'), L('A first-timer’s guide to a mountain race meeting.', 'Tataiso ea ea qalang mojahong oa lithabeng.')),
  article('netball-school', 'lipapali', 'netball', 26, L('The school netball court that never empties', 'Lebala la netball le sa feleng batho'), L('One hoop, forty players, no complaints.', 'Hoop e le ’ngoe, libapali tse mashome a mane.')),
  article('litema-walls', 'setso', 'art', 5, L('Litema: the patterns that turn a wall into a field', 'Litema: lipaterone tse fetolang lebota masimo'), L('Combed by hand and washed away by rain, then made again.', 'Li ngoloa ka letsoho, li hlatsuoa ke pula, li etsoe hape.'), { featured: 1 }),
  article('blanket-story', 'setso', 'heritage', 12, L('A blanket for every season of a life', 'Kobo bakeng sa nako e ’ngoe le e ’ngoe ea bophelo'), L('Weddings, first steps, long rides: what the kobo carries.', 'Manyalo, mehato ea pele, maeto a malelele.')),
  article('famo-ear', 'setso', 'music', 18, L('How to listen to an accordion', 'U ka mamela koriana joang'), L('Rhythm first, then breath, then the story on top.', 'Morethetho pele, ebe phefumoloho, ebe pale.')),
  article('lithoko-today', 'setso', 'words', 30, L('Praise poetry meets the voice note', 'Lithoko li kopana le molaetsa oa lentsoe'), L('An old form finds a very small stage.', 'Mokhoa oa khale o fumana sethala se secha.')),
  article('sani-road', 'maeto', 'roads', 7, L('The slow road is the point: a day of mountain passes', 'Tsela e butle ke eona: letsatsi la mekhalo'), L('What to pack, when to turn back and where to stop for tea.', 'Seo u ka se nkang, nako ea ho khutla le moo u ka noang tee.'), { featured: 1 }),
  article('thaba-bosiu', 'maeto', 'places', 16, L('An afternoon at Thaba-Bosiu', 'Thapama Thaba-Bosiu'), L('A flat-topped mountain with a long memory.', 'Thaba e nang le mohopolo o molelele.')),
  article('pony-trek', 'maeto', 'outdoors', 28, L('First time on a Basotho pony? Start here', 'Ke lekhetlo la pele u palama pere ea Mosotho? Qala mona'), L('Trust the horse. It knows the path better than you.', 'Ts’epa pere. E tseba tsela ho u feta.')),
  article('maletsunyane', 'maeto', 'places', 40, L('Standing at the edge of Maletsunyane', 'Ho ema lekhalong la Maletsunyane'), L('The sound arrives before the view.', 'Lerata le fihla pele u bona.')),
  article('spiral-aloe', 'tlhaho', 'plants', 11, L('The aloe that counts in spirals', 'Lekhala le balang ka likoele'), L('Lekhala la kharetsa grows in a pattern you can follow with a finger.', 'Lekhala la kharetsa le hola ka mokhoa oo u ka o latelang ka monoana.'), { featured: 1 }),
  article('vulture-skies', 'tlhaho', 'animals', 22, L('Bearded vultures and the art of patience', 'Ntsu-kobokobo le boiteko ba mamello'), L('How a bird that drops bones helps a mountain stay clean.', 'Nonyana e lahlang masapo e hloekisa thaba.')),
  article('wetlands', 'tlhaho', 'climate', 34, L('Mekhoabo: the sponges at the top of the country', 'Mekhoabo: lisponse tse holimo naheng'), L('Small wet fields that keep big rivers alive.', 'Libaka tse mongobo tse phelisang linoka.')),
  article('first-stall', 'khoebo', 'small-business', 6, L('From one stall to three: the sums that matter', 'Ho tloha setaleng se le seng ho tse tharo: lipalo tsa bohlokoa'), L('Stock, change and the habit of writing it down.', 'Thepa, chenchi le tloaelo ea ho ngola.'), { featured: 1 }),
  article('mobile-money', 'khoebo', 'money', 17, L('Mobile money: keep it quick, keep it safe', 'Chelete ea mohala: e potlakile, e bolokehile'), L('Four checks before you press send.', 'Lintho tse ’ne tseo u ka li hlahlobang pele u romela.')),
  article('wool-value', 'khoebo', 'farming', 29, L('Following a kilo of wool', 'Ho latela kilo ea boea'), L('From the shearing shed to the shop window.', 'Ho tloha moo ho kutoang teng ho ea lebenkeleng.')),
  article('winter-chest', 'bophelo', 'body', 9, L('Keeping warm and breathing well in a closed house', 'Ho futhumala le ho hema hantle ka tlung e koetsoeng'), L('Fires and heaters need fresh air. Open a window a little.', 'Mollo le liheater li hloka moea. Bula fensetere hanyane.'), { featured: 1 }),
  article('talk-it-out', 'bophelo', 'mind', 19, L('How to start a hard conversation with a friend', 'U ka qala joang moqoqo o boima le motsoalle'), L('Sit side by side, ask once, then wait.', 'Lulang mmoho, botsa hang, u eme.')),
  article('walk-more', 'bophelo', 'movement', 31, L('Motsamai means the one who walks', 'Motsamai: motho ea tsamaeang'), L('What twenty minutes on foot can do for a day.', 'Seo metsotso e mashome a mabeli ka maoto e ka se etsang.')),
  article('solar-room', 'boqapi', 'energy', 14, L('One panel, one battery, one bright room', 'Panele e le ’ngoe, beteri e le ’ngoe, kamore e khanyang'), L('The simplest useful solar set-up, drawn on one page.', 'Solar e bonolo ka ho fetisisa, leqepheng le le leng.'), { featured: 1 }),
  article('sesotho-keyboard', 'boqapi', 'language', 23, L('Teaching machines to spell Sesotho properly', 'Ho ruta mechini ho ngola Sesotho hantle'), L('Two spellings, one language and a lot of patience.', 'Mongolo o habeli, puo e le ’ngoe.')),
  article('phone-studio', 'boqapi', 'creators', 33, L('Your phone is a studio: record clean sound at home', 'Mohala oa hau ke setudio: rekota lentsoe le hloekileng'), L('A blanket, a cupboard and three simple settings.', 'Kobo, khaboto le litlhophiso tse tharo.')),
];

const tv: ContentItem[] = [
  video('mountain-kingdom', 'documentary', 48, 5, L('Above the Clouds', 'Ka Holim’a Maru'), L('A year with the people who live and work above three thousand metres.', 'Selemo le batho ba phelang holim’a limithara tse likete tse tharo.'), { featured: 1, series: 'Above the Clouds', episode: 1 }),
  video('mountain-kingdom-2', 'documentary', 46, 29, L('Above the Clouds: Snow Road', 'Ka Holim’a Maru: Tsela ea Lehloa'), L('The team that keeps a pass open through winter.', 'Sehlopha se bulang tsela mariha.'), { series: 'Above the Clouds', episode: 2 }),
  video('mountain-kingdom-3', 'documentary', 47, 53, L('Above the Clouds: The Wool Season', 'Ka Holim’a Maru: Nako ea Boea'), L('Shearing begins, and every hand is needed.', 'Ho kuta hoa qala.'), { series: 'Above the Clouds', episode: 3 }),
  video('kingsway-nights', 'drama', 27, 8, L('Kingsway Nights', 'Masiu a Kingsway'), L('Four friends, one taxi and a secret that will not stay in the boot.', 'Metsoalle e mene, tekesi e le ’ngoe le lekunutu.'), { featured: 2, series: 'Kingsway Nights', episode: 1, guidance: L('Some strong language', 'Puo e boima'), geo: { allow: ['LS', 'ZA'] }, ...exclusive(S.creator), source: S.creator }),
  video('kingsway-nights-2', 'drama', 26, 32, L('Kingsway Nights: Wrong Turn', 'Masiu a Kingsway: Tsela e Fosahetseng'), L('Thabiso takes a short cut. It is not short.', 'Thabiso o nka tsela e khuts’oane. Ha e khuts’oane.'), { series: 'Kingsway Nights', episode: 2, guidance: L('Some strong language', 'Puo e boima'), geo: { allow: ['LS', 'ZA'] }, ...exclusive(S.creator), source: S.creator }),
  video('auntie-wifi', 'comedy', 22, 12, L('Auntie Has the Wi-Fi Password', '’M’angoane o na le Password'), L('One router. Eleven cousins. No mercy.', 'Router e le ’ngoe. Bo-motsoala ba leshome le motso o mong.'), { featured: 3, source: S.creator }),
  video('stage-maseru', 'music', 58, 18, L('Live from the Courtyard', 'E Phelang Lebaleng'), L('New voices, one microphone and a very patient sound engineer.', 'Mantsoe a macha, maekrofono e le ’ngoe.'), { source: S.sekama, ...exclusive(S.sekama) }),
  video('pot-and-fire', 'food', 24, 21, L('Pot and Fire', 'Pitsa le Mollo'), L('Cooking outside, slowly, with whoever turns up.', 'Ho pheha ka ntle, butle, le ea fihlang.')),
  video('saturday-touchline', 'sport', 40, 14, L('The Touchline', 'Mola oa Lebala'), L('Goals, near misses and honest opinions.', 'Lintlha, tse fositsoeng le maikutlo a nnete.'), { geo: { allow: ['LS'] } }),
  video('little-herder', 'children', 11, 25, L('Thabo and the Lost Lamb', 'Thabo le Konyana e Lahlehileng'), L('A small herder, a big hill and a very loud bell.', 'Molisana e monyane, leralla le leholo le tšepe e lerata.'), { featured: 4 }),
  video('khotla', 'factual', 50, 16, L('Khotla: The Discussion', 'Khotla'), L('One question a week, argued properly.', 'Potso e le ’ngoe ka beke.'), { geo: { allow: ['LS'] } }),
  video('river-people', 'documentary', 44, 60, L('River People', 'Batho ba Noka'), L('Along the Senqu from its first trickle to the border.', 'Ho latela Senqu ho tloha mohloling ho isa moeling.')),
  video('market-short', 'shorts', 2, 3, L('Sixty seconds at the market', 'Metsotsoana e 60 ’marakeng'), L('No voice-over. Just the sound.', 'Ha ho puo. Ke lerata feela.')),
  video('hat-short', 'shorts', 1, 7, L('How a mokorotlo begins', 'Mokorotlo o qala joang'), L('The first ten knots.', 'Mafito a pele a leshome.')),
  video('snow-short', 'shorts', 1, 10, L('First snow, first scream', 'Lehloa la pele, mokhosi oa pele'), L('Somebody’s cousin was not ready.', 'Motsoala oa motho e mong o ne a sa itokisetsa.')),
];

const channels: ContentItem[] = [
  ['motsamai-one', 'Motsamai One', 'Drama, factual and the big conversations', 'Tšoantšiso, linnete le meqoqo e meholo'],
  ['motsamai-lapa', 'Motsamai Lapa', 'Family, food and faith', 'Lelapa, lijo le tumelo'],
  ['motsamai-lebala', 'Motsamai Lebala', 'Sport, all weekend', 'Lipapali, mafelo-beke kaofela'],
  ['motsamai-bana', 'Motsamai Bana', 'For children, morning to bedtime', 'Bakeng sa bana'],
].map(([id, name, en, st], i) =>
  make(id, 'mplayer', 'live-tv', 'live', L(name), L(en, st), i, S.desk, {
    media: { src: '/media/motsamai-ident.webm', type: 'video/webm' }, watermark: { visual: true },
    ...(id === 'motsamai-lebala' ? { geo: { allow: ['LS'] } } : {}),
  }));

const stations: ContentItem[] = ([
  [S.mohokare, 'News and conversation', 'Litaba le meqoqo', holyWeek],
  [S.sekama, 'Famo, hip hop and amapiano', 'Famo, hip hop le amapiano', easter],
  [S.naleli, 'Gospel and reflection', 'Kosepele le boinahano', comeHome],
  [S.lekhalo, 'The sound of the highlands', 'Lentsoe la lihlaba', holyWeek],
] as Array<[SourceRef, string, string, string]>).map(([src, en, st, media], i) =>
  make(src.id, 'mamela', 'live-radio', 'live', L(src.name), L(en, st), i, src, { media: { src: media }, geo: i === 1 ? { allow: ['LS', 'ZA'] } : undefined }));

const own: Extra = { placeholder: false, rights: { owner: 'Motsamai', offline: true }, language: 'st' };
const sounds: ContentItem[] = [
  audio('podcast-1', 'faith', 5, 48, S.desk, holyWeek, L('Molaetsa oa Beke e Halalelang'), L('A message for Holy Week.', 'Molaetsa oa Beke e Halalelang.'), { ...own, series: 'Melaetsa', episode: 1 }),
  audio('podcast-2', 'faith', 5, 72, S.desk, easter, L('Molaetsa oa Qalong ea Paseka'), L('A message for the start of Easter.', 'Molaetsa oa qalong ea Paseka.'), { ...own, series: 'Melaetsa', episode: 2 }),
  audio('podcast-3', 'faith', 20, 96, S.desk, comeHome, L('Tloho Hae: Khutlela ho Molimo'), L('Come home: a longer reflection on returning.', 'Boinahano bo bolelele ka ho khutla.'), { ...own, series: 'Melaetsa', episode: 3 }),
  audio('podcast-4', 'learning', 5, 36, S.school, plusC, L('Why Every Antiderivative Needs Plus C'), L('Calculus, spoken plainly.', 'Lipalo ka puo e bonolo.'), { ...own, language: 'en', series: 'Maths Out Loud', episode: 1, image: mathsCover }),
  audio('late-desk', 'talk', 42, 4, S.mohokare, holyWeek, L('The Late Desk: Who Fixes the Road?', 'Tafole ea Bosiu: Ke Mang ea Lokisang Tsela?'), L('A special edition recorded after the live show ended.', 'Khatiso e khethehileng e rekotiloeng ka mor’a lenaneo.'), { featured: 1, series: 'The Late Desk', episode: 12, ...exclusive(S.mohokare) }),
  audio('accordion-hour', 'music', 55, 9, S.sekama, easter, L('The Accordion Hour, Uncut', 'Hora ea Koriana, e Felletseng'), L('The studio session listeners asked to hear in full.', 'Seboka sa setudio seo bamameli ba se kopileng.'), { featured: 2, series: 'The Accordion Hour', episode: 4, ...exclusive(S.sekama), geo: { allow: ['LS', 'ZA'] } }),
  audio('dawn-songs', 'faith', 30, 20, S.naleli, comeHome, L('Songs Before Dawn', 'Lipina Pele ho Mafube'), L('Quiet singing for the first hour of the day.', 'Lipina tse khutsitseng bakeng sa hora ea pele.'), { series: 'Songs Before Dawn', episode: 7, ...exclusive(S.naleli) }),
  audio('highland-stories', 'stories', 26, 28, S.lekhalo, holyWeek, L('Litšomo by the Fire', 'Litšomo Pel’a Mollo'), L('Folk tales told the way grandmothers tell them.', 'Litšomo ka tsela ea bo-nkhono.'), { featured: 3, series: 'Litšomo by the Fire', episode: 3, ...exclusive(S.lekhalo) }),
  audio('side-hustle', 'business', 33, 15, S.creator, easter, L('Side Hustle Maseru: Pricing Without Fear', 'Khoebo ea ka Thoko: Ho Beha Theko ntle le Tšabo'), L('How to name a number and then stay quiet.', 'U ka bolela theko joang, ebe u khutsa.'), { series: 'Side Hustle Maseru', episode: 9 }),
  audio('student-room', 'talk', 38, 40, S.creator, comeHome, L('The Student Room: First Year, First Rent', 'Kamore ea Seithuti: Selemo sa Pele'), L('Three students compare the budget they planned with the one they lived.', 'Liithuti tse tharo li bapisa litekanyetso.'), { series: 'The Student Room', episode: 2 }),
];

const recipe = (id: string, category: string, title: LText, summary: LText, hoursAgo: number, extra?: Extra) =>
  make(id, 'lijo', 'recipe', category, title, summary, hoursAgo, S.desk, { placeholder: false, ...extra });

const food: ContentItem[] = [
  recipe('papa-moroho', 'everyday', L('Papa and moroho', 'Papa le moroho'), L('Stiff maize meal with soft, peppery greens.', 'Papa e tiileng le moroho o bonolo.'), 10, { featured: 1 }),
  recipe('makoenya', 'baking', L('Makoenya', 'Makoenya'), L('Golden fried dough for cold mornings.', 'Bakeng sa hoseng ho batang.'), 24),
  recipe('likhobe', 'everyday', L('Likhobe', 'Likhobe'), L('Slow-cooked whole grain and beans.', 'Lithollo le linaoa tse phehiloeng butle.'), 36),
  recipe('motoho', 'drinks', L('Motoho', 'Motoho'), L('Soft, sour sorghum porridge. Start it the day before.', 'Qala letsatsi le le leng pele.'), 50),
  recipe('steamed-bread', 'baking', L('Leqebekoane', 'Leqebekoane'), L('Steamed bread, made for sharing.', 'Bohobe bo phehiloeng ka mouoane.'), 62),
];

const lesson = (id: string, subject: string, level: string, title: LText, summary: LText, hoursAgo: number, extra?: Extra) =>
  make(id, 'tsa-bana', 'lesson', subject, title, summary, hoursAgo, S.school, { tags: [level], placeholder: false, ...extra });

const lessons: ContentItem[] = [
  lesson('fractions', 'maths', 'primary', L('Fractions with a loaf of bread', 'Likaroloana ka bohobe'), L('Cut, share and compare.', 'Seha, arola, bapisa.'), 5, { featured: 1 }),
  lesson('water-cycle', 'science', 'primary', L('Where does rain come from?', 'Pula e tsoa kae?'), L('Follow one drop from river to cloud and back.', 'Latela lerotholi le le leng.'), 12, { featured: 2 }),
  lesson('noun-classes', 'sesotho', 'primary', L('One person, many people: mo- and ba-', 'Motho, batho: mo- le ba-'), L('How Sesotho nouns change from one to many.', 'Mabitso a fetoha joang.'), 18),
  lesson('districts', 'social', 'primary', L('The ten districts of Lesotho', 'Litereke tse leshome tsa Lesotho'), L('Learn their names and where they sit.', 'Ithute mabitso a tsona.'), 27),
  lesson('linear', 'maths', 'junior', L('Straight-line graphs', 'Likerafo tsa mola o otlolohileng'), L('What m and c really tell you.', 'Seo m le c li se bolelang.'), 33),
  lesson('photosynthesis', 'science', 'junior', L('How a leaf makes food', 'Lekhasi le iketsetsa lijo joang'), L('Light in, sugar out.', 'Leseli le kena, tsoekere e tsoa.'), 44),
  lesson('essay', 'english', 'senior', L('Build an essay that holds together', 'Haha moqoqo o tiileng'), L('One idea per paragraph, and a reason to read the next.', 'Mohopolo o le mong serapeng.'), 52),
  lesson('derivatives', 'maths', 'senior', L('Differentiation: the slope at one point', 'Differentiation: moepa ntlheng e le ’ngoe'), L('From average speed to speed right now.', 'Ho tloha lebelong la karolelano ho ea ho la hona joale.'), 66),
];

export const seed: ContentItem[] = [...news, ...features, ...tv, ...channels, ...stations, ...sounds, ...food, ...lessons];

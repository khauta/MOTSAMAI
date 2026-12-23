import { localizationService } from '../../services/localization.service';

/** Sesotho for the Studio, keyed by the English text used in its views. */
const ST: Record<string, string> = {
  // Workflow
  Draft: 'Moralo', 'In review': 'E ntse e hlahlojoa', Published: 'E phatlalalitsoe', Archived: 'E bolokiloe polokelong', All: 'Tsohle',
  'Send for review': 'Romela tlhahlobong', Publish: 'Phatlalatsa', 'Return to draft': 'Khutlisetsa moralong', 'Take down': 'Tlosa', 'Publish again': 'Phatlalatsa hape',
  // Overview
  'Viewing as': 'U sheba joalo ka', 'Sign-in comes with the backend; until then anyone can switch roles here.': 'Ho kena ka akhaonto ho tla tla le seva; ho fihlela ka nako eo, mang kapa mang a ka fetola mosebetsi mona.',
  'Waiting for someone': 'Tse emetseng motho', 'Open Library': 'Bula polokelo', 'Nothing is waiting': 'Ha ho letho le emetseng',
  'New uploads appear here as drafts, then move through review.': 'Tse ncha li hlaha mona e le meralo, ebe lia hlahlojoa.', 'Upload something': 'Kenya ho hong',
  'published items are preview placeholders. Replace them before launch.': 'tse phatlalalitsoeng ke mehlala feela. Li nkele sebaka pele ho thakholo.',
  // Library
  'Find by title or maker': 'Batla ka sehlooho kapa moetsi', 'Find content': 'Batla litaba', Status: 'Boemo', items: 'lintho', 'Show more': 'Bontša tse ling',
  'Nothing matches': 'Ha ho se tšoanang', 'Try another status or a shorter word.': 'Leka boemo bo bong kapa lentsoe le lekhuts’oane.',
  Exclusive: 'Mona feela', Fingerprinted: 'E na le khatiso ea menoana', Edit: 'Fetola', View: 'Sheba', Delete: 'Hlakola', Remove: 'Tlosa',
  'and its media? This cannot be undone.': 'le faele ea eona? Sena se ke ke sa khutlisoa.', Deleted: 'E hlakotsoe', 'That item could not be deleted.': 'Ha ea khona ho hlakoloa.',
  'That change could not be saved on this device.': 'Phetoho eo ha ea bolokeha sesebelisoeng sena.', 'Changes saved': 'Liphetoho li bolokiloe',
  'The end date must come after the start date.': 'Letsatsi la ho qeta le tlameha ho tla ka mor’a la ho qala.',
  // Editing
  'Title in English': 'Sehlooho ka Senyesemane', 'Title in Sesotho': 'Sehlooho ka Sesotho', 'Summary in English': 'Kakaretso ka Senyesemane', 'Summary in Sesotho': 'Kakaretso ka Sesotho',
  'Available from': 'E fumaneha ho tloha', 'Available until': 'E fumaneha ho fihlela', 'Only allow these places': 'Lumella libaka tsena feela', 'Block these places': 'Thibela libaka tsena',
  'Only on Motsamai': 'Ho Motsamai feela', 'Rights and regions are set by a rights manager.': 'Litokelo le libaka li beoa ke molaoli oa litokelo.', 'Save changes': 'Boloka liphetoho', Cancel: 'Tlohela', 'All of Lesotho': 'Lesotho lohle',
  // Partners
  'Stations license special editions and recorded shows to Motsamai. Each delivery is fingerprinted, labelled and limited to the places in the agreement.': 'Liteishene li fa Motsamai tumello ea likhatiso tse khethehileng. Khatiso ka ’ngoe e fuoa khatiso ea menoana le letšoao, ’me e lekanyetsoa libakeng tse tumellanoeng.',
  delivered: 'tse tlisitsoeng', exclusive: 'tsa mona feela', 'Sample agreement': 'Tumellano ea mohlala', 'How a show arrives': 'Kamoo lenaneo le fihlang kateng',
  Agree: 'Lumellanang', 'Record who owns the show, how long Motsamai may carry it, and where.': 'Ngolang hore na lenaneo ke la mang, Motsamai e ka le bapala nako e kae, le hokae.',
  Deliver: 'Tlisang', 'The station uploads here, or drops files into its shared Google Drive folder.': 'Seteishene se kenya lifaele mona, kapa foldareng ea sona ea Google Drive.',
  Protect: 'Sireletsang', 'Motsamai fingerprints the original and mixes in the whistle and marks.': 'Motsamai e nka khatiso ea menoana ea ea pele, ebe e kenya mololi le matšoao.',
  Curate: 'Hlophisang', 'An editor writes the page, chooses its place and publishes.': 'Mohlophisi o ngola leqephe, o khetha sebaka sa lona, ebe oa phatlalatsa.',
  // People
  People: 'Batho', 'Role for': 'Mosebetsi oa', Name: 'Lebitso', Role: 'Mosebetsi', 'Add person': 'Kenya motho', 'Only an administrator can change this list.': 'Ke motsamaisi feela ea ka fetolang lethathamo lena.',
  'What each role can do': 'Seo mosebetsi ka mong o ka se etsang', Permission: 'Tumello', Yes: 'E', No: 'Che',
  Creator: 'Moetsi', 'Radio partner': 'Seteishene', Editor: 'Mohlophisi', 'Rights manager': 'Molaoli oa litokelo', Administrator: 'Motsamaisi',
  'Uploads their own work from any device': 'O kenya mosebetsi oa hae ho tsoa sesebelisoeng sefe kapa sefe', 'Delivers licensed shows and special editions': 'O tlisa mananeo a lumelletsoeng le likhatiso tse khethehileng',
  'Curates, publishes and archives': 'Oa hlophisa, oa phatlalatsa, oa boloka', 'Controls where and when content is available': 'O laola hore na litaba li fumaneha hokae le neng', 'Runs the platform': 'O tsamaisa sethala',
  'Upload media': 'Kenya lifaele', 'Edit details': 'Fetola lintlha', 'Publish and archive': 'Phatlalatsa le ho boloka', 'Set rights and regions': 'Beha litokelo le libaka',
  'Manage radio partners': 'Laola liteishene', 'Manage people and roles': 'Laola batho le mesebetsi', 'Manage storage': 'Laola polokelo',
  'Sample administrator': 'Motsamaisi oa mohlala', 'Sample editor': 'Mohlophisi oa mohlala', 'Sample station desk': 'Seteishene sa mohlala', 'Sample creator': 'Moetsi oa mohlala',
  'Whole platform': 'Sethala sohle', 'Own uploads': 'Tseo a li kentseng', 'News, Sport': 'Litaba, Lipapali',
  // Storage
  'Every place media can live sits behind the same small interface, so changing storage never changes the app.': 'Libaka tsohle tsa polokelo li sebelisoa ka mokhoa o le mong, kahoo ho fetola polokelo ha ho fetole sesebelisoa.',
  'Not connected': 'Ha e so hokeloe', 'not connected': 'ha e so hokeloe', Ready: 'E lokile', 'The connection plan is in docs/PLATFORM_PLAN.md.': 'Moralo oa khokelo o ho docs/PLATFORM_PLAN.md.',
  'This device': 'Sesebelisoa sena', 'Stored in this browser only. Good for drafts and for trying the Studio.': 'E bolokoa sebatling sena feela. E loketse meralo le ho leka Studio.',
  'This browser has no local storage': 'Sebatli sena ha se na polokelo', 'Heavy originals and shared folders in Google Workspace, through the gateway.': 'Lifaele tse kholo le lifoldara tse arolelanoang ho Google Workspace, ka gateway.',
  'Motsamai stream server': 'Seva ea phallo ea Motsamai', 'A light Node server with a streaming front, close to Maseru.': 'Seva e bobebe ea Node e fallisang, haufi le Maseru.',
  'Set VITE_GATEWAY_URL once the media gateway is running': 'Beha VITE_GATEWAY_URL ha gateway e se e sebetsa',
  // Upload
  'Your role cannot upload': 'Mosebetsi oa hau ha o lumelle ho kenya lifaele', 'Ask an administrator for the Creator or Editor role.': 'Kopa motsamaisi mosebetsi oa Moetsi kapa Mohlophisi.',
  'Bring in audio or video': 'Tlisa molumo kapa video', 'Drop files here, choose them, or record straight from your phone.': 'Lihela lifaele mona, li khethe, kapa u hatise ka mohala oa hau.',
  'Choose files': 'Khetha lifaele', 'Record video': 'Hatisa video', 'Record sound': 'Hatisa molumo', 'is not audio or video': 'ha se molumo kapa video',
  Category: 'Mokhahlelo', 'Made by': 'E entsoe ke', 'What is it about?': 'E bua ka eng?', 'Where can people play it?': 'Batho ba ka e bapala hokae?',
  Everywhere: 'Hohle', 'Lesotho only': 'Lesotho feela', 'Chosen places': 'Libaka tse khethiloeng', 'A rights manager sets this for your role.': 'Molaoli oa litokelo o u behela sena.',
  'Rights and labels': 'Litokelo le matšoao', 'Open with the Motsamai whistle': 'Qala ka mololi oa Motsamai', 'Show the on-screen mark': 'Bontša letšoao skrineng', 'Allow downloads': 'Lumella ho jarolloa', 'Store it in': 'E boloke ho',
  'Taking a fingerprint': 'Ho nkuoa khatiso ea menoana', Sending: 'Ho ntse ho romeloa', Pause: 'Emisa', 'Draft saved': 'Moralo o bolokiloe', Fingerprint: 'Khatiso ea menoana', Upload: 'Kenya', Continue: 'Tsoela pele', 'Try again': 'Leka hape',
  'Add a title first.': 'Kenya sehlooho pele.', 'Choose at least one place, or make it available everywhere.': 'Khetha bonyane sebaka se le seng, kapa u e lumelle hohle.',
  'Saved as a draft in the Library': 'E bolokiloe e le moralo polokelong', 'This device is out of space. Free some, or choose another place to store it.': 'Sesebelisoa sena se tletse. Hlakola tse ling kapa u khethe sebaka se seng.',
  'The upload stopped. Your details are kept; try again.': 'Ho kenya ho emisitse. Lintlha tsa hau li bolokiloe; leka hape.',
};

/** Studio text in the current language. Unknown text, such as a person's name, passes through. */
export const s = (en: string): string => (localizationService.getLanguage() === 'st' && ST[en]) || en;

import type { LText } from './types';

/** Basotho proverbs, one a day. Wording needs a native reader's check before launch. */
export const MAELE: Array<{ st: string; means: LText }> = [
  { st: 'Ho tsamaea ke ho bona.', means: { en: 'To travel is to see. Go, and the world teaches you.', st: 'Ha u tsamaea, u ithuta tseo u neng u sa li tsebe.' } },
  { st: 'Motho ke motho ka batho.', means: { en: 'A person is a person through other people.', st: 'Re phela ka ho tšehetsana.' } },
  { st: 'Kopano ke matla.', means: { en: 'Unity is strength.', st: 'Ha re kopane, re ka etsa ho hoholo.' } },
  { st: 'Bohlale ha bo ahe ntlong e le ’ngoe.', means: { en: 'Wisdom does not live in one house. Ask around.', st: 'Botsa ba bang; ha ho ea tsebang tsohle.' } },
  { st: 'Moketa ho tsosoa o itekang.', means: { en: 'The thin cow that tries to stand is the one that gets helped up.', st: 'Qala u iteke, ’me ba bang ba tla u thusa.' } },
  { st: 'Tieho e tsoala tahleho.', means: { en: 'Delay gives birth to loss.', st: 'Etsa kajeno seo u ka se etsang.' } },
  { st: 'Ntja-peli ha e hloloe ke sebata.', means: { en: 'Two dogs together are not beaten by a wild beast.', st: 'Ba babeli ba hlola bothata boo a le mong a ke keng a bo hlola.' } },
  { st: '’Mangoana o tšoara thipa ka bohaleng.', means: { en: 'A mother holds the knife by its blade to protect her child.', st: '’M’e o itela bakeng sa ngoana oa hae.' } },
  { st: 'Ngoana ea sa lleng o shoela tharing.', means: { en: 'The child who does not cry goes unnoticed on its mother’s back. Speak up.', st: 'Bua ha u hloka thuso.' } },
  { st: 'Morena ke morena ka sechaba.', means: { en: 'A chief is a chief through the people.', st: 'Boetapele bo tsoa bathong.' } },
  { st: 'Sejo-senyane ha se fete molomo.', means: { en: 'Food is never too little to share.', st: 'Leha e le nyane, re ka e arolelana.' } },
  { st: 'Lefura la ngoana ke ho rongoa.', means: { en: 'A child grows by being sent on errands.', st: 'Ngoana o hola ka ho sebetsa le ho thusa.' } },
];

export interface Riddle { ask: LText; options: LText[]; answer: number }

/** Lilotho: riddles in the old call-and-answer style, some traditional and some new. */
export const LILOTHO: Riddle[] = [
  { ask: { en: 'Two sleeping mats, exactly the same size.', st: 'Phate li ea lekana.' }, options: [{ en: 'Sky and earth', st: 'Leholimo le lefatše' }, { en: 'Two hands', st: 'Matsoho a mabeli' }, { en: 'Day and night', st: 'Bosiu le mots’eare' }], answer: 0 },
  { ask: { en: 'Squeeze me and I sing. The herders know me well.', st: 'Mpetetse, ke tla bina. Balisana baa ntseba.' }, options: [{ en: 'A whistle', st: 'Phala' }, { en: 'The accordion', st: 'Koriana' }, { en: 'A goat', st: 'Poli' }], answer: 1 },
  { ask: { en: 'A white house with no door.', st: 'Ntlo e tšoeu e se nang monyako.' }, options: [{ en: 'A cloud', st: 'Leru' }, { en: 'A snowy peak', st: 'Thaba e nang le lehloa' }, { en: 'An egg', st: 'Lehe' }], answer: 2 },
  { ask: { en: 'It wears a hat of grass and never goes out.', st: 'E roetse katiba ea joang empa ha e tsoe.' }, options: [{ en: 'A round hut', st: 'Mokhoro' }, { en: 'A scarecrow', st: 'Setšosa-linonyana' }, { en: 'A chief', st: 'Morena' }], answer: 0 },
  { ask: { en: 'It runs all day and never gets tired.', st: 'E matha letsatsi lohle empa ha e khathale.' }, options: [{ en: 'A pony', st: 'Pere' }, { en: 'The river', st: 'Noka' }, { en: 'The wind', st: 'Moea' }], answer: 1 },
  { ask: { en: 'It walks with you by day and leaves you in the dark.', st: 'E tsamaea le uena mots’eare, e u sie lefifing.' }, options: [{ en: 'Your dog', st: 'Ntja ea hau' }, { en: 'Your blanket', st: 'Kobo ea hau' }, { en: 'Your shadow', st: 'Moriti oa hau' }], answer: 2 },
  { ask: { en: 'It has teeth, but it never eats.', st: 'E na le meno empa ha e je.' }, options: [{ en: 'A comb', st: 'Kama' }, { en: 'A tortoise', st: 'Khofu' }, { en: 'A pot', st: 'Pitsa' }], answer: 0 },
];

/** Whole days in Maseru, which is always two hours ahead of UTC. */
export const today = () => Math.floor((Date.now() + 7_200_000) / 86_400_000);

import type { LText } from '../../platform/types';

export interface Question { ask: LText; options: string[]; answer: number; why: LText }
export interface Lesson { steps: LText[]; quiz: Question[] }
const L = (en: string, st?: string): LText => ({ en, st });

/** Original teaching text. A teacher should review it against the current syllabus before launch. */
export const LESSONS: Record<string, Lesson> = {
  fractions: {
    steps: [L('Cut a loaf into 4 equal pieces. Each piece is one quarter, written 1/4.', 'Seha bohobe likoto tse 4 tse lekanang. Seng le seng ke 1/4.'), L('The bottom number says how many equal pieces there are. The top number says how many you have.', 'Nomoro e tlase e bolela palo ea likoto. E holimo e bolela tseo u nang le tsona.'), L('Two quarters make one half: 2/4 is the same amount of bread as 1/2.', 'Likotara tse peli li etsa halofo: 2/4 e lekana le 1/2.')],
    quiz: [
      { ask: L('A loaf has 8 equal slices. You eat 2. What fraction did you eat?', 'Bohobe bo na le lilae tse 8. U ja tse 2. U jele karolo efe?'), options: ['1/2', '1/4', '1/8'], answer: 1, why: L('2/8 becomes 1/4 when you divide both numbers by 2.', '2/8 e fetoha 1/4 ha u arola ka 2.') },
      { ask: L('Which is bigger?', 'Ke efe e kholo?'), options: ['1/3', '1/5'], answer: 0, why: L('Fewer pieces means each piece is larger.', 'Ha likoto li fokola, se seng le se seng se seholo.') },
    ],
  },
  'water-cycle': {
    steps: [L('The sun warms rivers and dams. Some water rises as a gas called water vapour.', 'Letsatsi le futhumatsa linoka. Metsi a mang a nyoloha e le mouoane.'), L('High up, the air is cold. The vapour turns back into tiny drops, and many drops make a cloud.', 'Holimo moea oa bata. Mouoane o fetoha marotholi, ’me a etsa leru.'), L('When the drops grow heavy they fall as rain, hail or snow, and flow to the rivers again.', 'Ha marotholi a le boima a oa e le pula, sefako kapa lehloa.')],
    quiz: [
      { ask: L('What turns river water into vapour?', 'Ke eng e fetolang metsi mouoane?'), options: ['The moon', 'Heat from the sun', 'Stones'], answer: 1, why: L('Heat gives water the energy to evaporate.', 'Mocheso o fa metsi matla a ho nyoloha.') },
      { ask: L('What is a cloud made of?', 'Leru le entsoe ka eng?'), options: ['Smoke', 'Cotton', 'Tiny drops of water or ice'], answer: 2, why: L('The drops are so small that they float.', 'Marotholi a manyane hoo a phaphamalang.') },
    ],
  },
  'noun-classes': {
    steps: [L('Motho is one person. Batho is many people. The start of the word changes.', 'Motho ke a le mong. Batho ke ba bangata. Qaleho ea lentsoe ea fetoha.'), L('Many words for people follow this pattern: mosali and basali, moshanyana and bashanyana.', 'Mantsoe a mangata a batho a latela mokhoa ona: mosali le basali.'), L('Other words use other pairs: selepe and lilepe, leoto and maoto.', 'Mantsoe a mang a sebelisa lipara tse ling: selepe le lilepe, leoto le maoto.')],
    quiz: [
      { ask: L('What is the plural of mosali?', 'Bongata ba mosali ke eng?'), options: ['lisali', 'basali', 'masali'], answer: 1, why: L('Mo- becomes ba- for people.', 'Mo- e fetoha ba- bathong.') },
      { ask: L('What is the plural of leoto?', 'Bongata ba leoto ke eng?'), options: ['maoto', 'baoto', 'lioto'], answer: 0, why: L('Le- becomes ma-.', 'Le- e fetoha ma-.') },
    ],
  },
  districts: {
    steps: [L('Lesotho has ten districts. Maseru holds the capital city.', 'Lesotho e na le litereke tse leshome. Maseru ke motse-moholo.'), L('In the north are Butha-Buthe, Leribe and Berea. In the south are Mafeteng, Mohale’s Hoek and Quthing.', 'Leboea ke Butha-Buthe, Leribe le Berea. Boroa ke Mafeteng, Mohale’s Hoek le Quthing.'), L('In the eastern mountains are Mokhotlong, Thaba-Tseka and Qacha’s Nek.', 'Lithabeng tsa bochabela ke Mokhotlong, Thaba-Tseka le Qacha’s Nek.')],
    quiz: [
      { ask: L('How many districts are there?', 'Litereke li kae?'), options: ['8', '10', '12'], answer: 1, why: L('Count them: three north, three south, three east and Maseru.', 'Li bale: tse tharo leboea, tse tharo boroa, tse tharo bochabela, le Maseru.') },
      { ask: L('Which one is in the eastern mountains?', 'Ke sefe se lithabeng tsa bochabela?'), options: ['Mafeteng', 'Berea', 'Mokhotlong'], answer: 2, why: L('Mokhotlong sits high in the east.', 'Mokhotlong e holimo bochabela.') },
    ],
  },
  linear: {
    steps: [L('A straight line can be written y = mx + c.'), L('c is where the line crosses the y-axis. Put x = 0 and only c is left.'), L('m is the slope: how far y moves when x moves by 1. A negative m slopes down from left to right.')],
    quiz: [
      { ask: L('For y = 3x + 2, where does the line cross the y-axis?'), options: ['At 3', 'At 2', 'At 5'], answer: 1, why: L('When x = 0, y = 2.') },
      { ask: L('A line passes through (0, 1) and (2, 5). What is its slope?'), options: ['2', '4', '1/2'], answer: 0, why: L('y rises by 4 while x moves by 2, and 4 ÷ 2 = 2.') },
    ],
  },
  photosynthesis: {
    steps: [L('A leaf takes in carbon dioxide from the air and water from the roots.'), L('Chlorophyll, the green colour, catches light energy.'), L('That energy builds glucose, a sugar the plant uses as food. Oxygen is released.')],
    quiz: [
      { ask: L('Which gas does the leaf release?'), options: ['Oxygen', 'Carbon dioxide', 'Nitrogen'], answer: 0, why: L('Oxygen is left over once the sugar is made.') },
      { ask: L('What catches the light?'), options: ['Roots', 'Chlorophyll', 'Glucose'], answer: 1, why: L('Chlorophyll sits in the leaf cells and absorbs light.') },
    ],
  },
  essay: {
    steps: [L('Start with a sentence that says what you believe. The rest of the essay defends it.'), L('Give each paragraph one idea: say it, show it with an example, then explain why it matters.'), L('Link paragraphs with the idea itself, not only with words such as “also”. End by answering the question again, now with proof.')],
    quiz: [
      { ask: L('How many main ideas should a paragraph carry?'), options: ['One', 'Three', 'As many as fit'], answer: 0, why: L('One idea lets the reader follow and lets you explain it fully.') },
      { ask: L('What comes after an example?'), options: ['A new topic', 'An explanation of why it matters', 'The conclusion'], answer: 1, why: L('Without the explanation, the reader has to guess your point.') },
    ],
  },
  derivatives: {
    steps: [L('Average speed is distance divided by time. On a graph it is the slope between two points.'), L('Slide the two points together. The slope settles on one value: the derivative at that point.'), L('For y = xⁿ the rule is dy/dx = n·xⁿ⁻¹. So y = x³ gives dy/dx = 3x².')],
    quiz: [
      { ask: L('What is the derivative of x²?'), options: ['x', '2x', '2'], answer: 1, why: L('Bring down the 2 and reduce the power by one.') },
      { ask: L('What is the slope of y = x³ at x = 2?'), options: ['6', '8', '12'], answer: 2, why: L('3x² at x = 2 is 3 × 4 = 12.') },
    ],
  },
};

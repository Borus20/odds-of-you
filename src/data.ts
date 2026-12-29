/**
 * The questions and how common each answer is worldwide.
 * grade: 'solid' = measured in large studies or meta-analyses, 'rough' = published estimates that disagree or are old.
 */
export type QId =
  | 'eyes'
  | 'hair'
  | 'hand'
  | 'blood'
  | 'twin'
  | 'wrist'
  | 'sun'
  | 'tongue'
  | 'mind'
  | 'syn'
  | 'teeth'
  | 'plate'
  | 'lang'
  | 'leap';

export interface Question {
  id: QId;
  p: number[];
  skip: boolean;
  grade: 'solid' | 'rough';
  src: [string, string][];
}

export const POPULATION = 8.3e9;

export const QUESTIONS: Question[] = [
  // brown, blue, hazel, amber, grey, green, two colours
  {
    id: 'eyes',
    p: [0.75, 0.09, 0.05, 0.05, 0.03, 0.02, 0.01],
    skip: false,
    grade: 'rough',
    src: [
      [
        'World Atlas: population by eye colour',
        'https://worldatlas.com/society/the-world-s-population-by-eye-color.html',
      ],
    ],
  },
  // black, brown, blond, red: see HAIR_BY_EYES for the numbers really used
  {
    id: 'hair',
    p: [0.82, 0.145, 0.022, 0.013],
    skip: false,
    grade: 'rough',
    src: [
      ['Wikipedia: human hair colour', 'https://en.wikipedia.org/wiki/Human_hair_color'],
      ['MedlinePlus: hair colour', 'https://medlineplus.gov/genetics/understanding/traits/haircolor'],
    ],
  },
  // right, left, mixed
  {
    id: 'hand',
    p: [0.8007, 0.106, 0.0933],
    skip: false,
    grade: 'solid',
    src: [
      [
        'Papadatou-Pastou et al. 2020, 2.4 million people',
        'https://research-portal.st-andrews.ac.uk/en/publications/human-handedness-a-meta-analysis/',
      ],
    ],
  },
  // O+ A+ B+ AB+ O- A- B- AB-
  {
    id: 'blood',
    p: [0.386, 0.274, 0.22, 0.059, 0.026, 0.02, 0.011, 0.004],
    skip: true,
    grade: 'solid',
    src: [
      [
        'Blood types by country, population-weighted',
        'https://en.wikipedia.org/wiki/Blood_type_distribution_by_country',
      ],
    ],
  },
  {
    id: 'twin',
    p: [1 - 1 / 42, 1 / 42],
    skip: false,
    grade: 'solid',
    src: [
      [
        'Monden et al. 2021, 165 countries',
        'https://www.ox.ac.uk/news/2021-03-12-twin-peaks-record-international-number-twin-births',
      ],
    ],
  },
  // tendon there, missing on at least one wrist
  {
    id: 'wrist',
    p: [0.7975, 0.2025],
    skip: true,
    grade: 'solid',
    src: [['Meta-analysis of 26 studies, 2013', 'https://pubmed.ncbi.nlm.nih.gov/23825029/']],
  },
  {
    id: 'sun',
    p: [0.744, 0.256],
    skip: false,
    grade: 'rough',
    src: [
      ['Photic sneeze reflex, 3,417 people, 2019', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6428856/'],
    ],
  },
  // can roll, cannot
  {
    id: 'tongue',
    p: [0.7, 0.3],
    skip: false,
    grade: 'rough',
    src: [['Wikipedia: tongue rolling', 'https://en.wikipedia.org/wiki/Tongue_rolling']],
  },
  // clear picture, dim, nothing at all, like really seeing it
  {
    id: 'mind',
    p: [0.902, 0.031, 0.008, 0.059],
    skip: false,
    grade: 'solid',
    src: [
      ['Dance et al. 2022', 'https://aphantasia.com/research/10.1016/j.concog.2021.103243'],
      [
        'Hyperphantasia, 2024',
        'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1454107/full',
      ],
    ],
  },
  {
    id: 'syn',
    p: [0.956, 0.044],
    skip: false,
    grade: 'solid',
    src: [['Simner et al. 2006', 'https://pubmed.ncbi.nlm.nih.gov/17076063/']],
  },
  // had all four, at least one never existed
  {
    id: 'teeth',
    p: [0.7737, 0.2263],
    skip: true,
    grade: 'solid',
    src: [
      [
        'Carter 2016, worldwide meta-analysis',
        'https://dash.harvard.edu/entities/publication/73120378-ff09-6bd4-e053-0100007fdf3b',
      ],
    ],
  },
  // sees the number, does not (about 8% of men, 0.5% of women)
  {
    id: 'plate',
    p: [0.9575, 0.0425],
    skip: false,
    grade: 'rough',
    src: [
      [
        'National Eye Institute: colour blindness',
        'https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/color-blindness',
      ],
      [
        'MedlinePlus: 1 in 12 men, 1 in 200 women of Northern European descent, fewer elsewhere',
        'https://medlineplus.gov/genetics/condition/color-vision-deficiency/',
      ],
    ],
  },
  {
    id: 'lang',
    p: [0.47, 0.39, 0.11, 0.03],
    skip: false,
    grade: 'rough',
    src: [
      [
        'F. Grosjean: how many are bilingual',
        'https://www.psychologytoday.com/us/blog/life-bilingual/201411/chasing-down-those-65',
      ],
    ],
  },
  // any other day, 29 February
  {
    id: 'leap',
    p: [1 - 97 / 146097, 97 / 146097],
    skip: false,
    grade: 'solid',
    src: [['97 leap days in 146,097 days of the calendar', 'https://en.wikipedia.org/wiki/February_29']],
  },
];

/**
 * Hair and eye colour go together (a blond with blue eyes is no miracle), so hair is counted given the eyes.
 * The split is our own estimate, made to agree with the worldwide totals of both.
 */
const LIGHT = [0.22, 0.59, 0.13, 0.06];
const MID = [0.7, 0.26, 0.02, 0.02];
const DARK = [0.945, 0.053, 0.001, 0.001];
export const HAIR_BY_EYES = [DARK, LIGHT, MID, MID, LIGHT, LIGHT, MID];

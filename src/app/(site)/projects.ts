export type Project = {
  id: string;
  title: string;
  url: string;
  links?: { label: string; url: string }[];
  image: { src: string; alt: string; width: number; height: number; tall?: boolean };
  description: string;
  details: string[];
};

export const projects: Project[] = [
  {
    id: 'feai',
    title: 'FEAI.app',
    url: 'https://research.feai.app',
    image: { src: '/images/feai-bracket.png', alt: 'von Mises stress results on an L-bracket in FEAI', width: 798, height: 821 },
    description:
      'A finite element analysis tool that uses machine learning to make engineering design ' +
      'simulation quicker and easier.',
    details: [
      'Custom LLM to convert natural-language into engineering operations.',
      'Surrogate model to predict results of linear-elastic structural analyses in milliseconds.',
      'Text to CAD: describe a part in plain language and get editable, feature-based geometry.',
      'Text to FEA: set up loads, constraints and a structural analysis in plain language, then ' +
        'view results such as von Mises stress.',
      'Workbenches for parts, sketches, assemblies, meshing, materials, the FEM workflow and ' +
        'technical drawings.',
    ],
  },
  {
    id: 'metamaterial-generator',
    title: 'Metamaterial Generator',
    url: 'https://matthewnoahkim.github.io/metamaterial-generator/overview.html',
    image: { src: '/images/metamaterial-cells-2x3.png', alt: 'Six generated metamaterial unit cells', width: 528, height: 800, tall: true },
    links: [
      { label: 'GitHub', url: 'https://github.com/matthewnoahkim/metamaterial-generator' },
      {
        label: 'Paper (Regeneron STS)',
        url: 'https://matthewnoahkim.github.io/metamaterial-generator/paper.pdf',
      },
    ],
    description:
      'Researched a physics-guided generative design of mechanical metamaterial unit cells. Built ' +
      'a conditional diffusion model that creates a periodic cell given a target volume fraction and ' +
      "stiffness (or Poisson's ratio). (UMN CIMS Lab)",
    details: [
      'Across 240 paired designs, reached a median 95% of the stiffness of a 150-iteration ' +
        'topology optimization in 7 solver calls, versus 100 for a standard schedule.',
      'Produces distinct, near-optimal cells: none within 5% of any training cell.',
      "A dedicated auxetic route gave connected, negative-Poisson's-ratio cells in all 48 tested " +
        'cases (median ν = −0.57).',
      'Runs entirely in the browser: both diffusion models, the homogenization solver and SIMP ' +
        'refinement.',
    ],
  },
  {
    id: 'origami-strain',
    title: 'Origami Strain',
    url: 'https://matthewnoahkim.github.io/origami-strain/overview.html',
    image: { src: '/images/origami-strain-saturated.png', alt: 'Folded origami sheet with a strain color map around a local deformation', width: 879, height: 712 },
    links: [{ label: 'GitHub', url: 'https://github.com/matthewnoahkim/origami-strain' }],
    description:
      'Built an origami simulator that measures where, and how much, a crease pattern stretches the ' +
      'sheet as it folds. (2nd place, 2026 Synopsys Fair)',
    details: [
      'Bar-and-hinge model: the pattern is triangulated, and edges, creases and triangle angles ' +
        'act as linear-elastic springs that resist stretching, drive folding and limit shear.',
      'Explicit GPU solver: forward Euler steps with neighbor damping. No global stiffness ' +
        'matrix is assembled, so every node updates in parallel in WebGL shaders.',
      'Engineering strain per edge, averaged at each node into a color map, then recorded at ' +
        'every degree from 0° to 180° of fold and exported as CSV.',
    ],
  },
];

export type Project = {
  id: string;
  title: string;
  url?: string;
  badge?: string;
  links?: { label: string; url: string }[];
  image?: { src: string; alt: string; width: number; height: number; tall?: boolean };
  description: string;
  details: string[];
};

export const projects: Project[] = [
  {
    id: 'bone-density-pinn',
    title: 'Bone Density PINNs',
    badge: 'In progress',
    description:
      'Designing a physics-informed neural network (PINN) that maps how bone density and ' +
      'stiffness vary along a loaded bone-like bar using only a few noisy displacement sensors, ' +
      'as a cheaper, explainable alternative to CT scans. (Partner project)',
    details: [
      'Two small networks predict displacement and density; the training loss combines the ' +
        'sensor data, the bar’s force-equilibrium equation, boundary conditions and a ' +
        'smoothness prior.',
      'Density is tied to stiffness by the Morgan et al. power law (E = aρ^b, femoral neck) and ' +
        'kept within the trabecular range of 0.10–0.60 g/cm³, so every prediction traces through ' +
        'displacement → stiffness → density.',
      'Benchmarking on exact synthetic data against two controls (the same network without ' +
        'physics, and a supervised data-only network), on held-out cases that include an unseen ' +
        'density pattern.',
      'Targets: density error ≤ 10% at 1% noise with 8 sensors, at least 50% lower error than the ' +
        'no-physics control, and low-density "lesions" located within 2.5 mm.',
    ],
  },
  {
    id: 'feai',
    title: 'FEAI.app',
    badge: 'Beta version',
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
  {
    id: 'himcm',
    title: 'Math Modeling (HiMCM)',
    links: [{ label: 'Paper', url: '/himcm-paper.pdf' }],
    description:
      'Ranked all 387 U.S. metro areas for high school students, where each student’s ' +
      'priorities set how much each of 19 criteria counts. (2026 HiMCM, Problem A; team ' +
      'project)',
    details: [
      'Built a 19-criterion dataset (7,353 values) from FBI, EPA, Census, NCES and ' +
        'OpenStreetMap data, with empirical Bayes smoothing and flagged gap-filling.',
      'Scored every one of the 1,000,000 possible student profiles; San Jose ranked first for ' +
        '81.2% of them, followed by Santa Maria–Santa Barbara and Boulder.',
      'Sensitivity analysis showed the same three metros on top under nearly every setting tested.',
    ],
  },
];

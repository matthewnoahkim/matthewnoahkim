/**
 * Schematic of how my engineering work connects.
 * Pastel boxes (title + description) placed by hand in SVG units; box sizes loosely follow
 * how big each part of my story is (small / medium / large set the type size too).
 * Connectors are smooth curves with arrowheads: each leaves one side of a box and enters a
 * side of another, so moving a box keeps its connectors attached. Box text is HTML in a
 * <foreignObject> so it wraps itself; heights were sized to fit each description.
 */

type Swatch = 'yellow' | 'taupe' | 'lavender' | 'blue' | 'peach' | 'rose' | 'mint';
const swatches: Record<Swatch, { fill: string; stroke: string }> = {
  yellow: { fill: '#fdf3c4', stroke: '#d6c88f' }, // origami
  taupe: { fill: '#ded5ce', stroke: '#b4a79c' }, // coding & teaching
  lavender: { fill: '#c0bed6', stroke: '#9593b3' }, // Science Olympiad
  blue: { fill: '#c1d8ec', stroke: '#91b1ce' }, // events & challenges
  peach: { fill: '#fccd9f', stroke: '#d6a271' }, // learning
  rose: { fill: '#e2969a', stroke: '#bd6a70' }, // FEAI.app
  mint: { fill: '#cbe8ce', stroke: '#98c29e' }, // research
};

type FlowNode = {
  id: string;
  title: string;
  description: string;
  size: 'small' | 'medium' | 'large';
  x: number;
  y: number;
  w: number;
  h: number;
  color: Swatch;
  href?: string;
};

const nodes: FlowNode[] = [
  {
    id: 'origami', title: 'Origami', size: 'large', x: 0, y: 150, w: 640, h: 75, color: 'yellow', href: '/origami',
    description:
      'Click here to see where my engineering started.',
  },
  {
    id: 'bell', title: 'Bell.plus', size: 'small', x: 560, y: 0, w: 230, h: 109, color: 'taupe', href: 'https://bell.plus',
    description:
      'Proposed reminder and schedule-sharing features to the original creator, then formed and led a developer team',
  },
  {
    id: 'sciolydev', title: 'Scio.ly', size: 'small', x: 1110, y: 0, w: 230, h: 109, color: 'taupe', href: 'https://scio.ly',
    description:
      'Initiated ideas for improvement, then contributed as a developer: a Discord Bot for practice problems to help others study',
  },
  {
    id: 'teamy', title: 'Teamy.site', size: 'small', x: 1110, y: 135, w: 230, h: 93, color: 'taupe', href: 'https://www.teamy.site/',
    description:
      'Identified SciOly team management inefficiencies as president, so I led a 4-person developer team to fix them',
  },
  {
    id: 'scioly', title: 'Science Olympiad', size: 'large', x: 400, y: 280, w: 500, h: 120, color: 'lavender',
    description:
      'Founded Science Olympiad team because I had fun building Tech Challenge with friends during middle school and wanted to bring it to LAHS.',
  },
  {
    id: 'invitational', title: 'Invitational', size: 'small', x: 1000, y: 262, w: 230, h: 109, color: 'lavender',
    description:
      'Founded and directed Science Olympiad Invitational Tournaments, which pushed me to develop scalable systems',
  },
  {
    id: 'summer', title: 'Summer Training', size: 'small', x: 1000, y: 395, w: 230, h: 93, color: 'lavender',
    description:
      'Directed a 16-week summer training program to pass on what I\'d learned to 100+ middle school students',
  },
  {
    id: 'tech', title: 'Tech Challenge', size: 'medium', x: 90, y: 470, w: 250, h: 98, color: 'blue',
    description:
      'Built a foldable wind blocker, taking folding from paper to practical design',
  },
  {
    id: 'boomi', title: 'Boomilever', size: 'small', x: 380, y: 520, w: 225, h: 109, color: 'blue',
    description:
      'My favorite Science Olympiad event! Built and shared structural designs, jigs, and testing setups with online communities.',
  },
  {
    id: 'thermo', title: 'Thermodynamics', size: 'small', x: 620, y: 520, w: 225, h: 125, color: 'blue',
    description:
      'Through this Science Olympiad event, I developed more interest in the Materials Science field by combining my passion for physics with chemistry.',
  },
  {
    id: 'courses', title: 'CAD & FEA Courses', size: 'medium', x: 870, y: 540, w: 250, h: 98, color: 'mint',
    description:
      'Designed a 20-session FEA/CAD course connecting my research to SciOly engineering concepts',
  },
  {
    id: 'fea', title: 'Learning FEA', size: 'large', x: 530, y: 700, w: 300, h: 165, color: 'peach', href: '/fea-course-notes.pdf',
    description:
      'Completed online engineering and mathematics courses to help with my research projects',
  },
  {
    id: 'feai', title: 'FEAI.app', size: 'large', x: 1180, y: 560, w: 300, h: 200, color: 'rose', href: '#feai',
    description:
      'Wanted simulation to be easy to use, so I built a browser-based FEA and CAD platform to model mechanical problems',
  },
  {
    id: 'pinn', title: 'Learning PINN', size: 'medium', x: 905, y: 790, w: 250, h: 115, color: 'peach',
    description:
      'Completed a Physics-Informed Neural Networks course to combine physics with machine learning',
  },
  {
    id: 'strain', title: 'Origami Strain', size: 'medium', x: 290, y: 960, w: 250, h: 115, color: 'mint', href: '#origami-strain',
    description:
      'Investigated programmable stiffness in Miura-ori metamaterials and developed a custom origami strain solver to validate designs',
  },
  {
    id: 'meta', title: 'Metamaterial', size: 'medium', x: 630, y: 970, w: 260, h: 115, color: 'mint', href: '#metamaterial-generator',
    description:
      'My first lab internship: developed a machine learning model to design metamaterials with targeted mechanical properties',
  },
  {
    id: 'bone', title: 'Bone Density', size: 'medium', x: 975, y: 970, w: 270, h: 115, color: 'mint', href: '#bone-density-pinn',
    description:
      'Applying physics-informed machine learning methods to medicine by estimating bone density from mechanical deformation',
  },
];

const byId = Object.fromEntries(nodes.map((n) => [n.id, n])) as Record<string, FlowNode>;

type Side = 'l' | 'r' | 't' | 'b';
/** [from, side, position along that side (0–1), to, side, position] */
const connectors: [string, Side, number, string, Side, number][] = [
  ['bell', 'r', 0.5, 'sciolydev', 'l', 0.5], // bell.plus → scio.ly
  ['sciolydev', 'b', 0.5, 'teamy', 't', 0.5], // scio.ly → teamy.site
  ['scioly', 't', 0.78, 'sciolydev', 'l', 0.7], // science olympiad → scio.ly
  ['scioly', 't', 0.9, 'teamy', 'l', 0.5], // science olympiad → teamy.site
  ['scioly', 'r', 0.3, 'invitational', 'l', 0.5], // science olympiad → invitational
  ['scioly', 'r', 0.8, 'summer', 'l', 0.5], // science olympiad → summer training
  ['tech', 't', 0.6, 'scioly', 'l', 0.6], // tech challenge → science olympiad
  ['scioly', 'b', 0.15, 'boomi', 't', 0.5], // science olympiad → boomi
  ['scioly', 'b', 0.5, 'thermo', 't', 0.5], // science olympiad → thermo
  ['scioly', 'b', 0.88, 'courses', 't', 0.4], // science olympiad → CAD & FEA courses
  ['boomi', 'b', 0.5, 'fea', 't', 0.25], // boomi → learning FEA
  ['fea', 'r', 0.08, 'courses', 'b', 0.25], // learning FEA → CAD & FEA courses
  ['fea', 'r', 0.22, 'feai', 'l', 0.55], // learning FEA → FEAI.app
  ['pinn', 'r', 0.5, 'feai', 'b', 0.4], // learning PINN → FEAI.app
  ['strain', 't', 0.6, 'fea', 'l', 0.7], // origami strain → learning FEA
  ['fea', 'b', 0.6, 'meta', 't', 0.5], // learning FEA → metamaterial
  ['pinn', 'b', 0.3, 'meta', 'r', 0.5], // learning PINN → metamaterial
  ['pinn', 'b', 0.7, 'bone', 't', 0.4], // learning PINN → bone density
  ['origami', 'b', 0.06, 'strain', 'l', 0.5], // origami → origami strain
];

const VIEW = { x: -10, y: -10, w: 1500, h: 1105 };

const normals: Record<Side, [number, number]> = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };

function sidePoint(n: FlowNode, side: Side, f: number): [number, number] {
  if (side === 'l') return [n.x, n.y + n.h * f];
  if (side === 'r') return [n.x + n.w, n.y + n.h * f];
  if (side === 't') return [n.x + n.w * f, n.y];
  return [n.x + n.w * f, n.y + n.h];
}

/** Cubic curve leaving and entering perpendicular to the box sides */
function connectorPath(from: string, fs: Side, ff: number, to: string, ts: Side, tf: number) {
  const [x1, y1] = sidePoint(byId[from], fs, ff);
  const [x2, y2] = sidePoint(byId[to], ts, tf);
  const k = Math.max(25, Math.min(Math.hypot(x2 - x1, y2 - y1) * 0.45, 260));
  const [ax, ay] = normals[fs];
  const [bx, by] = normals[ts];
  const r = (v: number) => Math.round(v);
  return `M${r(x1)} ${r(y1)} C ${r(x1 + ax * k)} ${r(y1 + ay * k)}, ${r(x2 + bx * k)} ${r(y2 + by * k)}, ${r(x2)} ${r(y2)}`;
}

function Node({ node }: { node: FlowNode }) {
  const swatch = swatches[node.color];
  const external = node.href !== undefined && !node.href.startsWith('#');

  const body = (
    <g className={`flow-node flow-node--${node.size}${node.href ? ' flow-node--link' : ''}`}>
      <rect x={node.x} y={node.y} width={node.w} height={node.h} rx={10} fill={swatch.fill} stroke={swatch.stroke} />
      {/* Text is HTML so it wraps; clicks pass through to the link around the box */}
      <foreignObject x={node.x} y={node.y} width={node.w} height={node.h} className="flow-text">
        <div className="flow-box">
          <span className="flow-title">
            {node.title}
            {external && <span className="flow-arrow-glyph"> ↗</span>}
          </span>
          <span className="flow-desc">{node.description}</span>
        </div>
      </foreignObject>
    </g>
  );

  if (!node.href) return body;
  return (
    <a href={node.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {body}
    </a>
  );
}

export default function Progression() {
  return (
    <section id="progression" className="section section--progression" aria-labelledby="progression-heading">
      <h2 id="progression-heading" className="projects-heading">
        How I Got Here:
      </h2>
      <svg className="flow" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} aria-labelledby="progression-heading">
        <defs>
          <marker
            id="flow-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="12"
            markerHeight="12"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path className="flow-arrowhead" d="M0 0 L10 5 L0 10 z" />
          </marker>
        </defs>

        {connectors.map((c) => (
          <path key={c.join()} className="flow-edge" d={connectorPath(...c)} markerEnd="url(#flow-arrow)" />
        ))}

        {nodes.map((node) => (
          <Node key={node.id} node={node} />
        ))}
      </svg>
    </section>
  );
}

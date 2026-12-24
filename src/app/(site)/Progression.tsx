/**
 * Schematic of how my engineering work grew out of origami.
 * Three columns × four rows. Every coordinate is derived from the size constants below, so
 * boxes and gaps can be resized without re-routing edges by hand. Edges are orthogonal and
 * never cross.
 */

// Box colours: bright fills with a darker outline; dark fills get white text
type Swatch = 'green' | 'lime' | 'cyan' | 'yellow' | 'orange' | 'salmon' | 'purple' | 'navy' | 'pink' | 'sky';
const swatches: Record<Swatch, { fill: string; stroke: string; dark?: boolean }> = {
  green: { fill: '#6ee67a', stroke: '#3f9e4a' },
  lime: { fill: '#d9f77a', stroke: '#93ad3c' },
  cyan: { fill: '#79f2f5', stroke: '#3aa9ad' },
  yellow: { fill: '#fbf77c', stroke: '#b3ad37' },
  orange: { fill: '#f6962a', stroke: '#b3620d' },
  salmon: { fill: '#f9867c', stroke: '#b9524a' },
  pink: { fill: '#ffa6e4', stroke: '#c260a6' },
  sky: { fill: '#9ccbff', stroke: '#4f8fd6' },
  purple: { fill: '#9a46f5', stroke: '#6a22b8', dark: true },
  navy: { fill: '#0d2352', stroke: '#06132f', dark: true },
};

type FlowNode = {
  id: string;
  col: number;
  row: number;
  title: string;
  /** Use \n to break a long subtitle onto two lines */
  subtitle?: string;
  href?: string;
  color: Swatch;
};

// Geometry
const W = 190; // box width
const H = 68; // box height (fits a title plus a two-line subtitle)
const COL_GAP = 28; // gap between columns
const ROW_GAP = 60; // vertical gap between rows
const TOP = 6; // headroom above the first row

const colX = (col: number) => col * (W + COL_GAP);
const rowY = (row: number) => TOP + row * (H + ROW_GAP);

const left = (col: number) => colX(col);
const right = (col: number) => colX(col) + W;
const midX = (col: number) => colX(col) + W / 2;
const top = (row: number) => rowY(row);
const bottom = (row: number) => rowY(row) + H;
const midY = (row: number) => rowY(row) + H / 2;
const between = (row: number) => bottom(row) + ROW_GAP / 2; // halfway down the gap below a row

const FEA_TRUNK = right(1) + COL_GAP / 2; // Learning FEA → FEAI.app / courses runs down here
const SCIOLY_TRUNK = right(2) + 16; // Science Olympiad → courses runs down the right edge

const VIEW_W = SCIOLY_TRUNK + 8;
const VIEW_H = bottom(3) + 4;

const nodes: FlowNode[] = [
  // Column 0
  { id: 'origami', col: 0, row: 0, title: 'Origami', subtitle: 'Click to see my origami', href: '/origami', color: 'green' },
  { id: 'strain', col: 0, row: 1, title: 'Origami Strain', subtitle: 'ASI research', href: '#origami-strain', color: 'cyan' },
  { id: 'pinns', col: 0, row: 2, title: 'Bone Density PINNs', subtitle: 'ASI research', href: '#bone-density-pinn', color: 'salmon' },

  // Column 1 (FEAI.app sits at the very bottom on purpose)
  { id: 'tech', col: 1, row: 0, title: 'Tech Challenge', subtitle: 'Built foldable wind blocker', color: 'purple' },
  { id: 'fea', col: 1, row: 1, title: 'Learning FEA', subtitle: 'Finite element analysis', color: 'yellow' },
  {
    id: 'meta',
    col: 1,
    row: 2,
    title: 'Metamaterial Generator',
    subtitle: 'CIMS Lab internship',
    href: '#metamaterial-generator',
    color: 'navy',
  },
  { id: 'feai', col: 1, row: 3, title: 'FEAI.app', subtitle: 'ML-powered FEA', href: '#feai', color: 'orange' },

  // Column 2
  { id: 'scioly', col: 2, row: 0, title: 'Science Olympiad', subtitle: 'Founded LAHS team', color: 'lime' },
  { id: 'boomilever', col: 2, row: 1, title: 'Boomilever', subtitle: 'SciOly structural\nbuild event', color: 'pink' },
  { id: 'courses', col: 2, row: 2, title: 'CAD & FEA Courses', subtitle: 'Designed lessons for\nSciOly students', color: 'sky' },
];

// "Led to" edges (arrow at the end)
const edges = [
  `M${right(0)} ${midY(0)} H${left(1)}`, // origami → tech challenge
  `M${right(1)} ${midY(0)} H${left(2)}`, // tech challenge → science olympiad
  `M${midX(0)} ${bottom(0)} V${top(1)}`, // origami → origami strain
  `M${midX(0)} ${bottom(1)} V${top(2)}`, // origami strain → bone density PINNs
  `M${right(0)} ${midY(1)} H${left(1)}`, // origami strain → FEA
  `M${midX(0) + 50} ${bottom(1)} V${between(1)} H${midX(1)} V${top(2)}`, // origami strain → metamaterial generator
  `M${left(1)} ${midY(2)} H${right(0)}`, // metamaterial generator → bone density PINNs
  `M${midX(2)} ${bottom(0)} V${top(1)}`, // science olympiad → boomilever
  `M${left(2)} ${midY(1) - 12} H${right(1)}`, // boomilever → FEA
  `M${right(1)} ${midY(1) + 12} H${FEA_TRUNK} V${midY(3)} H${right(1)}`, // FEA → FEAI.app (down the gap)
  `M${FEA_TRUNK} ${midY(2)} H${left(2)}`, // FEA → CAD & FEA courses (branches off the line above)
  `M${right(2)} ${midY(0)} H${SCIOLY_TRUNK} V${midY(2)} H${right(2)}`, // science olympiad → CAD & FEA courses
];

// Edges with an arrow at both ends: projects that fed into each other
const twoWayEdges = [
  `M${midX(1)} ${bottom(2)} V${top(3)}`, // metamaterial generator ↔ FEAI.app
];

function Node({ node }: { node: FlowNode }) {
  const x = colX(node.col);
  const y = rowY(node.row);
  const cx = x + W / 2;
  const swatch = swatches[node.color];
  // Everything except in-page jumps (#…) opens in a new tab
  const external = node.href !== undefined && !node.href.startsWith('#');
  const glyph = external && <tspan className="flow-arrow-glyph"> ↗</tspan>;
  const lines = node.subtitle ? node.subtitle.split('\n') : [];
  // Baseline of the title, chosen so the whole text block is centred in the box
  const titleY = [40, 30, 23][lines.length];

  const body = (
    <g className={`flow-node${node.href ? ' flow-node--link' : ''}${swatch.dark ? ' flow-node--dark' : ''}`}>
      <rect x={x} y={y} width={W} height={H} rx={8} fill={swatch.fill} stroke={swatch.stroke} />
      <text className="flow-title" x={cx} y={y + titleY}>
        {node.title}
        {glyph}
      </text>
      {lines.map((line, i) => (
        <text key={line} className="flow-subtitle" x={cx} y={y + titleY + 21 + i * 16}>
          {line}
        </text>
      ))}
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
      <svg
        className="flow"
        viewBox={`-4 0 ${VIEW_W + 4} ${VIEW_H}`}
        role="img"
        aria-label="Origami led to Tech Challenge and to Origami Strain research in ASI. Origami Strain led to Bone Density PINNs, learning FEA, and the Metamaterial Generator internship at the CIMS Lab; the internship also led to Bone Density PINNs. Tech Challenge led to Science Olympiad, which led to the Boomilever event; Boomilever led to learning FEA. Learning FEA led to FEAI.app, and FEAI.app and the Metamaterial Generator each fed into the other. Learning FEA and Science Olympiad together led to CAD and FEA courses for Science Olympiad students."
      >
        <defs>
          <marker
            id="flow-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="11"
            markerHeight="11"
            markerUnits="userSpaceOnUse"
            orient="auto-start-reverse"
          >
            <path className="flow-arrowhead" d="M0 0 L10 5 L0 10 z" />
          </marker>
        </defs>

        {edges.map((d) => (
          <path key={d} className="flow-edge" d={d} markerEnd="url(#flow-arrow)" />
        ))}
        {twoWayEdges.map((d) => (
          <path key={d} className="flow-edge" d={d} markerStart="url(#flow-arrow)" markerEnd="url(#flow-arrow)" />
        ))}

        {nodes.map((node) => (
          <Node key={node.id} node={node} />
        ))}
      </svg>
    </section>
  );
}

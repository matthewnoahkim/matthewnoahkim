/**
 * Schematic of how my engineering work grew out of origami, Science Olympiad and Bell.plus.
 * Two halves, each drawn as its own SVG: research (columns 0–1) and coding & Science Olympiad
 * (columns 2–3). They sit side by side when there is room and stack when the column is narrow
 * (a container query in globals.css). Every coordinate is derived from the size constants
 * below, so boxes and gaps can be resized without re-routing edges by hand. Edges are
 * orthogonal and never cross.
 */

type FlowNode = {
  id: string;
  col: number;
  row: number;
  title: string;
  subtitle?: string;
  href?: string;
  color: Swatch;
};

// Box colours: bright fills with a darker outline; dark fills get white text
type Swatch = 'green' | 'lime' | 'cyan' | 'yellow' | 'orange' | 'salmon' | 'purple' | 'navy' | 'grey';
const swatches: Record<Swatch, { fill: string; stroke: string; dark?: boolean }> = {
  green: { fill: '#6ee67a', stroke: '#3f9e4a' },
  lime: { fill: '#d9f77a', stroke: '#93ad3c' },
  cyan: { fill: '#79f2f5', stroke: '#3aa9ad' },
  yellow: { fill: '#fbf77c', stroke: '#b3ad37' },
  orange: { fill: '#f6962a', stroke: '#b3620d' },
  salmon: { fill: '#f9867c', stroke: '#b9524a' },
  purple: { fill: '#9a46f5', stroke: '#6a22b8', dark: true },
  navy: { fill: '#0d2352', stroke: '#06132f', dark: true },
  grey: { fill: '#e4e4e7', stroke: '#9b9ba3' },
};

// Geometry
const W = 190; // box width
const H = 62; // box height
const COL_GAP = 28; // gap between columns within a half
const MID_GAP = 72; // gap between the two halves
const ROW_GAP = 60; // vertical gap between rows
const TOP = 6; // headroom above the first row

const colX = [0, W + COL_GAP, 2 * W + COL_GAP + MID_GAP, 3 * W + 2 * COL_GAP + MID_GAP];
const rowY = (row: number) => TOP + row * (H + ROW_GAP);

const left = (col: number) => colX[col];
const right = (col: number) => colX[col] + W;
const midX = (col: number) => colX[col] + W / 2;
const top = (row: number) => rowY(row);
const bottom = (row: number) => rowY(row) + H;
const midY = (row: number) => rowY(row) + H / 2;
const between = (row: number) => bottom(row) + ROW_GAP / 2; // halfway down the gap below a row

const FEA_TRUNK = right(1) + MID_GAP / 4; // FEA → FEAI.app runs down beside the column
const CODING_TRUNK = right(2) + COL_GAP / 2; // Science Olympiad → Teamy / Scio.ly
const BELL_TRUNK = right(3) + 16; // Bell.plus → Scio.ly / Trim runs down the right edge
const BELL_SPLIT_Y = between(0) + 12; // where Bell.plus's arrow splits off to the right

const VIEW_H = bottom(3) + 4;

const nodes: FlowNode[] = [
  // Research side
  { id: 'origami', col: 0, row: 0, title: 'Origami', subtitle: 'Click to see my origami', href: '/origami', color: 'green' },
  { id: 'strain', col: 0, row: 1, title: 'Origami Strain', subtitle: 'ASI research', href: '#origami-strain', color: 'cyan' },
  { id: 'pinns', col: 0, row: 2, title: 'Bone Density PINNs', subtitle: 'ASI research', href: '#bone-density-pinn', color: 'salmon' },
  { id: 'fea', col: 1, row: 1, title: 'Learning FEA', subtitle: 'Finite element analysis', color: 'yellow' },
  { id: 'feai', col: 1, row: 3, title: 'FEAI.app', subtitle: 'ML-powered FEA', href: '#feai', color: 'orange' },
  {
    id: 'meta',
    col: 1,
    row: 2,
    title: 'Metamaterial Generator',
    subtitle: 'CIMS Lab internship',
    href: '#metamaterial-generator',
    color: 'navy',
  },

  // Coding & Science Olympiad side
  { id: 'scioly', col: 2, row: 0, title: 'Science Olympiad', subtitle: 'Founded LAHS team', color: 'lime' },
  { id: 'bell', col: 3, row: 0, title: 'Bell.plus', subtitle: 'Initiated improvements', href: 'https://bell.plus', color: 'grey' },
  { id: 'city', col: 2, row: 1, title: 'City Math Modeling', subtitle: 'Group HiMCM project', href: '#himcm', color: 'purple' },
  // Coding projects, stacked under Bell.plus
  { id: 'teamy', col: 3, row: 1, title: 'Teamy', subtitle: 'SciOly team platform', href: 'https://www.teamy.site/', color: 'cyan' },
  { id: 'sciodev', col: 3, row: 2, title: 'Scio.ly', subtitle: 'Built Discord bot', href: 'https://scio.ly', color: 'green' },
  { id: 'trim', col: 3, row: 3, title: 'TRIM', subtitle: 'Group AI project', href: 'https://t-r-i-m.vercel.app/', color: 'yellow' },
];

type Half = {
  id: string;
  label: string;
  description: string;
  /** Horizontal extent of this half in the shared coordinate system */
  x0: number;
  x1: number;
  cols: number[];
  /** "Led to" edges (arrow at the end) */
  edges: string[];
  /** Edges with an arrow at both ends: projects that fed into each other */
  twoWay?: string[];
  /** Small notes sitting on top of an edge (centred on the arrow, masked with a white outline) */
  notes?: { x: number; y: number; text: string }[];
};

const halves: Half[] = [
  {
    id: 'research',
    label: 'Research',
    description:
      'Origami led to Origami Strain research in ASI, which led to Bone Density PINNs, learning FEA, and the Metamaterial Generator internship at the CIMS Lab. The internship also led to Bone Density PINNs. Learning FEA led to FEAI.app, and FEAI.app and the Metamaterial Generator each fed into the other.',
    x0: -4,
    x1: FEA_TRUNK + 8,
    cols: [0, 1],
    edges: [
      // FEAI.app sits at the very bottom on purpose
      `M${midX(0)} ${bottom(0)} V${top(1)}`, // origami → origami strain
      `M${midX(0)} ${bottom(1)} V${top(2)}`, // origami strain → bone density PINNs
      `M${right(0)} ${midY(1)} H${left(1)}`, // origami strain → FEA
      `M${midX(0) + 50} ${bottom(1)} V${between(1)} H${midX(1)} V${top(2)}`, // origami strain → metamaterial generator
      `M${left(1)} ${midY(2)} H${right(0)}`, // metamaterial generator → bone density PINNs
      `M${right(1)} ${midY(1)} H${FEA_TRUNK} V${midY(3)} H${right(1)}`, // FEA → FEAI.app (down beside the column)
    ],
    twoWay: [
      `M${midX(1)} ${bottom(2)} V${top(3)}`, // metamaterial generator ↔ FEAI.app
    ],
  },
  {
    id: 'coding',
    label: 'Coding',
    description:
      'Science Olympiad led to the City Math Modeling project, Scio.ly and Teamy. Bell.plus taught me the coding skills behind Teamy, Scio.ly and TRIM. Scio.ly led to TRIM.',
    x0: left(2) - 8,
    x1: BELL_TRUNK + 8,
    cols: [2, 3],
    edges: [
      `M${midX(2)} ${bottom(0)} V${top(1)}`, // science olympiad → city math
      `M${right(2)} ${midY(0)} H${CODING_TRUNK} V${midY(2)} H${left(3)}`, // science olympiad → scio.ly
      `M${CODING_TRUNK} ${midY(1)} H${left(3)}`, // science olympiad → teamy (branches off the line above)
      `M${midX(3)} ${bottom(0)} V${top(1)}`, // bell.plus → teamy
      `M${midX(3)} ${BELL_SPLIT_Y} H${BELL_TRUNK} V${midY(3)} H${right(3)}`, // bell.plus → trim
      `M${BELL_TRUNK} ${midY(2)} H${right(3)}`, // bell.plus → scio.ly (branches off the line above)
      `M${midX(3)} ${bottom(2)} V${top(3)}`, // scio.ly → trim
    ],
    notes: [
      { x: midX(2), y: between(0), text: 'met friends for group project' }, // science olympiad → city math
      { x: midX(3), y: between(2), text: 'met friends for group project' }, // scio.ly → trim
      { x: midX(3), y: bottom(0) + 14, text: 'learned coding skills' }, // bell.plus → teamy, scio.ly, trim
    ],
  },
];

function Node({ node }: { node: FlowNode }) {
  const x = colX[node.col];
  const y = rowY(node.row);
  const cx = x + W / 2;
  // Everything except in-page jumps (#…) opens in a new tab
  const external = node.href !== undefined && !node.href.startsWith('#');
  const glyph = external && <tspan className="flow-arrow-glyph"> ↗</tspan>;

  const body = (
    <g
      className={`flow-node${node.href ? ' flow-node--link' : ''}${
        swatches[node.color].dark ? ' flow-node--dark' : ''
      }`}
    >
      <rect
        x={x}
        y={y}
        width={W}
        height={H}
        rx={8}
        fill={swatches[node.color].fill}
        stroke={swatches[node.color].stroke}
      />
      {node.subtitle ? (
        <>
          <text className="flow-title" x={cx} y={y + 27}>
            {node.title}
            {glyph}
          </text>
          <text className="flow-subtitle" x={cx} y={y + 48}>
            {node.subtitle}
          </text>
        </>
      ) : (
        <text className="flow-title" x={cx} y={y + 37}>
          {node.title}
          {glyph}
        </text>
      )}
    </g>
  );

  if (!node.href) return body;
  return (
    <a href={node.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {body}
    </a>
  );
}

function HalfDiagram({ half }: { half: Half }) {
  const width = half.x1 - half.x0;
  const marker = `flow-arrow-${half.id}`;
  return (
    // flex-grow proportional to the drawing's width keeps both halves at the same scale side by side
    <div className="flow-half" style={{ flexGrow: width }}>
      <h3 className="flow-header">{half.label}</h3>
      <svg
        className="flow"
        viewBox={`${half.x0} 0 ${width} ${VIEW_H}`}
        role="img"
        aria-label={`${half.label}: ${half.description}`}
      >
        <defs>
          <marker
            id={marker}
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

        {half.edges.map((d) => (
          <path key={d} className="flow-edge" d={d} markerEnd={`url(#${marker})`} />
        ))}
        {half.twoWay?.map((d) => (
          <path
            key={d}
            className="flow-edge"
            d={d}
            markerStart={`url(#${marker})`}
            markerEnd={`url(#${marker})`}
          />
        ))}
        {half.notes?.map((n) => (
          <text key={n.text + n.y} className="flow-edge-note" x={n.x} y={n.y}>
            {n.text}
          </text>
        ))}

        {nodes
          .filter((node) => half.cols.includes(node.col))
          .map((node) => (
            <Node key={node.id} node={node} />
          ))}
      </svg>
    </div>
  );
}

export default function Progression() {
  return (
    <section id="progression" className="section section--progression" aria-labelledby="progression-heading">
      <h2 id="progression-heading" className="projects-heading">
        How I Got Here:
      </h2>
      <div className="flow-wrap">
        <div className="flow-halves">
          {halves.map((half) => (
            <HalfDiagram key={half.id} half={half} />
          ))}
        </div>
      </div>
    </section>
  );
}

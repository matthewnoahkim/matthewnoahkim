/**
 * Mind map of how my engineering work connects: Origami on the left, the coding projects across
 * the top, Science Olympiad in the middle, research along the bottom, FEAI.app on the right.
 * Pastel boxes (title + description) placed by hand in SVG units; box sizes loosely follow
 * how big each part of my story is (small / medium / large set the type size too).
 * Connectors are soft curves with arrowheads: each leaves one side of a box and enters a side of
 * another, optionally through waypoints, so moving a box keeps its connectors attached. Box text
 * is HTML in a <foreignObject> so it wraps itself; heights were sized to fit each description.
 */

import { Fragment } from 'react';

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
  /** Left out when the box lists links instead */
  description?: string;
  /** Shown in place of a description, each opening its own page */
  links?: { label: string; href: string }[];
  size: 'small' | 'medium' | 'large';
  x: number;
  y: number;
  w: number;
  h: number;
  color: Swatch;
  href?: string;
  /** Title and description side by side, for a thin bar */
  inline?: boolean;
};

const nodes: FlowNode[] = [
  {
    id: 'origami', title: 'Origami', size: 'large', inline: true, x: 0, y: 89, w: 430, h: 40, color: 'yellow', href: '/origami',
    description:
      'Longtime hobby.',
  },
  {
    id: 'tech', title: 'Tech Challenge', size: 'medium', x: 30, y: 150, w: 240, h: 70, color: 'blue',
    description:
      'Built a foldable wind blocker.',
  },
  {
    id: 'scioly', title: 'LAHS Science Olympiad', size: 'large', x: 310, y: 140, w: 530, h: 83, color: 'lavender', href: 'https://www.lahscioly.org',
    description:
      'I had so much fun building things with friends in Tech Challenge that I decided to bring Science Olympiad back to Los Altos High School.',
  },
  {
    id: 'bell', title: 'Bell.plus', size: 'small', x: 135, y: 0, w: 220, h: 80, color: 'taupe', href: 'https://bell.plus',
    description:
      'Proposed reminder and schedule-sharing features to the original creator, then formed and led a developer team.',
  },
  {
    id: 'strain', title: 'Origami Strain', size: 'large', x: 60, y: 581, w: 360, h: 103, color: 'mint', href: 'https://os.mnk.me/overview.html',
    description:
      'Wanted to understand how folding changes a sheet’s stiffness. I studied Miura-ori structures and built my own solver to calculate strain as they fold.',
  },
  {
    id: 'boomi', title: 'Boomilever', size: 'small', x: 290, y: 247, w: 220, h: 95, color: 'blue',
    description:
      'My favorite SciOly event! Used FEA to improve my structures, shared my designs, jigs, testing setups with SciOly community.',
  },
  {
    id: 'thermo', title: 'Thermodynamics', size: 'small', x: 540, y: 247, w: 215, h: 95, color: 'blue',
    description:
      'Exploring heat transfer brought my interests in physics and chemistry together and deepened my interest in materials science.',
  },
  {
    id: 'summer', title: 'Science Olympiad Summer Training', size: 'small', x: 895, y: 142, w: 285, h: 80, color: 'lavender', href: 'https://summer.lahscioly.org',
    description:
      'Founded a summer training program to help local middle school students prepare for SciOly.',
  },
  {
    id: 'invitational', title: 'Los Altos Science Olympiad Invitational', size: 'small', x: 900, y: 0, w: 280, h: 109, color: 'lavender', href: 'https://invitational.lahscioly.org',
    description:
      'Founded our own invitational to raise funds for our team and give members experience writing tests and running events.',
  },
  {
    id: 'sciolydev', title: 'Scio.ly', size: 'small', x: 390, y: 0, w: 220, h: 80, color: 'taupe', href: 'https://scio.ly',
    description:
      'Suggested improvements to a Discord bot for SciOly practice problems, then joined the development team.',
  },
  {
    id: 'fea', title: 'Learning Finite Element Analysis (FEA)', size: 'large', x: 130, y: 380, w: 425, h: 122, color: 'peach', href: '/fea-course-notes.pdf',
    description:
      'When I couldn’t get Ansys to mesh a thin origami sheet, I wanted to understand how FEA worked. A few courses in engineering math and the finite element method later, I ended up building my own solver.',
  },
  {
    id: 'online', title: 'Online Courses', size: 'small', x: 30, y: 262, w: 215, h: 72, color: 'peach',
    links: [
      { label: 'Matrix Algebra', href: '/matrix-algebra-notes.pdf' },
      { label: 'Engineering Mechanics', href: '/engineering-mechanics-notes.pdf' },
      { label: 'PDEs', href: '/pde-course-notes.pdf' },
    ],
  },
  {
    id: 'courses', title: 'CAD & FEA Courses', size: 'medium', x: 785, y: 247, w: 200, h: 103, color: 'mint',
    description:
      'Turned what I learned through research into 20 CAD and FEA lessons for SciOly community.',
  },
  {
    id: 'pinn', title: 'Learning Physics-Informed Neural Networks (PINNs)', size: 'medium', x: 580, y: 412, w: 410, h: 119, color: 'peach', href: '/pinns',
    description:
      'Since FEA can be computationally expensive, I wanted to explore how AI could make simulations more efficient. I started with variational autoencoders (VAEs) but found it difficult to enforce physical constraints in my models. That led me to study PINNs through NVIDIA PhysicsNeMo Sym and online lectures.',
  },
  {
    id: 'teamy', title: 'Teamy.site', size: 'small', x: 645, y: 0, w: 220, h: 103, color: 'taupe', href: 'https://www.teamy.site/',
    description:
      'As SciOly president, I wanted a better way to manage our team. I contributed to a four-person team in developing a management platform, and shared it with other SciOly teams.',
  },
  {
    id: 'meta', title: 'Metamaterial Inverse Design', size: 'large', x: 460, y: 583, w: 360, h: 103, color: 'mint', href: 'https://mg.mnk.me/overview.html',
    description:
      'Developed a conditional diffusion model to design metamaterials with targeted mechanical properties.',
  },
  {
    id: 'bone', title: 'Bone Density PINNs', size: 'medium', x: 860, y: 585, w: 300, h: 103, color: 'mint',
    description:
      'Applying PINNs to medicine by estimating bone density from mechanical deformation. (In progress)',
  },
  {
    id: 'feai', title: 'FEAI.app', size: 'large', x: 1000, y: 269, w: 180, h: 180, color: 'taupe', href: 'https://www.feai.app',
    description:
      'Wanted to make mechanical simulation easier to use, so I built a browser-based platform that combines CAD, FEA, and AI-assisted modeling.',
  },
];

/** Colour key shown under the map */
const legend: { color: Swatch; label: string }[] = [
  { color: 'blue', label: 'Build Projects' },
  { color: 'taupe', label: 'Software Projects' },
  { color: 'mint', label: 'Research' },
  { color: 'peach', label: 'Learning New Skills' },
  { color: 'lavender', label: 'Community / Leadership' },
];

const byId = Object.fromEntries(nodes.map((n) => [n.id, n])) as Record<string, FlowNode>;

type Side = 'l' | 'r' | 't' | 'b';
type Point = [number, number];
/** [from, side, position along that side (0–1), to, side, position, optional waypoints the curve passes through] */
const connectors: [string, Side, number, string, Side, number, Point[]?][] = [
  ['origami', 'b', 0.3, 'tech', 't', 0.4125], // origami → tech challenge
  ['origami', 'b', 0.02, 'strain', 'l', 0.5], // origami → origami strain
  ['tech', 'r', 0.5, 'scioly', 'l', 0.5422], // tech challenge → science olympiad
  ['bell', 'r', 0.5, 'sciolydev', 'l', 0.5], // bell.plus → scio.ly
  ['sciolydev', 'r', 0.5, 'teamy', 'l', 0.3883], // scio.ly → teamy.site
  ['teamy', 'r', 0.3883, 'invitational', 'l', 0.367], // teamy.site → invitational
  ['scioly', 't', 0.3585, 'sciolydev', 'b', 0.5], // science olympiad → scio.ly
  ['scioly', 't', 0.6736, 'teamy', 'b', 0.1], // science olympiad → teamy.site
  ['scioly', 't', 0.98, 'invitational', 'b', 0.15], // science olympiad → invitational
  ['scioly', 'r', 0.506, 'summer', 'l', 0.5], // science olympiad → summer training
  ['scioly', 'b', 0.1698, 'boomi', 't', 0.5], // science olympiad → boomilever
  ['scioly', 'b', 0.6368, 'thermo', 't', 0.5], // science olympiad → thermodynamics
  ['scioly', 'b', 0.95, 'courses', 't', 0.1425], // science olympiad → CAD & FEA courses
  ['online', 'b', 0.7907, 'fea', 't', 0.1647], // online courses → learning FEA
  ['fea', 't', 0.6353, 'boomi', 'b', 0.5], // learning FEA → boomilever
  ['strain', 't', 0.5, 'fea', 'b', 0.2588], // origami strain → learning FEA
  ['fea', 't', 0.92, 'courses', 'b', 0.3], // learning FEA → CAD & FEA courses
  ['fea', 'r', 0.12, 'feai', 'l', 0.698], // learning FEA → FEAI.app
  ['fea', 'r', 0.55, 'pinn', 'l', 0.2941], // learning FEA → learning PINN
  ['fea', 'b', 0.85, 'meta', 't', 0.0861], // learning FEA → metamaterial inverse design
  ['pinn', 'r', 0.5, 'feai', 'b', 0.25], // learning PINN → FEAI.app
  ['pinn', 'b', 0.1585, 'meta', 't', 0.5139], // learning PINN → metamaterial inverse design
  ['pinn', 'b', 0.7927, 'bone', 't', 0.15], // learning PINN → bone density
];

const VIEW = { x: -5, y: -5, w: 1190, h: 698 };

/** Length of the straight piece leading into each arrowhead */
const RUN_IN = 12;

const normals: Record<Side, [number, number]> = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };

function sidePoint(n: FlowNode, side: Side, f: number): [number, number] {
  if (side === 'l') return [n.x, n.y + n.h * f];
  if (side === 'r') return [n.x + n.w, n.y + n.h * f];
  if (side === 't') return [n.x + n.w * f, n.y];
  return [n.x + n.w * f, n.y + n.h];
}

/**
 * Soft curve leaving and entering perpendicular to the box sides.
 * With waypoints, a smooth curve passes through each of them (Catmull-Rom spline as cubic Béziers).
 */
function connectorPath(from: string, fs: Side, ff: number, to: string, ts: Side, tf: number, via?: Point[]) {
  const [x1, y1] = sidePoint(byId[from], fs, ff);
  const [tx, ty] = sidePoint(byId[to], ts, tf);
  const r = (v: number) => Math.round(v);
  const [ax, ay] = normals[fs];
  const [bx, by] = normals[ts];
  // Stop the curve a little short of the box and finish with a straight run into the arrowhead,
  // so the line always meets the arrowhead squarely in the middle
  const x2 = tx + bx * RUN_IN;
  const y2 = ty + by * RUN_IN;
  const tail = ` L ${r(tx)} ${r(ty)}`;
  if (!via?.length) {
    // Bend only as much as the gap needs: each end's handle is half the distance along that side's normal
    const reach = (nx: number, ny: number) => Math.max(12, Math.min(Math.abs((x2 - x1) * nx + (y2 - y1) * ny) * 0.5, 96));
    const ka = reach(ax, ay);
    const kb = reach(bx, by);
    return `M${r(x1)} ${r(y1)} C ${r(x1 + ax * ka)} ${r(y1 + ay * ka)}, ${r(x2 + bx * kb)} ${r(y2 + by * kb)}, ${r(x2)} ${r(y2)}${tail}`;
  }
  const pts: Point[] = [[x1, y1], ...via, [x2, y2]];
  const last = pts.length - 1;
  const dist = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  // Tangent at each point: out of / into the boxes at the ends, along the neighbours in between
  const tangents: Point[] = pts.map((_, i) => {
    if (i === 0) return [ax * dist(pts[0], pts[1]), ay * dist(pts[0], pts[1])];
    if (i === last) return [-bx * dist(pts[last - 1], pts[last]), -by * dist(pts[last - 1], pts[last])];
    return [(pts[i + 1][0] - pts[i - 1][0]) / 2, (pts[i + 1][1] - pts[i - 1][1]) / 2];
  });
  let d = `M${r(x1)} ${r(y1)}`;
  for (let i = 0; i < last; i++) {
    const [p, q] = [pts[i], pts[i + 1]];
    const [tp, tq] = [tangents[i], tangents[i + 1]];
    d += ` C ${r(p[0] + tp[0] / 3)} ${r(p[1] + tp[1] / 3)}, ${r(q[0] - tq[0] / 3)} ${r(q[1] - tq[1] / 3)}, ${r(q[0])} ${r(q[1])}`;
  }
  return d + tail;
}

function Node({ node }: { node: FlowNode }) {
  const swatch = swatches[node.color];
  const external = node.href !== undefined && !node.href.startsWith('#');

  const body = (
    <g
      className={`flow-node flow-node--${node.size}${node.inline ? ' flow-node--inline' : ''}${node.href ? ' flow-node--link' : ''}`}
    >
      <rect x={node.x} y={node.y} width={node.w} height={node.h} rx={5} fill={swatch.fill} stroke={swatch.stroke} />
      {/* Text is HTML so it wraps; clicks pass through to the link around the box */}
      <foreignObject x={node.x} y={node.y} width={node.w} height={node.h} className="flow-text">
        <div className="flow-box">
          <span className="flow-title">
            {node.title}
            {external && <span className="flow-arrow-glyph"> ↗</span>}
          </span>
          {node.description && <span className="flow-desc">{node.description}</span>}
          {node.links && (
            <span className="flow-desc">
              {node.links.map((link, i) => (
                <Fragment key={link.href}>
                  {i > 0 && ', '}
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                    <span className="flow-arrow-glyph"> ↗</span>
                  </a>
                </Fragment>
              ))}
            </span>
          )}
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
    <section id="progression" className="section section--progression" aria-label="How I got here">
      <svg className="flow" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} aria-label="How I got here">
        <defs>
          <marker
            id="flow-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="8.5"
            markerHeight="8.5"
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

      <ul className="flow-key" aria-label="Key">
        {legend.map(({ color, label }) => (
          <li key={color}>
            <span
              className="flow-key-swatch"
              style={{ background: swatches[color].fill, borderColor: swatches[color].stroke }}
              aria-hidden="true"
            />
            {label}
          </li>
        ))}
      </ul>

      <p className="flow-pdf">
        <a href="/engineering-map.pdf" target="_blank" rel="noopener noreferrer">
          Click here for larger view<span className="arrow" aria-hidden="true">↗</span>
        </a>
      </p>
    </section>
  );
}

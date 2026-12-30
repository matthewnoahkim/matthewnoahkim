import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'PINN Notebooks',
  description: 'Jupyter notebooks from learning physics-informed neural networks, by Matthew Kim.',
};

type Notebook = { title: string; description: string; colabId: string };

const groups: { heading: string; notebooks: Notebook[] }[] = [
  {
    heading: 'PyTorch Basics',
    notebooks: [
      {
        title: 'Tensors',
        description: 'Creating, combining, slicing, and reshaping tensors.',
        colabId: '1aXTkeq61ycfTBdZC_7JumwCpoSdLoN7b',
      },
      {
        title: 'NumPy and GPU',
        description: 'Converting between NumPy arrays and tensors, and moving tensors to the GPU.',
        colabId: '1Ys5ExFdLSjjzdwbhCM6L2nnQHfmF_2Ml',
      },
      {
        title: 'Backpropagation',
        description: 'Computing gradients with PyTorch.',
        colabId: '1nex6D4Z6hn-NgmRlIo84C0ClAFrGbZdq',
      },
    ],
  },
  {
    heading: 'Finite Difference Solvers',
    notebooks: [
      {
        title: '1D Heat Equation',
        description: 'Temperature along a rod with its two ends held at fixed temperatures.',
        colabId: '1WMzONn3LpH4aLUFIkWpmTf6Be_CXJhB2',
      },
      {
        title: '2D Burgers’ Equation',
        description: 'How a square pulse of velocity moves and spreads out over time.',
        colabId: '1VhDMTX0wgaKKZ6HtmnNdX9wbxN6aRI-k',
      },
    ],
  },
  {
    heading: 'Physics-Informed Neural Networks',
    notebooks: [
      {
        title: '1D Burgers’ Equation',
        description: 'A PINN written in PyTorch, trained with Adam and then L-BFGS.',
        colabId: '19oVnFoE8UZClGG6oNyCjAuW4JaAqriNx',
      },
      {
        title: '2D Heat Equation',
        description: 'A PINN written in PyTorch for heat spreading across a square plate.',
        colabId: '1zM1lnBaAxgQOYHW68PQyiHO98S6OjqBK',
      },
      {
        title: '1D Heat Equation',
        description: 'Solving the heat equation with the DeepXDE library.',
        colabId: '19Jz-VT6DP1rRvziLWfcFquSD8gcfnI2U',
      },
      {
        title: 'Navier–Stokes Equations',
        description: 'Steady 2D flow through a channel, solved with DeepXDE.',
        colabId: '1z4XLO0fGA9fA53twgGcNyIRq6d2DAKvU',
      },
    ],
  },
];

export default function PinnsPage() {
  return (
    <div className="origami-page">
      <Link className="back-link" href="/">
        <span aria-hidden="true">←</span> Home
      </Link>
      <header className="origami-header">
        <h1 className="origami-title">PINN Notebooks</h1>
        <p>
          My Jupyter notebooks from learning physics-informed neural networks (PINNs). Each one opens in Google Colab.
        </p>
      </header>

      {groups.map((group) => (
        <section key={group.heading} className="notebook-group">
          <h2 className="fold-title">{group.heading}</h2>
          <ul className="notebook-list">
            {group.notebooks.map((notebook) => (
              <li key={notebook.colabId}>
                <a
                  href={`https://colab.research.google.com/drive/${notebook.colabId}?usp=sharing`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {notebook.title}
                  <span className="arrow" aria-hidden="true">↗</span>
                </a>
                <p>{notebook.description}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

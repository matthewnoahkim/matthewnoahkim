import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description: 'About Matthew Kim - Mechanical Engineer',
};

export default function AboutPage() {
  return (
    <div>
      <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>About</h2>
      
      <p>
        I'm a mechanical engineer with a focus on computational mechanics and advanced materials.
        My work sits at the intersection of simulation, design, and fabrication.
      </p>

      <h3 style={{ fontSize: '16px', marginTop: '30px', marginBottom: '10px' }}>Research Interests</h3>
      <ul style={{ paddingLeft: '20px' }}>
        <li><strong>Finite Element Analysis (FEA)</strong> — Structural analysis, nonlinear mechanics, contact problems</li>
        <li><strong>Reconfigurable Metamaterials</strong> — Programmable structures, auxetic materials, shape-morphing systems</li>
        <li><strong>Web Development</strong> — JavaScript, React, visualization tools for engineering</li>
      </ul>

      <h3 style={{ fontSize: '16px', marginTop: '30px', marginBottom: '10px' }}>Tools I Use</h3>
      <ul style={{ paddingLeft: '20px' }}>
        <li>ANSYS, Abaqus, COMSOL</li>
        <li>MATLAB, Python, NumPy/SciPy</li>
        <li>JavaScript, React, Three.js</li>
        <li>SolidWorks, Fusion 360</li>
      </ul>

      <h3 style={{ fontSize: '16px', marginTop: '30px', marginBottom: '10px' }}>Contact</h3>
      <p>
        Email: <a href="mailto:hello@example.com">hello@example.com</a><br />
        GitHub: <a href="https://github.com" target="_blank" rel="noopener noreferrer">github.com/matthewkim</a><br />
        LinkedIn: <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">linkedin.com/in/matthewkim</a>
      </p>
    </div>
  );
}

import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description: 'About Matthew Kim - High School Student',
};

export default function AboutPage() {
  return (
    <div>
      <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>About</h2>
      
      <p>
        I'm a HS student who spends a lot of time running engineering simulations of my origami models 
        and coding web tools for my Science Olympiad team. I enjoy collaborating with others and 
        working on projects that can benefit my friends and community.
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
        Email: <a href="mailto:mattnoahkim@gmail.com">mattnoahkim@gmail.com</a><br />
        GitHub: <a href="https://github.com/matthewnoahkim" target="_blank" rel="noopener noreferrer">github.com/matthewnoahkim</a><br />
        Discord: <a href="https://discord.com/users/1130877958844846190" target="_blank" rel="noopener noreferrer">mat_thew0812</a>
      </p>
    </div>
  );
}

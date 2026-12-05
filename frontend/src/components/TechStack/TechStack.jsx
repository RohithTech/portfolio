import React from 'react';
import { TechIcon } from './TechIcons';
import { techStack } from '../../data/portfolioData';
import './TechStack.css';

export const TechStack = () => {
  return (
    <div className="tech-stack-container">
      <h4 className="tech-stack-title">Tech I Work With</h4>
      <div className="tech-stack-grid">
        {techStack.slice(0, 8).map((tech) => (
          <div key={tech.name} className="tech-badge" title={tech.name}>
            <TechIcon name={tech.name} size={24} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TechStack;

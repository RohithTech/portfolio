import React from 'react';
import { 
  FaReact, 
  FaNodeJs, 
  FaJs, 
  FaHtml5, 
  FaCss3Alt, 
  FaGitAlt, 
  FaGithub, 
  FaDatabase,
  FaServer,
  FaCode,
  FaColumns,
  FaChartPie,
  FaMobileAlt,
  FaPalette,
  FaCheckCircle
} from 'react-icons/fa';
import { 
  SiMongodb, 
  SiExpress, 
  SiVite 
} from 'react-icons/si';

export const TechIcon = ({ name, size = 28, color }) => {
  const normName = (name || '').toLowerCase().replace(/[\s\-_.]/g, '');

  switch (normName) {
    case 'mongodb':
      return <SiMongodb size={size} color={color || '#47A248'} />;
    case 'express':
    case 'expressjs':
      return <SiExpress size={size} color={color || '#000000'} className="tech-icon-express" />;
    case 'react':
    case 'reactjs':
      return <FaReact size={size} color={color || '#61DAFB'} />;
    case 'node':
    case 'nodejs':
      return <FaNodeJs size={size} color={color || '#339933'} />;
    case 'javascript':
    case 'js':
      return <FaJs size={size} color={color || '#F7DF1E'} />;
    case 'html':
    case 'html5':
      return <FaHtml5 size={size} color={color || '#E34F26'} />;
    case 'css':
    case 'css3':
      return <FaCss3Alt size={size} color={color || '#1572B6'} />;
    case 'git':
      return <FaGitAlt size={size} color={color || '#F05032'} />;
    case 'github':
      return <FaGithub size={size} color={color || '#181717'} className="tech-icon-github" />;
    case 'vite':
    case 'vitejs':
      return <SiVite size={size} color={color || '#646CFF'} />;
    case 'restapi':
    case 'api':
      return <FaServer size={size} color={color || '#0072FF'} />;
    case 'database':
      return <FaDatabase size={size} color={color || '#0072FF'} />;
    case 'dashboardui':
      return <FaColumns size={size} color={color || '#0072FF'} />;
    case 'datavisualization':
      return <FaChartPie size={size} color={color || '#0EA5E9'} />;
    case 'responsivedesign':
      return <FaMobileAlt size={size} color={color || '#0072FF'} />;
    case 'uiux':
      return <FaPalette size={size} color={color || '#8B5CF6'} />;
    case 'formvalidation':
      return <FaCheckCircle size={size} color={color || '#10B981'} />;
    default:
      return <FaCode size={size} color={color || '#0072FF'} />;
  }
};

export default TechIcon;

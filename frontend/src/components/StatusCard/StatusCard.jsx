import React from 'react';
import { personalInfo } from '../../data/portfolioData';
import './StatusCard.css';

export const StatusCard = () => {
  return (
    <div className="status-card">
      <div className="status-header">
        <span className="status-dot">
          <span className="status-dot-ping"></span>
        </span>
        <span className="status-title">{personalInfo.status}</span>
      </div>
      <p className="status-subtext">{personalInfo.statusSubtext}</p>
    </div>
  );
};

export default StatusCard;

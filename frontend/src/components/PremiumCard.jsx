import React from 'react';

const PremiumCard = ({ children, className = '' }) => {
  return (
    <div className={`glass-card p-6 border border-white/20 dark:border-slate-800/40 ${className}`}>
      {children}
    </div>
  );
};

export default PremiumCard;

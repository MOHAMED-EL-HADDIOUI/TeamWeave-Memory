import React from 'react';

export const ButtonPlaceholder: React.FC<{ label: string }> = ({ label }) => {
  return React.createElement('button', null, label);
};

export const UI_VERSION = '1.0.0';

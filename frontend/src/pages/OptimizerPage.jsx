import React, { useState } from 'react';
import OptimizerTool from '../components/OptimizerTool';
import { useTheme } from '../context/ThemeContext';

export default function OptimizerPage({ baseFeatures: sharedBase, setBaseFeatures: setSharedBase, onOpenSimulator }) {
  const { colors } = useTheme();

  const [localBase, setLocalBase] = useState({
    Relative_Compactness: 0.82,
    Surface_Area: 612.5,
    Wall_Area: 318.5,
    Roof_Area: 147.0,
    Overall_Height: 7.0,
    Orientation: 2,
    Glazing_Area: 0.25,
    Glazing_Area_Distribution: 2,
  });

  const baseFeatures = sharedBase || localBase;
  const setBaseFeatures = setSharedBase || setLocalBase;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ borderBottom: `1px solid ${colors.border}`, paddingBottom: '16px' }}>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '800',
          letterSpacing: '-0.02em',
          color: colors.textPrimary,
          margin: 0
        }}>
          Architectural Energy Optimization Engine
        </h2>
        <p style={{ fontSize: '13px', color: colors.textSecondary, margin: '4px 0 0 0' }}>
          Lock 7 baseline architectural features (synced with the 3D Simulator) and sweep 1 target parameter to pinpoint the lowest combined thermal load.
        </p>
      </div>

      <OptimizerTool
        baseFeatures={baseFeatures}
        setBaseFeatures={setBaseFeatures}
        onOpenSimulator={onOpenSimulator}
      />
    </div>
  );
}

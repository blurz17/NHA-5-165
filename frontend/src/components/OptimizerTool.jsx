import React, { useState } from 'react';
import { optimizeParameter } from '../services/prediction';
import { useTheme } from '../context/ThemeContext';

export default function OptimizerTool({ baseFeatures, setBaseFeatures, onOpenSimulator }) {
  const { isDark, colors } = useTheme();

  const [param, setParam] = useState('Glazing_Area');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const paramOptions = [
    {
      value: 'Glazing_Area',
      label: 'Glazing Area Ratio (0.00 to 0.40)',
      sweepPreview: 'Sweeps: 0% → 10% → 25% → 40%',
      desc: 'Tests window-to-wall ratios while holding the other 7 building parameters fixed.'
    },
    {
      value: 'Orientation',
      label: 'Orientation (North, East, South, West)',
      sweepPreview: 'Sweeps: North (2) → East (3) → South (4) → West (5)',
      desc: 'Rotates building cardinal azimuth while holding the other 7 parameters fixed.'
    },
    {
      value: 'Relative_Compactness',
      label: 'Relative Compactness (0.64 to 0.98)',
      sweepPreview: 'Sweeps: 0.64 → 0.74 → 0.82 → 0.90 → 0.98',
      desc: 'Tests sprawling-to-compact building massing while holding the other 7 parameters fixed.'
    },
  ];

  const presets = [
    {
      name: 'Compact High-Rise',
      icon: '🏙️',
      values: { Relative_Compactness: 0.98, Surface_Area: 514.5, Wall_Area: 294.0, Roof_Area: 110.25, Overall_Height: 7.0, Orientation: 2, Glazing_Area: 0.10, Glazing_Area_Distribution: 1 }
    },
    {
      name: 'Reference Mid-Compact',
      icon: '🏘️',
      values: { Relative_Compactness: 0.82, Surface_Area: 612.5, Wall_Area: 318.5, Roof_Area: 147.0, Overall_Height: 7.0, Orientation: 2, Glazing_Area: 0.25, Glazing_Area_Distribution: 2 }
    },
    {
      name: 'Sprawling Low-Rise',
      icon: '🏡',
      values: { Relative_Compactness: 0.64, Surface_Area: 784.0, Wall_Area: 343.0, Roof_Area: 220.50, Overall_Height: 3.5, Orientation: 4, Glazing_Area: 0.25, Glazing_Area_Distribution: 3 }
    },
  ];

  const handleBaselineChange = (field, rawVal) => {
    if (!setBaseFeatures) return;
    const numVal = Number.isNaN(parseFloat(rawVal)) ? 0 : parseFloat(rawVal);
    setBaseFeatures((prev) => {
      const next = { ...prev, [field]: numVal };
      if (field === 'Glazing_Area') {
        if (numVal === 0) next.Glazing_Area_Distribution = 0;
        else if (Number(prev.Glazing_Area_Distribution) === 0) next.Glazing_Area_Distribution = 1;
      } else if (field === 'Glazing_Area_Distribution') {
        if (numVal === 0) next.Glazing_Area = 0.0;
        else if (Number(prev.Glazing_Area) === 0) next.Glazing_Area = 0.10;
      }
      return next;
    });
  };

  const handleApplyOptimal = () => {
    if (!results || !setBaseFeatures) return;
    handleBaselineChange(param, results.optimal_value);
    if (onOpenSimulator) onOpenSimulator();
  };

  const getOrientationName = (val) => {
    switch (Number(val)) {
      case 2: return '2 (North)';
      case 3: return '3 (East)';
      case 4: return '4 (South)';
      case 5: return '5 (West)';
      default: return val;
    }
  };

  const handleRun = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await optimizeParameter(baseFeatures, param);
      setResults(res);
    } catch (e) {
      console.error(e);
      setError('Optimization query failed. Ensure backend service is reachable.');
    } finally {
      setLoading(false);
    }
  };

  const renderBadge = (fieldName) => {
    const isSwept = param === fieldName;
    return (
      <span style={{
        fontSize: '10px',
        fontWeight: '800',
        padding: '2px 7px',
        borderRadius: '999px',
        letterSpacing: '0.03em',
        backgroundColor: isSwept
          ? (isDark ? 'rgba(16, 185, 129, 0.22)' : '#d1fae5')
          : (isDark ? 'rgba(148, 163, 184, 0.16)' : '#e2e8f0'),
        color: isSwept ? '#10b981' : colors.textSecondary,
        border: isSwept ? '1px solid #10b981' : '1px solid transparent'
      }}>
        {isSwept ? '⚡ SWEEPING' : '🔒 FIXED'}
      </span>
    );
  };

  const cardStyle = (fieldName) => {
    const isSwept = param === fieldName;
    return {
      backgroundColor: isSwept
        ? (isDark ? 'rgba(16, 185, 129, 0.08)' : '#ecfdf5')
        : colors.bgSubtle,
      padding: '12px 14px',
      borderRadius: '10px',
      border: isSwept ? '1.5px solid #10b981' : `1px solid ${colors.borderSubtle || colors.border}`,
      transition: 'all 0.15s ease',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: '8px'
    };
  };

  const activeOption = paramOptions.find((o) => o.value === param);

  return (
    <div style={{
      backgroundColor: colors.bgCard,
      borderRadius: '16px',
      padding: '28px',
      boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.06)',
      border: `1px solid ${colors.border}`,
      display: 'flex',
      flexDirection: 'column',
      gap: '24px'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ fontSize: '20px' }}>🎯</span>
            <h2 style={{ fontSize: '18px', fontWeight: '800', color: colors.textPrimary, margin: 0 }}>
              Passive Design Architectural Optimizer
            </h2>
          </div>
          <p style={{ fontSize: '13px', color: colors.textSecondary, margin: 0 }}>
            Holds <strong>7 baseline building features fixed</strong> and sweeps <strong>1 target parameter</strong> to pinpoint the lowest combined annual heating &amp; cooling load.
          </p>
        </div>

        {/* Baseline Archetype Presets */}
        {setBaseFeatures && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {presets.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setBaseFeatures(p.values)}
                style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  padding: '6px 10px',
                  backgroundColor: isDark ? '#1e293b' : '#f1f5f9',
                  border: `1px solid ${colors.border}`,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  color: colors.textPrimary,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <span>{p.icon}</span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Step 1: Select Parameter to Sweep + Run Button */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '16px',
        alignItems: 'center',
        backgroundColor: colors.bgSurface,
        padding: '16px 18px',
        borderRadius: '12px',
        border: `1px solid ${colors.border}`
      }}>
        <div style={{ flex: 1, minWidth: '260px' }}>
          <label style={{
            display: 'block',
            fontSize: '11px',
            fontWeight: '800',
            color: colors.textSecondary,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: '6px'
          }}>
            1. Select Target Parameter to Sweep (Varied Automatically):
          </label>
          <select
            value={param}
            onChange={(e) => {
              setParam(e.target.value);
              setResults(null);
            }}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '8px',
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.bgInput,
              color: colors.textPrimary,
              fontSize: '13px',
              fontWeight: '600',
              outline: 'none'
            }}
          >
            {paramOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {activeOption && (
            <div style={{ fontSize: '11px', color: '#10b981', fontWeight: '700', marginTop: '6px' }}>
              {activeOption.sweepPreview}
            </div>
          )}
        </div>

        <button
          onClick={handleRun}
          disabled={loading}
          style={{
            padding: '12px 24px',
            borderRadius: '8px',
            border: 'none',
            fontSize: '13px',
            fontWeight: '700',
            cursor: loading ? 'not-allowed' : 'pointer',
            backgroundColor: '#10b981',
            color: '#ffffff',
            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s ease',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? (
            <>
              <span>⏳</span>
              Optimizing...
            </>
          ) : (
            <>
              <span>⚡</span>
              Run Optimization Sweep
            </>
          )}
        </button>
      </div>

      {/* Step 2: Visible & Editable Baseline Building Configuration (7 Fixed + 1 Swept) */}
      <div style={{
        backgroundColor: colors.bgSurface,
        padding: '18px',
        borderRadius: '12px',
        border: `1px solid ${colors.border}`,
        display: 'flex',
        flexDirection: 'column',
        gap: '14px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <span style={{
              fontSize: '11px',
              fontWeight: '800',
              color: colors.textSecondary,
              textTransform: 'uppercase',
              letterSpacing: '0.04em'
            }}>
              2. Baseline Building Parameters (7 Fixed Constants • 1 Active Sweep Target)
            </span>
            <p style={{ fontSize: '12px', color: colors.textMuted, margin: '2px 0 0 0' }}>
              Synced with the 3D Simulator tab — adjust any <strong>🔒 FIXED</strong> field below to test optimization under a different building design.
            </p>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px'
        }}>
          {/* 1. Relative Compactness */}
          <div style={cardStyle('Relative_Compactness')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: colors.textPrimary }}>Relative Compactness</span>
              {renderBadge('Relative_Compactness')}
            </div>
            {param === 'Relative_Compactness' ? (
              <div style={{ fontSize: '11px', color: '#10b981', fontWeight: '700', fontFamily: 'monospace' }}>
                0.64 → 0.74 → 0.82 → 0.90 → 0.98
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#38bdf8', fontWeight: '700' }}>
                  {baseFeatures.Relative_Compactness}
                </div>
                <input
                  type="range"
                  min="0.62"
                  max="0.98"
                  step="0.02"
                  value={baseFeatures.Relative_Compactness}
                  onChange={(e) => handleBaselineChange('Relative_Compactness', e.target.value)}
                  style={{ width: '100%', marginTop: '4px', accentColor: '#38bdf8' }}
                />
              </div>
            )}
          </div>

          {/* 2. Surface Area */}
          <div style={cardStyle('Surface_Area')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: colors.textPrimary }}>Surface Area</span>
              {renderBadge('Surface_Area')}
            </div>
            <div>
              <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#38bdf8', fontWeight: '700' }}>
                {baseFeatures.Surface_Area} m²
              </div>
              <input
                type="range"
                min="514.5"
                max="808.5"
                step="24.5"
                value={baseFeatures.Surface_Area}
                onChange={(e) => handleBaselineChange('Surface_Area', e.target.value)}
                style={{ width: '100%', marginTop: '4px', accentColor: '#38bdf8' }}
              />
            </div>
          </div>

          {/* 3. Wall Area */}
          <div style={cardStyle('Wall_Area')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: colors.textPrimary }}>Wall Area</span>
              {renderBadge('Wall_Area')}
            </div>
            <div>
              <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#38bdf8', fontWeight: '700' }}>
                {baseFeatures.Wall_Area} m²
              </div>
              <input
                type="range"
                min="245.0"
                max="416.5"
                step="12.25"
                value={baseFeatures.Wall_Area}
                onChange={(e) => handleBaselineChange('Wall_Area', e.target.value)}
                style={{ width: '100%', marginTop: '4px', accentColor: '#38bdf8' }}
              />
            </div>
          </div>

          {/* 4. Roof Area */}
          <div style={cardStyle('Roof_Area')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: colors.textPrimary }}>Roof Area</span>
              {renderBadge('Roof_Area')}
            </div>
            <div>
              <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#38bdf8', fontWeight: '700' }}>
                {baseFeatures.Roof_Area} m²
              </div>
              <input
                type="range"
                min="110.25"
                max="220.50"
                step="12.25"
                value={baseFeatures.Roof_Area}
                onChange={(e) => handleBaselineChange('Roof_Area', e.target.value)}
                style={{ width: '100%', marginTop: '4px', accentColor: '#38bdf8' }}
              />
            </div>
          </div>

          {/* 5. Overall Height */}
          <div style={cardStyle('Overall_Height')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: colors.textPrimary }}>Overall Height</span>
              {renderBadge('Overall_Height')}
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { label: '1 Story (3.5m)', val: 3.5 },
                { label: '2 Stories (7.0m)', val: 7.0 }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => handleBaselineChange('Overall_Height', opt.val)}
                  style={{
                    flex: 1,
                    padding: '6px 4px',
                    borderRadius: '6px',
                    border: `1px solid ${Number(baseFeatures.Overall_Height) === opt.val ? '#3b82f6' : colors.border}`,
                    backgroundColor: Number(baseFeatures.Overall_Height) === opt.val ? (isDark ? 'rgba(59,130,246,0.2)' : '#eff6ff') : 'transparent',
                    color: Number(baseFeatures.Overall_Height) === opt.val ? '#3b82f6' : colors.textSecondary,
                    fontWeight: '700',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 6. Cardinal Orientation */}
          <div style={cardStyle('Orientation')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: colors.textPrimary }}>Orientation</span>
              {renderBadge('Orientation')}
            </div>
            {param === 'Orientation' ? (
              <div style={{ fontSize: '11px', color: '#10b981', fontWeight: '700', fontFamily: 'monospace' }}>
                North (2) → East (3) → South (4) → West (5)
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                {[
                  { code: 2, icon: 'N' },
                  { code: 3, icon: 'E' },
                  { code: 4, icon: 'S' },
                  { code: 5, icon: 'W' }
                ].map((d) => (
                  <button
                    key={d.code}
                    type="button"
                    onClick={() => handleBaselineChange('Orientation', d.code)}
                    style={{
                      padding: '6px 2px',
                      borderRadius: '6px',
                      border: `1px solid ${Number(baseFeatures.Orientation) === d.code ? '#3b82f6' : colors.border}`,
                      backgroundColor: Number(baseFeatures.Orientation) === d.code ? (isDark ? 'rgba(59,130,246,0.2)' : '#eff6ff') : 'transparent',
                      color: Number(baseFeatures.Orientation) === d.code ? '#3b82f6' : colors.textSecondary,
                      fontWeight: '700',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    {d.icon}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 7. Glazing Area */}
          <div style={cardStyle('Glazing_Area')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: colors.textPrimary }}>Glazing Area</span>
              {renderBadge('Glazing_Area')}
            </div>
            {param === 'Glazing_Area' ? (
              <div style={{ fontSize: '11px', color: '#10b981', fontWeight: '700', fontFamily: 'monospace' }}>
                0% → 10% → 25% → 40%
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
                {[
                  { val: 0.0, label: '0%' },
                  { val: 0.10, label: '10%' },
                  { val: 0.25, label: '25%' },
                  { val: 0.40, label: '40%' }
                ].map((g) => (
                  <button
                    key={g.val}
                    type="button"
                    onClick={() => handleBaselineChange('Glazing_Area', g.val)}
                    style={{
                      padding: '6px 2px',
                      borderRadius: '6px',
                      border: `1px solid ${Number(baseFeatures.Glazing_Area) === g.val ? '#0284c7' : colors.border}`,
                      backgroundColor: Number(baseFeatures.Glazing_Area) === g.val ? (isDark ? 'rgba(2,132,199,0.2)' : '#e0f2fe') : 'transparent',
                      color: Number(baseFeatures.Glazing_Area) === g.val ? '#0284c7' : colors.textSecondary,
                      fontWeight: '700',
                      fontSize: '11px',
                      cursor: 'pointer'
                    }}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 8. Glazing Distribution */}
          <div style={cardStyle('Glazing_Area_Distribution')}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: colors.textPrimary }}>Glazing Distribution</span>
              {renderBadge('Glazing_Area_Distribution')}
            </div>
            <select
              value={baseFeatures.Glazing_Area_Distribution}
              onChange={(e) => handleBaselineChange('Glazing_Area_Distribution', e.target.value)}
              style={{
                width: '100%',
                padding: '6px 8px',
                borderRadius: '6px',
                border: `1px solid ${colors.border}`,
                backgroundColor: colors.bgInput || (isDark ? '#1e293b' : '#ffffff'),
                color: colors.textPrimary,
                fontSize: '11px',
                fontWeight: '600'
              }}
            >
              <option value="0">0: None (No Windows)</option>
              <option value="1">1: Uniform (All Facades)</option>
              <option value="2">2: North Dominant</option>
              <option value="3">3: East Dominant</option>
              <option value="4">4: South Dominant</option>
              <option value="5">5: West Dominant</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#fee2e2',
          border: '1px solid #f87171',
          color: '#991b1b',
          padding: '12px 16px',
          borderRadius: '8px',
          fontSize: '13px'
        }}>
          {error}
        </div>
      )}

      {/* Results Rendering */}
      {results && results.evaluations && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Best Recommendation Banner */}
          <div style={{
            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ecfdf5',
            border: '1px solid #10b981',
            borderRadius: '12px',
            padding: '18px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              <span style={{
                fontSize: '11px',
                fontWeight: '800',
                color: '#059669',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Optimal Architectural Recommendation
              </span>
              <h4 style={{
                fontSize: '16px',
                fontWeight: '700',
                color: colors.textPrimary,
                margin: '4px 0 0 0'
              }}>
                Best Value: <strong style={{ color: '#10b981' }}>
                  {param === 'Orientation' ? getOrientationName(results.optimal_value) : results.optimal_value}
                </strong>
              </h4>
              <p style={{ fontSize: '12px', color: colors.textSecondary, margin: '2px 0 0 0' }}>
                Yields the lowest combined annual energy load across heating and cooling demands for your fixed baseline building.
              </p>
              {setBaseFeatures && (
                <button
                  type="button"
                  onClick={handleApplyOptimal}
                  style={{
                    marginTop: '10px',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #10b981',
                    backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#ffffff',
                    color: '#059669',
                    fontSize: '11px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  ✓ Apply Best Value &amp; View in 3D Simulator
                </button>
              )}
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '12px', color: colors.textMuted }}>Minimum Total Load:</span>
              <div style={{ fontSize: '24px', fontWeight: '900', color: '#10b981', fontFamily: 'monospace' }}>
                {results.lowest_total_load} <span style={{ fontSize: '13px' }}>kWh/m²</span>
              </div>
            </div>
          </div>

          {/* Sweep Permutations Table */}
          <div style={{ overflowX: 'auto', borderRadius: '12px', border: `1px solid ${colors.border}` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: colors.bgSurface, borderBottom: `2px solid ${colors.border}` }}>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: colors.textSecondary }}>Sweep Value</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: colors.textSecondary }}>Heating Load</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: colors.textSecondary }}>Cooling Load</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: colors.textSecondary }}>Total Energy Load</th>
                  <th style={{ padding: '12px 16px', fontWeight: '700', color: colors.textSecondary }}>Comparative Delta</th>
                </tr>
              </thead>
              <tbody>
                {results.evaluations.map((row, idx) => {
                  const isBest = row.total_load === results.lowest_total_load;
                  const delta = (row.total_load - results.lowest_total_load).toFixed(2);
                  const displayVal = param === 'Orientation' ? getOrientationName(row.param_value) : row.param_value;

                  return (
                    <tr
                      key={idx}
                      style={{
                        borderBottom: `1px solid ${colors.border}`,
                        backgroundColor: isBest ? (isDark ? 'rgba(16, 185, 129, 0.12)' : '#f0fdf4') : 'transparent',
                        fontWeight: isBest ? '700' : 'normal'
                      }}
                    >
                      <td style={{ padding: '12px 16px', color: colors.textPrimary, fontFamily: 'monospace' }}>
                        {displayVal} {isBest && <span style={{ marginLeft: '6px', color: '#10b981', fontSize: '11px' }}>★ BEST</span>}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#ef4444', fontFamily: 'monospace' }}>
                        {row.heating_load} kWh/m²
                      </td>
                      <td style={{ padding: '12px 16px', color: '#0ea5e9', fontFamily: 'monospace' }}>
                        {row.cooling_load} kWh/m²
                      </td>
                      <td style={{ padding: '12px 16px', color: colors.textPrimary, fontFamily: 'monospace', fontWeight: '700' }}>
                        {row.total_load} kWh/m²
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {isBest ? (
                          <span style={{ color: '#10b981', fontSize: '12px', fontWeight: '700' }}>Baseline (0.00)</span>
                        ) : (
                          <span style={{ color: '#f59e0b', fontSize: '12px', fontFamily: 'monospace' }}>+{delta} kWh/m²</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

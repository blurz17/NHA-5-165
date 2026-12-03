import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const AWS_STEPS = [
  {
    step: '01',
    title: 'FinOps Budget Guardrail ($10 Limit)',
    service: 'AWS Budgets',
    img: '/aws/01_aws_cost_budget.png',
    desc: 'Configured proactive monthly cost monitoring in AWS Billing & Cost Management before provisioning ML compute.'
  },
  {
    step: '02',
    title: 'IAM Execution Role & S3 Policies',
    service: 'AWS IAM',
    img: '/aws/02_iam_role_policies.png',
    desc: 'Created SageMakerBuildingEnargyRole with AmazonSageMakerFullAccess and custom inline S3 access policies.'
  },
  {
    step: '03',
    title: 'Cloud Data Lake & Model Registry',
    service: 'Amazon S3',
    img: '/aws/03_s3_bucket_structure.png',
    desc: 'Organized S3 prefixes into data/, models/ (model.tar.gz), results/, and tuning/ in us-east-1.'
  },
  {
    step: '04',
    title: 'Managed Cloud ML Workstation',
    service: 'SageMaker Notebook',
    img: '/aws/04_sagemaker_notebook_inservice.png',
    desc: 'Provisioned building-energy-notebook (ml.t3.medium) in InService state for cloud training and tuning.'
  },
  {
    step: '05',
    title: 'Linux Conda Compute Environment',
    service: 'SageMaker Terminal',
    img: '/aws/05_sagemaker_linux_environment.png',
    desc: 'Verified isolated ec2-user Conda Python environment and SageMaker workspace mounts.'
  },
  {
    step: '06',
    title: 'Cloud Training & Artifact Packaging',
    service: 'SageMaker Jupyter',
    img: '/aws/06_sagemaker_artifacts_packaging.png',
    desc: 'Generated and archived all EDA plots, fitted preprocessors, data splits, and trained .joblib models.'
  },
  {
    step: '07',
    title: 'Endpoint Deploy & Live Boto3 Test',
    service: 'SageMaker Runtime',
    img: '/aws/07_sagemaker_training_and_invoke.png',
    desc: 'Uploaded model.tar.gz to S3, deployed the endpoint, and verified predicted vs. actual Heating & Cooling loads.'
  },
  {
    step: '08',
    title: 'Live Cloud Inference Endpoint',
    service: 'SageMaker Endpoint',
    img: '/aws/08_sagemaker_endpoint_inservice.png',
    desc: 'Production SageMaker endpoint running InService in us-east-1, invoked securely by FastAPI via boto3.'
  },
  {
    step: '09',
    title: 'Post-Training Compute Shutdown',
    service: 'Cloud FinOps',
    img: '/aws/09_sagemaker_notebook_stopped.png',
    desc: 'Stopped the ml.t3.medium notebook instance after deployment so zero idle notebook charges accrue.'
  }
];

export default function DocsPage() {
  const { isDark, colors } = useTheme();
  const [selectedImg, setSelectedImg] = useState(null);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
      maxWidth: '1160px',
      margin: '0 auto'
    }}>
      <div style={{ borderBottom: `1px solid ${colors.border}`, paddingBottom: '16px' }}>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '800',
          letterSpacing: '-0.02em',
          color: colors.textPrimary,
          margin: 0
        }}>
          System Architecture, DEPI Infographic &amp; AWS Cloud MLOps
        </h2>
        <p style={{ fontSize: '13px', color: colors.textSecondary, margin: '4px 0 0 0' }}>
          DEPI Graduation Project &bull; AWS Machine Learning Track &bull; Team CloudXAi (NHA-5-165)
        </p>
      </div>

      {/* Executive DEPI Infographic Showcase */}
      <div style={{
        backgroundColor: colors.bgCard,
        borderRadius: '16px',
        padding: '24px',
        boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.06)',
        border: `1px solid ${colors.border}`,
        display: 'flex',
        flexDirection: 'column',
        gap: '14px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#38bdf8', margin: 0 }}>
              Executive Project Roadmap Infographic (16:9)
            </h3>
            <p style={{ fontSize: '12.5px', color: colors.textSecondary, margin: '2px 0 0 0' }}>
              30-second end-to-end visual summary of THERMOX AI architecture, 10 ML models, AWS integration, and deliverables (click image to zoom).
            </p>
          </div>
          <a
            href="/infographic.png"
            target="_blank"
            rel="noreferrer"
            style={{
              fontSize: '12px',
              fontWeight: '700',
              color: '#ffffff',
              background: 'linear-gradient(135deg, #1d4ed8 0%, #0891b2 100%)',
              padding: '7px 14px',
              borderRadius: '8px',
              textDecoration: 'none'
            }}
          >
            Open Full 2560×1440 Slide ↗
          </a>
        </div>
        <img
          src="/infographic.png"
          alt="THERMOX AI DEPI Executive Roadmap Infographic"
          onClick={() => setSelectedImg({ img: '/infographic.png', title: 'THERMOX AI — DEPI Executive Roadmap Infographic (2560×1440)' })}
          style={{
            width: '100%',
            borderRadius: '12px',
            border: `1px solid ${colors.border}`,
            cursor: 'zoom-in',
            display: 'block'
          }}
        />
      </div>

      {/* AWS Cloud Integration Purpose & Evidence Gallery */}
      <div style={{
        backgroundColor: colors.bgCard,
        borderRadius: '16px',
        padding: '28px',
        boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.06)',
        border: `1px solid ${colors.border}`,
        lineHeight: '1.7',
        display: 'flex',
        flexDirection: 'column',
        gap: '22px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#f59e0b', margin: 0 }}>
              1. Purpose of AWS Cloud Integration in THERMOX AI
            </h3>
            <span style={{
              fontSize: '11px',
              fontWeight: '700',
              padding: '3px 10px',
              borderRadius: '999px',
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.18)' : '#fffbeb',
              color: '#d97706',
              border: '1px solid rgba(245, 158, 11, 0.4)'
            }}>
              us-east-1 &bull; Amazon S3 + SageMaker Endpoint
            </span>
          </div>
          <p style={{ color: colors.textSecondary, fontSize: '14px', margin: 0 }}>
            Instead of coupling heavy ML model execution inside the web server, THERMOX AI decouples model training, artifact storage, and live inference onto <strong>AWS Cloud</strong>: the React 3D UI sends user parameters to the <strong>FastAPI Gateway</strong> (Render), which invokes our live <strong>Amazon SageMaker Inference Endpoint</strong> using IAM SigV4-authenticated <code>boto3</code> calls (keeping cloud credentials strictly server-side), retrieves real-time Heating &amp; Cooling load predictions backed by <code>model.tar.gz</code> in <strong>Amazon S3</strong>, and returns them to the browser with automatic local-bundle fallback resilience.
          </p>
        </div>

        {/* 4 AWS Pillars */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: '12px'
        }}>
          {[
            { icon: '🪣', name: 'Amazon S3 Data & Model Lake', desc: 'Versioned cloud storage for processed train/test splits, EDA/tuning reports, and packaged model.tar.gz archives.' },
            { icon: '🧠', name: 'SageMaker Inference Endpoint', desc: 'Hosts the trained multi-model bundle InService for low-latency JSON predictions via sagemaker-runtime.' },
            { icon: '📓', name: 'SageMaker Notebook (ml.t3.medium)', desc: 'Managed Linux Conda compute used for training & packaging, then stopped post-deploy to eliminate idle cost.' },
            { icon: '🛡️', name: 'AWS IAM & Budgets Governance', desc: 'Least-privilege SageMakerBuildingEnargyRole policies plus a $10.00 monthly FinOps budget alert guardrail.' }
          ].map((item) => (
            <div key={item.name} style={{
              backgroundColor: colors.bgSurface,
              padding: '14px',
              borderRadius: '10px',
              border: `1px solid ${colors.border}`
            }}>
              <div style={{ fontWeight: '800', color: colors.textPrimary, fontSize: '13.5px', marginBottom: '4px' }}>
                {item.icon} {item.name}
              </div>
              <p style={{ fontSize: '12px', color: colors.textSecondary, margin: 0 }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* 9-Step AWS Console Screenshots Grid */}
        <div>
          <h4 style={{ fontSize: '15px', fontWeight: '800', color: colors.textPrimary, margin: '0 0 12px 0' }}>
            Verified AWS MLOps Implementation Walkthrough (Click any screenshot to enlarge)
          </h4>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '16px'
          }}>
            {AWS_STEPS.map((s) => (
              <div
                key={s.step}
                onClick={() => setSelectedImg({ img: s.img, title: `Step ${s.step}: ${s.title} (${s.service})` })}
                style={{
                  backgroundColor: colors.bgSurface,
                  borderRadius: '12px',
                  border: `1px solid ${colors.border}`,
                  overflow: 'hidden',
                  cursor: 'zoom-in',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <img
                  src={s.img}
                  alt={s.title}
                  loading="lazy"
                  style={{ width: '100%', height: '175px', objectFit: 'cover', borderBottom: `1px solid ${colors.border}` }}
                />
                <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', fontWeight: '800', color: '#f59e0b', fontFamily: 'monospace' }}>
                      STEP {s.step} &bull; {s.service}
                    </span>
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: '800', color: colors.textPrimary }}>
                    {s.title}
                  </div>
                  <p style={{ fontSize: '12px', color: colors.textSecondary, margin: 0, lineHeight: '1.45' }}>
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Technical Feature Dictionary & Pipeline Spec */}
      <div style={{
        backgroundColor: colors.bgCard,
        borderRadius: '16px',
        padding: '28px',
        boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.06)',
        border: `1px solid ${colors.border}`,
        lineHeight: '1.7',
        display: 'flex',
        flexDirection: 'column',
        gap: '28px'
      }}>
        <div>
          <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#38bdf8', marginBottom: '12px' }}>
            2. Architectural Feature Dictionary (8 Inputs)
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '12px'
          }}>
            {[
              { code: 'X1', name: 'Relative Compactness', range: '0.62 – 0.98', desc: 'Ratio of building volume to envelope surface area. Higher values indicate cube-like compact structures.' },
              { code: 'X2', name: 'Surface Area', range: '514.5 – 808.5 m²', desc: 'Total external boundary surface area in contact with ambient climate.' },
              { code: 'X3', name: 'Wall Area', range: '245.0 – 416.5 m²', desc: 'Total vertical exterior perimeter wall area.' },
              { code: 'X4', name: 'Roof Area', range: '110.25 – 220.50 m²', desc: 'Horizontal top ceiling surface area directly exposed to solar radiation.' },
              { code: 'X5', name: 'Overall Height', range: '3.5 or 7.0 m', desc: 'Vertical height: 3.5m corresponds to single-story; 7.0m corresponds to 2-story.' },
              { code: 'X6', name: 'Orientation', range: '2, 3, 4, 5', desc: 'Cardinal direction: 2 = North, 3 = East, 4 = South, 5 = West.' },
              { code: 'X7', name: 'Glazing Area', range: '0.00 – 0.40', desc: 'Fenestration ratio (percentage of wall area fitted with glass windows).' },
              { code: 'X8', name: 'Glazing Distribution', range: '0 – 5', desc: 'Spatial placement: 0=None, 1=Uniform, 2=North, 3=East, 4=South, 5=West.' }
            ].map((f) => (
              <div key={f.code} style={{
                backgroundColor: colors.bgSurface,
                padding: '14px',
                borderRadius: '10px',
                border: `1px solid ${colors.border}`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontWeight: '800', color: colors.textPrimary, fontSize: '13px' }}>
                    {f.name} <code style={{ color: '#38bdf8' }}>({f.code})</code>
                  </span>
                  <span style={{ fontSize: '11px', color: colors.textMuted, fontFamily: 'monospace' }}>
                    {f.range}
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: colors.textSecondary, margin: 0 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#38bdf8', marginBottom: '8px' }}>
            3. Engineered Thermodynamic Features
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{
              backgroundColor: colors.bgSurface,
              padding: '12px 16px',
              borderRadius: '8px',
              border: `1px solid ${colors.border}`,
              fontFamily: 'monospace',
              fontSize: '13px'
            }}>
              <strong style={{ color: colors.textPrimary }}>Wall_Surface_Ratio</strong> = Wall_Area / Surface_Area
              <span style={{ color: colors.textMuted, marginLeft: '12px', fontSize: '12px' }}>
                (Isolates vertical facade proportion relative to total building envelope)
              </span>
            </div>
            <div style={{
              backgroundColor: colors.bgSurface,
              padding: '12px 16px',
              borderRadius: '8px',
              border: `1px solid ${colors.border}`,
              fontFamily: 'monospace',
              fontSize: '13px'
            }}>
              <strong style={{ color: colors.textPrimary }}>Glazing_x_Height</strong> = Glazing_Area * Overall_Height
              <span style={{ color: colors.textMuted, marginLeft: '12px', fontSize: '12px' }}>
                (Models total vertical fenestration exposure driving solar heat gain)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Zooming Infographic or AWS Screenshots */}
      {selectedImg && (
        <div
          onClick={() => setSelectedImg(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.86)',
            backdropFilter: 'blur(6px)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            cursor: 'zoom-out'
          }}
        >
          <div style={{
            maxWidth: '1280px',
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
            color: '#ffffff'
          }}>
            <span style={{ fontWeight: '700', fontSize: '15px' }}>{selectedImg.title}</span>
            <button
              onClick={() => setSelectedImg(null)}
              style={{
                background: 'rgba(255,255,255,0.15)',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '8px',
                padding: '6px 14px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              ✕ Close
            </button>
          </div>
          <img
            src={selectedImg.img}
            alt={selectedImg.title}
            style={{
              maxWidth: '95vw',
              maxHeight: '82vh',
              borderRadius: '12px',
              boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
              border: '1px solid rgba(255,255,255,0.2)'
            }}
          />
        </div>
      )}
    </div>
  );
}

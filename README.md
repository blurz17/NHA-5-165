# THERMOX AI: Building Energy Efficiency Prediction & 3D Digital Twin

[![Live Web Application](https://img.shields.io/badge/Vercel-Live%20App-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://thermoxai.vercel.app/)
[![API Swagger Docs](https://img.shields.io/badge/Render-API%20Docs-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://thermox-ai.onrender.com/docs)
[![AWS Cloud](https://img.shields.io/badge/AWS%20Cloud-S3%20%26%20IAM-232F3E?style=for-the-badge&logo=amazonaws&logoColor=FF9900)](docs/aws_cloud_architecture.md)
[![Amazon SageMaker](https://img.shields.io/badge/Amazon%20SageMaker-Live%20Endpoint-FF9900?style=for-the-badge&logo=amazonsagemaker&logoColor=white)](docs/aws_cloud_architecture.md)
[![Google Colab](https://img.shields.io/badge/Google%20Colab-Research%20Notebook-F9AB00?style=for-the-badge&logo=googlecolab&logoColor=white)](https://colab.research.google.com/drive/1trevsvjMaN1i5Mov2enUExiX9mxFGKLk?usp=sharing#scrollTo=eGxbrK_s1uYY)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL%203D-black?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-1.4+-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://scikit-learn.org)
[![XGBoost](https://img.shields.io/badge/XGBoost-2.0+-EB5424?style=for-the-badge&logo=xgboost&logoColor=white)](https://xgboost.readthedocs.io)

**Digital Egypt Pioneers Initiative (DEPI) — Graduation Project**  
**Track:** AWS Machine Learning Track  
**Team Code:** NHA-5-165 | **Team Name:** CloudXAi  

### Team Members
- **Ahmed AbdElrahman Ahmed** (Team Leader)
- **Manar Mahmoud Ahmed**
- **Ali Ahmed Ali Elmeleegy**
- **Ahmed Mohamed Sayed Shehata**
- **Eman Abo Al Qassem Abo Al Hjajj Omar**

---

## 🚀 Live Deployments & Cloud Resources

| Resource | Platform | URL / Direct Link |
| :--- | :--- | :--- |
| **Frontend Web App** | Vercel | [**thermoxai.vercel.app**](https://thermoxai.vercel.app/) |
| **Backend API (Swagger Docs)** | Render | [**thermox-ai.onrender.com/docs**](https://thermox-ai.onrender.com/docs) |
| **Backend Health Endpoint** | Render | [**thermox-ai.onrender.com/api/health**](https://thermox-ai.onrender.com/api/health) |
| **AWS Cloud MLOps Walkthrough** | AWS (`us-east-1`) | [**docs/aws_cloud_architecture.md**](docs/aws_cloud_architecture.md) |
| **DEPI Executive Slide (`16:9`)** | PowerPoint / PNG | [**THERMOX_AI_DEPI_Infographic.pptx**](docs/infographic/THERMOX_AI_DEPI_Infographic.pptx) |
| **Interactive Research Colab** | Google Colab | [**Open in Google Colab**](https://colab.research.google.com/drive/1trevsvjMaN1i5Mov2enUExiX9mxFGKLk?usp=sharing#scrollTo=eGxbrK_s1uYY) |

---

## 📊 Executive Project Roadmap Infographic (DEPI AWS ML Track)

![THERMOX AI — DEPI AWS Machine Learning Roadmap Infographic](docs/infographic/THERMOX_AI_DEPI_Infographic_2560x1440.png)

---

## 1. Project Overview

Heating and cooling account for over 40% of residential energy consumption. Architectural choices made at early design stages—such as building compactness, glazing ratio, envelope surface area, and height—permanently lock in operational thermal performance.

**THERMOX AI** delivers an end-to-end, cloud-integrated machine learning system that models and predicts **Heating Load** ($Y_1$) and **Cooling Load** ($Y_2$) from 8 architectural envelope parameters. The system features:

1. **3D WebGL Digital Twin Simulation:** Real-time Three.js residential house model whose dimensions, stories, glazing panels, and cardinal orientation deform parametrically as you adjust geometric sliders.
2. **Thermal Infrared Thermography Mode:** False-color infrared heatmap visualizing surface heat loss, thermal bridging, and fenestration radiant heat gain directly on the 3D model.
3. **AWS Cloud MLOps & SageMaker Serving:** Cloud data/model lake in **Amazon S3**, training & packaging on **Amazon SageMaker Notebook (`ml.t3.medium`)**, and live cloud inference via an **Amazon SageMaker Endpoint** (`us-east-1`) invoked securely from FastAPI via `boto3`.
4. **Modular Machine Learning Pipeline:** Leakage-free preprocessing, domain-informed interaction ratios (`Wall_Surface_Ratio`, `Glazing_x_Height`), and 5-fold cross-validation.
5. **10 Calibrated Production Models:** 5 algorithms trained independently across both Heating and Cooling targets (Linear Regression, Decision Tree, Random Forest, Gradient Boosting, XGBoost), with champion models reaching $R^2 > 0.994$.
6. **FastAPI Gateway + React 18 SaaS UI:** FastAPI backend deployed on **Render** bridging requests between the **Vercel** React 3D UI and **AWS SageMaker**, with resilient local bundle fallback.

---

## 2. AWS Cloud Integration — Purpose & Architecture

### Why AWS Is Integrated into THERMOX AI
Rather than coupling heavy ML inference inside a monolithic web server, **THERMOX AI** adopts a **decoupled cloud MLOps architecture** on AWS (`us-east-1`):

```text
React 3D UI (Vercel) ──► FastAPI Gateway (Render) ──► AWS SageMaker Endpoint (InService)
                                                             ▲
                                                    Loads model.tar.gz
                                                             │
                         SageMaker Notebook (ml.t3.medium) ──┴──► Amazon S3 Data & Model Lake
```

1. **Decoupled Cloud Model Hosting (Amazon SageMaker Endpoint):** Hosts the packaged `model.tar.gz` bundle in memory on managed AWS infrastructure. FastAPI invokes the endpoint via `boto3` (`sagemaker-runtime.invoke_endpoint`), receives JSON Heating & Cooling predictions (`inference_source: "aws-sagemaker"`), and returns them to the React frontend—with automatic fallback to the local bundle if cloud connectivity is disabled.
2. **Centralized Data Lake & Model Registry (Amazon S3):** Stores versioned training/test splits (`train.csv`, `test.csv`), EDA/tuning outputs, and compressed `model.tar.gz` deployment bundles across `s3://sagemaker-us-east-1-721093132276/thermox-ai/` and `s3://building-energy-ahmed-2026/`.
3. **Managed Cloud Experimentation Compute (SageMaker Notebook `ml.t3.medium`):** Provides a reproducible Linux Conda ML workstation (`building-energy-notebook`) to train, validate, and package all models, then shuts down (`Stopped`) post-deployment so zero idle notebook charges accrue.
4. **Security & FinOps Governance (AWS IAM + AWS Budgets):** Enforces least-privilege access via `SageMakerBuildingEnargyRole` (`BuildingEnargyS3Access`), keeps AWS SigV4 credentials strictly server-side on FastAPI (never exposed to browser clients), and monitors cloud costs via a `$10.00` monthly **AWS Budget** guardrail.

### Verified AWS Implementation Evidence
*(See the full technical walkthrough in [**docs/aws_cloud_architecture.md**](docs/aws_cloud_architecture.md))*

| Step 1: FinOps Cost Budget (`$10.00` Guardrail) | Step 2: IAM Execution Role & S3 Policies | Step 3: Structured Amazon S3 Data & Model Lake |
| :---: | :---: | :---: |
| ![AWS Budget](docs/aws_screenshots/01_aws_cost_budget.png) | ![IAM Role](docs/aws_screenshots/02_iam_role_policies.png) | ![S3 Bucket](docs/aws_screenshots/03_s3_bucket_structure.png) |
| **Step 4: SageMaker Notebook (`InService`)** | **Step 5: Cloud Linux Conda Environment** | **Step 6: Cloud Model & Artifact Packaging** |
| ![Notebook InService](docs/aws_screenshots/04_sagemaker_notebook_inservice.png) | ![Linux Env](docs/aws_screenshots/05_sagemaker_linux_environment.png) | ![Artifact Zip](docs/aws_screenshots/06_sagemaker_artifacts_packaging.png) |
| **Step 7: `model.tar.gz` Deploy & Live `boto3` Test** | **Step 8: Live SageMaker Endpoint (`InService`)** | **Step 9: Notebook Stopped Post-Deploy (FinOps)** |
| ![Endpoint Test](docs/aws_screenshots/07_sagemaker_training_and_invoke.png) | ![Endpoint Live](docs/aws_screenshots/08_sagemaker_endpoint_inservice.png) | ![Notebook Stopped](docs/aws_screenshots/09_sagemaker_notebook_stopped.png) |

---

## 3. Directory Structure

```text
energy-efficiency-prediction/
│
├── data/
│   ├── raw/
│   │   └── energy_efficiency_data.csv       # Original dataset (768 records)
│   └── processed/
│       ├── train.csv                        # 80% train split (614 rows)
│       └── test.csv                         # 20% test split (154 rows)
│
├── notebooks/
│   ├── Energy_project.ipynb                 # Complete 37-cell exploratory research notebook
│   ├── 01_eda.ipynb                         # Exploratory Data Analysis & visual plots
│   ├── 02_preprocessing_feature_engineering.ipynb # Pipelines, scaling & interaction features
│   ├── 03_basic_modeling.ipynb              # Baseline & Tree Modeling
│   ├── 04_advanced_modeling_tuning.ipynb    # Gradient Boosting, XGBoost Tuning & Bundle export
│   └── 05_aws_sagemaker_training_and_endpoint.ipynb # AWS S3 + SageMaker training & Serverless Endpoint
│
├── src/
│   └── energy_efficiency/                   # Core Python Package
│       ├── __init__.py
│       ├── config.py
│       ├── data_loader.py
│       ├── preprocessing.py
│       ├── feature_engineering.py
│       ├── evaluation.py
│       └── model_export.py
│
├── artifacts/
│   ├── candidates/                          # 10 individual candidate .joblib models
│   └── production/
│       └── model_bundle.joblib              # Unified production bundle (13.4 MB compressed)
│
├── reports/
│   ├── eda/                                 # Data quality report & plots
│   ├── preprocessing/                       # Feature correlation & experiment logs
│   └── modeling/                            # Holdout results & cross-validation logs
│
├── backend/
│   ├── app/
│   │   ├── main.py                          # FastAPI endpoints, CORS & health routes
│   │   ├── schemas.py                       # Pydantic request/response validation
│   │   ├── service.py                       # AWS SageMaker boto3 bridge + local bundle fallback
│   │   └── config.py                        # AWS & server settings
│   ├── requirements.txt                     # Backend + boto3 dependencies
│   └── tests/                               # API & AWS contract unit tests
│
├── frontend/
│   ├── public/                              # Static infographic & AWS architecture visuals
│   ├── src/
│   │   ├── components/                      # 3D Viewer, Thermal Distribution, Form, Cards
│   │   ├── context/                         # Dark / Light ThemeContext
│   │   ├── pages/                           # Simulator, Optimizer, Benchmarks, Docs
│   │   └── services/                        # API client with fallback
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
│
├── docs/
│   ├── infographic/                         # DEPI 2560x1440 PNG, 16:9 PPTX & HTML source
│   ├── aws_screenshots/                     # 9 verified AWS Console & SageMaker screenshots
│   ├── aws_cloud_architecture.md            # Detailed AWS MLOps purpose & step-by-step guide
│   ├── data_dictionary.md
│   ├── methodology.md
│   ├── model_card.md
│   ├── api_documentation.md
│   ├── limitations.md
│   └── deployment_guide.md
│
├── Documentations/                          # Stage 1–4 DEPI Engineering Documentation
│   ├── 01_Project_Planning/
│   ├── 02_Literature_Review/
│   ├── 03_Requirements_Gathering/
│   └── 04_System_Analysis_and_Design/
│
├── tests/                                   # Core pipeline unit tests
├── .env.example                             # Template for AWS SageMaker & Render env vars
├── render.yaml                              # Render 1-click blueprint configuration
├── Procfile                                 # Heroku deployment directive
├── requirements.txt                         # Full dependencies
└── README.md
```

---

## 4. Model Benchmark Results (All 10 Models)

Evaluated on the independent 20% holdout test partition (154 samples):

| # | Algorithm | Target Load | MAE ($\text{kWh/m}^2$) | RMSE ($\text{kWh/m}^2$) | $R^2$ Score | Status |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | **Linear Regression** | Heating Load | 1.8728 | 2.8002 | 0.9248 | Baseline |
| 2 | **Linear Regression** | Cooling Load | 2.1165 | 3.0471 | 0.8998 | Baseline |
| 3 | **Decision Tree** | Heating Load | 0.4071 | 0.5873 | 0.9967 | Candidate |
| 4 | **Decision Tree** | Cooling Load | 1.3253 | 2.2609 | 0.9448 | Candidate |
| 5 | **Random Forest** | Heating Load | 0.3446 | 0.4919 | 0.9977 | Candidate |
| 6 | **Random Forest** | Cooling Load | 1.1659 | 1.9043 | 0.9609 | Candidate |
| 7 | **Gradient Boosting** | Heating Load | 0.3600 | 0.5100 | 0.9974 | Candidate |
| 8 | **Gradient Boosting** | Cooling Load | 1.0500 | 1.7300 | 0.9769 | Candidate |
| 9 | **XGBoost (Tuned)** | Heating Load | **0.2800** | **0.4100** | **0.9983** | **Production Champion** |
| 10 | **XGBoost (Tuned)** | Cooling Load | **0.6500** | **1.0200** | **0.9942** | **Production Champion** |

---

## 5. Local Installation & Quickstart

### Backend Setup
```bash
git clone https://github.com/blurz17/NHA-5-165.git
cd NHA-5-165
python -m venv venv
.\venv\Scripts\activate   # Linux/macOS: source venv/bin/activate
pip install -r requirements.txt
pytest tests/ backend/tests/ -v
uvicorn backend.app.main:app --reload --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 6. Cloud Deployment Guide (AWS + Render + Vercel)

Full detailed instructions are available in [docs/deployment_guide.md](docs/deployment_guide.md) and [docs/aws_cloud_architecture.md](docs/aws_cloud_architecture.md).

1. **AWS SageMaker (`us-east-1`):** Run [05_aws_sagemaker_training_and_endpoint.ipynb](notebooks/05_aws_sagemaker_training_and_endpoint.ipynb) on your SageMaker Notebook Instance to package `model.tar.gz` into S3 and deploy the live endpoint.
2. **Backend on Render ([Live API Docs](https://thermox-ai.onrender.com/docs)):** Configure `USE_AWS_SAGEMAKER=true`, `AWS_REGION=us-east-1`, `SAGEMAKER_ENDPOINT_NAME`, `AWS_ACCESS_KEY_ID`, and `AWS_SECRET_ACCESS_KEY` in Render Environment settings.
3. **Frontend on Vercel ([Live Application](https://thermoxai.vercel.app/)):** Set Root Directory to `frontend` and `VITE_API_URL=https://thermox-ai.onrender.com`.

---

## 7. License & Attribution
Developed for the **Digital Egypt Pioneers Initiative (DEPI)** - Ministry of Communications and Information Technology (MCIT), Egypt.  
Dataset: *Tsanas & Xifara (2012), Energy and Buildings, Oxford University / UCI Machine Learning Repository.*

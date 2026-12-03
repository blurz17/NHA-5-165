# AWS Cloud MLOps Architecture & Implementation Walkthrough

**Project:** THERMOX AI — Building Energy Efficiency Prediction & 3D Digital Twin  
**Track:** DEPI — AWS Machine Learning Track | **Team:** CloudXAi (`NHA-5-165`)  
**AWS Region:** `us-east-1` (N. Virginia)

---

## Executive Project Roadmap Infographic

![THERMOX AI — DEPI AWS Machine Learning Roadmap Infographic](infographic/THERMOX_AI_DEPI_Infographic_2560x1440.png)

* **PowerPoint Deck (`16:9`):** [THERMOX_AI_DEPI_Infographic.pptx](infographic/THERMOX_AI_DEPI_Infographic.pptx)
* **High-Resolution Slide (`2560 × 1440`):** [THERMOX_AI_DEPI_Infographic_2560x1440.png](infographic/THERMOX_AI_DEPI_Infographic_2560x1440.png)

---

## 1. Purpose of AWS Integration in THERMOX AI

Integrating **Amazon Web Services (AWS)** elevates **THERMOX AI** from a standalone local script into a **decoupled, cloud-native MLOps architecture** where frontend visualization, API gateway validation, cloud storage, and machine learning inference operate as independent, scalable tiers:

```mermaid
flowchart LR
    U["Architect / Browser (React + Three.js on Vercel)"] -->|"1. POST /api/predict"| API["FastAPI Gateway (Render)"]
    API -->|"2. AWS SigV4 boto3 invoke_endpoint()"| SM["Amazon SageMaker Endpoint (InService • us-east-1)"]
    S3["Amazon S3 Data & Model Lake (train.csv • model.tar.gz)"] -->|"Loads model_bundle at startup"| SM
    NB["SageMaker Notebook Instance (ml.t3.medium Training)"] -->|"Trains & uploads model.tar.gz"| S3
    SM -->|"3. Heating & Cooling JSON"| API
    API -->|"4. Validated Response + AWS Badge"| U
```

### Why Each AWS Service Exists in Our Architecture

| AWS Service | Role in THERMOX AI | Engineering & Business Value |
| :--- | :--- | :--- |
| **AWS Budgets (FinOps)** | Proactive cloud cost governance (`$10.00` monthly alert threshold) | Prevents unexpected cloud spend during experimentation, notebook runs, and endpoint hosting. |
| **AWS IAM (`SageMakerBuildingEnargyRole`)** | Identity, security, and least-privilege access control | Grants SageMaker controlled access to S3 (`BuildingEnargyS3Access`) while keeping AWS credentials strictly on the backend—never exposed in browser code. |
| **Amazon S3 (`s3://.../thermox-ai/` & `building-energy-ahmed-2026`)** | Centralized cloud Data Lake & Model Artifact Registry | Versioned storage for `data/` (`train.csv`, `test.csv`), `models/` (`model.tar.gz`), `results/` (EDA & CV outputs), and `tuning/` logs. |
| **Amazon SageMaker Notebook (`ml.t3.medium`)** | Managed Linux cloud ML experimentation & training environment | Reproducible cloud workspace (`conda_python3`) to execute EDA, feature engineering, 10-model training, and `model.tar.gz` packaging—then stopped when idle to eliminate compute charges. |
| **Amazon SageMaker Inference Endpoint** | Live cloud ML model serving microservice (`InService`) | Unpacks `model.tar.gz` from S3 into memory (`model_fn`) and serves sub-second Heating & Cooling predictions (`predict_fn`) to FastAPI via `boto3` (`sagemaker-runtime`), with Serverless `$0.00/hr` idle scaling and automatic FastAPI fallback resilience. |

---

## 2. Step-by-Step AWS Cloud Implementation Evidence

### Step 1: Cloud FinOps Cost Guardrails (AWS Budgets)
Before provisioning compute or storage resources, a monthly cost budget (`My Monthly Cost Budget` — `$10.00` limit, status `OK / Healthy`) was configured in **AWS Billing and Cost Management** to enforce strict cost monitoring across `us-east-1`.

![Step 1 — AWS Monthly Cost Budget Guardrail](aws_screenshots/01_aws_cost_budget.png)

---

### Step 2: Security & Least-Privilege Access Control (AWS IAM)
We created the dedicated execution role **`SageMakerBuildingEnargyRole`** (`arn:aws:iam::721093132276:role/SageMakerBuildingEnargyRole`) attaching `AmazonSageMakerFullAccess` alongside custom customer-managed inline S3 policies (`BuildingEnargyS3Access`) so SageMaker notebooks and inference containers can securely read datasets and write model bundles to S3.

![Step 2 — AWS IAM Role & S3 Access Policies](aws_screenshots/02_iam_role_policies.png)

---

### Step 3: Cloud Data Lake & Model Registry Organization (Amazon S3)
Project storage in **Amazon S3** (`us-east-1`) was structured into clean, modular prefixes separating `data/` (raw & 80/20 processed splits), `models/` (serialized `.joblib` regressors and `model.tar.gz` deployment archives), `results/` (EDA & benchmark CSVs), and `tuning/` artifacts.

![Step 3 — Structured Amazon S3 Bucket Layout](aws_screenshots/03_s3_bucket_structure.png)

---

### Step 4: Provisioning Cloud ML Compute (SageMaker Notebook Instance)
We provisioned **`building-energy-notebook`** on an **`ml.t3.medium`** instance in `us-east-1` attached to `SageMakerBuildingEnargyRole`, bringing up a managed Jupyter / JupyterLab ML workstation (`Status: InService`).

![Step 4 — Amazon SageMaker Notebook Instance InService](aws_screenshots/04_sagemaker_notebook_inservice.png)

---

### Step 5: Cloud Linux Environment & Workspace Verification
Inside the SageMaker terminal (`ec2-user`), we verified the Conda Python environment (`anaconda3`), workspace mounts (`/home/ec2-user/SageMaker`), and directory structure prior to running the end-to-end training pipeline.

![Step 5 — SageMaker Linux Workspace & Conda Environment](aws_screenshots/05_sagemaker_linux_environment.png)

---

### Step 6: Cloud Training Execution & Artifact Packaging
All EDA plots (`01_distributions.png` through `09_feature_importance.png`), leak-free preprocessors (`preprocessor_scaled.joblib`, `preprocessor_unscaled.joblib`), 80/20 data splits (`train.csv`, `test.csv`), and trained candidate/champion models (`linear_regression`, `decision_tree`, `random_forest`, `xgb_heating_load`, `xgb_cooling_load`) were generated and packaged directly on SageMaker.

![Step 6 — Packaging Trained Models, Preprocessors, and Evaluation Artifacts](aws_screenshots/06_sagemaker_artifacts_packaging.png)

---

### Step 7: Uploading `model.tar.gz`, Deploying the Endpoint & Live `boto3` Verification
From the SageMaker notebook ([05_aws_sagemaker_training_and_endpoint.ipynb](../notebooks/05_aws_sagemaker_training_and_endpoint.ipynb)), the trained model bundle and serving script (`inference.py`) were archived into `model.tar.gz`, uploaded to Amazon S3, and deployed to a live **SageMaker Endpoint (`Status: InService`)**. We immediately invoked the endpoint via `boto3.client("sagemaker-runtime").invoke_endpoint(...)` on held-out test buildings, confirming near-identical predicted vs. actual Heating and Cooling loads (e.g., `13.21` vs. `13.17` Heating, `41.75` vs. `41.32` Heating).

![Step 7 — Live SageMaker Endpoint Deployment & Held-Out Test Invocation](aws_screenshots/07_sagemaker_training_and_invoke.png)

---

### Step 8: Production SageMaker Endpoint Live (`InService`)
In the **Amazon SageMaker AI $\rightarrow$ Endpoints** console, our deployed endpoint is live with green **`InService`** status in `us-east-1`, ready to receive authenticated JSON inference requests from our FastAPI backend ([backend/app/service.py](../backend/app/service.py)) and return live thermal predictions to the React 3D Digital Twin on Vercel.

![Step 8 — Live Amazon SageMaker Inference Endpoint InService](aws_screenshots/08_sagemaker_endpoint_inservice.png)

---

### Step 9: Post-Training Compute Shutdown (FinOps Best Practice)
Once `model.tar.gz` was stored in S3 and the live **SageMaker Endpoint** reached `InService`, we stopped the `building-energy-notebook` (`ml.t3.medium`) instance (`Status: Stopped`). This decouples training compute from serving—eliminating hourly notebook charges while keeping our cloud model endpoint live for the production web application.

![Step 9 — Stopping the SageMaker Notebook Instance Post-Deployment](aws_screenshots/09_sagemaker_notebook_stopped.png)

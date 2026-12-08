# 🫁 PneumoGuard

### AI-Powered Pneumonia Detection & Clinical Decision Support System

\<p align="center">   An academic AI-powered clinical decision support platform combining chest X-ray analysis, deep learning, explainable AI, and clinical risk assessment. \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Project-Academic%20Project-orange?style=for-the-badge](https://img.shields.io/badge/Project-Academic%20Project-orange?style=for-the-badge)" alt="Academic Project" />   \<img src="[https://img.shields.io/badge/Status-In%20Development-blue?style=for-the-badge](https://img.shields.io/badge/Status-In%20Development-blue?style=for-the-badge)" alt="In Development" />   \<img src="[https://img.shields.io/badge/License-MIT-green?style=for-the-badge](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)" alt="License" /> \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react\&logoColor=black)" />   \<img src="[https://img.shields.io/badge/Django-Backend-092E20?logo=django&logoColor=white](https://img.shields.io/badge/Django-Backend-092E20?logo=django\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Python-3.x-3776AB?logo=python&logoColor=white](https://img.shields.io/badge/Python-3.x-3776AB?logo=python\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/TensorFlow-Deep%20Learning-FF6F00?logo=tensorflow&logoColor=white](https://img.shields.io/badge/TensorFlow-Deep%20Learning-FF6F00?logo=tensorflow\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/XGBoost-Machine%20Learning-EC6B23](https://img.shields.io/badge/XGBoost-Machine%20Learning-EC6B23)" />   \<img src="[https://img.shields.io/badge/Clerk-Authentication-6C47FF?logo=clerk&logoColor=white](https://img.shields.io/badge/Clerk-Authentication-6C47FF?logo=clerk\&logoColor=white)" /> \</p>

---

## 📌 Overview

**PneumoGuard** is an AI-powered clinical decision support system designed to assist in the analysis of chest X-ray images and the assessment of pneumonia-related clinical risk.

The platform integrates deep learning, machine learning, explainable AI, and a web-based clinical workflow into a unified application.

It explores three-class chest X-ray classification:

- Normal
- Bacterial Pneumonia
- Viral Pneumonia

The system also incorporates clinical assessment features and model-generated risk estimates to support structured review.

> **Disclaimer:** PneumoGuard is an academic research prototype. Its predictions are not a substitute for professional medical diagnosis, radiologist interpretation, or clinical judgment. The models require appropriate independent clinical validation before any real-world clinical use.

## ✨ Key Features

### 🩻 AI-Based Chest X-ray Analysis

- Chest X-ray image upload and analysis.
- Deep learning-based image classification.
- Three-class prediction: Normal, Bacterial Pneumonia, and Viral Pneumonia.
- Model-generated class probabilities.

### 🔍 Explainable AI — Grad-CAM

- Gradient-weighted Class Activation Mapping.
- Visual explanation of image regions contributing to model predictions.
- Heatmap visualization over the original chest X-ray.
- Attention visualization for model interpretability.

### 🧪 Clinical Risk Assessment

- Structured clinical assessment workflow.
- CURB-65-based severity scoring.
- XGBoost-based clinical risk prediction.
- Model-generated mortality risk estimates.

### 👨‍⚕️ Doctor Management

- Doctor authentication using Clerk.
- Doctor registration and approval workflow.
- Protected doctor dashboard.
- Patient registration and management.

### 📊 Clinical Dashboard

- Patient management.
- X-ray analysis history.
- Prediction results.
- Clinical assessment workflow.
- Organized patient and diagnosis records.

## 🏗️ System Architecture

```text
                 DOCTOR
                    |
                    v
          React Frontend Application
                    |
          Clerk Authentication
                    |
                    v
             Django REST API
                    |
          +---------+----------+
          |                    |
          v                    v
    Chest X-ray           Clinical Data
       Image                  |
          |                   |
          v                   v
    CNN / DenseNet121      XGBoost Model
          |                   |
          v                   v
    Class Prediction     Clinical Risk
          |               Estimation
          v                   |
       Grad-CAM                |
          |                   |
          +---------+---------+
                    |
                    v
             MySQL Database
                    |
                    v
          Results and Dashboard
```

## 🧰 Technology Stack

| Category                | Technology                  |
| ----------------------- | --------------------------- |
| Frontend                | React.js                    |
| Backend                 | Django                      |
| API                     | Django REST Framework       |
| Programming Language    | Python                      |
| Database                | MySQL                       |
| Authentication          | Clerk                       |
| Image Classification    | CNN / DenseNet121           |
| Deep Learning Framework | TensorFlow / Keras          |
| Clinical Risk Model     | XGBoost                     |
| Explainable AI          | Grad-CAM                    |
| Data Processing         | NumPy, Pandas, Scikit-learn |

## 📂 Project Structure

```text
PneumoGuard/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   └── package.json
│
├── backend/
│   ├── predictions/
│   │   └── ml/
│   │       └── model_files/
│   ├── manage.py
│   └── requirements.txt
│
├── README.md
├── .gitignore
└── LICENSE
```

*The structure above is a representative overview. Update it to match the final repository.*

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/PneumoGuard.git

cd PneumoGuard
```

### 2. Backend Setup

```bash
cd backend

python -m venv venv
```

Activate the environment.

**Windows:**

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your environment variables and MySQL database before running migrations.

```bash
python manage.py migrate

python manage.py runserver
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install
```

Configure the Clerk publishable key and backend API URL in your frontend environment file.

```bash
npm run dev
```

The frontend and backend should now be running locally.

## 🔐 Environment Configuration

Create environment files locally. Never commit real credentials.

Example frontend configuration:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Backend configuration should include the database credentials, Django secret key, allowed hosts, and any required Clerk verification settings.

Refer to your actual application configuration before deployment.

## 🧠 Machine Learning Models

### Model 1 — Chest X-ray Classification

The image classification component analyzes chest X-ray images and generates class probabilities for:

- Normal
- Bacterial Pneumonia
- Viral Pneumonia

### Model 2 — Clinical Risk Prediction

The clinical assessment component uses an XGBoost model to generate risk estimates from clinical features.

### Explainability

Grad-CAM is used to visualize image regions contributing to the classification model's prediction.

These visualizations indicate model attention, not verified pneumonia lesion boundaries.

## 🔒 Security and Privacy

- Authentication through Clerk.
- Protected application routes.
- Backend API authentication.
- Environment-based configuration.
- Avoid committing patient-identifiable information or secrets.

## 🚀 Future Improvements

- Independent external clinical validation.
- Improved Grad-CAM localization evaluation.
- Lung-region segmentation and attention analysis.
- Model calibration and confidence evaluation.
- Enhanced clinical reporting.
- Deployment and monitoring infrastructure.

## 👨‍💻 Developer

**Pranay Khairnar**

- GitHub: [Pranay-SK](https://github.com/Pranay-SK)
- LinkedIn: [Connect on LinkedIn](https://www.linkedin.com/in/pranay-khairnar-4a9726301/)
- Email: [khairnarpranay89@gmail.com](mailto\:khairnarpranay89@gmail.com)

## 📜 License

This project is intended for academic and research purposes. See the `LICENSE` file for the applicable terms.

---

\<p align="center">
&#x20; \<b>Developed with ❤️ for AI-assisted healthcare research.\</b>
\</p>

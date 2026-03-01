# FraudLens — Returns Fraud Detection Dashboard

**AI-powered dashboard that detects, scores, and explains e-commerce return fraud in real time.**

---

## 1. Problem Statement

**Problem Title:**
Returns Fraud Detection in E-Commerce Platforms

**Problem Description:**
E-commerce platforms face increasing losses due to fraudulent return behavior such as serial returning, wardrobing (using items temporarily before returning), and receipt manipulation. Detecting return fraud manually is difficult due to large transaction volumes and subtle behavior patterns. Existing rule-based systems fail to adapt to evolving fraud strategies and generate high false positives.

**Target Users:**

* Fraud analysts at e-commerce companies
* Operations managers handling return workflows
* Risk and compliance teams

**Existing Gaps:**

* No structured system to analyze return transaction logs
* No explainability behind fraud flags
* Static rule-based systems are easy to game
* No visual interface for fast analyst action

---

## 2. Problem Understanding & Approach

**Root Cause Analysis:**

* High volume of daily returns prevents manual analysis
* Fraudsters exploit lenient return policies
* Rule-based detection is static and predictable

**Solution Strategy:**

* Use unsupervised anomaly detection (Isolation Forest)
* Engineer behavioral features (return frequency, timing, value patterns)
* Provide human-readable fraud explanations
* Build a real-time dashboard for investigation and action

---

## 3. Proposed Solution

**Solution Overview:**
FraudLens is a web-based dashboard that ingests return transaction logs, applies ML-based anomaly detection, assigns interpretable fraud risk scores (0–100), and presents actionable insights to fraud analysts.

**Core Idea:**
Combine Isolation Forest anomaly detection with rule-based explainability to generate a prioritized fraud queue with clear reasons for every flagged order.

**Key Features:**

* Real-time fraud risk scoring (0–100)
* ML-based anomaly detection without labeled data
* Plain-English fraud explanations
* Interactive dashboard with filters and charts
* One-click actions: Escalate, Clear, Hold
* Fraud trends by time, category, and city
* CSV upload for transaction ingestion

---

## 4. System Architecture

**High-Level Flow:**
User → Frontend (Next.js) → Backend (FastAPI) → ML Model (Isolation Forest) → Database (SQLite) → Response

**Architecture Description:**

* User interacts with a Next.js dashboard
* Frontend calls FastAPI endpoints
* Backend runs data through Isolation Forest
* Risk scores and fraud flags stored in SQLite
* Explainability engine generates readable reasons

**Architecture Diagram:**
(Add system architecture diagram image here)

---

## 5. Database Design

**ER Diagram:**
(Add ER diagram image here)

**ER Diagram Description:**
The database contains a `transactions` table with fields such as order_id, customer_id, city, category, order_value, return_reason, return_count, return_day_gap, risk_score, fraud_type, and status.

---

## 6. Dataset Selected

**Dataset Name:** Synthetic E-Commerce Returns Dataset
**Source:** Programmatically generated using Python
**Data Type:** Tabular (CSV / SQLite)
**Selection Reason:**
Synthetic data was used to control fraud patterns, avoid privacy issues, and enable rapid prototyping.

**Preprocessing Steps:**

* Generated 200 transactions
* Engineered fraud features
* Normalized using StandardScaler
* Risk scores scaled to 0–100

---

## 7. Model Selected

**Model Name:** Isolation Forest (scikit-learn)

**Selection Reasoning:**

* No labeled data required
* Works well for anomaly detection
* Handles imbalanced datasets
* Fast and production-friendly

**Alternatives Considered:**

* Local Outlier Factor (LOF)
* Autoencoders (deep learning)
* Rule-based detection

**Evaluation Metrics:**

* Contamination rate set to 15%
* Risk score distribution validation
* Manual verification of fraud explanations

---

## 8. Technology Stack

**Frontend:** Next.js 14, Tailwind CSS, Recharts, Lucide React
**Backend:** FastAPI, Python, Uvicorn
**ML/AI:** scikit-learn (Isolation Forest), pandas, numpy
**Database:** SQLite, SQLAlchemy
**Deployment:** Vercel (Frontend), Railway (Backend)

---

## 9. API Documentation & Testing

**API Endpoints List:**

* GET /api/stats
* GET /api/orders
* GET /api/orders/{order_id}
* PATCH /api/orders/{order_id}/status
* GET /api/fraud-summary/{order_id}
* GET /api/trends
* GET /api/categories
* GET /api/cities
* POST /api/upload

**API Testing Screenshots:**
(Add Postman / Thunder Client screenshots here)

---

## 10. Module-wise Development & Deliverables

**Checkpoint 1: Research & Planning**
Deliverables: Problem analysis, solution approach, architecture, repo structure

**Checkpoint 2: Backend Development**
Deliverables: FastAPI server, SQLite DB, APIs

**Checkpoint 3: Frontend Development**
Deliverables: Dashboard UI, charts, filters

**Checkpoint 4: Model Training**
Deliverables: Isolation Forest, feature engineering

**Checkpoint 5: Model Integration**
Deliverables: ML integration, explainability engine

**Checkpoint 6: Deployment**
Deliverables: Live frontend + backend

---

## 11. End-to-End Workflow

Analyst opens FraudLens → views fraud stats → filters fraud queue → inspects flagged order → reads AI explanation → takes action → system updates status in real time.

---

## 12. Demo & Video

**Live Demo Link:** (Will Add after deployment)

**Demo Video Link:** (Will Add after recording)

**GitHub Repository:** (https://github.com/Vaishvi-Pan/Fraud_detectionDashboard.git)

---

## 13. Hackathon Deliverables Summary

* Fully functional dashboard
* ML-powered fraud detection
* Explainable AI engine
* REST API backend
* Deployed frontend and backend
* Complete README documentation

---

## 14. Team Roles & Responsibilities

| Member Name     | Role        | Responsibilities                                                              |
| --------------- | ----------- | ----------------------------------------------------------------------------- |
| Vaishvi Panchal | Team Leader | Planning, backend coordination, deployment                                    |
| Vm Aman Sharma  | Team Member | ML model development, dataset generation, feature engineering, explainability |
| Arjav Jain      | Team Member | Frontend development, UI components, dashboard design, API integration        |

---

## 15. Future Scope & Scalability

**Short-Term:**

* Real dataset integration
* Analyst authentication
* Email/Slack alerts
* SHAP explainability

**Long-Term:**

* Kafka streaming pipeline
* Multi-tenant support
* Fraud ring detection
* Auto refund blocking
* Mobile app

---

## 16. Known Limitations

* Uses synthetic data
* Contamination rate manually tuned
* No authentication
* SQLite not production-scale

---

## 17. Impact

* Reduces financial losses from return fraud
* Improves fraud detection accuracy
* Reduces false positives
* Builds analyst trust via explainability
* Scalable foundation for real-world deployment


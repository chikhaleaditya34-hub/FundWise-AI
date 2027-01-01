# FundWise AI

### An Intelligent Framework for Startup Funding Readiness Assessment and Investor Matching in India

FundWise AI is a data-driven platform designed to help Indian startup founders explore historical funding trends, discover investors based on previous investment activity, compare startup funding histories, and assess their funding preparation.

## Project Objectives

- Explore historical Indian startup funding data.
- Identify investors with previous activity in selected sectors and funding stages.
- Understand funding trends across years and sectors.
- Compare startup funding histories.
- Provide an indicative funding readiness self-assessment.

## Key Features

**1. Investor Discovery**  
Find investors based on historical lead-investor records, sector and funding stage.

**2. Funding Insights**  
Explore funding trends and sector-wise funding information through interactive visualisations.

**3. Startup Search and Comparison**  
Search startups and examine their historical funding rounds.

**4. Investor Profiles**  
View historical investor participation, sector distribution and funding-stage activity.

**5. Funding Readiness Assessment**  
An indicative self-assessment based on founder-provided responses.

## Technology Stack

- Frontend: React.js, Vite, CSS
- Backend: Python, Flask
- Data Analysis: Pandas
- Visualisation: Recharts
- Dataset: Indian Startup Funding Dataset

## Project Structure

```text
FundWise-AI/
│
└── frontend/
    ├── backend/
    │   ├── server.py
    │   └── india_startup_funding_sample.csv
    │
    ├── public/
    ├── src/
    │   ├── App.jsx
    │   ├── App.css
    │   └── FundingReadiness.jsx
    │
    ├── package.json
    └── README.md
```
## Application Screenshots

### Overview Dashboard
![Overview Dashboard](screenshots/Overview%20dashboard.png)

### Investor Discovery
![Investor Discovery](screenshots/Investor%20Discovery.png)

### Funding Insights
![Funding Insights](screenshots/Funding%20Insights.png)

### Startup Comparison
![Startup Comparison](screenshots/Startup%20Comparison.png)

### Funding Readiness and Compatibility Report
![Funding Readiness](screenshots/Funding%20Readiness%20and%20Compatibility%20Report.png)

### FundWise AI Advisor
![FundWise AI Advisor](screenshots/FundWise%20AI%20Advisor.png)
## Dataset Overview

- Funding records: 5,006
- Unique startups: 2,162
- Sectors: 49
- Coverage: 2015 to June 2026

The dataset contains historical startup funding information, including company names, sectors, funding stages, investment amounts and lead investors.

## Installation and Execution

### 1. Clone the repository

```bash
git clone https://github.com/chikhaleaditya34-hub/FundWise-AI.git
cd FundWise-AI
```

### 2. Start the backend

```bash
cd frontend/backend
pip install flask flask-cors pandas
python server.py
```

Backend URL: `http://127.0.0.1:5000`

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## Important Limitations

- Investor recommendations are based on historical lead-investor appearances and do not confirm current investment interest.
- Historical funding records do not represent unsuccessful fundraising attempts.
- The funding readiness assessment is indicative and is not a validated investment eligibility or funding prediction model.
- The platform does not guarantee funding success.

## Project Purpose

FundWise AI aims to make historical startup funding information easier to explore and understand, helping founders make more informed decisions during their fundraising preparation.

## Author

**Aditya Chikhale**

GitHub: https://github.com/chikhaleaditya34-hub

---

*Developed as a data-driven startup funding analysis and investor discovery project.*

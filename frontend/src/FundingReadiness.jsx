
import React, { useEffect, useRef, useState } from "react";


function SearchableDropdown({ value, onChange, options, placeholder, inputStyle }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef(null);
  const filteredOptions = options.filter(option =>
    String(option).toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    const closeMenu = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false); setQuery('');
      }
    };
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <input
        style={inputStyle}
        type="text"
        value={open ? query : value}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => { setQuery(''); setOpen(true); }}
        onClick={() => setOpen(true)}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') { setOpen(false); setQuery(''); }
          if (event.key === 'Enter' && filteredOptions.length) {
            event.preventDefault(); onChange(filteredOptions[0]); setOpen(false); setQuery('');
          }
        }}
      />
      {open && (
        <div style={{ position: 'absolute', zIndex: 30, top: 'calc(100% + 4px)', left: 0, right: 0, maxHeight: '220px', overflowY: 'auto', background: '#172438', border: '1px solid #35445a', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,.3)' }}>
          {filteredOptions.length ? filteredOptions.map(option => (
            <button type="button" key={option} onClick={() => { onChange(option); setOpen(false); setQuery(''); }} style={{ display: 'block', width: '100%', padding: '10px 12px', border: 0, textAlign: 'left', background: option === value ? '#263d5c' : 'transparent', color: '#fff', cursor: 'pointer' }}>
              {option}
            </button>
          )) : <div style={{ padding: '10px 12px', color: '#aab8ca' }}>No matching options</div>}
        </div>
      )}
    </div>
  );
}

export default function FundingReadiness({ onAssessmentComplete }) {
  const [form, setForm] = useState({
    name: "",
    sector: "Fintech",
    stage: "Seed",
    founded: "",
    revenue: "No",
    revenueGrowth: "No",
    customers: "",
    customerGrowth: "Stable",
    product: "Launched",
    funding: "",
    fundUse: "Business expansion",
    pitchDeck: "Yes",
    financials: "No",
    registration: "Yes",
    projections: "No",
    team: "Yes",
    marketValidation: "Yes"
  });

  const [result, setResult] = useState(null);
  const [datasetOptions, setDatasetOptions] = useState({ sectors: [], stages: [] });

  useEffect(() => {
    fetch("https://fundwise-ai-backend.onrender.com/api/options")
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load dataset options");
        return response.json();
      })
      .then((data) => setDatasetOptions({
        sectors: data.sectors || [],
        stages: data.stages || []
      }))
      .catch((error) => console.error("Funding assessment options error:", error));
  }, []);

  const update = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  const calculateReadiness = (e) => {
    e.preventDefault();

    let score = 0;
    const strengths = [];
    const improvements = [];

    const checks = [
      [form.revenue === "Yes", 10, "Revenue generation", "Build a clear revenue model and work towards generating consistent revenue."],
      [form.revenueGrowth === "Yes", 10, "Revenue growth", "Track revenue growth and prepare evidence of your business performance."],
      [Number(form.customers) > 0, 10, "Customer base", "Build a customer base and maintain records of active customers."],
      [form.customerGrowth === "Growing", 10, "Customer traction", "Focus on customer acquisition and retention."],
      [form.product === "Launched", 10, "Product launch", "Work towards launching and validating your product."],
      [form.pitchDeck === "Yes", 10, "Pitch deck", "Prepare a clear pitch deck covering your problem, solution, market and business model."],
      [form.financials === "Yes", 10, "Financial records", "Organise financial statements and maintain accurate financial records."],
      [form.registration === "Yes", 5, "Business registration", "Review the appropriate business registration requirements."],
      [form.projections === "Yes", 10, "Financial projections", "Prepare realistic financial forecasts with clearly stated assumptions."],
      [form.team === "Yes", 5, "Team readiness", "Define team responsibilities and identify important skill gaps."],
      [form.marketValidation === "Yes", 10, "Market validation", "Collect customer feedback and evidence that the market needs your solution."]
    ];

    checks.forEach(([passed, points, label, advice]) => {
      if (passed) {
        score += points;
        strengths.push(label);
      } else {
        improvements.push(advice);
      }
    });

    const assessmentResult = { score, strengths, improvements };
    setResult(assessmentResult);
    if (onAssessmentComplete) {
      onAssessmentComplete({ ...form, result: assessmentResult });
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    marginTop: "7px",
    borderRadius: "8px",
    border: "1px solid #35445a",
    background: "#172438",
    color: "#ffffff",
    boxSizing: "border-box"
  };

  const fieldStyle = {
    display: "block",
    marginBottom: "18px",
    color: "#dce5f1",
    fontSize: "14px"
  };

  const select = (label, field, options) => (
    <label style={fieldStyle}>
      {label}
      <select
        style={inputStyle}
        value={form[field]}
        onChange={(e) => update(field, e.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </label>
  );

  const sectionStyle = {
    background: "#111d30",
    border: "1px solid #26364d",
    padding: "22px",
    borderRadius: "14px",
    marginBottom: "20px"
  };

  return (
    <div style={{
      color: "#ffffff",
      maxWidth: "1000px",
      margin: "0 auto",
      padding: "25px",
      fontFamily: "Arial, sans-serif"
    }}>
      <p style={{ color: "#69a9ff", letterSpacing: "2px" }}>
        FOUNDER TOOLS
      </p>

      <h1>Funding Readiness Assessment</h1>

      <p style={{ color: "#aab8ca", lineHeight: 1.6 }}>
        Evaluate your startup's preparation before approaching potential
        investors. Complete the assessment to receive a readiness score
        and practical recommendations.
      </p>

      <form onSubmit={calculateReadiness}>
        <div style={sectionStyle}>
          <h2>01. Startup Information</h2>

          <label style={fieldStyle}>
            Startup Name
            <input
              required
              style={inputStyle}
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Enter startup name"
            />
          </label>

          <label style={fieldStyle}>
            Sector
            <SearchableDropdown
              value={form.sector}
              onChange={(value) => update("sector", value)}
              options={datasetOptions.sectors}
              placeholder="Search or select your sector"
              inputStyle={inputStyle}
            />
          </label>

          <label style={fieldStyle}>
            Current Business Stage
            <SearchableDropdown
              value={form.stage}
              onChange={(value) => update("stage", value)}
              options={datasetOptions.stages}
              placeholder="Search or select your funding stage"
              inputStyle={inputStyle}
            />
          </label>

          <label style={fieldStyle}>
            Year Founded
            <input
              type="number"
              min="1900"
              max={new Date().getFullYear()}
              style={inputStyle}
              value={form.founded}
              onChange={(e) => update("founded", e.target.value)}
              placeholder="e.g. 2024"
            />
          </label>
        </div>

        <div style={sectionStyle}>
          <h2>02. Business Performance</h2>

          {select("Does your startup generate revenue?", "revenue", ["Yes", "No"])}

          {select("Has revenue grown recently?", "revenueGrowth", ["Yes", "No", "Not applicable"])}

          <label style={fieldStyle}>
            Approximate Number of Customers
            <input
              type="number"
              min="0"
              style={inputStyle}
              value={form.customers}
              onChange={(e) => update("customers", e.target.value)}
              placeholder="Enter customer count"
            />
          </label>

          {select("Customer Growth", "customerGrowth", [
            "Growing", "Stable", "Declining", "Not applicable"
          ])}

          {select("Product Development Status", "product", [
            "Launched", "Under development", "Idea stage"
          ])}
        </div>

        <div style={sectionStyle}>
          <h2>03. Funding Requirements</h2>

          <label style={fieldStyle}>
            Funding Required (INR)
            <input
              type="number"
              min="0"
              style={inputStyle}
              value={form.funding}
              onChange={(e) => update("funding", e.target.value)}
              placeholder="Enter amount in INR"
            />
          </label>

          {select("Intended Use of Funds", "fundUse", [
            "Business expansion", "Product development",
            "Marketing and sales", "Hiring", "Operations",
            "Research and development"
          ])}
        </div>

        <div style={sectionStyle}>
          <h2>04. Documentation</h2>

          {select("Is your pitch deck ready?", "pitchDeck", ["Yes", "No"])}

          {select("Are financial records available?", "financials", ["Yes", "No"])}

          {select("Is your business registered?", "registration", ["Yes", "No"])}

          {select("Have you prepared financial projections?", "projections", ["Yes", "No"])}
        </div>

        <div style={sectionStyle}>
          <h2>05. Business and Team Readiness</h2>

          {select("Does your startup have a defined team?", "team", ["Yes", "No"])}

          {select("Has your business idea been validated by the market?", "marketValidation", ["Yes", "No"])}
        </div>

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "15px",
            border: "none",
            borderRadius: "9px",
            background: "#3478ed",
            color: "white",
            fontWeight: "bold",
            fontSize: "16px",
            cursor: "pointer"
          }}
        >
          Calculate Funding Readiness
        </button>
      </form>

      {result && (
        <div style={{
          ...sectionStyle,
          marginTop: "25px",
          borderColor: "#3478ed"
        }}>
          <p style={{ color: "#69a9ff" }}>ASSESSMENT RESULT</p>
          <h2>{form.name}</h2>

          <h1 style={{ fontSize: "42px", color: "#69a9ff" }}>
            {result.score}/100
          </h1>

          <p>
            {result.score >= 80
              ? "Strong preparation across the assessed areas."
              : result.score >= 60
              ? "Good progress, with some areas needing attention."
              : result.score >= 40
              ? "Several important preparation areas need improvement."
              : "Your startup needs more preparation across the assessed areas."}
          </p>

          <div style={{
            height: "10px",
            background: "#26364d",
            borderRadius: "10px",
            overflow: "hidden"
          }}>
            <div style={{
              width: `${result.score}%`,
              height: "100%",
              background: "#3478ed"
            }} />
          </div>

          <h3 style={{ marginTop: "25px" }}>Strengths</h3>
          {result.strengths.length ? result.strengths.map((item) => (
            <p key={item}>✓ {item}</p>
          )) : <p>No strengths identified in the assessed criteria yet.</p>}

          <h3 style={{ marginTop: "25px" }}>Areas to Improve</h3>
          {result.improvements.length ? result.improvements.map((item) => (
            <p key={item}>• {item}</p>
          )) : <p>All assessed preparation criteria have been met.</p>}

          <p style={{
            color: "#aab8ca",
            fontSize: "12px",
            marginTop: "25px",
            lineHeight: 1.6
          }}>
            This score is an indicative self-assessment based on the
            information provided. It is not a prediction of fundraising
            success, investment eligibility or investor approval.
          </p>
        </div>
      )}
    </div>
  );
}

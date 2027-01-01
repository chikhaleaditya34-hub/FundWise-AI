
import { useState, useEffect, useRef } from "react";
import FundingReadiness from "./FundingReadiness";
import './App.css';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
const investorLinks = {
  "y combinator": {
    label: "Apply to Y Combinator",
    url: "https://www.ycombinator.com/apply/"
  },
  "kalaari capital": {
    label: "Apply for Funding",
    url: "https://kalaari.com/seek-funding"
  },
  "prime venture partners": {
    label: "Contact Prime",
    url: "https://www.primevp.in/contact-us"
  },
  "omnivore": {
    label: "Pitch to Omnivore",
    url: "https://omnivore.vc/contact-us"
  },
  "sequoia capital india": {
    label: "Apply to Surge by Peak XV",
    url: "https://surge.peakxv.com/apply"
  },
  "zerodha": {
    label: "Explore Rainmatter",
    url: "https://www.rainmatter.com/faqs/"
  }
};


function SearchableDropdown({ value, onChange, options, placeholder, ariaLabel }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef(null);
  const filteredOptions = options.filter(option =>
    String(option).toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    const closeMenu = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <input
        type="text"
        value={open ? query : value}
        placeholder={placeholder}
        aria-label={ariaLabel}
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
        <div style={{ position: 'absolute', zIndex: 30, top: 'calc(100% + 4px)', left: 0, right: 0, maxHeight: '230px', overflowY: 'auto', background: '#172438', border: '1px solid #35445a', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,.3)' }}>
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

function App() {
  const investorProfileRef = useRef(null);

  // Main dashboard and advisor state
  const [assessmentData, setAssessmentData] = useState(null);
  const [advisorInvestor, setAdvisorInvestor] = useState(null);
  const [advisorMessages, setAdvisorMessages] = useState([]);
  const [advisorQuestion, setAdvisorQuestion] = useState("");

  // Investor discovery state
  const [sector, setSector] = useState('Fintech');
  const [stage, setStage] = useState('Seed');
  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [datasetOptions, setDatasetOptions] = useState({ sectors: [], stages: [], startups: [] });

  // Funding chart state
  const [yearlyData, setYearlyData] = useState([]);
  const [sectorData, setSectorData] = useState([]);
  const [chartLoading, setChartLoading] = useState(true);

  // Startup comparison state
  const [startupSearch, setStartupSearch] = useState('');
  const [startupResults, setStartupResults] = useState([]);
  const [startupLoading, setStartupLoading] = useState(false);
  const [startupError, setStartupError] = useState('');
  const [startupSearched, setStartupSearched] = useState(false);
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  // Compare the assessment with the selected investor's historical activity.
  const getCompatibilityReport = () => {
    if (!assessmentData || !selectedInvestor || !advisorInvestor) return null;

    const investorSectors = selectedInvestor.sectors || [];
    const investorStages = selectedInvestor.stages || [];
    const founderSector = (assessmentData.sector || '').toLowerCase().trim();
    const founderStage = (assessmentData.stage || '').toLowerCase().trim();

    const sectorMatch = investorSectors.some(
      item => (item.sector || '').toLowerCase().trim() === founderSector
    );
    const stageMatch = investorStages.some(
      item => (item.stage || '').toLowerCase().trim() === founderStage
    );

    let compatibility = 'Limited historical alignment';
    if (sectorMatch && stageMatch) compatibility = 'Strong historical alignment';
    else if (sectorMatch || stageMatch) compatibility = 'Partial historical alignment';

    return {
      compatibility,
      sectorMatch,
      stageMatch,
      score: assessmentData.result?.score ?? 0,
      strengths: assessmentData.result?.strengths || [],
      improvements: assessmentData.result?.improvements || []
    };
  };

  // Context-aware rule-based advisor. It uses the founder's submitted answers
  // and the selected investor's historical sector/stage records.
  const submitAdvisorQuestion = (rawQuestion) => {
    const question = (rawQuestion || '').trim();
    if (!question) return;
    const report = getCompatibilityReport();
    const q = question.toLowerCase();
    let answer = '';

    if (!report) {
      answer = 'Please complete the funding readiness assessment and select an investor before asking for a personalised report.';
    } else if (/score|readiness|rating|how ready/.test(q)) {
      const band = report.score >= 75 ? 'strong preparation' : report.score >= 50 ? 'developing preparation' : 'early preparation';
      answer = `Your readiness score is ${report.score}/100, which indicates ${band}. This is a checklist-based assessment, not a probability of receiving funding. Your next step is to address the highest-priority gaps listed in your report.`;
    } else if (/improv|weak|gap|priority|what should i do|next step/.test(q)) {
      const priorities = report.improvements.slice(0, 3);
      answer = priorities.length
        ? `Start with these priorities:
1. ${priorities.join('\n2. ')}
Complete these actions and update the assessment when your evidence changes.`
        : 'Your assessment did not identify a scored improvement gap. Focus on keeping your financial, customer and market evidence current.';
    } else if (/strength|good|positive/.test(q)) {
      answer = report.strengths.length
        ? `Your strongest assessed areas are: ${report.strengths.join(', ')}. Prepare evidence for each one, such as financial statements, customer metrics, product usage or a clear pitch deck.`
        : 'No scored strengths were recorded yet. Review the assessment answers and make sure they reflect your current business position.';
    } else if (/sector|industry/.test(q)) {
      answer = report.sectorMatch
        ? `${selectedInvestor.investor} has historical records in ${assessmentData.sector}, so there is a sector alignment in the dataset. This is evidence of past activity only, not confirmation of current investment interest.`
        : `The available profile does not show an exact historical sector match for ${assessmentData.sector}. You can still research the investor's current thesis, but do not treat this historical dataset as a complete list of their preferences.`;
    } else if (/stage|seed|series|pre-seed/.test(q)) {
      answer = report.stageMatch
        ? `The investor's historical records include ${assessmentData.stage} rounds. That is a stage alignment in the dataset, but it does not establish current ticket size or appetite.`
        : `The available profile does not show an exact historical match for the ${assessmentData.stage} stage. Check the investor's current website and recent announcements before approaching them.`;
    } else if (/fit|match|investor|compatible|why/.test(q)) {
      answer = `${selectedInvestor.investor} has ${report.compatibility.toLowerCase()} with your ${assessmentData.sector} startup at the ${assessmentData.stage} stage. Sector alignment: ${report.sectorMatch ? 'yes' : 'not found'}. Stage alignment: ${report.stageMatch ? 'yes' : 'not found'}. The profile contains ${selectedInvestor.total_funding_records ?? 'an unspecified number of'} historical funding records across ${selectedInvestor.unique_startups ?? 'an unspecified number of'} startups. Historical alignment is not a funding recommendation or a prediction.`;
    } else if (/pitch|deck|presentation/.test(q)) {
      answer = `For a ${assessmentData.stage} ${assessmentData.sector} startup, prepare a concise pitch deck covering the problem, solution, target market, traction, business model, competition, team, financials, funding ask and use of funds. Your assessment marks the pitch deck as ${assessmentData.pitchDeck || 'not provided'}.`;
    } else if (/document|paperwork|due diligence|prepare/.test(q)) {
      answer = `Prepare a current pitch deck, incorporation and registration documents, cap table, founder details, financial statements, revenue and customer evidence, product/demo links, market research, financial projections and a clear use-of-funds plan. Your assessment currently marks financial records as ${assessmentData.financials || 'not provided'} and projections as ${assessmentData.projections || 'not provided'}.`;
    } else if (/funding|amount|raise|money|use of funds/.test(q)) {
      answer = `You entered a funding requirement of ${assessmentData.funding || 'not specified'} for ${assessmentData.fundUse || 'a purpose not specified'}. Build a bottom-up budget that links the amount requested to milestones, runway and measurable outcomes. The dataset does not establish this investor's current cheque size.`;
    } else if (/customer|traction|revenue|growth/.test(q)) {
      answer = `Your assessment records revenue: ${assessmentData.revenue || 'not specified'}, revenue growth: ${assessmentData.revenueGrowth || 'not specified'}, customers: ${assessmentData.customers || 'not specified'}, and customer trend: ${assessmentData.customerGrowth || 'not specified'}. Track these consistently and be ready to show dated evidence, not just estimates.`;
    } else {
      answer = 'I can help with your readiness score, strongest areas, improvement priorities, sector fit, funding-stage fit, pitch deck, due-diligence documents, traction or funding plan. Try asking one of those questions.';
    }

    setAdvisorMessages(previous => [...previous, { role: 'user', text: question }, { role: 'advisor', text: answer }]);
    setAdvisorQuestion('');
  };

  const handleAdvisorQuestion = (event) => {
    event.preventDefault();
    submitAdvisorQuestion(advisorQuestion);
  };

// Fetch funding chart data
useEffect(() => {
  const fetchChartData = async () => {
    try {
      const [yearlyResponse, sectorResponse] = await Promise.all([
        fetch('https://fundwise-ai-backend.onrender.com/api/funding/yearly'),
        fetch('https://fundwise-ai-backend.onrender.com/api/funding/sectors')
      ]);

      if (!yearlyResponse.ok || !sectorResponse.ok) {
        throw new Error('Unable to load funding charts');
      }

      const yearlyJson = await yearlyResponse.json();
      const sectorJson = await sectorResponse.json();

      setYearlyData(yearlyJson.yearly_funding || []);
      setSectorData(sectorJson.sector_funding || []);

    } catch (err) {
      console.error('Chart loading error:', err);
    } finally {
      setChartLoading(false);
    }
  };

  fetchChartData();

  fetch('https://fundwise-ai-backend.onrender.com/api/options')
    .then(response => {
      if (!response.ok) throw new Error('Unable to load dataset options');
      return response.json();
    })
    .then(data => {
      setDatasetOptions({
        sectors: data.sectors || [],
        stages: data.stages || [],
        startups: data.startups || []
      });
    })
    .catch(err => console.error('Dataset options error:', err));
}, []);

  // Find historical investors
  const handleFindInvestors = async () => {
    setLoading(true);
    setError('');
    setInvestors([]);
    setSearched(false);

    try {
      const response = await fetch(
        `https://fundwise-ai-backend.onrender.com/api/investors?sector=${encodeURIComponent(sector)}&stage=${encodeURIComponent(stage)}`
      );

      if (!response.ok) {
        throw new Error('Unable to fetch investors. Check that the backend is running.');
      }

      const data = await response.json();

      setInvestors(data.investors || []);
      setSearched(true);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Search for startups
  const handleStartupSearch = async () => {
    const searchTerm = startupSearch.trim();

    if (!searchTerm) {
      setStartupError('Please enter a startup name.');
      setStartupResults([]);
      setStartupSearched(false);
      return;
    }

    setStartupLoading(true);
    setStartupError('');
    setStartupResults([]);
    setStartupSearched(false);

    try {
      const response = await fetch(
        `https://fundwise-ai-backend.onrender.com/api/startups?search=${encodeURIComponent(searchTerm)}`
      );

      if (!response.ok) {
        throw new Error('Unable to search startups. Check the backend.');
      }

      const data = await response.json();

      setStartupResults(data.startups || []);
      setStartupSearched(true);

    } catch (err) {
      setStartupError(err.message);
    } finally {
      setStartupLoading(false);
    }
  };

  // Fetch the complete funding history for a selected startup
  const handleViewStartup = async (companyName) => {
    setDetailsLoading(true);
    setDetailsError('');
    setSelectedStartup(null);

    try {
      const response = await fetch(
        `https://fundwise-ai-backend.onrender.com/api/startup?name=${encodeURIComponent(companyName)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load startup funding history.');
      }

      setSelectedStartup(data);
    } catch (err) {
      setDetailsError(err.message || 'Something went wrong while loading funding history.');
    } finally {
      setDetailsLoading(false);
    }
  };
// Fetch investor historical profile
const handleViewInvestor = async (name) => {
  try {
    setProfileLoading(true);
    setSelectedInvestor(null);

    const response = await fetch(
      `https://fundwise-ai-backend.onrender.com/api/investor-profile?name=${encodeURIComponent(name)}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to load investor profile");
    }

    setSelectedInvestor(data);

  } catch (err) {
    alert(err.message);
  } finally {
    setProfileLoading(false);
  }
};

useEffect(() => {
  if (selectedInvestor && investorProfileRef.current) {
    investorProfileRef.current.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }
}, [selectedInvestor]);
  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>FundWise<span> AI</span></h2>

        <p className="menu-label">WORKSPACE</p>
<a className="active" href="#overview">Overview</a>
<a href="#investors">Investor Discovery</a>
<a href="#insights">Funding Insights</a>
<a href="#comparison">Startup Comparison</a>
<a href="#readiness">Funding Readiness</a>
        

        <div className="sidebar-bottom">
          <p>FUNDING INTELLIGENCE</p>
          <small>India Startup Ecosystem</small>
        </div>
      </aside>

      {/* Main dashboard */}
      <main className="main">

        <header className="topbar">
          <div>
            <p className="eyebrow">INVESTMENT INTELLIGENCE PLATFORM</p>
            <h1>Dashboard Overview</h1>
          </div>

          <div className="profile">FW</div>
        </header>

        {/* Welcome */}
        <section className="welcome" id="overview">
          <div>
            <p className="eyebrow">WELCOME TO FUNDWISE AI</p>

            <h2>Make smarter funding decisions.</h2>

            <p>
              Explore India's startup funding landscape,
              discover historical investor patterns and
              understand the market.
            </p>
          </div>

          <div className="welcome-mark">FW</div>
        </section>

        {/* Statistics */}
        <section className="stats">

          <div className="stat-card">
            <p>Total Funding Records</p>
            <h2>5,006</h2>
            <small>Historical funding rounds</small>
          </div>

          <div className="stat-card">
            <p>Startups Analysed</p>
            <h2>2,162</h2>
            <small>Unique startup names</small>
          </div>

          <div className="stat-card">
            <p>Sectors Covered</p>
            <h2>49</h2>
            <small>Across the Indian ecosystem</small>
          </div>

        </section>

        {/* Investor Discovery */}
        <section className="content-section" id="investors">

          <div className="section-heading">
            <div>
              <p className="eyebrow">DISCOVER</p>
              <h2>Investor Discovery</h2>
            </div>

            <span className="tag">Historical data</span>
          </div>

          <div className="feature-card">

            <div>
              <h3>Find relevant investors</h3>

              <p>
                Explore investors based on startup sector
                and funding stage.
              </p>
            </div>

            <div className="filters">

              <SearchableDropdown
                value={sector}
                onChange={setSector}
                options={datasetOptions.sectors.length ? datasetOptions.sectors : [...new Set(sectorData.map((item) => item.sector).filter(Boolean))].sort((a, b) => a.localeCompare(b))}
                placeholder="Search or select a sector"
                ariaLabel="Search startup sector"
              />

              <SearchableDropdown
                value={stage}
                onChange={setStage}
                options={datasetOptions.stages}
                placeholder="Search or select a funding stage"
                ariaLabel="Search funding stage"
              />

              <button
                onClick={handleFindInvestors}
                disabled={loading}
              >
                {loading ? 'Searching...' : 'Find Investors'}
              </button>

            </div>

            {error && (
              <p className="error-message">{error}</p>
            )}

            {searched && investors.length === 0 && !error && (
              <p>No matching historical investors found for this selection.</p>
            )}

           


{investors.length > 0 && (
  <div className="investor-results">
    <h3>Recommended Historical Investors</h3>

    <div className="investor-results-grid">
      {investors.map((investor, index) => (
        <div className="investor-result" key={index}>
          <h4>{investor.investor_clean}</h4>

          <p>{investor.funding_records} funding records</p>

          <span>{investor.unique_startups} unique startups</span>

          <span className="evidence">
            {investor.funding_records >= 5
              ? "Strong evidence"
              : investor.funding_records >= 3
              ? "Moderate evidence"
              : "Limited evidence"}
          </span>

          <p className="recommendation-reason">
            <strong>Why recommended?</strong> This investor has
            participated in {investor.funding_records} recorded
            funding rounds involving {sector} startups at the{" "}
            {stage} stage, across {investor.unique_startups} unique
            startups in the dataset.
          </p>

          <button
            className="secondary-button"
            onClick={() => handleViewInvestor(investor.investor_clean)}
            disabled={profileLoading}
          >
            {profileLoading ? "Loading Profile..." : "View Investor Profile"}
          </button>

          <button
  className="secondary-button"
  onClick={() => {
    setAdvisorInvestor(investor.investor_clean);
    handleViewInvestor(investor.investor_clean);
  }}
  disabled={profileLoading}
>
  Select for AI Advisor
</button>

          {investorLinks[investor.investor_clean.toLowerCase()] ? (
            <a
              className="official-investor-link"
              href={investorLinks[investor.investor_clean.toLowerCase()].url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {investorLinks[investor.investor_clean.toLowerCase()].label} ↗
            </a>
          ) : (
            <p className="no-investor-link">
              Official website link not currently listed.
            </p>
          )}
        </div>
      ))}
    </div>
  </div>
)}

</div>
</section>



        {/* Funding Insights */}
        {/* Selected Investor Historical Profile */}

{selectedInvestor && (
  <div className="investor-dashboard" ref={investorProfileRef}>

    {/* Dashboard Header */}
    <div className="investor-dashboard-header">
      <div className="investor-identity">
        <div className="investor-avatar">
          {selectedInvestor.investor?.charAt(0).toUpperCase()}
        </div>

        <div>
          <p className="dashboard-eyebrow">INVESTOR INTELLIGENCE</p>
          <h2>{selectedInvestor.investor}</h2>
          <span className="investor-subtitle">
            Historical Investment Profile
          </span>
        </div>
      </div>

      <button
        className="close-profile-button"
        onClick={() => { setSelectedInvestor(null); setAdvisorInvestor(null); setAdvisorMessages([]); }}
      >
        ✕ Close
      </button>
    </div>

    {/* Key Metrics */}
    <div className="investor-metrics-grid">

      <div className="investor-metric blue-metric">
        <span>Total Funding Records</span>
        <h2>{selectedInvestor.total_funding_records}</h2>
        <small>Historical participation</small>
      </div>

      <div className="investor-metric green-metric">
        <span>Unique Startups</span>
        <h2>{selectedInvestor.unique_startups}</h2>
        <small>Recorded startup associations</small>
      </div>

      <div className="investor-metric purple-metric">
        <span>Sectors Covered</span>
        <h2>{selectedInvestor.sectors.length}</h2>
        <small>Across historical records</small>
      </div>

      <div className="investor-metric orange-metric">
        <span>Funding Stages</span>
        <h2>{selectedInvestor.stages.length}</h2>
        <small>Recorded funding stages</small>
      </div>

    </div>

    {/* Preferences */}
    <div className="investor-preferences-grid">

      {/* Sector Preferences */}
      <div className="investor-panel">
        <div className="investor-panel-heading">
          <h3>Sector Preferences</h3>
          <span>Historical records</span>
        </div>

        {selectedInvestor.sectors.map((item, index) => {
          const maxRecords = Math.max(
            ...selectedInvestor.sectors.map(
              sector => sector.funding_records
            ),
            1
          );

          const percentage =
            (item.funding_records / maxRecords) * 100;

          return (
            <div className="preference-item" key={index}>
              <div className="preference-label">
                <span>{item.sector}</span>
                <strong>{item.funding_records}</strong>
              </div>

              <div className="preference-track">
                <div
                  className="preference-fill sector-fill"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Funding Stage Preferences */}
      <div className="investor-panel">
        <div className="investor-panel-heading">
          <h3>Funding Stage Preferences</h3>
          <span>Historical records</span>
        </div>

        {selectedInvestor.stages.map((item, index) => {
          const maxRecords = Math.max(
            ...selectedInvestor.stages.map(
              stage => stage.funding_records
            ),
            1
          );

          const percentage =
            (item.funding_records / maxRecords) * 100;

          return (
            <div className="preference-item" key={index}>
              <div className="preference-label">
                <span>{item.stage}</span>
                <strong>{item.funding_records}</strong>
              </div>

              <div className="preference-track">
                <div
                  className="preference-fill stage-fill"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

    </div>

    {/* Disclaimer */}
    <div className="investor-dashboard-note">
      <span>ⓘ</span>
      <p>
        This profile is based on historical lead-investor records
        in the dataset. It does not confirm current investment
        preferences or future investment activity.
      </p>
    </div>

  </div>
)}

        <section className="content-section" id="insights">

          <div className="section-heading">
            <div>
              <p className="eyebrow">MARKET ANALYSIS</p>
              <h2>Funding Insights</h2>
            </div>
          </div>

          <div className="two-column">

            {/* Yearly Funding Chart */}
            <div className="feature-card">

              <h3>Funding Trends</h3>

              <p>Historical funding rounds by year.</p>

              {chartLoading ? (
                <p>Loading funding data...</p>
              ) : yearlyData.length > 0 ? (

                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={yearlyData}>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#263449"
                    />

                    <XAxis
                      dataKey="year"
                      stroke="#9ca3af"
                    />

                    <YAxis stroke="#9ca3af" />

                    <Tooltip />

                    <Bar
                      dataKey="funding_rounds"
                      fill="#d97757"
                    />

                  </BarChart>
                </ResponsiveContainer>

              ) : (
                <p>No funding trend data available.</p>
              )}

            </div>

            {/* Sector Analysis Chart */}
            <div className="feature-card">

              <h3>Sector Analysis</h3>

              <p>Top 10 sectors by historical funding records.</p>

              {chartLoading ? (
                <p>Loading sector data...</p>
              ) : sectorData.length > 0 ? (

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={sectorData.slice(0, 10)}
                    layout="vertical"
                    margin={{
                      left: 15,
                      right: 20,
                      top: 5,
                      bottom: 5
                    }}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#263449"
                    />

                    <XAxis
                      type="number"
                      stroke="#9ca3af"
                    />

                    <YAxis
                      type="category"
                      dataKey="sector"
                      width={125}
                      stroke="#9ca3af"
                      tick={{ fontSize: 10 }}
                    />

                    <Tooltip />

                    <Bar
                      dataKey="funding_records"
                      fill="#5b9bd5"
                    />

                  </BarChart>
                </ResponsiveContainer>

              ) : (
                <p>No sector data available.</p>
              )}

            </div>

          </div>
        </section>

        {/* Startup Comparison */}
        <section className="content-section" id="comparison">

          <div className="section-heading">
            <div>
              <p className="eyebrow">STARTUP ANALYSIS</p>
              <h2>Startup Comparison</h2>
            </div>
          </div>

          <div className="feature-card">

            <h3>Explore startup funding history</h3>

            <p>
              Search for an Indian startup and explore
              its historical funding activity.
            </p>

            <div className="filters">

              <SearchableDropdown
                value={startupSearch}
                onChange={setStartupSearch}
                options={datasetOptions.startups}
                placeholder="Search or select a startup name"
                ariaLabel="Search startup name"
              />

              <button
                className="secondary-button"
                onClick={handleStartupSearch}
                disabled={startupLoading}
              >
                {startupLoading ? 'Searching...' : 'Search Startup'}
              </button>

            </div>

            {startupError && (
              <p className="error-message">{startupError}</p>
            )}

            {startupSearched && startupResults.length === 0 && (
              <p>No matching startups found. Try another name.</p>
            )}

            {startupResults.length > 0 && (
              <div className="investor-results">

                <h3>Startup Search Results</h3>

                <div className="investor-results-grid">

                  {startupResults.map((startup, index) => (
                    <div
                      className="investor-result"
                      key={`${startup.company_clean}-${index}`}
                    >

                      <h4>{startup.company_clean}</h4>

                      <p>
                        Sector: {startup.sector || 'Unknown'}
                      </p>

                      <span>
                        {startup.funding_rounds} historical funding
                        {startup.funding_rounds === 1 ? ' round' : ' rounds'}
                      </span>

                      <button
                        className="secondary-button"
                        onClick={() => handleViewStartup(startup.company_clean)}
                        disabled={detailsLoading}
                      >
                        {detailsLoading ? 'Loading...' : 'View Funding History'}
                      </button>

                    </div>
                  ))}

                </div>

                <p className="comparison-note">
                  Results are based on recorded historical funding
                  rounds. They do not indicate future funding success.
                </p>

              </div>
            )}

            {detailsLoading && (
              <p>Loading startup funding history...</p>
            )}

            {detailsError && (
              <p className="error-message">{detailsError}</p>
            )}

            {selectedStartup && (
              <div className="investor-results startup-history">
                <h3>{selectedStartup.startup} — Funding History</h3>
                <p>Sector: {selectedStartup.sector || 'Unknown'}</p>
                <p>
                  Total Funding Rounds: {selectedStartup.total_funding_rounds}
                </p>

                {selectedStartup.funding_history?.length > 0 ? (
                  <div className="investor-results-grid">
                    {selectedStartup.funding_history.map((round, index) => (
                      <div className="investor-result" key={`${round.date}-${index}`}>
                        <h4>{round.stage || 'Stage not disclosed'}</h4>
                        <p>Date: {round.date || 'Not disclosed'}</p>
                        <p>
                          Amount: {round.amount_usd !== null && round.amount_usd !== undefined
                            ? `$${Number(round.amount_usd).toLocaleString('en-US')}`
                            : 'Not disclosed'}
                        </p>
                        <p>Lead Investor: {round.lead_investor || 'Not disclosed'}</p>
                        <p>Investors: {round.investor_count ?? 'Not disclosed'}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No detailed funding-round information is available.</p>
                )}

                <p className="comparison-note">
                  This is recorded historical funding information, not a prediction
                  of future fundraising success or current investor interest.
                </p>
              </div>
            )}

          </div>
        </section>



        <footer>
          FundWise AI · Historical data-driven funding intelligence
        </footer>
<section id="readiness" className="content-section">
  <FundingReadiness
    onAssessmentComplete={(data) => {
      setAssessmentData(data);
      setAdvisorMessages([]);
    }}
  />
</section>

{assessmentData && selectedInvestor && advisorInvestor === selectedInvestor.investor && (
  <section className="content-section" id="advisor-report">
    <div className="section-heading">
      <div>
        <p className="eyebrow">FUNDWISE AI ADVISOR</p>
        <h2>Startup–Investor Compatibility Report</h2>
      </div>
      <span className="tag">Rule-based analysis</span>
    </div>

    <div className="report-grid">
      <div className="feature-card report-score-card">
        <p className="eyebrow">READINESS SCORE</p>
        <div className="score-number">{assessmentData.result?.score ?? 0}<span>/100</span></div>
        <div className="score-track"><span style={{ width: `${assessmentData.result?.score ?? 0}%` }} /></div>
        <p className="muted">Based on the answers submitted in your assessment.</p>
      </div>
      <div className="feature-card report-match-card">
        <p className="eyebrow">HISTORICAL INVESTOR ALIGNMENT</p>
        <h2>{getCompatibilityReport()?.compatibility}</h2>
        <h3>{selectedInvestor.investor}</h3>
        <div className="match-row"><span>Sector · {assessmentData.sector}</span><strong>{getCompatibilityReport()?.sectorMatch ? 'MATCH' : 'NO EXACT MATCH'}</strong></div>
        <div className="match-row"><span>Stage · {assessmentData.stage}</span><strong>{getCompatibilityReport()?.stageMatch ? 'MATCH' : 'NO EXACT MATCH'}</strong></div>
        <p className="muted">Based on recorded historical activity, not current investor appetite.</p>
      </div>
    </div>

    <div className="report-grid">
      <div className="feature-card">
        <h3>Your Strengths</h3>
      {assessmentData.result?.strengths?.length ? (
        <ul>{assessmentData.result.strengths.map((item, index) => <li key={`strength-${index}`}>{item}</li>)}</ul>
      ) : <p>No strengths were listed.</p>}

      </div>
      <div className="feature-card">
        <h3>Priority improvements</h3>
        {assessmentData.result?.improvements?.length ? (
          <ol>{assessmentData.result.improvements.map((item, index) => <li key={`improvement-${index}`}>{item}</li>)}</ol>
        ) : <p>No improvement areas were listed.</p>}
      </div>
    </div>

    <p className="comparison-note">This report compares your self-assessment with historical investor records. It does not indicate current investor interest or predict an investment decision.</p>

    <div className="feature-card advisor-card">
      <div className="advisor-heading"><div className="advisor-icon">✦</div><div><p className="eyebrow">YOUR FUNDRAISING COPILOT</p><h3>Ask FundWise AI Advisor</h3><p className="muted">Answers are grounded in your assessment and the selected investor profile.</p></div></div>
      <div className="quick-prompts">
        {['How can I improve my score?', 'Why does this investor match?', 'What documents should I prepare?', 'Explain my funding gaps'].map(prompt => (
          <button type="button" className="prompt-chip" key={prompt} onClick={() => submitAdvisorQuestion(prompt)}>{prompt}</button>
        ))}
      </div>
      <div className="advisor-chat-history" aria-live="polite">
        {advisorMessages.length === 0 ? (
          <div className="chat-empty"><span>✦</span><strong>Start with a question</strong><p>Ask about your readiness, investor alignment or fundraising preparation.</p></div>
        ) : advisorMessages.map((message, index) => (
          <div className={`chat-message ${message.role === 'user' ? 'user-message' : 'advisor-message'}`} key={`advisor-message-${index}`}><strong>{message.role === 'user' ? 'You' : 'FundWise Advisor'}</strong><p>{message.text}</p></div>
        ))}
      </div>
      <form className="advisor-input-row" onSubmit={handleAdvisorQuestion}>
        <input type="text" value={advisorQuestion} onChange={(event) => setAdvisorQuestion(event.target.value)} placeholder="Ask about your funding readiness..." aria-label="Ask FundWise AI Advisor" />
        <button type="submit" disabled={!advisorQuestion.trim()}>Send question ↗</button>
      </form>
      <small className="advisor-disclaimer">Rule-based guidance using your project data. Not a generative AI chatbot or investment advice.</small>
    </div>
  </section>
)}

      </main>
    </div>
  );
}

export default App;

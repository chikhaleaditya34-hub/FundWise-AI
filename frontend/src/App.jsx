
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
function App() {
    const investorProfileRef = useRef(null);
  const [sector, setSector] = useState('Fintech');
  const [stage, setStage] = useState('Seed');

  const [investors, setInvestors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // Investor profile states
const [selectedInvestor, setSelectedInvestor] = useState(null);
const [profileLoading, setProfileLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const [yearlyData, setYearlyData] = useState([]);
  const [sectorData, setSectorData] = useState([]);
  const [chartLoading, setChartLoading] = useState(true);

  // Startup comparison states
  const [startupSearch, setStartupSearch] = useState('');
  const [startupResults, setStartupResults] = useState([]);
  const [startupLoading, setStartupLoading] = useState(false);
  const [startupError, setStartupError] = useState('');
  const [startupSearched, setStartupSearched] = useState(false);
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');
  // Fetch funding chart data
  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const [yearlyResponse, sectorResponse] = await Promise.all([
          fetch('http://https://fundwise-ai-backend.onrender.com/api/funding/yearly'),
          fetch('http://https://fundwise-ai-backend.onrender.com/api/funding/sectors')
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
  }, []);

  // Find historical investors
  const handleFindInvestors = async () => {
    setLoading(true);
    setError('');
    setInvestors([]);
    setSearched(false);

    try {
      const response = await fetch(
        `http://https://fundwise-ai-backend.onrender.com/api/investors?sector=${encodeURIComponent(sector)}&stage=${encodeURIComponent(stage)}`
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
        `http://https://fundwise-ai-backend.onrender.com/api/startups?search=${encodeURIComponent(searchTerm)}`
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
        `http://https://fundwise-ai-backend.onrender.com/api/startup?name=${encodeURIComponent(companyName)}`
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
      `http://https://fundwise-ai-backend.onrender.com/api/investor-profile?name=${encodeURIComponent(name)}`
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

              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
              >
                <option value="Fintech">Fintech</option>
                <option value="Consumer">Consumer</option>
                <option value="Healthtech">Healthtech</option>
                <option value="Retail">Retail</option>
              </select>

              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
              >
                <option value="Seed">Seed</option>
                <option value="Series A">Series A</option>
                <option value="Pre-Series A">Pre-Series A</option>
                <option value="Series B">Series B</option>
              </select>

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
        onClick={() => setSelectedInvestor(null)}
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

              <input
                type="text"
                placeholder="Enter startup name (e.g. 1% Club)"
                value={startupSearch}
                onChange={(e) => setStartupSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleStartupSearch();
                  }
                }}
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
  <FundingReadiness />
</section>

      </main>
    </div>
  );
}

export default App;

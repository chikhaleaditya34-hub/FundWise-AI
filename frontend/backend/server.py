
from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
from pathlib import Path

app = Flask(__name__)
CORS(app)

# 1. Load dataset
DATA_PATH = Path(__file__).parent / "india_startup_funding_sample.csv"
df = pd.read_csv(DATA_PATH)

# 2. Clean dataset
df["investor_clean"] = (
    df["lead_investor"].fillna("").astype(str).str.strip()
)

df["company_clean"] = (
    df["company_name"].fillna("").astype(str).str.strip()
)

df["company_clean"] = df["company_clean"].replace({
    "bioPrime": "BioPrime"
})

df["sector"] = df["sector"].fillna("Unknown").astype(str).str.strip()
df["stage"] = df["stage"].fillna("Unknown").astype(str).str.strip()

df["year"] = pd.to_numeric(df["year"], errors="coerce")
df["amount_usd"] = pd.to_numeric(df["amount_usd"], errors="coerce")
df["investor_count"] = pd.to_numeric(
    df["investor_count"], errors="coerce"
)

# 3. Backend health check
@app.route("/api/health")
def health():
    return jsonify({
        "status": "Backend is running"
    })


# 4. Dashboard overview
@app.route("/api/overview")
def overview():
    return jsonify({
        "total_records": int(len(df)),
        "total_startups": int(df["company_clean"].nunique()),
        "total_sectors": int(
            df[df["sector"] != "Unknown"]["sector"].nunique()
        )
    })


# 5. Dataset options for searchable dropdowns
@app.route("/api/options")
def dataset_options():
    sectors = sorted(
        value for value in df["sector"].dropna().astype(str).str.strip().unique()
        if value and value.casefold() != "unknown"
    )
    stages = sorted(
        value for value in df["stage"].dropna().astype(str).str.strip().unique()
        if value and value.casefold() != "unknown"
    )
    startups = sorted(
        value for value in df["company_clean"].dropna().astype(str).str.strip().unique()
        if value
    )
    return jsonify({"sectors": sectors, "stages": stages, "startups": startups})


# 5. Investor discovery
@app.route("/api/investors")
def investors():
    sector = request.args.get("sector", "").strip()
    stage = request.args.get("stage", "").strip()

    if not sector or not stage:
        return jsonify({
            "error": "Please select a sector and funding stage.",
            "investors": []
        }), 400

    results = df[
        (df["sector"].str.casefold() == sector.casefold()) &
        (df["stage"].str.casefold() == stage.casefold())
    ]

    results = results[results["investor_clean"] != ""]

    recommendations = (
        results.groupby("investor_clean")
        .agg(
            funding_records=("round_id", "count"),
            unique_startups=("company_clean", "nunique")
        )
        .reset_index()
        .sort_values("funding_records", ascending=False)
    )

    return jsonify({
        "sector": sector,
        "stage": stage,
        "total_records": int(len(results)),
        "investors": recommendations.to_dict(orient="records")
    })


# 6. Year-wise funding activity
@app.route("/api/funding/yearly")
def yearly_funding():
    yearly = (
        df.dropna(subset=["year"])
        .groupby("year")
        .size()
        .reset_index(name="funding_rounds")
        .sort_values("year")
    )

    yearly["year"] = yearly["year"].astype(int)

    return jsonify({
        "yearly_funding": yearly.to_dict(orient="records")
    })


# 7. Sector-wise funding analysis
@app.route("/api/funding/sectors")
def sector_funding():
    sector_data = (
        df[df["sector"] != "Unknown"]
        .groupby("sector")
        .agg(
            funding_records=("round_id", "count"),
            disclosed_amounts=("amount_usd", "count"),
            total_funding_usd=("amount_usd", "sum"),
            median_funding_usd=("amount_usd", "median")
        )
        .reset_index()
        .sort_values("funding_records", ascending=False)
    )

    # Do not treat missing funding amounts as zero
    sector_data["total_funding_usd"] = (
        sector_data["total_funding_usd"].where(
            sector_data["disclosed_amounts"] > 0
        )
    )

    sector_data = sector_data.astype(object).where(
        pd.notna(sector_data), None
    )

    return jsonify({
        "sector_funding": sector_data.to_dict(orient="records")
    })


# 8. Search startups
@app.route("/api/startups")
def search_startups():
    search = request.args.get("search", "").strip()

    if not search:
        return jsonify({"startups": []})

    results = df[
        df["company_clean"].str.contains(
            search,
            case=False,
            na=False,
            regex=False
        )
    ]

    startups = (
        results.groupby("company_clean")
        .agg(
            funding_rounds=("round_id", "count"),
            sector=("sector", "first")
        )
        .reset_index()
        .sort_values("funding_rounds", ascending=False)
        .head(20)
    )

    return jsonify({
        "startups": startups.to_dict(orient="records")
    })


# 9. Get complete funding history of one startup
@app.route("/api/startup")
def startup_details():
    company_name = request.args.get("name", "").strip()

    if not company_name:
        return jsonify({
            "error": "Please provide a startup name."
        }), 400

    results = df[
        df["company_clean"].str.casefold() == company_name.casefold()
    ].copy()

    if results.empty:
        return jsonify({
            "error": "Startup not found."
        }), 404

    results["announced_date"] = pd.to_datetime(
        results["announced_date"], errors="coerce"
    )

    results = results.sort_values("announced_date")

    funding_history = []

    for _, row in results.iterrows():
        funding_history.append({
            "date": (
                row["announced_date"].strftime("%Y-%m-%d")
                if pd.notna(row["announced_date"]) else None
            ),
            "stage": row["stage"],
            "amount_usd": (
                float(row["amount_usd"])
                if pd.notna(row["amount_usd"]) else None
            ),
            "lead_investor": (
                row["investor_clean"]
                if row["investor_clean"] else "Not disclosed"
            ),
            "investor_count": (
                int(row["investor_count"])
                if pd.notna(row["investor_count"]) else None
            )
        })

    return jsonify({
        "startup": company_name,
        "sector": results["sector"].iloc[0],
        "total_funding_rounds": int(len(results)),
        "funding_history": funding_history
    })

# 10. Investor historical preference profile
@app.route("/api/investor-profile")
def investor_profile():
    investor_name = request.args.get("name", "").strip()

    if not investor_name:
        return jsonify({
            "error": "Please provide an investor name."
        }), 400

    results = df[
        df["investor_clean"].str.casefold() == investor_name.casefold()
    ].copy()

    if results.empty:
        return jsonify({
            "error": "Investor not found."
        }), 404

    sectors = (
        results.groupby("sector")
        .size()
        .reset_index(name="funding_records")
        .sort_values("funding_records", ascending=False)
    )

    stages = (
        results.groupby("stage")
        .size()
        .reset_index(name="funding_records")
        .sort_values("funding_records", ascending=False)
    )

    return jsonify({
        "investor": investor_name,
        "total_funding_records": int(len(results)),
        "unique_startups": int(results["company_clean"].nunique()),
        "sectors": sectors.to_dict(orient="records"),
        "stages": stages.to_dict(orient="records")
    })
# 10. Run backend
if __name__ == "__main__":
    app.run(debug=True, port=5000)

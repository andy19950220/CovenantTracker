import React, { useState, useMemo } from "react";

const COMPANIES = [
  {
    id: "acme",
    name: "Acme Holdings Ltd",
    sector: "Industrials",
    relationship: "Sole Lender",
    facility: "US$50M Senior Secured Term Loan",
    maturity: "Mar 2028",
    drawn: 42,
    total: 50,
    rmName: "David Wong",
    lastReview: "Feb 2026",
    nextReview: "May 2026",
    riskRating: "BB+",
    periods: ["Q1 2025", "Q2 2025", "Q3 2025", "Q4 2025", "Q1 2026"],
    commentary: "Acme remains a performing credit but requires closer monitoring. Leverage has drifted upward over the past 3 quarters due to EBITDA softening from input cost pressure and a slower China order book. The Debt/EBITDA ratio breached the 3.5x covenant ceiling in Q1 2026 at 3.7x. All other covenants remain compliant but several are in the warning zone. Management has presented a credible recovery plan anchored on new SEA contract wins expected to contribute from Q3 2026. RM recommendation is to maintain the facility with enhanced monitoring (monthly reporting) and engage management on a potential covenant reset at the next annual review. No provision increase recommended at this stage.",
    metrics: [
      {
        id: "debt_ebitda", name: "Debt / EBITDA", category: "Leverage", threshold: 3.5, direction: "max", unit: "x",
        values: [2.8, 3.0, 3.1, 3.3, 3.7],
        description: "Total Debt divided by trailing 12-month EBITDA",
        rationale: "The primary leverage metric. Ensures the borrower does not become over-indebted relative to its earnings capacity. A breach signals that either debt has grown faster than expected or earnings have deteriorated, both of which increase default probability.",
        contractClause: "\"The Borrower shall ensure that, as at each Compliance Date, the ratio of Total Debt to EBITDA (each as defined in Schedule 6) shall not exceed 3.50:1.00, tested quarterly on a trailing twelve-month basis.\"",
        trajectory: "Deteriorating. EBITDA contracted 8% YoY in Q1 2026 while debt remained flat at US$42M. The breach is driven by earnings softness, not incremental borrowing. Management forecasts EBITDA recovery from new contracts in H2 2026. If EBITDA returns to Q2 2025 levels, ratio would cure to ~3.1x. RM to request updated management projections by end of April."
      },
      {
        id: "interest_coverage", name: "Interest Coverage", category: "Coverage", threshold: 3.0, direction: "min", unit: "x",
        values: [5.2, 4.8, 4.3, 3.8, 3.2],
        description: "EBITDA divided by net interest expense",
        rationale: "Measures the borrower's ability to service interest payments from operating income. A ratio below 3.0x suggests the company may struggle to meet interest obligations from operations alone and may need to dip into reserves or refinance.",
        contractClause: "\"The Borrower shall ensure that, as at each Compliance Date, the ratio of EBITDA to Net Interest Expense shall not be less than 3.00:1.00, tested quarterly on a trailing twelve-month basis.\"",
        trajectory: "Declining but still compliant at 3.2x. The compression reflects both lower EBITDA and a 50bps margin step-up that took effect in Q3 2025 following the leverage ratchet clause. If EBITDA remains flat in Q2 2026, this metric will likely breach. This is the key metric to watch alongside Debt/EBITDA."
      },
      {
        id: "dscr", name: "DSCR", category: "Coverage", threshold: 1.2, direction: "min", unit: "x",
        values: [1.8, 1.7, 1.5, 1.35, 1.25],
        description: "Cash flow available for debt service divided by total debt service (interest + scheduled principal)",
        rationale: "The most important cash flow covenant. Unlike interest coverage, DSCR includes principal repayments, giving a complete picture of whether the borrower can meet all scheduled debt obligations. Below 1.0x means cash flow cannot cover mandatory payments.",
        contractClause: "\"The Borrower shall ensure that the Debt Service Coverage Ratio, being the ratio of Cash Flow Available for Debt Service to Debt Service (as defined in Schedule 6), shall not be less than 1.20:1.00 as at each Compliance Date.\"",
        trajectory: "Compressing as principal amortisation of US$2.5M per quarter kicked in from Q3 2025. Still compliant at 1.25x but buffer is thin. Management is exploring an amortisation holiday request, which RM views as reasonable given the temporary nature of the EBITDA dip."
      },
      {
        id: "current_ratio", name: "Current Ratio", category: "Liquidity", threshold: 1.25, direction: "min", unit: "x",
        values: [1.9, 1.8, 1.65, 1.5, 1.35],
        description: "Current assets divided by current liabilities",
        rationale: "A basic liquidity test ensuring the borrower has sufficient short-term assets to cover near-term obligations. Protects the bank against a scenario where the borrower becomes technically solvent (positive net assets) but operationally illiquid.",
        contractClause: "\"The Borrower shall maintain, at all times, a Current Ratio (being the ratio of Current Assets to Current Liabilities, each as shown in the most recent Compliance Certificate) of not less than 1.25:1.00.\"",
        trajectory: "Declining due to receivables stretching from 55 to 72 days as some customers delay payments. Still compliant at 1.35x. Management has engaged a factoring facility which should improve this from Q2. No immediate concern but flagged for RM awareness."
      },
      {
        id: "cash_balance", name: "Min Cash Balance", category: "Liquidity", threshold: 5.0, direction: "min", unit: "m",
        values: [12.0, 11.0, 9.5, 7.5, 6.2],
        description: "Minimum unrestricted cash and cash equivalents (US$M)",
        rationale: "A hard floor ensuring the borrower retains a minimum liquidity buffer at all times. This is a continuous covenant (not just tested quarterly) and functions as an early warning trigger before more serious covenants are breached.",
        contractClause: "\"The Borrower shall ensure that the aggregate balance of unrestricted cash and Cash Equivalents held in accounts subject to the Security Documents shall not, at any time, be less than USD 5,000,000.\"",
        trajectory: "Declining from peak of US$12M as capex and working capital consume reserves. At US$6.2M, headroom is US$1.2M. The undrawn US$8M revolver provides additional backstop. RM to confirm revolver availability conditions remain satisfied."
      },
      {
        id: "capex", name: "Annual Capex Limit", category: "Operational", threshold: 15.0, direction: "max", unit: "m",
        values: [3.2, 7.1, 10.5, 12.8, 14.2],
        description: "Cumulative capital expenditure in the financial year (US$M)",
        rationale: "Prevents the borrower from deploying excessive capital into growth projects that could divert cash flow from debt service. Ensures management does not take on speculative investment risk without lender consent.",
        contractClause: "\"The Borrower shall not, and shall procure that no member of the Group shall, incur Capital Expenditure in any Financial Year in an aggregate amount exceeding USD 15,000,000 without the prior written consent of the Majority Lenders.\"",
        trajectory: "At US$14.2M with one quarter remaining in the fiscal year. The Vietnam factory expansion accounts for US$8M of the total. Management has indicated remaining Q2 capex will be ~US$1.5M, which would bring full-year to US$15.7M and breach the covenant. RM is in discussions with management regarding a waiver request, conditional on the factory delivering projected returns."
      },
    ],
  },
  {
    id: "meridian",
    name: "Meridian Energy Corp",
    sector: "Renewable Energy",
    relationship: "Syndicate (Agent Bank)",
    facility: "US$120M Project Finance Facility",
    maturity: "Dec 2030",
    drawn: 95,
    total: 120,
    rmName: "Sarah Chen",
    lastReview: "Jan 2026",
    nextReview: "Jul 2026",
    riskRating: "BBB-",
    periods: ["Q1 2025", "Q2 2025", "Q3 2025", "Q4 2025", "Q1 2026"],
    commentary: "Meridian is a well-structured project finance credit backed by a 200MW solar portfolio with contracted PPA revenue through 2029. The project is performing broadly in line with the base case financial model. Leverage is increasing as the Phase 2 construction facility draws down, but this is expected and was modelled at sanction. Coverage ratios remain healthy with adequate buffer. The key watchpoint is Phase 2 commissioning, now delayed to Q4 2026 (from Q2 2026), which may temporarily pressure forward-looking DSCR projections. DSRA balance is thinning due to cost overruns on Phase 2. No covenant breaches. All metrics compliant. Recommend maintaining standard semi-annual monitoring cadence with ad-hoc updates on Phase 2 progress.",
    metrics: [
      {
        id: "debt_ebitda_m", name: "Debt / EBITDA", category: "Leverage", threshold: 4.5, direction: "max", unit: "x",
        values: [3.2, 3.4, 3.6, 3.8, 4.0],
        description: "Total project debt divided by project EBITDA",
        rationale: "In project finance, higher leverage thresholds are acceptable because revenue is contracted (PPAs) and cash flows are more predictable than corporate credits. The 4.5x ceiling reflects the asset-backed, ring-fenced structure with limited recourse to the sponsor.",
        contractClause: "\"The Borrower shall ensure that, as at each Semi-Annual Compliance Date, the ratio of Total Project Debt Outstanding to Project EBITDA (each as defined in the Common Terms Agreement) shall not exceed 4.50:1.00.\"",
        trajectory: "Increasing as Phase 2 construction draws are added to total debt before new generation capacity comes online. Expected to peak at ~4.3x at Phase 2 commissioning (Q4 2026) then decline as new revenue contributes. Trajectory is in line with the base case model approved at credit sanction."
      },
      {
        id: "dscr_m", name: "DSCR", category: "Coverage", threshold: 1.3, direction: "min", unit: "x",
        values: [2.1, 1.95, 1.85, 1.7, 1.55],
        description: "Cash flow available for debt service divided by debt service in the period",
        rationale: "The primary coverage metric in project finance. The 1.3x threshold is set with reference to the P90 generation scenario in the base case model, ensuring debt can be serviced even in a low-irradiance year. Below 1.1x would trigger a cash sweep; below 1.0x would trigger an event of default.",
        contractClause: "\"The Project DSCR shall not, as at any Calculation Date, be less than 1.30:1.00. For the avoidance of doubt, a Project DSCR of less than 1.10:1.00 on any Calculation Date shall constitute a Cash Sweep Event, and a Project DSCR of less than 1.00:1.00 shall constitute an Event of Default.\"",
        trajectory: "Declining as the amortisation profile ramps up. Still comfortably above covenant at 1.55x. The decline is structural and expected per the base case. Phase 2 commissioning will add incremental EBITDA from Q1 2027, stabilising DSCR at ~1.6x to 1.7x."
      },
      {
        id: "llcr", name: "LLCR", category: "Coverage", threshold: 1.2, direction: "min", unit: "x",
        values: [1.8, 1.7, 1.65, 1.55, 1.45],
        description: "NPV of projected cash flows over remaining loan life divided by outstanding debt",
        rationale: "A forward-looking coverage metric unique to project finance. Unlike DSCR which looks at a single period, LLCR considers the entire remaining loan life. It answers: if we ran the project from today through maturity, would cumulative cash flows cover all remaining debt service? Captures long-term viability risks that periodic DSCR may miss.",
        contractClause: "\"The Loan Life Coverage Ratio, being the ratio of (a) the Net Present Value (discounted at the Discount Rate) of projected Cash Flow Available for Debt Service from the relevant Calculation Date to the Final Maturity Date, to (b) the aggregate Project Debt Outstanding on such Calculation Date, shall not be less than 1.20:1.00.\"",
        trajectory: "Gradual compression as remaining debt life shortens. Model projections show a floor of ~1.4x in Q3 2026 before recovering as Phase 2 cash flows are layered in. Well within covenant. No action required."
      },
      {
        id: "dsra", name: "DSRA Balance", category: "Liquidity", threshold: 8.0, direction: "min", unit: "m",
        values: [12.0, 11.5, 10.8, 9.5, 8.8],
        description: "Debt Service Reserve Account balance (US$M), required to hold 6 months of forward debt service",
        rationale: "The DSRA is a ring-fenced reserve account that must hold at least 6 months of upcoming debt service at all times. It functions as a liquidity buffer protecting lenders if the project experiences a temporary revenue shortfall (e.g. low irradiance, equipment failure). If drawn below the minimum, all excess cash flow must be trapped to replenish it before any distributions to equity.",
        contractClause: "\"The Borrower shall ensure that the balance standing to the credit of the Debt Service Reserve Account is at all times not less than the aggregate of the next two Debt Service payments falling due (the 'Required DSRA Balance'), being not less than USD 8,000,000 as at the date of this Agreement. Any shortfall shall be remedied within 60 Business Days, during which period no Restricted Payment shall be made.\"",
        trajectory: "Thinning due to Phase 2 cost overruns drawing on project reserves. At US$8.8M, buffer above the US$8M floor is only US$0.8M. Sponsor has committed to topping up from equity if needed. RM to confirm sponsor's liquidity position."
      },
      {
        id: "generation", name: "Min Generation Output", category: "Operational", threshold: 180, direction: "min", unit: "GWh",
        values: [210, 205, 198, 190, 185],
        description: "Quarterly electricity generation from the operational solar portfolio (GWh)",
        rationale: "Generation output directly drives revenue (MWh × PPA price). The 180 GWh floor is set at the P90 estimate from the independent engineer's report, meaning there is a 90% probability that actual generation will exceed this level. A sustained shortfall signals either equipment underperformance or environmental factors beyond original assumptions, both of which would impact debt service capacity.",
        contractClause: "\"The Project shall generate, in each Quarter, electricity output of not less than 180 GWh (the 'Minimum Generation Threshold'), being the P90 estimate set forth in the Independent Engineer's Report dated [date]. A shortfall below the Minimum Generation Threshold for two consecutive Quarters shall constitute a Trigger Event.\"",
        trajectory: "Slight seasonal softness in Q4 and Q1 due to shorter daylight hours and cloud cover. At 185 GWh, still above the 180 GWh floor. Summer quarters (Q2/Q3) historically deliver 200+ GWh. Panel degradation tracking at 0.4% per annum vs 0.5% assumed in the model, which is positive."
      },
      {
        id: "availability", name: "Plant Availability", category: "Operational", threshold: 95.0, direction: "min", unit: "%",
        values: [98.5, 97.8, 97.0, 96.2, 95.5],
        description: "Percentage of contracted hours the plant was available to generate electricity",
        rationale: "Plant availability measures uptime. Even if solar irradiance is strong, the project earns nothing if the equipment is offline. Many PPAs include availability-based payments (capacity payments) in addition to energy-based payments. The 95% floor aligns with the O&M contractor's guaranteed availability under the maintenance agreement. Sustained underperformance may trigger liquidated damages from the O&M provider.",
        contractClause: "\"The Availability Factor of the Project (calculated in accordance with Appendix B of the O&M Agreement) shall not fall below 95.0% in any Quarter. A shortfall shall entitle the Facility Agent to require the Borrower to commission an independent technical review at the Borrower's cost and to procure remedial works within 90 days.\"",
        trajectory: "Minor decline from inverter maintenance in Q1 2026. Scheduled overhaul is now complete. The O&M contractor's guaranteed availability is 97%, so the current 95.5% reading is below their guarantee threshold and triggers a liquidated damages claim from the O&M provider (benefit to project). Expect recovery to 97%+ in Q2."
      },
    ],
  },
  {
    id: "novatech",
    name: "NovaTech Solutions",
    sector: "Technology (SaaS)",
    relationship: "Bilateral",
    facility: "US$25M Revolving Credit Facility",
    maturity: "Jun 2027",
    drawn: 18,
    total: 25,
    rmName: "James Liu",
    lastReview: "Mar 2026",
    nextReview: "Sep 2026",
    riskRating: "B+",
    periods: ["Q1 2025", "Q2 2025", "Q3 2025", "Q4 2025", "Q1 2026"],
    commentary: "NovaTech is a high-growth SaaS company with a US$25M RCF used primarily as a working capital bridge. The facility was increased from US$15M in Q2 2025 to support a tuck-in acquisition. Credit quality is unusual for a bank facility (B+ rated, pre-profit) but justified by strong ARR growth (30% YoY), net revenue retention above 110%, and a clear path to EBITDA breakeven by Q3 2026. All covenants compliant with comfortable headroom. The facility is covenant-lite by design (ARR-based covenants rather than traditional leverage/coverage), reflecting the venture-lending nature of the relationship. Key risk is customer churn during product migration from the acquired platform. The bank holds warrants providing equity upside. No concerns at this stage.",
    metrics: [
      {
        id: "arr_growth", name: "Min ARR Growth", category: "Operational", threshold: 20.0, direction: "min", unit: "%",
        values: [42.0, 38.0, 35.0, 32.0, 30.0],
        description: "Year-over-year Annual Recurring Revenue growth rate",
        rationale: "For pre-profit SaaS companies, ARR growth is the primary indicator of business health and future cash generation. The 20% floor ensures the company maintains a growth trajectory that supports its valuation and fundraising ability. If growth decelerates below 20%, the company's ability to raise equity (the primary repayment source for this facility) would be materially impaired.",
        contractClause: "\"The Borrower shall demonstrate, as at each Compliance Date, that the Annual Recurring Revenue (as certified by the CFO in the Compliance Certificate) has grown by not less than 20% compared to the corresponding period in the prior Financial Year.\"",
        trajectory: "Decelerating from a high base post-acquisition (which added US$8M ARR on day one). Organic growth rate is a healthy 22%. Total ARR growth at 30% is well above the 20% covenant. Expect stabilisation around 25 to 28% as the base scales. No concern."
      },
      {
        id: "cash_runway", name: "Min Cash Runway", category: "Liquidity", threshold: 6.0, direction: "min", unit: "months",
        values: [18.0, 15.0, 13.0, 11.0, 9.0],
        description: "Months of net cash burn covered by unrestricted cash plus undrawn revolver availability",
        rationale: "Cash runway is the critical liquidity metric for pre-profit companies. It measures how long the company can continue operating at current burn rate before running out of cash. The 6-month floor gives the bank sufficient time to restructure, raise additional equity, or wind down in an adverse scenario. Includes undrawn revolver availability in the numerator.",
        contractClause: "\"The Borrower shall maintain a Cash Runway (being the quotient of (a) aggregate unrestricted cash, Cash Equivalents, and undrawn Commitments available under this Agreement, divided by (b) average monthly Net Cash Burn for the preceding three months) of not less than 6.0 months at all times.\"",
        trajectory: "Declining as integration costs and R&D investment burn through cash. At 9 months, still comfortably above the 6-month floor. Series C fundraise discussions are underway with two leads, which if closed (expected Q3 2026) would extend runway to 24+ months. RM to track fundraise progress at monthly catch-ups."
      },
      {
        id: "net_retention", name: "Net Revenue Retention", category: "Operational", threshold: 100, direction: "min", unit: "%",
        values: [125, 122, 118, 115, 112],
        description: "Net dollar retention rate — measures revenue expansion from existing customers net of churn and downgrades",
        rationale: "NRR above 100% means existing customers are spending more over time, even before counting new customer acquisition. This is the single best predictor of SaaS business quality. Below 100% means the company is shrinking its existing base and must acquire new customers just to stay flat — a red flag for long-term viability and debt service capacity.",
        contractClause: "\"The Borrower shall maintain a Net Revenue Retention Rate (as calculated in accordance with the methodology set out in Schedule 8 and certified by the CFO) of not less than 100% as at each Semi-Annual Compliance Date.\"",
        trajectory: "Gradual decline from 125% to 112% as the acquired customer base has structurally higher churn (~8% vs 4% for organic customers). Management is investing in onboarding and product integration to bring acquired customer churn in line by Q4 2026. At 112%, still well above 100% floor. Monitoring but no concern."
      },
      {
        id: "debt_arr", name: "Debt / ARR", category: "Leverage", threshold: 0.50, direction: "max", unit: "x",
        values: [0.28, 0.30, 0.32, 0.33, 0.35],
        description: "Total drawn debt divided by Annual Recurring Revenue",
        rationale: "The SaaS equivalent of Debt/EBITDA. Uses ARR as the denominator instead of EBITDA because the company is pre-profit. A ratio above 0.5x would signal that the company has taken on more debt than its recurring revenue base can reasonably support, increasing refinancing risk if the equity fundraise does not materialise.",
        contractClause: "\"The Borrower shall ensure that the ratio of Total Drawn Amounts under this Agreement to Annual Recurring Revenue does not exceed 0.50:1.00 as at each Compliance Date.\"",
        trajectory: "Slowly increasing as ARR growth decelerates while the revolver remains drawn at US$18M. At 0.35x, headroom of 0.15x is comfortable. Would only approach the covenant if ARR growth dropped below 10% while the facility remained fully drawn."
      },
      {
        id: "gross_margin", name: "Min Gross Margin", category: "Operational", threshold: 70.0, direction: "min", unit: "%",
        values: [78.0, 76.5, 75.5, 74.5, 73.5],
        description: "Gross profit as a percentage of total revenue",
        rationale: "Gross margin validates the SaaS business model. True SaaS companies should maintain 70%+ gross margins, reflecting the scalability of software delivery. A sustained drop below 70% may indicate the company is drifting toward a services model (lower margin, less scalable) or incurring unsustainable hosting and infrastructure costs.",
        contractClause: "\"The Borrower shall maintain a Gross Margin (being Gross Profit divided by Total Revenue, as shown in the quarterly management accounts) of not less than 70.0% as at each Compliance Date.\"",
        trajectory: "Slight compression from running two parallel platforms during the product migration (dual hosting costs). Expected to recover to 76%+ once the legacy platform is sunset, targeted for Q3 2026. At 73.5%, buffer of 3.5pp is adequate. No concern."
      },
    ],
  },
];

function getRAG(metric, value) {
  const { threshold, direction } = metric;
  if (direction === "max") {
    if (value > threshold) return "red";
    if (value > threshold * 0.85) return "amber";
    return "green";
  } else {
    if (value < threshold) return "red";
    if (value < threshold * 1.15) return "amber";
    return "green";
  }
}

function getBuffer(m, v) { return m.direction === "max" ? m.threshold - v : v - m.threshold; }
function getBufferPct(m, v) { return m.direction === "max" ? ((m.threshold - v) / m.threshold) * 100 : ((v - m.threshold) / m.threshold) * 100; }
function getTrend(vals, i) { return i === 0 ? "flat" : vals[i] > vals[i - 1] ? "up" : vals[i] < vals[i - 1] ? "down" : "flat"; }

const rc = {
  green: { main: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0", light: "#dcfce7" },
  amber: { main: "#d97706", bg: "#fffbeb", border: "#fde68a", light: "#fef3c7" },
  red: { main: "#dc2626", bg: "#fef2f2", border: "#fecaca", light: "#fee2e2" },
};
const catIcons = { Leverage: "⚖️", Coverage: "🛡️", Liquidity: "💧", Operational: "⚙️" };

const TrendArrow = ({ dir, mDir }) => {
  const good = (mDir === "max" && dir === "down") || (mDir === "min" && dir === "up");
  const bad = (mDir === "max" && dir === "up") || (mDir === "min" && dir === "down");
  return <span style={{ color: good ? "#16a34a" : bad ? "#dc2626" : "#94a3b8", fontSize: 13, fontWeight: 700 }}>{dir === "up" ? "↑" : dir === "down" ? "↓" : "–"}</span>;
};

const BufferBar = ({ metric: m, value: v }) => {
  const rag = getRAG(m, v); const buf = getBuffer(m, v); const pct = getBufferPct(m, v); const c = rc[rag]; const w = Math.min(Math.abs(pct), 100);
  return (
    <div style={{ width: 170, display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 8, background: "#f1f5f9", borderRadius: 99, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", [buf < 0 ? "right" : "left"]: 0, top: 0, height: "100%", width: `${w}%`, background: c.main, borderRadius: 99, opacity: 0.75 }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, color: c.main, minWidth: 58, textAlign: "right", fontFamily: "'JetBrains Mono', monospace" }}>
        {buf < 0 ? "" : "+"}{buf.toFixed(2)}{m.unit}
      </span>
    </div>
  );
};

const HistoryBar = ({ values: vals, threshold: th, direction: dir }) => {
  const mx = Math.max(...vals, th) * 1.15; const mn = Math.min(...vals, th) * 0.85; const rng = mx - mn || 1; const tPct = ((th - mn) / rng) * 100; const h = 48;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: h, position: "relative", width: 120 }}>
      <div style={{ position: "absolute", bottom: `${tPct}%`, left: 0, right: 0, height: 0, borderTop: "2px dashed #ef444450", zIndex: 1 }} />
      {vals.map((v, i) => {
        const rag = getRAG({ threshold: th, direction: dir }, v); const c = rc[rag]; const pct = ((v - mn) / rng) * 100;
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end" }}>
            <div style={{ width: "100%", height: `${pct}%`, background: `linear-gradient(180deg, ${c.main}cc, ${c.main}50)`, borderRadius: "3px 3px 0 0", minHeight: 3, position: "relative" }}>
              <div style={{ position: "absolute", top: -15, left: "50%", transform: "translateX(-50%)", fontSize: 8, fontWeight: 600, color: c.main, whiteSpace: "nowrap", fontFamily: "'JetBrains Mono', monospace" }}>
                {v >= 100 ? v.toFixed(0) : v.toFixed(1)}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const CATS = ["All", "Leverage", "Coverage", "Liquidity", "Operational"];
const Pill = ({ active: a, onClick: o, children: ch }) => <button onClick={o} style={{ background: a ? "#0f172a" : "transparent", color: a ? "#fff" : "#64748b", border: "none", borderRadius: 6, padding: "6px 14px", fontSize: 12, cursor: "pointer", fontFamily: "inherit", fontWeight: a ? 600 : 400, transition: "all 0.15s" }}>{ch}</button>;

function CompanyCard({ company: co, onClick: oc }) {
  const li = co.periods.length - 1;
  const stats = co.metrics.map(m => getRAG(m, m.values[li]));
  const g = stats.filter(s => s === "green").length; const a = stats.filter(s => s === "amber").length; const r = stats.filter(s => s === "red").length;
  const breaches = co.metrics.filter(m => getRAG(m, m.values[li]) === "red");
  const util = ((co.drawn / co.total) * 100).toFixed(0);
  return (
    <div onClick={oc} style={{ background: "#fff", border: `1px solid ${r > 0 ? "#fecaca" : a > 0 ? "#fde68a" : "#e2e8f0"}`, borderRadius: 12, padding: 20, cursor: "pointer", transition: "all 0.15s", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.04)"; e.currentTarget.style.transform = "translateY(0)"; }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{co.name}</div>
          <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{co.sector} · {co.relationship} · Rating: {co.riskRating}</div>
        </div>
        {r > 0 ? <span style={{ fontSize: 10, fontWeight: 600, color: "#dc2626", background: "#fef2f2", border: "1px solid #fecaca", padding: "3px 10px", borderRadius: 12 }}>{r} BREACH{r > 1 ? "ES" : ""}</span>
          : a > 0 ? <span style={{ fontSize: 10, fontWeight: 600, color: "#d97706", background: "#fffbeb", border: "1px solid #fde68a", padding: "3px 10px", borderRadius: 12 }}>WATCH</span>
          : <span style={{ fontSize: 10, fontWeight: 600, color: "#16a34a", background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 10px", borderRadius: 12 }}>CLEAR</span>}
      </div>
      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10 }}>{co.facility} · Maturity {co.maturity} · RM: {co.rmName}</div>
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#94a3b8", marginBottom: 4 }}><span>Utilisation</span><span>US${co.drawn}M / US${co.total}M ({util}%)</span></div>
        <div style={{ height: 6, background: "#f1f5f9", borderRadius: 99, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${util}%`, background: parseInt(util) > 85 ? "#d97706" : "#3b82f6", borderRadius: 99 }} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, marginBottom: 10 }}>
        {[{ l: "Compliant", c: g, r: "green" }, { l: "Warning", c: a, r: "amber" }, { l: "Breach", c: r, r: "red" }].map(s => (
          <div key={s.l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: rc[s.r].main, display: "inline-block", boxShadow: s.c > 0 ? `0 0 0 3px ${rc[s.r].light}` : "none", opacity: s.c > 0 ? 1 : 0.3 }} />
            <span style={{ fontSize: 12, color: s.c > 0 ? rc[s.r].main : "#cbd5e1", fontWeight: 600 }}>{s.c}</span>
            <span style={{ fontSize: 11, color: "#94a3b8" }}>{s.l}</span>
          </div>
        ))}
      </div>
      {breaches.length > 0 && (
        <div style={{ background: "#fef2f2", borderRadius: 6, padding: "8px 12px", fontSize: 11, color: "#991b1b" }}>
          {breaches.map(b => <div key={b.id} style={{ marginBottom: 2 }}>⚠ <strong>{b.name}</strong>: {b.values[li].toFixed(2)}{b.unit} ({Math.abs(getBuffer(b, b.values[li])).toFixed(2)}{b.unit} {b.direction === "max" ? "over limit" : "under floor"})</div>)}
        </div>
      )}
      <div style={{ fontSize: 11, color: "#3b82f6", marginTop: 12, fontWeight: 500 }}>View covenant detail →</div>
    </div>
  );
}

export default function App() {
  const [selCo, setSelCo] = useState(null);
  const [selP, setSelP] = useState(null);
  const [selCat, setSelCat] = useState("All");
  const [editing, setEditing] = useState(null);
  const [editVal, setEditVal] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [coData, setCoData] = useState(COMPANIES);

  const co = selCo ? coData.find(c => c.id === selCo) : null;
  const pi = selP !== null ? selP : (co ? co.periods.length - 1 : 0);
  const fm = useMemo(() => co ? (selCat === "All" ? co.metrics : co.metrics.filter(m => m.category === selCat)) : [], [co, selCat]);
  const sum = useMemo(() => {
    if (!co) return { green: 0, amber: 0, red: 0, total: 0, breaches: [] };
    const cur = co.metrics.map(m => ({ ...m, cv: m.values[pi], rag: getRAG(m, m.values[pi]) }));
    return { green: cur.filter(c => c.rag === "green").length, amber: cur.filter(c => c.rag === "amber").length, red: cur.filter(c => c.rag === "red").length, total: cur.length, breaches: cur.filter(c => c.rag === "red") };
  }, [co, pi]);

  const save = () => {
    if (!editing || !co) return;
    const v = parseFloat(editVal); if (isNaN(v)) { setEditing(null); return; }
    setCoData(p => p.map(c => {
      if (c.id !== co.id) return c;
      const m = [...c.metrics]; const vs = [...m[editing.mi].values]; vs[editing.pi] = v; m[editing.mi] = { ...m[editing.mi], values: vs };
      return { ...c, metrics: m };
    }));
    setEditing(null);
  };

  if (!selCo) {
    const ps = coData.map(c => { const l = c.periods.length - 1; return { ...c, reds: c.metrics.filter(m => getRAG(m, m.values[l]) === "red").length, ambs: c.metrics.filter(m => getRAG(m, m.values[l]) === "amber").length }; });
    const tB = ps.reduce((a, c) => a + c.reds, 0); const tW = ps.reduce((a, c) => a + c.ambs, 0); const tM = coData.reduce((a, c) => a + c.metrics.length, 0);
    return (
      <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", background: "#fafbfc", minHeight: "100vh", padding: 28, color: "#1e293b" }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, color: "#0f172a" }}>Covenant Monitor</h1>
          <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>Credit Risk — Covenant Compliance Dashboard · {coData.length} borrowers · {tM} covenants</div>
        </div>
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
          {[{ l: "Borrowers", v: coData.length, c: "#3b82f6", bg: "#eff6ff", b: "#bfdbfe" }, { l: "Compliant", v: tM - tB - tW, c: "#16a34a", bg: "#f0fdf4", b: "#bbf7d0" }, { l: "Warnings", v: tW, c: "#d97706", bg: "#fffbeb", b: "#fde68a" }, { l: "Breaches", v: tB, c: "#dc2626", bg: "#fef2f2", b: "#fecaca" }].map(s => (
            <div key={s.l} style={{ background: "#fff", border: `1px solid ${s.b}`, borderRadius: 10, padding: "14px 24px", minWidth: 110, textAlign: "center" }}>
              <div style={{ fontSize: 30, fontWeight: 800, color: s.c, lineHeight: 1 }}>{s.v}</div>
              <div style={{ fontSize: 11, color: s.c, marginTop: 4, fontWeight: 500, opacity: 0.8 }}>{s.l}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 16 }}>
          {ps.sort((a, b) => b.reds - a.reds || b.ambs - a.ambs).map(c => <CompanyCard key={c.id} company={c} onClick={() => { setSelCo(c.id); setSelP(c.periods.length - 1); setSelCat("All"); setExpanded(null); }} />)}
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", background: "#fafbfc", color: "#1e293b", minHeight: "100vh", padding: 28 }}>
      <button onClick={() => { setSelCo(null); setSelP(null); }} style={{ background: "none", border: "none", color: "#3b82f6", fontSize: 13, cursor: "pointer", fontFamily: "inherit", fontWeight: 500, padding: 0, marginBottom: 16 }}>← Back to portfolio</button>
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#0f172a" }}>{co.name}</h1>
          {sum.red > 0 ? <span style={{ fontSize: 10, fontWeight: 600, color: "#dc2626", background: "#fef2f2", border: "1px solid #fecaca", padding: "2px 10px", borderRadius: 12 }}>{sum.red} BREACH{sum.red > 1 ? "ES" : ""}</span>
            : sum.amber > 0 ? <span style={{ fontSize: 10, fontWeight: 600, color: "#d97706", background: "#fffbeb", border: "1px solid #fde68a", padding: "2px 10px", borderRadius: 12 }}>WATCH</span>
            : <span style={{ fontSize: 10, fontWeight: 600, color: "#16a34a", background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "2px 10px", borderRadius: 12 }}>ALL CLEAR</span>}
        </div>
        <div style={{ fontSize: 13, color: "#94a3b8" }}>{co.sector} · {co.facility} · {co.relationship} · Rating: {co.riskRating} · RM: {co.rmName}</div>
        <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>Last review: {co.lastReview} · Next review: {co.nextReview}</div>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 18, marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "#0f172a", marginBottom: 6 }}>RM Commentary & Recommendation</div>
        <div style={{ fontSize: 13, color: "#475569", lineHeight: 1.65 }}>{co.commentary}</div>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        {[{ l: "Compliant", v: sum.green, r: "green" }, { l: "Warning", v: sum.amber, r: "amber" }, { l: "Breach", v: sum.red, r: "red" }].map(s => (
          <div key={s.l} style={{ background: "#fff", border: `1px solid ${rc[s.r].border}`, borderRadius: 10, padding: "14px 24px", minWidth: 110, textAlign: "center" }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: rc[s.r].main, lineHeight: 1 }}>{s.v}</div>
            <div style={{ fontSize: 11, color: rc[s.r].main, marginTop: 4, fontWeight: 500, opacity: 0.8 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {sum.breaches.length > 0 && (
        <div style={{ background: "#fff", border: "1px solid #fecaca", borderLeft: "4px solid #dc2626", borderRadius: 8, padding: "14px 18px", marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#dc2626", marginBottom: 8 }}>⚠ Covenant Breach · {co.periods[pi]}</div>
          {sum.breaches.map(b => <div key={b.id} style={{ fontSize: 12, color: "#7f1d1d", marginBottom: 3 }}>● <strong>{b.name}</strong>: {b.cv.toFixed(2)}{b.unit} vs {b.direction === "max" ? "≤" : "≥"} {b.threshold.toFixed(2)}{b.unit} <span style={{ color: "#dc2626", fontWeight: 600 }}>({Math.abs(getBuffer(b, b.cv)).toFixed(2)}{b.unit} {b.direction === "max" ? "over" : "under"})</span></div>)}
        </div>
      )}

      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 2, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: 3 }}>
          {CATS.map(c => <Pill key={c} active={selCat === c} onClick={() => setSelCat(c)}>{c}</Pill>)}
        </div>
        <div style={{ display: "flex", gap: 2, marginLeft: "auto", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: 3 }}>
          {co.periods.map((p, i) => <Pill key={p} active={pi === i} onClick={() => setSelP(i)}>{p}</Pill>)}
        </div>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr style={{ borderBottom: "1px solid #f1f5f9" }}>
            {["METRIC", "STATUS", "ACTUAL", "COVENANT", "BUFFER", "TREND", "HISTORY"].map((h, i) => (
              <th key={h} style={{ textAlign: i === 0 || i === 4 ? "left" : i === 2 || i === 3 ? "right" : "center", padding: "12px 14px", color: "#94a3b8", fontSize: 10, letterSpacing: "1px", fontWeight: 600, background: "#f8fafc" }}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {fm.map(m => {
              const ai = co.metrics.findIndex(x => x.id === m.id);
              const v = m.values[pi]; const rag = getRAG(m, v); const c = rc[rag]; const tr = getTrend(m.values, pi); const isExp = expanded === m.id;
              return (
                <React.Fragment key={m.id}>
                  <tr onClick={() => setExpanded(isExp ? null : m.id)} style={{ borderBottom: isExp ? "none" : "1px solid #f1f5f9", cursor: "pointer" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "12px 14px" }}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 14 }}>{catIcons[m.category]}</span><div><div style={{ fontWeight: 600, color: "#0f172a" }}>{m.name}</div><div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>{m.category} · {m.direction === "max" ? "Maximum" : "Minimum"}</div></div></div></td>
                    <td style={{ textAlign: "center", padding: "12px 14px" }}><span style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: c.main, boxShadow: `0 0 0 3px ${c.light}` }} /></td>
                    <td style={{ textAlign: "right", padding: "12px 14px", fontWeight: 700, color: c.main, fontSize: 15, fontFamily: "'JetBrains Mono', monospace" }}>{v >= 100 ? v.toFixed(1) : v.toFixed(2)}<span style={{ fontSize: 10, color: "#94a3b8", marginLeft: 2, fontWeight: 400 }}>{m.unit}</span></td>
                    <td style={{ textAlign: "right", padding: "12px 14px", color: "#64748b", fontFamily: "'JetBrains Mono', monospace" }}>{m.direction === "max" ? "≤" : "≥"} {m.threshold >= 100 ? m.threshold.toFixed(1) : m.threshold.toFixed(2)}<span style={{ fontSize: 10, marginLeft: 2 }}>{m.unit}</span></td>
                    <td style={{ padding: "12px 14px" }}><BufferBar metric={m} value={v} /></td>
                    <td style={{ textAlign: "center", padding: "12px 14px" }}><TrendArrow dir={tr} mDir={m.direction} /></td>
                    <td style={{ textAlign: "center", padding: "12px 14px" }}><HistoryBar values={m.values} threshold={m.threshold} direction={m.direction} /></td>
                  </tr>
                  {isExp && (
                    <tr><td colSpan={7} style={{ padding: "0 14px 14px", borderBottom: "1px solid #f1f5f9" }}>
                      <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 18 }}>
                        <div style={{ fontSize: 13, color: "#334155", marginBottom: 10, lineHeight: 1.6 }}><span style={{ fontWeight: 700, color: "#0f172a" }}>What this measures: </span>{m.description}</div>
                        <div style={{ fontSize: 13, color: "#334155", marginBottom: 10, lineHeight: 1.6 }}><span style={{ fontWeight: 700, color: "#0f172a" }}>Why we track it: </span>{m.rationale}</div>
                        <div style={{ fontSize: 12, color: "#475569", marginBottom: 10, padding: "10px 14px", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, lineHeight: 1.6, fontStyle: "italic", borderLeft: "3px solid #3b82f6" }}>
                          <span style={{ fontWeight: 600, fontStyle: "normal", color: "#0f172a", fontSize: 11, letterSpacing: "0.5px" }}>CONTRACT REFERENCE</span><br />{m.contractClause}
                        </div>
                        <div style={{ fontSize: 13, color: "#334155", marginBottom: 14, padding: "10px 14px", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, lineHeight: 1.6 }}>
                          <span style={{ fontWeight: 700, color: "#0f172a" }}>Trajectory & Outlook: </span>{m.trajectory}
                        </div>
                        <div style={{ display: "flex", gap: 6 }}>
                          {m.values.map((val, i) => {
                            const cr = getRAG(m, val); const cc = rc[cr]; const cb = getBuffer(m, val);
                            const isEd = editing && editing.mi === ai && editing.pi === i;
                            return (
                              <div key={i} style={{ flex: 1, textAlign: "center" }}>
                                <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 6, fontWeight: 500 }}>{co.periods[i]}</div>
                                <div style={{ background: "#fff", border: `1.5px solid ${cc.border}`, borderRadius: 8, padding: "10px 6px", cursor: "pointer" }}
                                  onClick={e => { e.stopPropagation(); setEditing({ mi: ai, pi: i }); setEditVal(val.toString()); }}>
                                  {isEd ? <input type="number" step="0.01" value={editVal} onChange={e => setEditVal(e.target.value)} onBlur={save}
                                    onKeyDown={e => { if (e.key === "Enter") save(); if (e.key === "Escape") setEditing(null); }} autoFocus onClick={e => e.stopPropagation()}
                                    style={{ width: "100%", background: "transparent", border: "none", color: cc.main, textAlign: "center", fontSize: 14, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", outline: "none" }} />
                                  : <><div style={{ fontSize: 14, fontWeight: 700, color: cc.main, fontFamily: "'JetBrains Mono', monospace" }}>{val >= 100 ? val.toFixed(1) : val.toFixed(2)}<span style={{ fontSize: 9, color: "#94a3b8", fontWeight: 400 }}>{m.unit}</span></div>
                                    <div style={{ fontSize: 10, color: cc.main, marginTop: 4, fontWeight: 500, opacity: 0.7 }}>{cb >= 0 ? "+" : ""}{cb.toFixed(2)}{m.unit}</div></>}
                                </div>
                                <div style={{ marginTop: 6, width: "100%", height: 3, background: "#f1f5f9", borderRadius: 2, overflow: "hidden" }}>
                                  <div style={{ height: "100%", width: `${Math.min(Math.abs(getBufferPct(m, val)), 100)}%`, background: rc[cr].main, borderRadius: 2 }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 12, textAlign: "center" }}>Click values to edit · Covenant: {m.direction === "max" ? "max" : "min"} {m.threshold >= 100 ? m.threshold.toFixed(1) : m.threshold.toFixed(2)}{m.unit}</div>
                      </div>
                    </td></tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", fontSize: 11, color: "#cbd5e1" }}>
        <span>{co.metrics.length} covenants · Rating: {co.riskRating}</span>
        <span>Click rows to expand · Click values to edit</span>
      </div>
      <style>{`input[type="number"]::-webkit-inner-spin-button,input[type="number"]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}input[type="number"]{-moz-appearance:textfield}`}</style>
    </div>
  );
}

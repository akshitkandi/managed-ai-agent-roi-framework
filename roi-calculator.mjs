// Managed-AI Agent ROI calculator — no dependencies.
//   node roi-calculator.mjs            # runs the worked example
//   import { agentRoi } from './roi-calculator.mjs'   # use in your own code
//
// Part of the open Managed-AI Agent ROI Framework by SkySync (The AI-ROI Firm).
// https://www.skysync.nyc — CC-BY-4.0.

/**
 * @param {object} i
 * Value levers (provide only those that apply; omit the rest):
 * @param {number} [i.ticketsPerMonth]   - support volume the agent can touch
 * @param {number} [i.automationRate]     - 0..1 share fully handled by the agent
 * @param {number} [i.costPerHumanTouch]  - $ fully-loaded cost of one human touch
 * @param {number} [i.leadsPerMonth]      - inbound leads
 * @param {number} [i.convBaseline]       - 0..1 lead→won before the agent
 * @param {number} [i.convWithAgent]      - 0..1 lead→won with the agent
 * @param {number} [i.grossProfitPerDeal] - $ gross profit per won deal
 * @param {number} [i.extraUnitsPerMonth] - extra throughput units handled
 * @param {number} [i.marginPerUnit]      - $ margin per throughput unit
 * @param {number} [i.qualityValuePerMonth] - $ soft value (use conservatively)
 * Costs:
 * @param {number} i.buildCost            - one-time build $
 * @param {number} i.runCostPerMonth      - platform + tokens + managed ops + HITL $
 * @param {number} [i.horizonMonths=12]   - evaluation window
 */
export function agentRoi(i) {
  const n = (x) => (Number.isFinite(x) ? x : 0);
  const H = n(i.horizonMonths) || 12;

  const deflection = n(i.ticketsPerMonth) * n(i.automationRate) * n(i.costPerHumanTouch);
  const speed = n(i.leadsPerMonth) * (n(i.convWithAgent) - n(i.convBaseline)) * n(i.grossProfitPerDeal);
  const throughput = n(i.extraUnitsPerMonth) * n(i.marginPerUnit);
  const quality = n(i.qualityValuePerMonth);

  const monthlyValue = deflection + speed + throughput + quality;
  const monthlyCost = n(i.runCostPerMonth);
  const netMonthly = monthlyValue - monthlyCost;

  const totalCost = n(i.buildCost) + monthlyCost * H;
  const totalNet = netMonthly * H - n(i.buildCost);
  const roi = totalCost > 0 ? totalNet / totalCost : NaN;
  const paybackMonths = netMonthly > 0 ? n(i.buildCost) / netMonthly : Infinity;

  return {
    levers: { deflection, speed, throughput, quality },
    monthlyValue, monthlyCost, netMonthly,
    roiX: roi,                       // e.g. 4.9 means 4.9×
    roiPct: roi * 100,
    paybackMonths,
    horizonMonths: H,
  };
}

const fmt = (x) => (Number.isFinite(x) ? `$${Math.round(x).toLocaleString()}` : '—');

// Demo (the solar example from the README) when run directly.
if (import.meta.url === `file://${process.argv[1]}`) {
  const r = agentRoi({
    leadsPerMonth: 200, convBaseline: 0.10, convWithAgent: 0.20, grossProfitPerDeal: 1800,
    buildCost: 25000, runCostPerMonth: 4000, horizonMonths: 12,
  });
  console.log('Monthly value :', fmt(r.monthlyValue));
  console.log('Monthly cost  :', fmt(r.monthlyCost));
  console.log('Net / month   :', fmt(r.netMonthly));
  console.log('ROI (12-mo)   :', r.roiX.toFixed(1) + '×');
  console.log('Payback       :', r.paybackMonths.toFixed(1) + ' months');
}

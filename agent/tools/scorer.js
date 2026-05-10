/**
 * CodeSense Performance Score (max: 10,000)
 *
 * Formula:
 *   Score = (Accuracy × 4000) + (Speed × 2000) + (Coverage × 2000) + (Usefulness × 2000)
 *
 * Components:
 *   Accuracy   = % of real bugs correctly found (validated against known test cases)
 *   Speed      = normalized response time (faster = higher, max 30s = 0, <2s = 1.0)
 *   Coverage   = % of code lines analyzed (lines reviewed / total lines)
 *   Usefulness = average user rating (1–10 scale, normalized to 0–1)
 */

function calculateScore({ accuracy, speedMs, coverage, usefulnessRating }) {
    const accuracyScore  = accuracy * 4000;               // Max 4000
    const speedScore     = Math.max(0, (1 - speedMs / 30000)) * 2000; // Max 2000
    const coverageScore  = coverage * 2000;               // Max 2000
    const usefulScore    = (usefulnessRating / 10) * 2000; // Max 2000
  
    const total = accuracyScore + speedScore + coverageScore + usefulScore;
    return Math.round(total); // Max = 10,000
  }
  
  module.exports = { calculateScore };
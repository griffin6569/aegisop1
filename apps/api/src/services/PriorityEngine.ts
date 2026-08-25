export interface PriorityFactors {
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  exploitability?: number; // 0-100
  productionImpact?: number; // 0-100
  confidence?: number; // 0-100
}

export class PriorityEngine {
  /**
   * Deterministically calculates a priority score from 0-100
   */
  static calculateScore(factors: PriorityFactors): number {
    let baseScore = 0;
    switch (factors.severity) {
      case 'CRITICAL': baseScore = 80; break;
      case 'HIGH': baseScore = 60; break;
      case 'MEDIUM': baseScore = 40; break;
      case 'LOW': baseScore = 20; break;
    }

    const exploitabilityWeight = 0.4;
    const impactWeight = 0.4;
    const confidenceWeight = 0.2;

    const exploitabilityScore = (factors.exploitability ?? 50) * exploitabilityWeight;
    const impactScore = (factors.productionImpact ?? 50) * impactWeight;
    const confidenceMultiplier = (factors.confidence ?? 80) / 100;

    let total = baseScore + (exploitabilityScore + impactScore) * 0.2;
    total = total * confidenceMultiplier;

    return Math.min(Math.max(Math.round(total), 0), 100);
  }
}

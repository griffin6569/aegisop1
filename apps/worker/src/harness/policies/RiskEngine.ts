import { VerificationReport } from '../runtime/VerificationPipeline';
import { PrismaClient } from '@prisma/client';

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

const prisma = new PrismaClient();

export class RiskEngine {
  
  /**
   * Dynamically analyzes the verification report and the files changed
   * against the RiskPolicies stored in the database.
   */
  static async assessRisk(report: VerificationReport): Promise<RiskLevel> {
    if (!report.testsPassed || !report.securityApproved) {
      return RiskLevel.HIGH;
    }

    const policies = await prisma.riskPolicy.findMany();
    
    let isHighRisk = false;
    let isMediumRisk = false;

    // A simple glob matcher for MVP (in production use minimatch)
    const matchesPattern = (file: string, pattern: string) => {
      if (pattern.endsWith('**')) {
        return file.startsWith(pattern.replace('**', ''));
      }
      return file.includes(pattern);
    };

    for (const file of report.filesChanged) {
      for (const policy of policies) {
        if (matchesPattern(file, policy.globPattern)) {
          if (policy.riskLevel === 'HIGH') isHighRisk = true;
          if (policy.riskLevel === 'MEDIUM') isMediumRisk = true;
        }
      }
    }

    if (isHighRisk) return RiskLevel.HIGH;
    if (isMediumRisk) return RiskLevel.MEDIUM;
    
    return RiskLevel.LOW;
  }

  static requiresHumanApproval(riskLevel: RiskLevel): boolean {
    return riskLevel === RiskLevel.HIGH || riskLevel === RiskLevel.MEDIUM;
  }
}


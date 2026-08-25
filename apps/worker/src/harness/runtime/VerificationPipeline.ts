import { TestingAgent, ReviewAgent } from '../../../../../agents/core/src';

export interface VerificationReport {
  testsPassed: boolean;
  securityApproved: boolean;
  testLogs?: string;
  reviewFeedback?: string;
  filesChanged: string[];
}

export class VerificationPipeline {
  
  /**
   * Runs the code changes through the Testing Agent and Review Agent.
   * If any step fails, the pipeline halts and returns the failure context.
   */
  static async verifyChanges(missionId: string, filesChanged: string[]): Promise<VerificationReport> {
    console.log(`[VerificationPipeline] Starting verification for mission ${missionId}`);
    
    // 1. Run Testing Agent
    console.log('[VerificationPipeline] Invoking Testing Agent...');
    // We instantiate the agents (in MVP we can just use the exported instances or create new ones)
    const testingAgent = new TestingAgent();
    const testResult = await testingAgent.run({ missionId, action: 'run_verification' });
    
    if (testResult.verification_status === 'FAIL') {
      console.warn('[VerificationPipeline] Testing Agent failed verification.');
      return {
        testsPassed: false,
        securityApproved: false,
        testLogs: testResult.test_logs,
        filesChanged
      };
    }

    // 2. Run Review Agent
    console.log('[VerificationPipeline] Invoking Review Agent...');
    const reviewAgent = new ReviewAgent();
    const reviewResult = await reviewAgent.run({ missionId, action: 'review_diff', filesChanged });

    if (!reviewResult.approved) {
      console.warn('[VerificationPipeline] Review Agent rejected the changes.');
      return {
        testsPassed: true,
        securityApproved: false,
        reviewFeedback: reviewResult.feedback,
        filesChanged
      };
    }

    console.log('[VerificationPipeline] All verification checks passed.');
    return {
      testsPassed: true,
      securityApproved: true,
      filesChanged
    };
  }
}

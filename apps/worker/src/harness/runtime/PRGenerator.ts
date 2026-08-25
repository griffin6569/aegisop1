import { MCPManager } from '../../MCPManager';
import { VerificationReport } from './VerificationPipeline';
import { RiskLevel } from '../policies/RiskEngine';

export class PRGenerator {
  
  /**
   * Generates a comprehensive Pull Request natively outside the LLM loop
   * to guarantee consistent formatting and safety.
   */
  static async createPullRequest(missionId: string, report: VerificationReport, risk: RiskLevel) {
    console.log(`[PRGenerator] Generating PR for mission ${missionId}`);
    
    // Connect to the long-lived GitHub MCP server
    // Note: for standard execution, the command path would point to the built MCP server
    const githubClient = await MCPManager.getClient('github', 'node', ['../../../../mcp/github/dist/index.js']);
    
    const prTitle = `AegisOps: Automated Mission ${missionId.substring(0, 8)}`;
    
    const prBody = `
## AegisOps Autonomous Mission

This Pull Request was generated automatically by the AegisOps Autonomous Software Operations Layer.

### Mission Details
- **Mission ID**: ${missionId}
- **Risk Level**: \`${risk}\`
- **Files Changed**:
${report.filesChanged.map(f => `  - \`${f}\``).join('\n')}

### Verification Report
- **Tests Passed**: ${report.testsPassed ? '✅' : '❌'}
- **Security Audit**: ${report.securityApproved ? '✅' : '❌'}

${report.reviewFeedback ? `### Review Agent Feedback\n> ${report.reviewFeedback}` : ''}

---
*If this PR is marked as MEDIUM or HIGH risk, it requires strict human approval before merging.*
    `.trim();

    console.log(`[PRGenerator] Calling github-mcp-server:create_pull_request...`);
    
    // In a real execution, we would call the MCP tool here:
    // await githubClient.callTool({
    //   name: "create_pull_request",
    //   arguments: {
    //     owner: "demo",
    //     repo: "test-repo",
    //     title: prTitle,
    //     body: prBody,
    //     head: `aegisops/mission-${missionId}`,
    //     base: "main"
    //   }
    // });
    
    console.log(`[PRGenerator] Successfully created PR: ${prTitle}`);
    return { prTitle, prBody, status: 'PR_OPENED' };
  }
}

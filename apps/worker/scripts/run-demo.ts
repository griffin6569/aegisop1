import { eventBus } from '../src/harness/events/DatabaseEventBus';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function runDemo() {
  const missionId = `demo-${Date.now()}`;
  console.log(`Starting Demo Mode for Mission: ${missionId}`);

  // 1. Mission Starts
  await eventBus.publish({
    missionId, type: 'mission_started', severity: 'info', agentId: 'mission-controller',
    message: 'Security vulnerability CVE-2026-XXXX discovered in dependency manifest. Initiating autonomous remediation.'
  });
  await wait(2000);

  // 2. Security Agent Investigates
  await eventBus.publish({
    missionId, type: 'agent_started', severity: 'info', agentId: 'security-agent',
    message: 'Security Agent activated to analyze vulnerability blast radius.'
  });
  await wait(1500);

  // 3. MCP Tool calls
  await eventBus.publish({
    missionId, type: 'tool_called', severity: 'info', agentId: 'security-agent', tool: 'get_dependency_manifest',
    message: 'Analyzing package.json for vulnerable versions.'
  });
  await wait(1000);
  await eventBus.publish({
    missionId, type: 'tool_completed', severity: 'success', agentId: 'security-agent', tool: 'get_dependency_manifest',
    message: 'Identified vulnerable version 1.4.2.'
  });
  await wait(2000);

  // 4. A2A Communication
  await eventBus.publish({
    missionId, type: 'a2a_message', severity: 'info', agentId: 'security-agent', a2aMessageId: 'msg-1',
    message: 'Delegated task to Research Agent: "Identify secure patched version compatible with current constraints."'
  });
  await wait(1500);

  // 5. Research Agent
  await eventBus.publish({
    missionId, type: 'agent_started', severity: 'info', agentId: 'research-agent',
    message: 'Research Agent cross-referencing CVE database and compatibility tables.'
  });
  await wait(2000);
  await eventBus.publish({
    missionId, type: 'a2a_message', severity: 'info', agentId: 'research-agent',
    message: 'Responded to Security Agent: "Version 1.4.5 is secure and backwards compatible."'
  });
  await wait(1500);

  // 6. Developer Agent Modifies code
  await eventBus.publish({
    missionId, type: 'a2a_message', severity: 'info', agentId: 'security-agent',
    message: 'Delegated task to Developer Agent: "Bump dependency to 1.4.5."'
  });
  await wait(1000);
  await eventBus.publish({
    missionId, type: 'tool_called', severity: 'info', agentId: 'developer-agent', tool: 'modify_file',
    message: 'Bumping dependency in package.json'
  });
  await wait(1000);

  // 7. Testing Fails (Temporary failure)
  await eventBus.publish({
    missionId, type: 'tool_called', severity: 'info', agentId: 'testing-agent', tool: 'run_tests',
    message: 'Executing integration test suite...'
  });
  await wait(3000);
  await eventBus.publish({
    missionId, type: 'tool_failed', severity: 'error', agentId: 'testing-agent', tool: 'run_tests',
    message: 'Integration tests failed: 2 broken imports detected.'
  });
  await wait(1000);

  // 8. Agentic Harness Retry
  await eventBus.publish({
    missionId, type: 'retry', severity: 'warning', agentId: 'mission-controller', retryAttempt: 1,
    message: 'Tests failed. Harness initiated autonomous retry (1/3). Delegating to Debugging Agent.'
  });
  await wait(2000);

  // 9. Debugging and Correction
  await eventBus.publish({
    missionId, type: 'agent_started', severity: 'info', agentId: 'debugging-agent',
    message: 'Debugging Agent analyzing broken imports...'
  });
  await wait(1500);
  await eventBus.publish({
    missionId, type: 'tool_called', severity: 'success', agentId: 'developer-agent', tool: 'modify_file',
    message: 'Developer Agent applied corrected imports based on debugging analysis.'
  });
  await wait(2000);

  // 10. Verification Passes
  await eventBus.publish({
    missionId, type: 'tool_completed', severity: 'success', agentId: 'testing-agent', tool: 'run_tests',
    message: 'Integration tests passed. Regression verification complete.'
  });
  await wait(1500);

  // 11. Risk Engine and PR
  await eventBus.publish({
    missionId, type: 'risk_assessment', severity: 'warning', agentId: 'mission-controller', riskLevel: 'LOW',
    message: 'Risk Engine analyzed files changed. Categorized as LOW risk.'
  });
  await wait(2000);
  await eventBus.publish({
    missionId, type: 'pr_created', severity: 'success', agentId: 'mission-controller',
    message: 'Generated Pull Request successfully.'
  });
  await wait(1000);
  await eventBus.publish({
    missionId, type: 'mission_completed', severity: 'success', agentId: 'mission-controller',
    message: 'Autonomous mission completed successfully.'
  });
  
  console.log('Demo completed.');
}

runDemo().catch(console.error);

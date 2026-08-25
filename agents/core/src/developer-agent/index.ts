import { BaseAegisAgent } from '../BaseAegisAgent';
import { DeveloperSchema } from './schema';
import { MockGeminiProvider } from '../../../../shared/models/ModelProvider';

export class DeveloperAgent extends BaseAegisAgent {
  constructor() {
    super({
      name: 'developer-agent',
      tools: [
        'github-mcp-server:read_file', 
        'github-mcp-server:modify_file', 
        'github-mcp-server:create_branch', 
        'github-mcp-server:create_commit'
      ],
      provider: new MockGeminiProvider(), // Injected statically for MVP as per approved plan
      schema: DeveloperSchema
    }, __dirname);
  }
}

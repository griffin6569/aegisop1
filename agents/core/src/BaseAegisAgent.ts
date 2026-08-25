import * as fs from 'fs';
import * as path from 'path';
import { ModelProvider } from '../../../shared/models/ModelProvider';

export interface AgentConfig {
  name: string;
  tools: string[];
  provider: ModelProvider;
  schema: any; // Zod schema definition
}

export class BaseAegisAgent {
  protected config: AgentConfig;
  protected instructions: string;

  constructor(config: AgentConfig, agentDir: string) {
    this.config = config;
    
    // Load system prompt from instructions.md
    const instructionsPath = path.join(agentDir, 'instructions.md');
    try {
      this.instructions = fs.readFileSync(instructionsPath, 'utf8');
    } catch (e) {
      console.warn(`[BaseAegisAgent] Could not load instructions.md for ${config.name}`);
      this.instructions = "No instructions provided.";
    }
  }

  async run(taskContext: any): Promise<any> {
    console.log(`[${this.config.name}] Starting task using ${this.config.provider.name}`);
    
    // Prepend instructions to context
    const fullPrompt = `${this.instructions}\n\nTask Context:\n${JSON.stringify(taskContext)}`;
    
    const result = await this.config.provider.invoke(
      fullPrompt, 
      taskContext, 
      this.config.tools,
      this.config.schema
    );

    return result;
  }
}

export interface ModelProvider {
  name: string;
  invoke(prompt: string, context: any, tools: string[], schema?: any): Promise<any>;
}

// A mock provider for MVP demonstration
export class MockGeminiProvider implements ModelProvider {
  name = 'gemini-1.5-pro';

  async invoke(prompt: string, context: any, tools: string[], schema?: any): Promise<any> {
    console.log(`[${this.name}] Invoking with tools:`, tools);
    
    // In a real implementation, this translates the context, tools, and schema
    // into the @google/genai generateContent API call.
    
    return {
      status: "COMPLETED"
    };
  }
}

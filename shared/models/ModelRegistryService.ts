import { PrismaClient } from '@prisma/client';
import { EncryptionService } from '../../apps/api/src/services/EncryptionService';
import { ModelProvider } from './ModelProvider';

// For MVP, we use the local Prisma instance
const prisma = new PrismaClient();

export class ModelRegistryService {
  private static cachedProviders: Map<string, ModelProvider> = new Map();

  /**
   * Discovers and registers models based on the API keys in the database.
   */
  static async discoverModels() {
    console.log('[ModelRegistry] Discovering available model providers from DB...');
    
    const keys = await prisma.apiKey.findMany();
    
    for (const key of keys) {
      try {
        const decryptedKey = EncryptionService.decrypt(key.encryptedKey);
        
        // In a full implementation, we would ping key.baseUrl + '/v1/models'
        // For the MVP, we register a dynamic provider adapter
        
        const provider: ModelProvider = {
          name: key.providerName,
          async invoke(prompt: string, context: any, tools: string[], schema?: any) {
            console.log(`[${key.displayName}] Invoking via ${key.baseUrl || 'default URL'}`);
            // Actual API call using decryptedKey goes here...
            return { status: "COMPLETED", _provider: key.providerName };
          }
        };

        this.cachedProviders.set(key.providerName, provider);
        console.log(`[ModelRegistry] Registered provider: ${key.providerName}`);
      } catch (e) {
        console.error(`[ModelRegistry] Failed to register provider ${key.providerName}:`, e);
      }
    }
  }

  /**
   * Recommends the best provider based on task complexity (1-10).
   */
  static getRecommendedProvider(complexity: number): ModelProvider {
    if (this.cachedProviders.size === 0) {
      throw new Error("No model providers configured. Please add an API Key.");
    }

    // Heuristic: Route high complexity to flagship models
    if (complexity >= 8) {
      if (this.cachedProviders.has('kimi')) return this.cachedProviders.get('kimi')!;
      if (this.cachedProviders.has('openai')) return this.cachedProviders.get('openai')!;
      if (this.cachedProviders.has('gemini')) return this.cachedProviders.get('gemini')!;
    }

    // Default to the first available provider for lower complexity or if flagships are missing
    return Array.from(this.cachedProviders.values())[0];
  }
}

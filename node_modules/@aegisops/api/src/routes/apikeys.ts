import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { EncryptionService } from '../services/EncryptionService';
import { z } from 'zod';

const router = Router();

const ApiKeySchema = z.object({
  providerName: z.string(),
  displayName: z.string(),
  apiKey: z.string(),
  baseUrl: z.string().optional()
});

router.get('/', async (req, res) => {
  try {
    const keys = await prisma.apiKey.findMany({
      select: {
        id: true,
        providerName: true,
        displayName: true,
        baseUrl: true,
        updatedAt: true
        // Specifically excluding encryptedKey from the payload!
      }
    });
    
    // Mask the key status for UI
    const maskedKeys = keys.map(k => ({
      ...k,
      isConfigured: true,
      maskedKey: '••••••••••••'
    }));

    res.json({ keys: maskedKeys });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

router.post('/', async (req, res) => {
  try {
    const parsed = ApiKeySchema.parse(req.body);
    
    const encryptedKey = EncryptionService.encrypt(parsed.apiKey);

    const key = await prisma.apiKey.upsert({
      where: { providerName: parsed.providerName },
      update: {
        displayName: parsed.displayName,
        encryptedKey: encryptedKey,
        baseUrl: parsed.baseUrl || null
      },
      create: {
        providerName: parsed.providerName,
        displayName: parsed.displayName,
        encryptedKey: encryptedKey,
        baseUrl: parsed.baseUrl || null
      },
      select: {
        id: true,
        providerName: true,
        displayName: true,
        baseUrl: true
      }
    });

    res.json({ message: 'API Key securely saved', key });
  } catch (error) {
    res.status(400).json({ error: String(error) });
  }
});

export default router;

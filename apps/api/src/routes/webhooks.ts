import { Router } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

// Mock GitHub Webhook endpoint
router.post('/github', async (req, res) => {
  try {
    const { action, pull_request } = req.body;
    
    if (action === 'closed' && pull_request?.merged) {
      // Find mission associated with this PR branch
      // PR branch format: aegisops/mission-{missionId}
      const branchName = pull_request.head.ref;
      const match = branchName.match(/mission-(.+)/);
      
      if (match && match[1]) {
        const missionId = match[1];
        console.log(`[Webhook] PR merged for mission ${missionId}. Marking completed.`);
        
        // Update mission status
        await prisma.mission.update({
          where: { id: missionId },
          data: { status: 'COMPLETED' }
        });
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

export default router;

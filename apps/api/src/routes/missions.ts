import { Router } from 'express';
import { WorkDiscoveryEngine } from '../services/WorkDiscoveryEngine';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const router = Router();

const MissionSchema = z.object({
  repositoryId: z.string(),
  objective: z.string(),
});

router.post('/discover/:repositoryId', async (req, res) => {
  try {
    const { repositoryId } = req.params;
    
    // Validate repo exists
    let repo = await prisma.repository.findUnique({ where: { id: repositoryId } });
    if (!repo) {
      repo = await prisma.repository.create({
        data: {
          id: repositoryId,
          name: 'Demo Repo',
          url: 'https://github.com/demo/repo'
        }
      });
    }

    const newWork = await WorkDiscoveryEngine.pollSources(repositoryId);
    
    const items = [];
    for (const work of newWork) {
      // Create a mission for each discovered item in this MVP
      const mission = await prisma.mission.create({
        data: {
          repositoryId,
          objective: work.title,
          status: 'CREATED',
          riskPolicy: 'MEDIUM',
          workItems: {
            create: [work]
          }
        },
        include: { workItems: true }
      });
      items.push(mission);
    }

    res.json({
      message: 'Work discovery completed',
      discoveredItems: items.length,
      missions: items
    });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

router.post('/', async (req, res) => {
  try {
    const parsed = MissionSchema.parse(req.body);
    
    let repo = await prisma.repository.findUnique({ where: { id: parsed.repositoryId } });
    if (!repo) {
      repo = await prisma.repository.create({
        data: { id: parsed.repositoryId, name: 'New Repo', url: 'https://github.com/new/repo' }
      });
    }

    const mission = await prisma.mission.create({
      data: {
        repositoryId: repo.id,
        objective: parsed.objective,
        status: 'CREATED'
      }
    });

    res.json({ message: 'Mission created successfully', mission });
  } catch (error) {
    res.status(400).json({ error: String(error) });
  }
});

router.get('/', async (req, res) => {
  try {
    const missions = await prisma.mission.findMany({ include: { workItems: true } });
    res.json({ missions });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

export default router;


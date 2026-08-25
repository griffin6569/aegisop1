import { PriorityEngine } from './PriorityEngine';
import { prisma } from '../lib/prisma';

interface DiscoveredWork {
  source: string;
  type: string;
  title: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export class WorkDiscoveryEngine {
  static async discoverWork(repositoryId: string, workData: DiscoveredWork) {
    const priorityScore = PriorityEngine.calculateScore({
      severity: workData.severity,
      exploitability: workData.severity === 'CRITICAL' ? 95 : 50,
      productionImpact: workData.severity === 'CRITICAL' || workData.severity === 'HIGH' ? 80 : 30,
      confidence: 90
    });

    // We assume a 'Mission' is created wrapping this WorkItem, or we link to an active one.
    // For this MVP, we create a new Mission per discovered issue if one doesn't exist,
    // or just let the caller handle Mission creation.
    // We'll just return the proposed work item data here so the controller can save it.
    
    return {
      title: workData.title,
      description: workData.description,
      severity: workData.severity,
      priorityScore,
      status: 'DISCOVERED',
    };
  }

  static async pollSources(repositoryId: string) {
    const mockIssues: DiscoveredWork[] = [
      {
        source: 'github_security',
        type: 'vulnerability',
        title: 'Critical dependency vulnerability in Express',
        description: 'Update express to version 4.19.2 to resolve CVE-2024-XXXX',
        severity: 'CRITICAL'
      },
      {
        source: 'ci_pipeline',
        type: 'test_failure',
        title: 'Authentication integration tests failing',
        description: 'Tests failed on main branch after recent merge',
        severity: 'HIGH'
      }
    ];

    const works = [];
    for (const issue of mockIssues) {
      works.push(await this.discoverWork(repositoryId, issue));
    }
    return works;
  }
}


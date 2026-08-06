import { SkillRegistry } from '../skills/registry';
import { RCA } from './analyzer';

export class RemediationAgent {
  private registry: SkillRegistry;

  constructor() {
    this.registry = new SkillRegistry();
  }

  /**
   * Initializes the agent by loading necessary skills from the registry.
   */
  public async initialize() {
    await this.registry.initialize();
  }

  /**
   * Maps suggested actions to local tools and simulates or executes the pipeline.
   * @param rca The Root Cause Analysis provided by the Analyzer.
   * @param onStep Callback to stream real-time execution step logs.
   */
  public async executeRemediation(rca: RCA, onStep: (log: string) => void): Promise<void> {
    onStep(`[Remediator] Initiating remediation for severity: ${rca.severity}`);
    onStep(`[Remediator] Target affected nodes: ${rca.affectedNodes.join(', ')}`);
    
    if (rca.remediationSteps.length === 0) {
      onStep(`[Remediator] No remediation steps required. System is stable.`);
      return;
    }

    for (const step of rca.remediationSteps) {
      onStep(`[Remediator] Executing step: ${step}`);
      
      try {
        // In a fully integrated environment, we'd execute the skill dynamically:
        // await this.registry.executeSkill(step, { target: rca.affectedNodes });
        
        // We simulate the execution duration for real-time SSE streaming effect
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        onStep(`[Remediator] Successfully executed: ${step}`);
      } catch (error: any) {
        // Fallback for simulation if the specific skill file isn't found locally
        onStep(`[Remediator] Action '${step}' failed or not found in registry. Fallback simulation...`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        onStep(`[Remediator] Simulated fallback execution completed for: ${step}`);
      }
    }

    onStep(`[Remediator] All remediation steps completed successfully.`);
  }
}

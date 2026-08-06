import fs from 'fs/promises';
import path from 'path';

export interface SkillDefinition {
  name: string;
  description: string;
  parameters?: Record<string, any>;
  execute: (...args: any[]) => Promise<any>;
}

export class SkillRegistry {
  private skills: Map<string, SkillDefinition> = new Map();
  private skillsPath: string;

  constructor(skillsPath: string = 'C:\\Users\\efe\\Desktop\\efe\\skills\\coding\\agentic-awesome-skills') {
    this.skillsPath = skillsPath;
  }

  /**
   * Initializes the registry by scanning and loading all skills from the directory.
   */
  async initialize(): Promise<void> {
    try {
      await this.scanDirectory(this.skillsPath);
      console.log(`[SkillRegistry] Successfully loaded ${this.skills.size} skills.`);
    } catch (error) {
      console.error('[SkillRegistry] Error initializing skills directory:', error);
    }
  }

  /**
   * Recursively scans the directory for skill definitions (JSON/TS/JS).
   */
  private async scanDirectory(dir: string): Promise<void> {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        await this.scanDirectory(fullPath);
      } else if (entry.isFile() && this.isSkillFile(entry.name)) {
        await this.loadSkill(fullPath);
      }
    }
  }

  private isSkillFile(filename: string): boolean {
    return filename.endsWith('.ts') || filename.endsWith('.js') || filename.endsWith('.json');
  }

  /**
   * Dynamically loads a skill from a file and registers it.
   */
  private async loadSkill(filePath: string): Promise<void> {
    try {
      if (filePath.endsWith('.json')) {
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const skillData = JSON.parse(fileContent);
        
        // JSON skills generally represent declarative schemas or simple configurations
        this.register({
          name: skillData.name || path.parse(filePath).name,
          description: skillData.description || 'No description provided.',
          parameters: skillData.parameters,
          execute: async (args) => {
            console.log(`[SkillRegistry] Executing JSON-based declarative skill: ${skillData.name}`);
            // Logic to handle JSON-based declarative skill execution goes here
            return { status: 'success', data: skillData, executedArgs: args };
          }
        });
      } else {
        // Dynamic import for TypeScript / JavaScript files
        const module = await import(filePath);
        
        // Handle both default and named exports
        const skill: SkillDefinition = module.default || module.skill;
        
        if (skill && skill.name && typeof skill.execute === 'function') {
          this.register(skill);
        } else {
          console.warn(`[SkillRegistry] Invalid skill format in ${filePath}. Missing 'name' or 'execute' function.`);
        }
      }
    } catch (error) {
      console.error(`[SkillRegistry] Failed to load skill from ${filePath}:`, error);
    }
  }

  /**
   * Registers a skill in the internal map.
   */
  public register(skill: SkillDefinition): void {
    if (this.skills.has(skill.name)) {
      console.warn(`[SkillRegistry] Skill '${skill.name}' is already registered. Overwriting.`);
    }
    this.skills.set(skill.name, skill);
  }

  /**
   * Returns a list of all registered skills formatted as OpenAI Function Calling schemas.
   */
  public getFunctionCalls(): Array<any> {
    return Array.from(this.skills.values()).map(skill => ({
      type: 'function',
      function: {
        name: skill.name,
        description: skill.description,
        parameters: skill.parameters || {
          type: 'object',
          properties: {},
          required: []
        }
      }
    }));
  }

  /**
   * Executes a registered skill by name.
   */
  public async executeSkill(name: string, args: any): Promise<any> {
    const skill = this.skills.get(name);
    if (!skill) {
      throw new Error(`[SkillRegistry] Skill '${name}' not found.`);
    }
    
    return await skill.execute(args);
  }
}

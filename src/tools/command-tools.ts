import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';

const execAsync = promisify(exec);

export class CommandTools {
  /**
   * Ejecuta un comando del sistema de forma asíncrona
   */
  async executeCommand(command: string, workingDirectory?: string): Promise<any> {
    try {
      const options: any = {};
      
      if (workingDirectory) {
        options.cwd = workingDirectory;
      }
      
      const { stdout, stderr } = await execAsync(command, options);
      
      let result = '';
      if (stdout) result += `Salida:\n${stdout}`;
      if (stderr) result += `\nErrores/Advertencias:\n${stderr}`;
      
      return {
        content: [
          {
            type: 'text',
            text: `Comando ejecutado: ${command}\n${result || 'Comando ejecutado exitosamente sin salida.'}`
          }
        ]
      };
    } catch (error: any) {
      throw new Error(`Error ejecutando comando '${command}': ${error.message}`);
    }
  }

  /**
   * Ejecuta múltiples comandos en secuencia
   */
  async executeCommandSequence(commands: string[], workingDirectory?: string): Promise<any> {
    try {
      const results = [];
      
      for (const command of commands) {
        const result = await this.executeCommand(command, workingDirectory);
        results.push(`> ${command}\n${result.content[0].text}`);
      }
      
      return {
        content: [
          {
            type: 'text',
            text: `Secuencia de comandos ejecutada:\n\n${results.join('\n\n')}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Error en secuencia de comandos: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Instala dependencias npm en un proyecto
   */
  async installNpmDependencies(projectPath: string, dependencies?: string[]): Promise<any> {
    try {
      let command = 'npm install';
      
      if (dependencies && dependencies.length > 0) {
        command += ` ${dependencies.join(' ')}`;
      }
      
      return await this.executeCommand(command, projectPath);
    } catch (error) {
      throw new Error(`Error instalando dependencias npm: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Inicializa un proyecto npm
   */
  async initNpmProject(projectPath: string, packageName?: string): Promise<any> {
    try {
      const command = packageName 
        ? `npm init -y --name="${packageName}"`
        : 'npm init -y';
      
      return await this.executeCommand(command, projectPath);
    } catch (error) {
      throw new Error(`Error inicializando proyecto npm: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Inicializa un repositorio git
   */
  async initGitRepository(projectPath: string): Promise<any> {
    try {
      const commands = [
        'git init',
        'git add .',
        'git commit -m "Initial commit"'
      ];
      
      return await this.executeCommandSequence(commands, projectPath);
    } catch (error) {
      throw new Error(`Error inicializando repositorio git: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Ejecuta comandos de build para diferentes tipos de proyecto
   */
  async buildProject(projectPath: string, projectType: string): Promise<any> {
    try {
      let commands: string[] = [];
      
      switch (projectType.toLowerCase()) {
        case 'react':
        case 'vite':
          commands = ['npm run build'];
          break;
        case 'next':
        case 'nextjs':
          commands = ['npm run build'];
          break;
        case 'node':
        case 'express':
          commands = ['npm run build'];
          break;
        case 'typescript':
          commands = ['npx tsc'];
          break;
        default:
          commands = ['npm run build'];
      }
      
      return await this.executeCommandSequence(commands, projectPath);
    } catch (error) {
      throw new Error(`Error construyendo proyecto: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Inicia un servidor de desarrollo
   */
  async startDevServer(projectPath: string, projectType: string): Promise<any> {
    try {
      let command = '';
      
      switch (projectType.toLowerCase()) {
        case 'react':
        case 'vite':
          command = 'npm run dev';
          break;
        case 'next':
        case 'nextjs':
          command = 'npm run dev';
          break;
        case 'node':
        case 'express':
          command = 'npm start';
          break;
        default:
          command = 'npm run dev';
      }
      
      return {
        content: [
          {
            type: 'text',
            text: `Para iniciar el servidor de desarrollo, ejecuta:\ncd ${projectPath}\n${command}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Error preparando servidor de desarrollo: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Verifica si un comando está disponible en el sistema
   */
  async checkCommandAvailable(command: string): Promise<boolean> {
    try {
      await execAsync(`where ${command}`, { timeout: 5000 });
      return true;
    } catch {
      try {
        await execAsync(`which ${command}`, { timeout: 5000 });
        return true;
      } catch {
        return false;
      }
    }
  }

  /**
   * Obtiene información del sistema
   */
  async getSystemInfo(): Promise<any> {
    try {
      const nodeVersion = await execAsync('node --version');
      const npmVersion = await execAsync('npm --version');
      
      let gitVersion = 'No instalado';
      try {
        const git = await execAsync('git --version');
        gitVersion = git.stdout.trim();
      } catch {}
      
      return {
        content: [
          {
            type: 'text',
            text: `Información del sistema:\n- Node.js: ${nodeVersion.stdout.trim()}\n- npm: ${npmVersion.stdout.trim()}\n- Git: ${gitVersion}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Error obteniendo información del sistema: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
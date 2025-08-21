import fs from 'fs-extra';
import * as path from 'path';

export interface AgentConfig {
  agentPrompt: string;
  agentTools: any[];
  generalPrompt: string;
}

export interface ProjectTemplate {
  name: string;
  description: string;
  files: { [key: string]: string };
  dependencies: string[];
  devDependencies: string[];
  scripts: { [key: string]: string };
  structure: any;
}

export class ConfigLoader {
  private configPath: string;
  private agentConfig: AgentConfig | null = null;
  private projectTemplates: Map<string, ProjectTemplate> = new Map();

  constructor(configPath: string = 'd:\\develop\\LLM\\lovable') {
    this.configPath = configPath;
  }

  /**
   * Carga toda la configuración del agente
   */
  async loadAgentConfig(): Promise<AgentConfig> {
    if (this.agentConfig) {
      return this.agentConfig;
    }

    try {
      // Cargar Agent Prompt
      const agentPromptPath = path.join(this.configPath, 'Agent Prompt.txt');
      const agentPrompt = await fs.readFile(agentPromptPath, 'utf8');

      // Cargar Agent Tools
      const agentToolsPath = path.join(this.configPath, 'Agent Tools.json');
      const agentToolsContent = await fs.readFile(agentToolsPath, 'utf8');
      const agentTools = JSON.parse(agentToolsContent);

      // Cargar Prompt general
      const generalPromptPath = path.join(this.configPath, 'Prompt.txt');
      const generalPrompt = await fs.readFile(generalPromptPath, 'utf8');

      this.agentConfig = {
        agentPrompt,
        agentTools,
        generalPrompt
      };

      return this.agentConfig;
    } catch (error) {
      throw new Error(`Error cargando configuración del agente: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Obtiene las herramientas disponibles del agente
   */
  async getAvailableTools(): Promise<any[]> {
    const config = await this.loadAgentConfig();
    return config.agentTools;
  }

  /**
   * Obtiene el prompt del agente
   */
  async getAgentPrompt(): Promise<string> {
    const config = await this.loadAgentConfig();
    return config.agentPrompt;
  }

  /**
   * Obtiene el prompt general
   */
  async getGeneralPrompt(): Promise<string> {
    const config = await this.loadAgentConfig();
    return config.generalPrompt;
  }

  /**
   * Carga plantillas de proyecto predefinidas
   */
  async loadProjectTemplates(): Promise<void> {
    // Plantilla React con Vite
    const reactTemplate: ProjectTemplate = {
      name: 'react-vite',
      description: 'Aplicación React con Vite y TypeScript',
      dependencies: [
        'react@^18.2.0',
        'react-dom@^18.2.0'
      ],
      devDependencies: [
        '@types/react@^18.2.0',
        '@types/react-dom@^18.2.0',
        '@vitejs/plugin-react@^4.0.0',
        'typescript@^5.0.0',
        'vite@^4.4.0'
      ],
      scripts: {
        'dev': 'vite',
        'build': 'tsc && vite build',
        'preview': 'vite preview'
      },
      files: {
        'index.html': `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Aplicación React</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`,
        'src/main.tsx': `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`,
        'src/App.tsx': `import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="App">
      <h1>Mi Aplicación React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          Contador: {count}
        </button>
      </div>
    </div>
  )
}

export default App`,
        'src/App.css': `#root {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}

.card {
  padding: 2em;
}

button {
  border-radius: 8px;
  border: 1px solid transparent;
  padding: 0.6em 1.2em;
  font-size: 1em;
  font-weight: 500;
  font-family: inherit;
  background-color: #1a1a1a;
  color: white;
  cursor: pointer;
  transition: border-color 0.25s;
}

button:hover {
  border-color: #646cff;
}`,
        'src/index.css': `body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}`,
        'vite.config.ts': `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})`,
        'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}`
      },
      structure: {
        'src': {
          'components': {},
          'hooks': {},
          'utils': {},
          'types': {}
        },
        'public': {}
      }
    };

    // Plantilla Node.js con Express
    const nodeTemplate: ProjectTemplate = {
      name: 'node-express',
      description: 'API REST con Node.js, Express y TypeScript',
      dependencies: [
        'express@^4.18.0',
        'cors@^2.8.5',
        'helmet@^7.0.0',
        'dotenv@^16.0.0'
      ],
      devDependencies: [
        '@types/node@^20.0.0',
        '@types/express@^4.17.0',
        '@types/cors@^2.8.0',
        'typescript@^5.0.0',
        'ts-node@^10.9.0',
        'nodemon@^3.0.0'
      ],
      scripts: {
        'start': 'node dist/index.js',
        'dev': 'nodemon src/index.ts',
        'build': 'tsc'
      },
      files: {
        'src/index.ts': `import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rutas
app.get('/', (req, res) => {
  res.json({ message: 'API funcionando correctamente' });
});

app.listen(PORT, () => {
  console.log(\`Servidor ejecutándose en puerto \${PORT}\`);
});`,
        '.env': 'PORT=3000\nNODE_ENV=development',
        'nodemon.json': `{
  "watch": ["src"],
  "ext": "ts",
  "exec": "ts-node src/index.ts"
}`
      },
      structure: {
        'src': {
          'routes': {},
          'controllers': {},
          'middleware': {},
          'models': {},
          'utils': {}
        }
      }
    };

    this.projectTemplates.set('react', reactTemplate);
    this.projectTemplates.set('node', nodeTemplate);
  }

  /**
   * Obtiene una plantilla de proyecto por tipo
   */
  async getProjectTemplate(type: string): Promise<ProjectTemplate | null> {
    if (this.projectTemplates.size === 0) {
      await this.loadProjectTemplates();
    }
    
    return this.projectTemplates.get(type.toLowerCase()) || null;
  }

  /**
   * Lista todas las plantillas disponibles
   */
  async getAvailableTemplates(): Promise<string[]> {
    if (this.projectTemplates.size === 0) {
      await this.loadProjectTemplates();
    }
    
    return Array.from(this.projectTemplates.keys());
  }

  /**
   * Procesa un prompt usando la configuración del agente
   */
  async processPrompt(userPrompt: string): Promise<string> {
    const config = await this.loadAgentConfig();
    
    // Combinar el prompt del agente con el prompt del usuario
    const processedPrompt = `${config.agentPrompt}\n\nPrompt del usuario: ${userPrompt}\n\nInstrucciones adicionales: ${config.generalPrompt}`;
    
    return processedPrompt;
  }

  /**
   * Valida la configuración cargada
   */
  async validateConfig(): Promise<boolean> {
    try {
      const config = await this.loadAgentConfig();
      
      if (!config.agentPrompt || config.agentPrompt.trim().length === 0) {
        throw new Error('Agent Prompt está vacío');
      }
      
      if (!config.agentTools || !Array.isArray(config.agentTools)) {
        throw new Error('Agent Tools no es un array válido');
      }
      
      if (!config.generalPrompt || config.generalPrompt.trim().length === 0) {
        throw new Error('General Prompt está vacío');
      }
      
      return true;
    } catch (error) {
      console.error('Error validando configuración:', error);
      return false;
    }
  }
}
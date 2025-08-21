import { ConfigLoader, ProjectTemplate } from './config-loader';
import { FileSystemTools } from './tools/filesystem-tools';
import { CommandTools } from './tools/command-tools';
import * as path from 'path';

export interface ProjectGenerationOptions {
  prompt: string;
  projectPath: string;
  projectType?: string;
  includeGit?: boolean;
  installDependencies?: boolean;
  customTemplate?: any;
}

export class ProjectGenerator {
  private configLoader: ConfigLoader;
  private fileSystemTools: FileSystemTools;
  private commandTools: CommandTools;

  constructor(
    configLoader: ConfigLoader,
    fileSystemTools: FileSystemTools,
    commandTools: CommandTools
  ) {
    this.configLoader = configLoader;
    this.fileSystemTools = fileSystemTools;
    this.commandTools = commandTools;
  }

  /**
   * Genera un proyecto completo basado en un prompt
   */
  async generateProject(
    prompt: string,
    projectPath: string,
    projectType: string = 'react'
  ): Promise<any> {
    try {
      console.log(`Iniciando generación de proyecto: ${projectType}`);
      console.log(`Ruta: ${projectPath}`);
      console.log(`Prompt: ${prompt}`);

      // Validar configuración
      const isConfigValid = await this.configLoader.validateConfig();
      if (!isConfigValid) {
        throw new Error('Configuración del agente no válida');
      }

      // Procesar el prompt con la configuración del agente
      const processedPrompt = await this.configLoader.processPrompt(prompt);
      
      // Obtener plantilla base
      const template = await this.configLoader.getProjectTemplate(projectType);
      if (!template) {
        throw new Error(`Tipo de proyecto no soportado: ${projectType}`);
      }

      // Crear directorio del proyecto
      await this.fileSystemTools.createDirectory(projectPath);

      // Generar estructura del proyecto
      const projectStructure = await this.generateProjectStructure(
        processedPrompt,
        template,
        projectType
      );

      // Crear archivos del proyecto
      await this.createProjectFiles(projectPath, projectStructure);

      // Crear package.json
      await this.createPackageJson(projectPath, template, prompt);

      // Crear archivos de configuración adicionales para Vite
      if (projectType === 'react') {
        await this.createViteConfigFiles(projectPath);
      }

      // Instalar dependencias
      await this.commandTools.installNpmDependencies(projectPath);

      // Inicializar git (opcional)
      try {
        await this.commandTools.initGitRepository(projectPath);
      } catch (error) {
        console.warn('No se pudo inicializar repositorio git:', error);
      }

      // Generar documentación
      await this.generateDocumentation(projectPath, prompt, projectType);

      const result = {
        content: [
          {
            type: 'text',
            text: `✅ Proyecto generado exitosamente en: ${projectPath}\n\n` +
                  `📁 Tipo: ${projectType}\n` +
                  `📝 Descripción: ${prompt}\n\n` +
                  `🚀 Para iniciar el proyecto:\n` +
                  `cd ${projectPath}\n` +
                  `npm run dev\n\n` +
                  `📋 Archivos creados:\n${await this.getCreatedFilesList(projectPath)}`
          }
        ]
      };

      console.log('Proyecto generado exitosamente');
      return result;

    } catch (error) {
      console.error('Error generando proyecto:', error);
      throw new Error(`Error generando proyecto: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Genera la estructura del proyecto basada en el prompt y la plantilla
   */
  private async generateProjectStructure(
    processedPrompt: string,
    template: ProjectTemplate,
    projectType: string
  ): Promise<any> {
    // Estructura base de la plantilla
    let structure = { ...template.files };

    // Personalizar archivos basado en el prompt
    structure = await this.customizeFilesFromPrompt(structure, processedPrompt, projectType);

    return structure;
  }

  /**
   * Personaliza los archivos basado en el prompt del usuario
   */
  private async customizeFilesFromPrompt(
    baseStructure: any,
    prompt: string,
    projectType: string
  ): Promise<any> {
    const customized = { ...baseStructure };

    // Analizar el prompt para extraer características específicas
    const features = this.extractFeaturesFromPrompt(prompt);

    // Personalizar según el tipo de proyecto
    if (projectType === 'react') {
      customized['src/App.tsx'] = this.generateReactApp(features, prompt);
      
      if (features.includes('routing')) {
        customized['src/components/Router.tsx'] = this.generateRouter();
      }
      
      if (features.includes('api') || features.includes('fetch')) {
        customized['src/services/api.ts'] = this.generateApiService();
      }
      
      if (features.includes('form')) {
        customized['src/components/Form.tsx'] = this.generateFormComponent();
      }
    }

    if (projectType === 'node') {
      customized['src/index.ts'] = this.generateNodeApp(features, prompt);
      
      if (features.includes('database') || features.includes('db')) {
        customized['src/config/database.ts'] = this.generateDatabaseConfig();
      }
      
      if (features.includes('auth')) {
        customized['src/middleware/auth.ts'] = this.generateAuthMiddleware();
      }
    }

    return customized;
  }

  /**
   * Extrae características del prompt del usuario
   */
  private extractFeaturesFromPrompt(prompt: string): string[] {
    const features = [];
    const lowerPrompt = prompt.toLowerCase();

    // Detectar características comunes
    if (lowerPrompt.includes('rout') || lowerPrompt.includes('navegac')) features.push('routing');
    if (lowerPrompt.includes('api') || lowerPrompt.includes('fetch') || lowerPrompt.includes('http')) features.push('api');
    if (lowerPrompt.includes('form') || lowerPrompt.includes('formulario')) features.push('form');
    if (lowerPrompt.includes('auth') || lowerPrompt.includes('login') || lowerPrompt.includes('usuario')) features.push('auth');
    if (lowerPrompt.includes('database') || lowerPrompt.includes('db') || lowerPrompt.includes('base de datos')) features.push('database');
    if (lowerPrompt.includes('chat') || lowerPrompt.includes('mensaje')) features.push('chat');
    if (lowerPrompt.includes('dashboard') || lowerPrompt.includes('admin')) features.push('dashboard');
    if (lowerPrompt.includes('ecommerce') || lowerPrompt.includes('tienda') || lowerPrompt.includes('shop')) features.push('ecommerce');

    return features;
  }

  /**
   * Genera un componente React personalizado
   */
  private generateReactApp(features: string[], prompt: string): string {
    const hasRouting = features.includes('routing');
    const hasApi = features.includes('api');
    const hasForm = features.includes('form');

    return `import { useState${hasApi ? ', useEffect' : ''} } from 'react'
import './App.css'
${hasApi ? "import { apiService } from './services/api'" : ''}
${hasForm ? "import Form from './components/Form'" : ''}

function App() {
  const [data, setData] = useState<any>(null)
  ${hasApi ? 'const [loading, setLoading] = useState(false)' : ''}

  ${hasApi ? `useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        // Usar datos simulados por defecto para demostración
        const simulatedData = {
          users: 1250,
          revenue: 45600,
          orders: 89,
          growth: 12.5
        }
        setData(simulatedData)
      } catch (error) {
        console.error('Error loading data:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])` : ''}

  return (
    <div className="App">
      <header className="App-header">
        <h1>${this.generateTitleFromPrompt(prompt)}</h1>
        <p>Aplicación generada automáticamente</p>
      </header>
      
      <main>
        ${hasApi ? `{loading ? (
          <p>Cargando...</p>
        ) : (
          <div>
            <h2>Datos de la API:</h2>
            <pre>{JSON.stringify(data, null, 2)}</pre>
          </div>
        )}` : ''}
        
        ${hasForm ? '<Form />' : ''}
        
        <div className="content">
          <p>Descripción: ${prompt}</p>
        </div>
      </main>
    </div>
  )
}

export default App`;
  }

  /**
   * Genera un título basado en el prompt
   */
  private generateTitleFromPrompt(prompt: string): string {
    // Extraer palabras clave del prompt para generar un título
    const words = prompt.split(' ').filter(word => word.length > 3);
    if (words.length > 0) {
      return words.slice(0, 3).map(word => 
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      ).join(' ');
    }
    return 'Mi Aplicación';
  }

  /**
   * Genera servicios adicionales según las características detectadas
   */
  private generateApiService(): string {
    return `const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export const apiService = {
  async getData() {
    try {
      const response = await fetch(\`\${API_BASE_URL}/api/data\`)
      if (!response.ok) {
        throw new Error('Error fetching data')
      }
      return response.json()
    } catch (error) {
      // Fallback to simulated data for development
      console.warn('API not available, using simulated data:', error)
      return {
        users: 1250,
        revenue: 45600,
        orders: 89,
        growth: 12.5
      }
    }
  },

  async postData(data: any) {
    try {
      const response = await fetch(\`\${API_BASE_URL}/api/data\`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        throw new Error('Error posting data')
      }
      return response.json()
    } catch (error) {
      // Fallback for development
      console.warn('API not available, simulating success:', error)
      return { success: true, data }
    }
  }
}`;
  }

  private generateFormComponent(): string {
    return `import { useState } from 'react'

const Form = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Form submitted:', formData)
    // Aquí puedes agregar la lógica para enviar los datos
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <div>
        <label htmlFor="name">Nombre:</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>
      
      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />
      </div>
      
      <div>
        <label htmlFor="message">Mensaje:</label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          rows={4}
        />
      </div>
      
      <button type="submit">Enviar</button>
    </form>
  )
}

export default Form`;
  }

  private generateRouter(): string {
    return `import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'

const AppRouter = () => {
  return (
    <Router>
      <nav>
        <ul>
          <li><Link to="/">Inicio</Link></li>
          <li><Link to="/about">Acerca de</Link></li>
          <li><Link to="/contact">Contacto</Link></li>
        </ul>
      </nav>
      
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </Router>
  )
}

const Home = () => <div><h2>Página de Inicio</h2></div>
const About = () => <div><h2>Acerca de Nosotros</h2></div>
const Contact = () => <div><h2>Contacto</h2></div>

export default AppRouter`;
  }

  private generateNodeApp(features: string[], prompt: string): string {
    const hasDatabase = features.includes('database');
    const hasAuth = features.includes('auth');

    return `import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
${hasDatabase ? "import { connectDatabase } from './config/database'" : ''}
${hasAuth ? "import authMiddleware from './middleware/auth'" : ''}

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middlewares
app.use(helmet())
app.use(cors())
app.use(express.json())

${hasAuth ? 'app.use(authMiddleware)' : ''}

// Rutas
app.get('/', (req, res) => {
  res.json({ 
    message: '${this.generateTitleFromPrompt(prompt)} API',
    description: '${prompt}'
  })
})

app.get('/api/data', (req, res) => {
  res.json({ 
    data: 'Datos de ejemplo',
    timestamp: new Date().toISOString()
  })
})

app.post('/api/data', (req, res) => {
  const { body } = req
  console.log('Datos recibidos:', body)
  res.json({ 
    message: 'Datos recibidos correctamente',
    data: body
  })
})

${hasDatabase ? `// Conectar a la base de datos
connectDatabase().then(() => {
  console.log('Base de datos conectada')
}).catch(console.error)` : ''}

app.listen(PORT, () => {
  console.log(\`Servidor ejecutándose en puerto \${PORT}\`)
})`;
  }

  private generateDatabaseConfig(): string {
    return `// Configuración de base de datos
// Puedes usar MongoDB, PostgreSQL, MySQL, etc.

export const connectDatabase = async () => {
  // Ejemplo con MongoDB
  // const mongoose = require('mongoose')
  // await mongoose.connect(process.env.DATABASE_URL)
  
  console.log('Configurar conexión a base de datos aquí')
}

export const disconnectDatabase = async () => {
  // Lógica para desconectar
  console.log('Desconectando base de datos')
}`;
  }

  private generateAuthMiddleware(): string {
    return `import { Request, Response, NextFunction } from 'express'

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1]
  
  if (!token) {
    return res.status(401).json({ error: 'Token no proporcionado' })
  }
  
  // Aquí validarías el token
  // Por ejemplo, con JWT:
  // try {
  //   const decoded = jwt.verify(token, process.env.JWT_SECRET)
  //   req.user = decoded
  //   next()
  // } catch (error) {
  //   return res.status(401).json({ error: 'Token inválido' })
  // }
  
  console.log('Validando token:', token)
  next()
}

export default authMiddleware`;
  }

  /**
   * Crea todos los archivos del proyecto
   */
  private async createProjectFiles(projectPath: string, structure: any): Promise<void> {
    const files = Object.entries(structure).map(([filePath, content]) => ({
      path: path.join(projectPath, filePath),
      content: content as string
    }));

    await this.fileSystemTools.createMultipleFiles(files);
  }

  /**
   * Crea el package.json personalizado
   */
  private async createPackageJson(
    projectPath: string,
    template: ProjectTemplate,
    prompt: string
  ): Promise<void> {
    const packageJson = {
      name: this.generateProjectName(prompt),
      version: '1.0.0',
      description: prompt,
      scripts: template.scripts,
      dependencies: this.arrayToObject(template.dependencies),
      devDependencies: this.arrayToObject(template.devDependencies)
    };

    const packageJsonPath = path.join(projectPath, 'package.json');
    await this.fileSystemTools.createFile(
      packageJsonPath,
      JSON.stringify(packageJson, null, 2)
    );
  }

  /**
   * Crea archivos de configuración adicionales para Vite
   */
  private async createViteConfigFiles(projectPath: string): Promise<void> {
    // Crear tsconfig.node.json
    const tsconfigNode = {
      compilerOptions: {
        composite: true,
        skipLibCheck: true,
        module: "ESNext",
        moduleResolution: "bundler",
        allowSyntheticDefaultImports: true,
        strict: true,
        noEmit: true
      },
      include: ["vite.config.ts"]
    };

    const tsconfigNodePath = path.join(projectPath, 'tsconfig.node.json');
    await this.fileSystemTools.createFile(
      tsconfigNodePath,
      JSON.stringify(tsconfigNode, null, 2)
    );
  }

  /**
   * Genera un nombre de proyecto basado en el prompt
   */
  private generateProjectName(prompt: string): string {
    return prompt
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .substring(0, 50) || 'mi-proyecto';
  }

  /**
   * Convierte array de dependencias a objeto
   */
  private arrayToObject(deps: string[]): { [key: string]: string } {
    const obj: { [key: string]: string } = {};
    deps.forEach(dep => {
      if (!dep || dep.trim() === '') return; // Skip empty dependencies
      
      // Handle scoped packages like @vitejs/plugin-react
      if (dep.startsWith('@')) {
        const parts = dep.split('@');
        if (parts.length >= 3) {
          // @scope/package@version
          const name = `@${parts[1]}`;
          const version = parts[2] || 'latest';
          obj[name] = version;
        } else if (parts.length === 2) {
          // @scope/package without version
          obj[dep] = 'latest';
        }
      } else {
        // Regular packages
        const atIndex = dep.lastIndexOf('@');
        if (atIndex > 0) {
          const name = dep.substring(0, atIndex);
          const version = dep.substring(atIndex + 1) || 'latest';
          obj[name] = version;
        } else {
          obj[dep] = 'latest';
        }
      }
    });
    return obj;
  }

  /**
   * Genera documentación del proyecto
   */
  private async generateDocumentation(
    projectPath: string,
    prompt: string,
    projectType: string
  ): Promise<void> {
    const readme = `# ${this.generateTitleFromPrompt(prompt)}

## Descripción
${prompt}

## Tipo de Proyecto
${projectType}

## Instalación
\`\`\`bash
npm install
\`\`\`

## Desarrollo
\`\`\`bash
npm run dev
\`\`\`

## Build
\`\`\`bash
npm run build
\`\`\`

## Características
- Generado automáticamente con MCP Project Generator
- Configuración moderna de desarrollo
- Estructura de proyecto optimizada

## Generado el
${new Date().toLocaleDateString('es-ES')}
`;

    await this.fileSystemTools.createFile(
      path.join(projectPath, 'README.md'),
      readme
    );
  }

  /**
   * Obtiene la lista de archivos creados
   */
  private async getCreatedFilesList(projectPath: string): Promise<string> {
    try {
      const files = await this.fileSystemTools.listDirectory(projectPath);
      return files.map(file => `- ${file}`).join('\n');
    } catch {
      return 'Lista de archivos no disponible';
    }
  }
}
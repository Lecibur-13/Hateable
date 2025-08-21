#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import express from 'express';
import cors from 'cors';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { ProjectGenerator } from './project-generator';
import { ConfigLoader } from './config-loader';
import { FileSystemTools } from './tools/filesystem-tools';
import { CommandTools } from './tools/command-tools';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Inicializar herramientas
const configLoader = new ConfigLoader();
const fileSystemTools = new FileSystemTools();
const commandTools = new CommandTools();
const projectGenerator = new ProjectGenerator(configLoader, fileSystemTools, commandTools);

// Crear instancia del servidor MCP
const server = new Server(
  {
    name: 'mcp-project-generator',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

class MCPProjectServer {
  constructor() {
    this.setupToolHandlers();
  }

  private setupToolHandlers() {
    // Listar herramientas disponibles
    server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'generate_project',
            description: 'Genera un proyecto completo basado en un prompt del usuario',
            inputSchema: {
              type: 'object',
              properties: {
                prompt: {
                  type: 'string',
                  description: 'Descripción del proyecto a generar'
                },
                projectPath: {
                  type: 'string',
                  description: 'Ruta donde crear el proyecto'
                },
                projectType: {
                  type: 'string',
                  description: 'Tipo de proyecto (react, node, etc.)',
                  enum: ['react', 'node']
                }
              },
              required: ['prompt', 'projectPath']
            }
          },
          {
            name: 'create_directory',
            description: 'Crea un directorio en la ruta especificada',
            inputSchema: {
              type: 'object',
              properties: {
                path: {
                  type: 'string',
                  description: 'Ruta del directorio a crear'
                }
              },
              required: ['path']
            }
          },
          {
            name: 'create_file',
            description: 'Crea un archivo con contenido específico',
            inputSchema: {
              type: 'object',
              properties: {
                path: {
                  type: 'string',
                  description: 'Ruta del archivo a crear'
                },
                content: {
                  type: 'string',
                  description: 'Contenido del archivo'
                }
              },
              required: ['path', 'content']
            }
          },
          {
            name: 'execute_command',
            description: 'Ejecuta un comando del sistema',
            inputSchema: {
              type: 'object',
              properties: {
                command: {
                  type: 'string',
                  description: 'Comando a ejecutar'
                },
                workingDirectory: {
                  type: 'string',
                  description: 'Directorio de trabajo'
                }
              },
              required: ['command']
            }
          },
          {
            name: 'list_directory',
            description: 'Lista el contenido de un directorio',
            inputSchema: {
              type: 'object',
              properties: {
                path: {
                  type: 'string',
                  description: 'Ruta del directorio a listar'
                }
              },
              required: ['path']
            }
          }
        ]
      };
    });

    // Manejar llamadas a herramientas
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'generate_project':
            return await projectGenerator.generateProject(
              args.prompt,
              args.projectPath,
              args.projectType || 'react'
            );
          
          case 'create_directory':
            await fileSystemTools.createDirectory(args.path);
            return {
              content: [
                {
                  type: 'text',
                  text: `Directorio creado: ${args.path}`
                }
              ]
            };
          
          case 'create_file':
            await fileSystemTools.createFile(args.path, args.content);
            return {
              content: [
                {
                  type: 'text',
                  text: `Archivo creado: ${args.path}`
                }
              ]
            };
          
          case 'execute_command':
            const result = await commandTools.executeCommand(args.command, args.workingDirectory);
            return {
              content: [
                {
                  type: 'text',
                  text: `Comando ejecutado: ${args.command}\n${result.output}`
                }
              ]
            };
          
          case 'list_directory':
            const files = await fileSystemTools.listDirectory(args.path);
            return {
              content: [
                {
                  type: 'text',
                  text: `Contenido de ${args.path}:\n${files.join('\n')}`
                }
              ]
            };
          
          default:
            throw new Error(`Herramienta desconocida: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error instanceof Error ? error.message : String(error)}`
            }
          ],
          isError: true
        };
      }
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('🔧 Servidor MCP Project Generator iniciado');
  }
}

// Crear servidor web para la interfaz
function createWebServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  // Middlewares
  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'web')));

  // Ruta principal
  app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'web', 'index.html'));
  });

  // API para generar proyectos
  app.post('/api/generate-project', async (req, res) => {
    try {
      console.log('📝 Solicitud de generación recibida:', req.body);
      const { prompt, projectName, projectType, includeGit, installDeps } = req.body;
      
      if (!prompt) {
        console.log('❌ Error: Prompt no proporcionado');
        return res.status(400).json({ error: 'Prompt es requerido' });
      }

      // Generar ruta del proyecto
      const projectPath = path.join(process.cwd(), 'generated-projects', projectName || 'mi-proyecto');
      console.log('📁 Ruta del proyecto:', projectPath);
      
      // Generar proyecto
      console.log('🚀 Iniciando generación del proyecto...');
      const result = await projectGenerator.generateProject(prompt, projectPath, projectType || 'react');
      console.log('✅ Proyecto generado exitosamente:', result);
      
      res.json({
        success: true,
        projectPath,
        message: 'Proyecto generado exitosamente',
        result
      });
    } catch (error) {
      console.error('❌ Error generando proyecto:', error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido'
      });
    }
  });

  // API para obtener estado del servidor
  app.get('/api/status', (req, res) => {
    res.json({
      status: 'running',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  });

  // API para listar proyectos generados
  app.get('/api/projects', async (req, res) => {
    try {
      const projectsDir = path.join(process.cwd(), 'generated-projects');
      const exists = await fileSystemTools.exists(projectsDir);
      
      if (!exists) {
        return res.json({ projects: [] });
      }
      
      const projects = await fileSystemTools.listDirectory(projectsDir);
      res.json({ projects });
    } catch (error) {
      res.status(500).json({ error: 'Error listando proyectos' });
    }
  });

  // Iniciar servidor
  app.listen(PORT, () => {
    console.log(`🌐 Servidor web iniciado en http://localhost:${PORT}`);
    console.log(`📁 Interfaz disponible en http://localhost:${PORT}`);
  });

  return app;
}

// Iniciar servidor MCP
async function startMCPServer() {
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.log('🔧 Servidor MCP Project Generator iniciado');
  } catch (error) {
    console.error('Error iniciando servidor MCP:', error);
  }
}

// Función principal
async function main() {
  console.log('🚀 Iniciando MCP Project Generator...');
  
  try {
    // Cargar configuración
    await configLoader.loadAgentConfig();
    console.log('✅ Configuración cargada');
    
    // Crear directorio para proyectos generados
    const projectsDir = path.join(process.cwd(), 'generated-projects');
    await fileSystemTools.createDirectory(projectsDir);
    
    // Iniciar servidor web
    createWebServer();
    
    // Iniciar servidor MCP solo si se ejecuta desde línea de comandos
    if (process.argv.includes('--mcp')) {
      await startMCPServer();
    }
    
  } catch (error) {
    console.error('Error en la inicialización:', error);
    process.exit(1);
  }
}

// Ejecutar si es el archivo principal
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'))) {
  main().catch(console.error);
}

export { server, projectGenerator, configLoader, fileSystemTools, commandTools };
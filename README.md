# MCP Project Generator

🚀 **Generador de Proyectos Completos con IA usando Model Context Protocol (MCP)**

Este servidor MCP permite a la inteligencia artificial crear proyectos completos desde cero a partir de un simple prompt en lenguaje natural. Incluye una interfaz web moderna para facilitar la interacción.

## 🌟 Características

- **Generación Automática**: Crea proyectos completos con estructura de carpetas y archivos
- **Múltiples Tipos**: Soporte para React + Vite y Node.js + Express
- **Interfaz Web**: Interfaz moderna y responsive para entrada de prompts
- **Configuración Inteligente**: Utiliza archivos de configuración para personalizar el comportamiento
- **Instalación Automática**: Instala dependencias y configura el proyecto automáticamente
- **Integración Git**: Inicialización opcional de repositorio Git
- **Visualización**: Sistema de exploración de archivos generados

## 📋 Requisitos

- Node.js 18+ 
- npm o yarn
- Git (opcional)

## 🚀 Instalación

1. **Clonar o descargar el proyecto**
   ```bash
   cd mcp-project-generator
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar archivos** (opcional)
   - `Agent Prompt.txt`: Prompt del agente IA
   - `Agent Tools.json`: Herramientas disponibles
   - `Prompt.txt`: Prompt general del sistema

## 🎯 Uso

### Modo Servidor Web (Recomendado)

1. **Iniciar el servidor**
   ```bash
   npm run dev
   ```

2. **Abrir la interfaz web**
   ```
   http://localhost:3000
   ```

3. **Generar un proyecto**
   - Describe tu proyecto en el campo de texto
   - Selecciona el tipo de proyecto (React o Node.js)
   - Personaliza el nombre (opcional)
   - Haz clic en "Generar Proyecto"

### Modo MCP Server

```bash
npm run start -- --mcp
```

## 📝 Ejemplos de Prompts

### Para React
- "Una aplicación de tareas con React y localStorage"
- "Dashboard administrativo con gráficos y tablas"
- "Aplicación de chat en tiempo real con Socket.io"
- "E-commerce con carrito de compras y autenticación"

### Para Node.js
- "API REST para gestión de usuarios con autenticación JWT"
- "Servidor de chat con WebSockets"
- "API de blog con base de datos y CRUD completo"
- "Microservicio de notificaciones con Redis"

## 🏗️ Estructura del Proyecto

```
mcp-project-generator/
├── src/
│   ├── index.ts              # Servidor principal
│   ├── config-loader.ts      # Cargador de configuración
│   ├── project-generator.ts  # Generador de proyectos
│   ├── tools/
│   │   ├── filesystem-tools.ts  # Herramientas de archivos
│   │   └── command-tools.ts     # Herramientas de comandos
│   └── web/
│       ├── index.html        # Interfaz web
│       ├── styles.css        # Estilos
│       └── app.js           # Lógica frontend
├── generated-projects/       # Proyectos generados
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 Configuración

### Archivos de Configuración

- **Agent Prompt.txt**: Define el comportamiento del agente IA
- **Agent Tools.json**: Especifica las herramientas disponibles
- **Prompt.txt**: Prompt general del sistema

### Variables de Entorno

```bash
PORT=3000                    # Puerto del servidor web
PROJECTS_DIR=./generated-projects  # Directorio de proyectos
```

## 🛠️ Scripts Disponibles

```bash
# Desarrollo (servidor web + watch)
npm run dev

# Compilar TypeScript
npm run build

# Iniciar servidor compilado
npm start

# Iniciar como servidor MCP
npm run start -- --mcp

# Linting
npm run lint
```

## 📊 API Endpoints

### POST `/api/generate-project`
Genera un nuevo proyecto

```json
{
  "prompt": "Una aplicación de tareas con React",
  "projectName": "mi-app-tareas",
  "projectType": "react",
  "includeGit": true,
  "installDeps": true
}
```

### GET `/api/status`
Obtiene el estado del servidor

### GET `/api/projects`
Lista los proyectos generados

## 🎨 Tipos de Proyecto Soportados

### React + Vite
- ⚡ Vite para desarrollo rápido
- 🔷 TypeScript configurado
- 🎨 CSS moderno
- 📱 Responsive design
- 🔧 Herramientas de desarrollo

### Node.js + Express
- 🚀 Express.js framework
- 🔷 TypeScript configurado
- 🛡️ Middleware de seguridad
- 📊 Logging configurado
- 🔧 Herramientas de desarrollo

## 🤝 Herramientas MCP

El servidor expone las siguientes herramientas MCP:

- `generate_project`: Genera un proyecto completo
- `create_directory`: Crea directorios
- `create_file`: Crea archivos con contenido
- `execute_command`: Ejecuta comandos del sistema
- `list_directory`: Lista contenido de directorios

## 🔍 Características Detectadas Automáticamente

El sistema analiza el prompt y detecta automáticamente:

- 🔄 **Routing**: Navegación entre páginas
- 🌐 **API**: Llamadas HTTP y servicios
- 📝 **Forms**: Formularios y validación
- 🔐 **Auth**: Autenticación y autorización
- 💾 **Database**: Conexiones a base de datos
- 💬 **Chat**: Funcionalidades de chat
- 📊 **Dashboard**: Paneles administrativos
- 🛒 **E-commerce**: Tiendas online

## 🚨 Solución de Problemas

### Error: Puerto en uso
```bash
# Cambiar puerto
PORT=3001 npm run dev
```

### Error: Permisos de archivos
```bash
# En Windows, ejecutar como administrador
# En Linux/Mac
sudo npm run dev
```

### Error: Dependencias
```bash
# Limpiar e instalar
rm -rf node_modules package-lock.json
npm install
```

## 📈 Roadmap

- [ ] Soporte para más frameworks (Vue, Angular, Svelte)
- [ ] Integración con bases de datos
- [ ] Plantillas personalizables
- [ ] Deploy automático
- [ ] Integración con GitHub
- [ ] Soporte para Docker
- [ ] Tests automáticos

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 🙏 Agradecimientos

- [Model Context Protocol](https://modelcontextprotocol.io/) por el framework
- [Vite](https://vitejs.dev/) por la herramienta de build
- [Express.js](https://expressjs.com/) por el framework web
- [TypeScript](https://www.typescriptlang.org/) por el tipado estático

---

**¡Desarrollado con ❤️ y mucha IA!** 🤖✨

Para soporte o preguntas, abre un issue en el repositorio.

actualmente se corre asi: PORT=4000 node --import tsx/esm src/index.ts
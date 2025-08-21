// MCP Project Generator - Frontend Application
class MCPProjectGenerator {
    constructor() {
        this.apiUrl = 'http://localhost:4000';
        this.currentProject = null;
        this.projectHistory = this.loadProjectHistory();
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderProjectHistory();
        this.checkServerStatus();
    }

    bindEvents() {
        // Form submission
        const form = document.getElementById('projectForm');
        form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Project name auto-generation
        const promptField = document.getElementById('prompt');
        const projectNameField = document.getElementById('projectName');
        promptField.addEventListener('input', () => {
            if (!projectNameField.value) {
                projectNameField.value = this.generateProjectName(promptField.value);
            }
        });

        // Action buttons
        document.getElementById('newProjectBtn')?.addEventListener('click', () => this.resetForm());
        document.getElementById('openProjectBtn')?.addEventListener('click', () => this.openProjectFolder());
        document.getElementById('startDevBtn')?.addEventListener('click', () => this.startDevServer());
        document.getElementById('viewFilesBtn')?.addEventListener('click', () => this.toggleFileExplorer());
        document.getElementById('closeExplorerBtn')?.addEventListener('click', () => this.closeFileExplorer());

        // Modal events
        document.getElementById('helpBtn')?.addEventListener('click', () => this.showHelpModal());
        document.getElementById('aboutBtn')?.addEventListener('click', () => this.showAboutModal());
        document.getElementById('closeHelpModal')?.addEventListener('click', () => this.hideHelpModal());

        // Click outside modal to close
        document.getElementById('helpModal')?.addEventListener('click', (e) => {
            if (e.target.id === 'helpModal') {
                this.hideHelpModal();
            }
        });
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const projectData = {
            prompt: formData.get('prompt'),
            projectType: formData.get('projectType'),
            projectName: formData.get('projectName') || this.generateProjectName(formData.get('prompt')),
            includeGit: formData.get('includeGit') === 'on',
            installDeps: formData.get('installDeps') === 'on'
        };

        try {
            await this.generateProject(projectData);
        } catch (error) {
            this.showError('Error generando el proyecto: ' + error.message);
        }
    }

    async generateProject(projectData) {
        this.showStatus('Iniciando generación del proyecto...');
        this.updateProgress(10);

        try {
            // Simular pasos de generación
            await this.simulateProjectGeneration(projectData);
            
            // En una implementación real, aquí harías la llamada al servidor MCP
            const result = await this.callMCPServer(projectData);
            
            this.currentProject = {
                ...projectData,
                path: result.projectPath,
                createdAt: new Date().toISOString(),
                files: result.files || []
            };

            this.addToHistory(this.currentProject);
            this.showResults(this.currentProject);
            this.updateProgress(100);
            
        } catch (error) {
            this.showError('Error: ' + error.message);
            this.hideStatus();
        }
    }

    async simulateProjectGeneration(projectData) {
        const steps = [
            { message: 'Analizando prompt...', progress: 20 },
            { message: 'Creando estructura de carpetas...', progress: 40 },
            { message: 'Generando archivos base...', progress: 60 },
            { message: 'Instalando dependencias...', progress: 80 },
            { message: 'Configurando proyecto...', progress: 90 },
            { message: '¡Proyecto generado exitosamente!', progress: 100 }
        ];

        for (const step of steps) {
            this.showStatus(step.message);
            this.updateProgress(step.progress);
            await this.delay(1000 + Math.random() * 1000); // Simular tiempo de procesamiento
        }
    }

    async callMCPServer(projectData) {
        try {
            const response = await fetch(`${this.apiUrl}/api/generate-project`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    prompt: projectData.prompt,
                    projectName: projectData.projectName,
                    projectType: projectData.projectType,
                    includeGit: projectData.includeGit,
                    installDeps: projectData.installDeps
                })
            });

            if (!response.ok) {
                throw new Error(`Error del servidor: ${response.status}`);
            }

            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.error || 'Error desconocido del servidor');
            }

            return {
                projectPath: result.projectPath,
                files: result.result?.files || [],
                success: true
            };
        } catch (error) {
            console.error('Error llamando al servidor MCP:', error);
            throw error;
        }
    }

    generateMockFileStructure(projectType) {
        if (projectType === 'react') {
            return [
                'package.json',
                'vite.config.ts',
                'tsconfig.json',
                'index.html',
                'src/main.tsx',
                'src/App.tsx',
                'src/App.css',
                'src/components/Header.tsx',
                'src/components/Footer.tsx',
                'src/hooks/useApi.ts',
                'src/services/api.ts',
                'public/vite.svg'
            ];
        } else {
            return [
                'package.json',
                'tsconfig.json',
                'src/index.ts',
                'src/routes/index.ts',
                'src/middleware/cors.ts',
                'src/middleware/auth.ts',
                'src/config/database.ts',
                'src/models/User.ts',
                'src/controllers/UserController.ts',
                '.env.example',
                'README.md'
            ];
        }
    }

    generateProjectName(prompt) {
        if (!prompt) return '';
        
        return prompt
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')
            .replace(/\s+/g, '-')
            .substring(0, 30)
            .replace(/-+$/, '') || 'mi-proyecto';
    }

    showStatus(message) {
        const statusContainer = document.getElementById('statusContainer');
        const statusText = document.getElementById('statusText');
        const statusDetails = document.getElementById('statusDetails');
        
        statusContainer.style.display = 'block';
        statusText.textContent = message;
        statusDetails.textContent = new Date().toLocaleTimeString();
        
        // Hide form and show status
        document.querySelector('.form-container').style.display = 'none';
        
        // Scroll to status
        statusContainer.scrollIntoView({ behavior: 'smooth' });
    }

    hideStatus() {
        const statusContainer = document.getElementById('statusContainer');
        statusContainer.style.display = 'none';
        document.querySelector('.form-container').style.display = 'block';
    }

    updateProgress(percentage) {
        const progressFill = document.getElementById('progressFill');
        progressFill.style.width = percentage + '%';
    }

    showResults(project) {
        const resultsSection = document.getElementById('resultsSection');
        const projectInfo = document.getElementById('projectInfo');
        
        projectInfo.innerHTML = `
            <div class="project-details">
                <h3><i class="fas fa-folder"></i> ${project.projectName}</h3>
                <p><strong>Tipo:</strong> ${project.projectType}</p>
                <p><strong>Descripción:</strong> ${project.prompt}</p>
                <p><strong>Ruta:</strong> <code>${project.path}</code></p>
                <p><strong>Creado:</strong> ${new Date(project.createdAt).toLocaleString('es-ES')}</p>
                <div class="project-features">
                    <span class="feature-tag"><i class="fas fa-check"></i> Git ${project.includeGit ? 'Inicializado' : 'No incluido'}</span>
                    <span class="feature-tag"><i class="fas fa-check"></i> Dependencias ${project.installDeps ? 'Instaladas' : 'No instaladas'}</span>
                </div>
            </div>
        `;
        
        resultsSection.style.display = 'block';
        this.hideStatus();
        
        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }

    showError(message) {
        const statusText = document.getElementById('statusText');
        const statusDetails = document.getElementById('statusDetails');
        
        statusText.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${message}`;
        statusText.className = 'status-text error';
        statusDetails.textContent = 'Error ocurrido a las ' + new Date().toLocaleTimeString();
        
        // Reset progress
        this.updateProgress(0);
        
        // Show retry option
        setTimeout(() => {
            statusDetails.innerHTML += '<br><button class="btn-secondary" onclick="location.reload()"><i class="fas fa-redo"></i> Reintentar</button>';
        }, 2000);
    }

    resetForm() {
        document.getElementById('projectForm').reset();
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('statusContainer').style.display = 'none';
        document.querySelector('.form-container').style.display = 'block';
        this.currentProject = null;
        
        // Scroll to form
        document.querySelector('.form-container').scrollIntoView({ behavior: 'smooth' });
    }

    async openProjectFolder() {
        if (!this.currentProject) return;
        
        try {
            // En un entorno real, esto abriría el explorador de archivos
            this.showNotification('Abriendo carpeta del proyecto...', 'info');
            
            // Simular apertura de carpeta
            await this.delay(1000);
            this.showNotification('Carpeta abierta en el explorador', 'success');
        } catch (error) {
            this.showNotification('Error abriendo la carpeta: ' + error.message, 'error');
        }
    }

    async startDevServer() {
        if (!this.currentProject) return;
        
        try {
            this.showNotification('Iniciando servidor de desarrollo...', 'info');
            
            // Simular inicio del servidor
            await this.delay(2000);
            
            const devUrl = `http://localhost:${this.currentProject.projectType === 'react' ? '5173' : '3001'}`;
            this.showNotification(`Servidor iniciado en ${devUrl}`, 'success');
            
            // En un entorno real, esto abriría el navegador
            setTimeout(() => {
                this.showNotification('Abriendo en el navegador...', 'info');
            }, 1000);
        } catch (error) {
            this.showNotification('Error iniciando el servidor: ' + error.message, 'error');
        }
    }

    toggleFileExplorer() {
        const fileExplorer = document.getElementById('fileExplorer');
        const explorerContent = document.getElementById('explorerContent');
        
        if (fileExplorer.style.display === 'none' || !fileExplorer.style.display) {
            fileExplorer.style.display = 'block';
            this.renderFileTree(explorerContent);
        } else {
            fileExplorer.style.display = 'none';
        }
    }

    closeFileExplorer() {
        document.getElementById('fileExplorer').style.display = 'none';
    }

    renderFileTree(container) {
        if (!this.currentProject || !this.currentProject.files) {
            container.innerHTML = '<p class="text-muted">No hay archivos para mostrar</p>';
            return;
        }
        
        const tree = this.buildFileTree(this.currentProject.files);
        container.innerHTML = `<div class="file-tree">${tree}</div>`;
    }

    buildFileTree(files) {
        const tree = {};
        
        // Organizar archivos en estructura de árbol
        files.forEach(file => {
            const parts = file.split('/');
            let current = tree;
            
            parts.forEach((part, index) => {
                if (!current[part]) {
                    current[part] = index === parts.length - 1 ? null : {};
                }
                if (current[part] !== null) {
                    current = current[part];
                }
            });
        });
        
        return this.renderTreeNode(tree, 0);
    }

    renderTreeNode(node, depth) {
        let html = '';
        const indent = '  '.repeat(depth);
        
        Object.keys(node).sort().forEach(key => {
            const isFile = node[key] === null;
            const icon = isFile ? 'fas fa-file' : 'fas fa-folder';
            const className = isFile ? 'file' : 'folder';
            
            html += `<div class="file-item ${className}" style="margin-left: ${depth * 20}px">`;
            html += `<i class="${icon}"></i> ${key}`;
            html += '</div>';
            
            if (!isFile) {
                html += this.renderTreeNode(node[key], depth + 1);
            }
        });
        
        return html;
    }

    addToHistory(project) {
        this.projectHistory.unshift({
            ...project,
            id: Date.now().toString()
        });
        
        // Mantener solo los últimos 10 proyectos
        if (this.projectHistory.length > 10) {
            this.projectHistory = this.projectHistory.slice(0, 10);
        }
        
        this.saveProjectHistory();
        this.renderProjectHistory();
    }

    renderProjectHistory() {
        const historyList = document.getElementById('historyList');
        
        if (this.projectHistory.length === 0) {
            historyList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-folder-plus"></i>
                    <p>No hay proyectos generados aún</p>
                    <p class="empty-subtitle">Crea tu primer proyecto usando el formulario de arriba</p>
                </div>
            `;
            return;
        }
        
        historyList.innerHTML = this.projectHistory.map(project => `
            <div class="history-item" onclick="mcpGenerator.loadProject('${project.id}')">
                <h4><i class="fas fa-folder"></i> ${project.projectName}</h4>
                <p>${project.prompt}</p>
                <div class="meta">
                    <span class="project-type">
                        <i class="fas fa-tag"></i> ${project.projectType}
                    </span>
                    <span class="created-date">
                        <i class="fas fa-clock"></i> ${new Date(project.createdAt).toLocaleDateString('es-ES')}
                    </span>
                </div>
            </div>
        `).join('');
    }

    loadProject(projectId) {
        const project = this.projectHistory.find(p => p.id === projectId);
        if (project) {
            this.currentProject = project;
            this.showResults(project);
        }
    }

    loadProjectHistory() {
        try {
            const history = localStorage.getItem('mcpProjectHistory');
            return history ? JSON.parse(history) : [];
        } catch {
            return [];
        }
    }

    saveProjectHistory() {
        try {
            localStorage.setItem('mcpProjectHistory', JSON.stringify(this.projectHistory));
        } catch (error) {
            console.warn('No se pudo guardar el historial:', error);
        }
    }

    showHelpModal() {
        document.getElementById('helpModal').style.display = 'flex';
    }

    hideHelpModal() {
        document.getElementById('helpModal').style.display = 'none';
    }

    showAboutModal() {
        // Crear modal de "Acerca de" dinámicamente
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3><i class="fas fa-info-circle"></i> Acerca de MCP Project Generator</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <p>MCP Project Generator es una herramienta que utiliza inteligencia artificial para generar proyectos completos a partir de descripciones en lenguaje natural.</p>
                    
                    <h4>Características:</h4>
                    <ul>
                        <li>Generación automática de estructura de proyectos</li>
                        <li>Soporte para React y Node.js</li>
                        <li>Instalación automática de dependencias</li>
                        <li>Inicialización de repositorio Git</li>
                        <li>Interfaz web moderna y responsive</li>
                    </ul>
                    
                    <h4>Tecnologías:</h4>
                    <ul>
                        <li>Model Context Protocol (MCP)</li>
                        <li>TypeScript</li>
                        <li>Express.js</li>
                        <li>HTML5 & CSS3</li>
                    </ul>
                    
                    <p class="text-center mt-3">
                        <strong>Versión 1.0.0</strong><br>
                        <small class="text-muted">Desarrollado con ❤️ y IA</small>
                    </p>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Cerrar al hacer clic fuera
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        // Agregar estilos si no existen
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: var(--surface);
                    border: 1px solid var(--border);
                    border-radius: var(--radius);
                    padding: 1rem;
                    box-shadow: var(--shadow-lg);
                    z-index: 1001;
                    min-width: 300px;
                    animation: slideInRight 0.3s ease;
                }
                .notification.success { border-left: 4px solid var(--secondary-color); }
                .notification.error { border-left: 4px solid var(--danger-color); }
                .notification.warning { border-left: 4px solid var(--warning-color); }
                .notification.info { border-left: 4px solid var(--primary-color); }
                .notification-content {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: var(--text-primary);
                }
                .notification-close {
                    background: none;
                    border: none;
                    color: var(--text-muted);
                    cursor: pointer;
                    margin-left: auto;
                }
                @keyframes slideInRight {
                    from { transform: translateX(100%); }
                    to { transform: translateX(0); }
                }
            `;
            document.head.appendChild(styles);
        }
        
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    async checkServerStatus() {
        try {
            // En una implementación real, verificarías la conexión con el servidor MCP
            await this.delay(1000);
            console.log('Servidor MCP: Conectado');
        } catch (error) {
            console.warn('Servidor MCP: No disponible');
            this.showNotification('Servidor MCP no disponible. Funcionando en modo demo.', 'warning');
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Inicializar la aplicación cuando el DOM esté listo
let mcpGenerator;
document.addEventListener('DOMContentLoaded', () => {
    mcpGenerator = new MCPProjectGenerator();
});

// Agregar estilos adicionales para las características del proyecto
const additionalStyles = `
    .project-features {
        display: flex;
        gap: 0.5rem;
        margin-top: 1rem;
        flex-wrap: wrap;
    }
    
    .feature-tag {
        background: var(--primary-color);
        color: white;
        padding: 0.25rem 0.5rem;
        border-radius: 4px;
        font-size: 0.8rem;
        display: flex;
        align-items: center;
        gap: 0.25rem;
    }
    
    .project-details h3 {
        color: var(--text-primary);
        margin-bottom: 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .project-details p {
        margin-bottom: 0.5rem;
        color: var(--text-secondary);
    }
    
    .project-details code {
        background: var(--background);
        padding: 0.25rem 0.5rem;
        border-radius: 4px;
        font-family: 'Fira Code', monospace;
        font-size: 0.9rem;
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);
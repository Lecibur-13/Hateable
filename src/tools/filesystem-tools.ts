import fs from 'fs-extra';
import * as path from 'path';

export class FileSystemTools {
  /**
   * Crea un directorio en la ruta especificada
   */
  async createDirectory(dirPath: string): Promise<any> {
    try {
      await fs.ensureDir(dirPath);
      return {
        content: [
          {
            type: 'text',
            text: `Directorio creado exitosamente: ${dirPath}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Error creando directorio ${dirPath}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Crea un archivo con el contenido especificado
   */
  async createFile(filePath: string, content: string): Promise<any> {
    try {
      // Asegurar que el directorio padre existe
      const dir = path.dirname(filePath);
      await fs.ensureDir(dir);
      
      // Escribir el archivo
      await fs.writeFile(filePath, content, 'utf8');
      
      return {
        content: [
          {
            type: 'text',
            text: `Archivo creado exitosamente: ${filePath}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Error creando archivo ${filePath}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Lee el contenido de un archivo
   */
  async readFile(filePath: string): Promise<string> {
    try {
      return await fs.readFile(filePath, 'utf8');
    } catch (error) {
      throw new Error(`Error leyendo archivo ${filePath}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Verifica si un archivo o directorio existe
   */
  async exists(path: string): Promise<boolean> {
    try {
      await fs.access(path);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Crea múltiples archivos de una vez
   */
  async createMultipleFiles(files: Array<{ path: string; content: string }>): Promise<any> {
    try {
      const results = [];
      
      for (const file of files) {
        const dir = path.dirname(file.path);
        await fs.ensureDir(dir);
        await fs.writeFile(file.path, file.content, 'utf8');
        results.push(`✓ ${file.path}`);
      }
      
      return {
        content: [
          {
            type: 'text',
            text: `Archivos creados exitosamente:\n${results.join('\n')}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Error creando archivos múltiples: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Crea una estructura de directorios completa
   */
  async createDirectoryStructure(basePath: string, structure: any): Promise<any> {
    try {
      const createdPaths = [];
      
      const createRecursive = async (currentPath: string, obj: any) => {
        for (const [key, value] of Object.entries(obj)) {
          const fullPath = path.join(currentPath, key);
          
          if (typeof value === 'object' && value !== null) {
            // Es un directorio
            await fs.ensureDir(fullPath);
            createdPaths.push(`📁 ${fullPath}`);
            await createRecursive(fullPath, value);
          } else {
            // Es un archivo
            await fs.ensureDir(path.dirname(fullPath));
            await fs.writeFile(fullPath, value || '', 'utf8');
            createdPaths.push(`📄 ${fullPath}`);
          }
        }
      };
      
      await createRecursive(basePath, structure);
      
      return {
        content: [
          {
            type: 'text',
            text: `Estructura de directorios creada exitosamente:\n${createdPaths.join('\n')}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Error creando estructura de directorios: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Copia un archivo o directorio
   */
  async copy(src: string, dest: string): Promise<any> {
    try {
      await fs.copy(src, dest);
      return {
        content: [
          {
            type: 'text',
            text: `Copiado exitosamente de ${src} a ${dest}`
          }
        ]
      };
    } catch (error) {
      throw new Error(`Error copiando de ${src} a ${dest}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Lista el contenido de un directorio
   */
  async listDirectory(dirPath: string): Promise<string[]> {
    try {
      return await fs.readdir(dirPath);
    } catch (error) {
      throw new Error(`Error listando directorio ${dirPath}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
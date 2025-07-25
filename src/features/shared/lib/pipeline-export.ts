// Pipeline configuration export/import system

import { PipelineId } from '../types';

// Configuration export/import interfaces
export interface PipelineConfiguration {
  pipelineId: string;
  name: string;
  description: string;
  userPreferences: Record<string, any>;
  recentInputs: any[];
  customSettings: Record<string, any>;
  version: string;
}

export interface ExportedPipelineData {
  configurations: PipelineConfiguration[];
  favorites: PipelineId[];
  recentPipelines: PipelineId[];
  analytics: any;
  exportedAt: string;
  exportedBy?: string;
  version: string;
}

export interface ShareableUrlData {
  pipelineId: string;
  input?: any;
  config?: any;
  preset?: string;
}

// Pipeline metadata for export
const PIPELINE_METADATA: Record<string, { name: string; description: string }> = {
  'agent-sandbox': {
    name: 'AI Agent Sandbox',
    description: 'Interactive AI agent for conversations and task completion'
  },
  'document-processing': {
    name: 'Document Processor',
    description: 'Upload, analyze, and extract insights from documents'
  },
  'pdf-processing': {
    name: 'PDF Processor',
    description: 'Advanced PDF analysis with AI-powered question answering'
  },
  'prompt-processing': {
    name: 'Prompt Engineer',
    description: 'Design, test, and optimize AI prompts with built-in evaluation'
  },
  'web-scraping': {
    name: 'Web Scraper',
    description: 'Extract and analyze content from websites using advanced scraping'
  },
  'ai-tools': {
    name: 'AI Tool Suite',
    description: 'Collection of AI SDK tools for text generation and object creation'
  },
  'profile-enrichment': {
    name: 'Profile Enricher',
    description: 'Enhance user profiles with AI-generated insights and recommendations'
  },
};

// Storage keys for different data types
const STORAGE_KEYS = {
  PREFERENCES: 'pipeline_preferences',
  RECENT_INPUTS: 'recent_inputs',
  FAVORITES: 'favorite_pipelines',
  RECENT_PIPELINES: 'recent_pipelines',
  CUSTOM_SETTINGS: 'custom_settings',
  ANALYTICS: 'pipeline_analytics',
} as const;

// Utility functions for localStorage operations
class StorageManager {
  static get<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.warn(`Failed to read from localStorage key: ${key}`, error);
      return defaultValue;
    }
  }

  static set<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn(`Failed to write to localStorage key: ${key}`, error);
      return false;
    }
  }

  static remove(key: string): boolean {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.warn(`Failed to remove localStorage key: ${key}`, error);
      return false;
    }
  }
}

// Main export/import manager
export class PipelineExportManager {
  // Export single pipeline configuration
  static exportPipelineConfig(pipelineId: string): PipelineConfiguration | null {
    const metadata = PIPELINE_METADATA[pipelineId];
    if (!metadata) {
      console.warn(`Unknown pipeline ID: ${pipelineId}`);
      return null;
    }

    const preferences = StorageManager.get(`${STORAGE_KEYS.PREFERENCES}_${pipelineId}`, {});
    const recentInputs = StorageManager.get(`${STORAGE_KEYS.RECENT_INPUTS}_${pipelineId}`, []);
    const customSettings = StorageManager.get(`${STORAGE_KEYS.CUSTOM_SETTINGS}_${pipelineId}`, {});

    return {
      pipelineId,
      name: metadata.name,
      description: metadata.description,
      userPreferences: preferences,
      recentInputs: recentInputs.slice(0, 10), // Limit to last 10 inputs
      customSettings,
      version: '1.0',
    };
  }

  // Export all pipeline data
  static exportAllData(options?: { includeAnalytics?: boolean }): ExportedPipelineData {
    const { includeAnalytics = true } = options || {};

    // Get all pipeline configurations
    const configurations: PipelineConfiguration[] = [];
    Object.keys(PIPELINE_METADATA).forEach(pipelineId => {
      const config = this.exportPipelineConfig(pipelineId);
      if (config) {
        configurations.push(config);
      }
    });

    // Get user data
    const favorites = StorageManager.get<PipelineId[]>(STORAGE_KEYS.FAVORITES, []);
    const recentPipelines = StorageManager.get<PipelineId[]>(STORAGE_KEYS.RECENT_PIPELINES, []);
    const analytics = includeAnalytics 
      ? StorageManager.get(STORAGE_KEYS.ANALYTICS, [])
      : null;

    return {
      configurations,
      favorites,
      recentPipelines,
      analytics,
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
  }

  // Import pipeline configuration
  static importPipelineConfig(config: PipelineConfiguration): boolean {
    try {
      const { pipelineId, userPreferences, recentInputs, customSettings } = config;

      // Validate pipeline exists
      if (!PIPELINE_METADATA[pipelineId]) {
        console.warn(`Cannot import unknown pipeline: ${pipelineId}`);
        return false;
      }

      // Import data with merge strategy
      const existingPreferences = StorageManager.get(`${STORAGE_KEYS.PREFERENCES}_${pipelineId}`, {});
      const existingInputs = StorageManager.get(`${STORAGE_KEYS.RECENT_INPUTS}_${pipelineId}`, []);
      const existingSettings = StorageManager.get(`${STORAGE_KEYS.CUSTOM_SETTINGS}_${pipelineId}`, {});

      // Merge preferences and settings
      const mergedPreferences = { ...existingPreferences, ...userPreferences };
      const mergedSettings = { ...existingSettings, ...customSettings };

      // Merge recent inputs (keep unique, limit to 20)
      const mergedInputs = [...recentInputs, ...existingInputs]
        .filter((input, index, arr) => 
          arr.findIndex(i => JSON.stringify(i) === JSON.stringify(input)) === index
        )
        .slice(0, 20);

      // Save merged data
      StorageManager.set(`${STORAGE_KEYS.PREFERENCES}_${pipelineId}`, mergedPreferences);
      StorageManager.set(`${STORAGE_KEYS.RECENT_INPUTS}_${pipelineId}`, mergedInputs);
      StorageManager.set(`${STORAGE_KEYS.CUSTOM_SETTINGS}_${pipelineId}`, mergedSettings);

      return true;
    } catch (error) {
      console.error('Failed to import pipeline configuration:', error);
      return false;
    }
  }

  // Import all data
  static importAllData(data: ExportedPipelineData, options?: { 
    mergeFavorites?: boolean;
    mergeAnalytics?: boolean;
    overwrite?: boolean;
  }): { success: boolean; imported: number; errors: string[] } {
    const { mergeFavorites = true, mergeAnalytics = false, overwrite = false } = options || {};
    const errors: string[] = [];
    let imported = 0;

    try {
      // Import pipeline configurations
      data.configurations?.forEach(config => {
        if (this.importPipelineConfig(config)) {
          imported++;
        } else {
          errors.push(`Failed to import ${config.name} (${config.pipelineId})`);
        }
      });

      // Import favorites
      if (data.favorites && data.favorites.length > 0) {
        if (mergeFavorites && !overwrite) {
          const existingFavorites = StorageManager.get<PipelineId[]>(STORAGE_KEYS.FAVORITES, []);
          const mergedFavorites = [...new Set([...existingFavorites, ...data.favorites])];
          StorageManager.set(STORAGE_KEYS.FAVORITES, mergedFavorites);
        } else {
          StorageManager.set(STORAGE_KEYS.FAVORITES, data.favorites);
        }
      }

      // Import recent pipelines
      if (data.recentPipelines && data.recentPipelines.length > 0) {
        if (!overwrite) {
          const existingRecent = StorageManager.get<PipelineId[]>(STORAGE_KEYS.RECENT_PIPELINES, []);
          const mergedRecent = [...data.recentPipelines, ...existingRecent]
            .filter((id, index, arr) => arr.indexOf(id) === index)
            .slice(0, 10);
          StorageManager.set(STORAGE_KEYS.RECENT_PIPELINES, mergedRecent);
        } else {
          StorageManager.set(STORAGE_KEYS.RECENT_PIPELINES, data.recentPipelines);
        }
      }

      // Import analytics (optional and careful)
      if (data.analytics && mergeAnalytics) {
        if (overwrite) {
          StorageManager.set(STORAGE_KEYS.ANALYTICS, data.analytics);
        } else {
          const existingAnalytics = StorageManager.get(STORAGE_KEYS.ANALYTICS, []);
          const mergedAnalytics = [...data.analytics, ...existingAnalytics];
          StorageManager.set(STORAGE_KEYS.ANALYTICS, mergedAnalytics);
        }
      }

      return {
        success: errors.length === 0,
        imported,
        errors,
      };
    } catch (error) {
      return {
        success: false,
        imported,
        errors: [...errors, `Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`],
      };
    }
  }

  // Generate downloadable export file
  static downloadExport(data: ExportedPipelineData, filename?: string): void {
    const defaultFilename = `pipeline-export-${new Date().toISOString().split('T')[0]}.json`;
    const finalFilename = filename || defaultFilename;

    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = finalFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Create shareable URL
  static createShareableUrl(data: ShareableUrlData): string {
    try {
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const params = new URLSearchParams();

      params.set('pipeline', data.pipelineId);

      if (data.input) {
        // Compress and encode input data
        const compressed = btoa(JSON.stringify(data.input));
        params.set('input', compressed);
      }

      if (data.config) {
        const compressed = btoa(JSON.stringify(data.config));
        params.set('config', compressed);
      }

      if (data.preset) {
        params.set('preset', data.preset);
      }

      return `${baseUrl}?${params.toString()}`;
    } catch (error) {
      console.error('Failed to create shareable URL:', error);
      return '';
    }
  }

  // Parse shareable URL parameters
  static parseShareableUrl(url?: string): ShareableUrlData | null {
    try {
      const urlToParse = url || (typeof window !== 'undefined' ? window.location.href : '');
      const urlObj = new URL(urlToParse);
      const params = urlObj.searchParams;

      const pipelineId = params.get('pipeline');
      if (!pipelineId) {
        return null;
      }

      const result: ShareableUrlData = { pipelineId };

      const inputParam = params.get('input');
      if (inputParam) {
        try {
          result.input = JSON.parse(atob(inputParam));
        } catch (error) {
          console.warn('Failed to parse input parameter:', error);
        }
      }

      const configParam = params.get('config');
      if (configParam) {
        try {
          result.config = JSON.parse(atob(configParam));
        } catch (error) {
          console.warn('Failed to parse config parameter:', error);
        }
      }

      const preset = params.get('preset');
      if (preset) {
        result.preset = preset;
      }

      return result;
    } catch (error) {
      console.error('Failed to parse shareable URL:', error);
      return null;
    }
  }

  // Validate exported data format
  static validateExportData(data: any): data is ExportedPipelineData {
    if (!data || typeof data !== 'object') {
      return false;
    }

    // Check required fields
    const requiredFields = ['configurations', 'exportedAt', 'version'];
    for (const field of requiredFields) {
      if (!(field in data)) {
        return false;
      }
    }

    // Validate configurations array
    if (!Array.isArray(data.configurations)) {
      return false;
    }

    // Validate each configuration
    for (const config of data.configurations) {
      if (!config.pipelineId || !config.name || !config.version) {
        return false;
      }
    }

    return true;
  }

  // Clear all exported data types
  static clearAllData(): boolean {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        StorageManager.remove(key);
        
        // Also remove pipeline-specific keys
        Object.keys(PIPELINE_METADATA).forEach(pipelineId => {
          StorageManager.remove(`${key}_${pipelineId}`);
        });
      });
      return true;
    } catch (error) {
      console.error('Failed to clear all data:', error);
      return false;
    }
  }
}

// Convenience functions for common operations
export function exportSinglePipeline(pipelineId: string): void {
  const config = PipelineExportManager.exportPipelineConfig(pipelineId);
  if (config) {
    const data: ExportedPipelineData = {
      configurations: [config],
      favorites: [],
      recentPipelines: [],
      analytics: null,
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
    PipelineExportManager.downloadExport(data, `${pipelineId}-config.json`);
  }
}

export function exportAllPipelines(): void {
  const data = PipelineExportManager.exportAllData();
  PipelineExportManager.downloadExport(data);
}

export function createQuickShareUrl(pipelineId: string, input?: any): string {
  return PipelineExportManager.createShareableUrl({ pipelineId, input });
}

// React hook for import/export operations
export function useImportExport() {
  const importFromFile = (file: File): Promise<{ success: boolean; imported: number; errors: string[] }> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          const data = JSON.parse(content);
          
          if (!PipelineExportManager.validateExportData(data)) {
            resolve({
              success: false,
              imported: 0,
              errors: ['Invalid export file format'],
            });
            return;
          }

          const result = PipelineExportManager.importAllData(data);
          resolve(result);
        } catch (error) {
          resolve({
            success: false,
            imported: 0,
            errors: [`Failed to parse file: ${error instanceof Error ? error.message : 'Unknown error'}`],
          });
        }
      };
      reader.readAsText(file);
    });
  };

  const exportToFile = (includeAnalytics: boolean = true) => {
    const data = PipelineExportManager.exportAllData({ includeAnalytics });
    PipelineExportManager.downloadExport(data);
  };

  const clearAllData = () => {
    return PipelineExportManager.clearAllData();
  };

  return {
    importFromFile,
    exportToFile,
    clearAllData,
    createShareableUrl: PipelineExportManager.createShareableUrl,
    parseShareableUrl: PipelineExportManager.parseShareableUrl,
  };
}
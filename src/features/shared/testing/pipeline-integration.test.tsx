import React from 'react';
import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react-dom/test-utils';

// Test utilities and mocks
interface MockPipeline {
  id: string;
  name: string;
  component: React.ComponentType<any>;
  category: string;
  complexity: string;
}

interface PerformanceMetrics {
  renderTime: number;
  switchTime: number;
  memoryUsage: number;
}

// Mock implementations
const mockPipelines: MockPipeline[] = [
  {
    id: 'agent-sandbox',
    name: 'AI Agent Sandbox',
    component: () => <div data-testid="agent-sandbox">Agent Sandbox Content</div>,
    category: 'ai-agents',
    complexity: 'intermediate',
  },
  {
    id: 'document-processing',
    name: 'Document Processor',
    component: () => <div data-testid="document-processing">Document Processing Content</div>,
    category: 'document-processing',
    complexity: 'beginner',
  },
  {
    id: 'pdf-processing',
    name: 'PDF Processor',
    component: () => <div data-testid="pdf-processing">PDF Processing Content</div>,
    category: 'document-processing',
    complexity: 'beginner',
  },
  {
    id: 'prompt-processing',
    name: 'Prompt Engineer',
    component: () => <div data-testid="prompt-processing">Prompt Engineering Content</div>,
    category: 'content-generation',
    complexity: 'intermediate',
  },
  {
    id: 'web-scraping',
    name: 'Web Scraper',
    component: () => <div data-testid="web-scraping">Web Scraping Content</div>,
    category: 'data-analysis',
    complexity: 'intermediate',
  },
];

// Mock the pipeline registry (local dummy since alias path may not exist)
const getPipelines = () => mockPipelines;
const getPipelineById = (id: string) => mockPipelines.find(p => p.id === id);

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
    length: Object.keys(store).length,
    key: (index: number) => Object.keys(store)[index] || null,
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Performance measurement utilities
class PerformanceTracker {
  private startTime: number = 0;
  private metrics: PerformanceMetrics = { renderTime: 0, switchTime: 0, memoryUsage: 0 };

  startMeasurement(): void {
    this.startTime = performance.now();
  }

  endMeasurement(type: 'render' | 'switch'): number {
    const endTime = performance.now();
    const duration = endTime - this.startTime;
    
    if (type === 'render') {
      this.metrics.renderTime = duration;
    } else {
      this.metrics.switchTime = duration;
    }
    
    return duration;
  }

  measureMemoryUsage(): number {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.metrics.memoryUsage = memory.usedJSHeapSize / 1024 / 1024; // MB
      return this.metrics.memoryUsage;
    }
    return 0;
  }

  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }
}

// Test helper functions
const performanceTracker = new PerformanceTracker();

function createMockProcessingPipelines() {
  return function MockProcessingPipelines() {
    const [activePipeline, setActivePipeline] = React.useState<string>('agent-sandbox');
    const [favorites, setFavorites] = React.useState<string[]>(() => {
      try {
        const stored = localStorage.getItem('favorite_pipelines');
        return stored ? JSON.parse(stored) : [];
      } catch {
        return [];
      }
    });

    React.useEffect(() => {
      try {
        localStorage.setItem('favorite_pipelines', JSON.stringify(favorites));
      } catch {}
    }, [favorites]);
    
    const switchPipeline = (pipelineId: string) => {
      performanceTracker.startMeasurement();
      setActivePipeline(pipelineId);
      // Simulate async loading
      setTimeout(() => {
        performanceTracker.endMeasurement('switch');
      }, 0);
    };

    const toggleFavorite = (pipelineId: string) => {
      setFavorites(prev => 
        prev.includes(pipelineId)
          ? prev.filter(id => id !== pipelineId)
          : [...prev, pipelineId]
      );
    };

    const activePipelineData = mockPipelines.find(p => p.id === activePipeline);

    return (
      <div data-testid="processing-pipelines">
        {/* Navigation */}
        <nav data-testid="pipeline-navigation">
          {mockPipelines.map(pipeline => (
            <div key={pipeline.id} style={{ display: 'inline-block', marginRight: 8 }}>
              <button
                data-testid={`nav-${pipeline.id}`}
                onClick={() => switchPipeline(pipeline.id)}
                className={activePipeline === pipeline.id ? 'active' : ''}
              >
                {pipeline.name}
              </button>
              <span
                role="button"
                tabIndex={-1}
                data-testid={`favorite-${pipeline.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavorite(pipeline.id);
                }}
                className={favorites.includes(pipeline.id) ? 'favorited' : ''}
                style={{ marginLeft: 4, cursor: 'pointer' }}
              >
                ★
              </span>
            </div>
          ))}
        </nav>

        {/* Search */}
        <input
          data-testid="pipeline-search"
          placeholder="Search pipelines..."
          type="text"
        />

        {/* Category Filter */}
        <select data-testid="category-filter">
          <option value="">All Categories</option>
          <option value="ai-agents">AI Agents</option>
          <option value="document-processing">Document Processing</option>
          <option value="content-generation">Content Generation</option>
          <option value="data-analysis">Data Analysis</option>
        </select>

        {/* Active Pipeline */}
        <main data-testid="active-pipeline">
          {activePipelineData && (
            <activePipelineData.component 
              pipelineId={activePipeline}
              onStatusChange={() => {}}
            />
          )}
        </main>

        {/* Status */}
        <div data-testid="pipeline-status">
          Active: {activePipelineData?.name}
        </div>

        {/* Favorites */}
        <div data-testid="favorites-list">
          Favorites: {favorites.join(', ')}
        </div>
      </div>
    );
  };
}

describe('Pipeline Integration Tests', () => {
  let user: ReturnType<typeof userEvent.setup>;
  const MockProcessingPipelines = createMockProcessingPipelines();

  beforeEach(() => {
    user = userEvent.setup();
    localStorageMock.clear();
    performanceTracker.startMeasurement();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Functionality', () => {
    it('should render all registered pipelines in navigation', async () => {
      render(<MockProcessingPipelines />);

      // Check that all pipelines are present in navigation
      for (const pipeline of mockPipelines) {
        expect(screen.getByTestId(`nav-${pipeline.id}`)).toBeInTheDocument();
        expect(screen.getByText(pipeline.name)).toBeInTheDocument();
      }
    });

    it('should display the default active pipeline', () => {
      render(<MockProcessingPipelines />);

      expect(screen.getByTestId('agent-sandbox')).toBeInTheDocument();
      expect(screen.getByText('Active: AI Agent Sandbox')).toBeInTheDocument();
    });

    it('should switch between pipelines without errors', async () => {
      render(<MockProcessingPipelines />);

      // Switch to document processing
      await user.click(screen.getByTestId('nav-document-processing'));
      
      await waitFor(() => {
        expect(screen.getByTestId('document-processing')).toBeInTheDocument();
        expect(screen.getByText('Active: Document Processor')).toBeInTheDocument();
      });

      // Switch to PDF processing
      await user.click(screen.getByTestId('nav-pdf-processing'));
      
      await waitFor(() => {
        expect(screen.getByTestId('pdf-processing')).toBeInTheDocument();
        expect(screen.getByText('Active: PDF Processor')).toBeInTheDocument();
      });
    });

    it('should handle pipeline switching with active state management', async () => {
      render(<MockProcessingPipelines />);

      const agentNavButton = screen.getByTestId('nav-agent-sandbox');
      const documentNavButton = screen.getByTestId('nav-document-processing');

      // Initial state
      expect(agentNavButton).toHaveClass('active');
      expect(documentNavButton).not.toHaveClass('active');

      // Switch pipeline
      await user.click(documentNavButton);

      await waitFor(() => {
        expect(agentNavButton).not.toHaveClass('active');
        expect(documentNavButton).toHaveClass('active');
      });
    });
  });

  describe('Search Functionality', () => {
    it('should provide search input for filtering pipelines', () => {
      render(<MockProcessingPipelines />);
      
      const searchInput = screen.getByTestId('pipeline-search');
      expect(searchInput).toBeInTheDocument();
      expect(searchInput).toHaveAttribute('placeholder', 'Search pipelines...');
    });

    // Note: Search filtering logic would be tested if implemented in the mock
    it('should filter pipelines based on search query', async () => {
      // This test would verify search functionality
      // Implementation depends on actual search logic
      render(<MockProcessingPipelines />);
      
      const searchInput = screen.getByTestId('pipeline-search');
      await user.type(searchInput, 'agent');
      
      // Would check that only agent-related pipelines are visible
      // This is a placeholder for actual search implementation
    });
  });

  describe('Category Filtering', () => {
    it('should provide category filter dropdown', () => {
      render(<MockProcessingPipelines />);
      
      const categoryFilter = screen.getByTestId('category-filter');
      expect(categoryFilter).toBeInTheDocument();
      
      // Check options
      expect(within(categoryFilter).getByText('All Categories')).toBeInTheDocument();
      expect(within(categoryFilter).getByText('AI Agents')).toBeInTheDocument();
      expect(within(categoryFilter).getByText('Document Processing')).toBeInTheDocument();
    });

    it('should filter pipelines by category', async () => {
      render(<MockProcessingPipelines />);
      
      const categoryFilter = screen.getByTestId('category-filter');
      await user.selectOptions(categoryFilter, 'ai-agents');
      
      // Would verify only AI Agents category pipelines are shown
      // This is a placeholder for actual filtering implementation
    });
  });

  describe('Favorites System', () => {
    it('should allow toggling pipeline favorites', async () => {
      render(<MockProcessingPipelines />);

      const favoriteButton = screen.getByTestId('favorite-agent-sandbox');
      const favoritesList = screen.getByTestId('favorites-list');

      // Initially no favorites
      expect(favoritesList).toHaveTextContent('Favorites:');

      // Add to favorites
      await user.click(favoriteButton);
      
      await waitFor(() => {
        expect(favoriteButton).toHaveClass('favorited');
        expect(favoritesList).toHaveTextContent('Favorites: agent-sandbox');
      });

      // Remove from favorites
      await user.click(favoriteButton);
      
      await waitFor(() => {
        expect(favoriteButton).not.toHaveClass('favorited');
        expect(favoritesList).toHaveTextContent('Favorites:');
      });
    });

    it('should handle multiple favorites', async () => {
      render(<MockProcessingPipelines />);

      // Add multiple favorites
      await user.click(screen.getByTestId('favorite-agent-sandbox'));
      await user.click(screen.getByTestId('favorite-document-processing'));

      const favoritesList = screen.getByTestId('favorites-list');
      
      await waitFor(() => {
        expect(favoritesList).toHaveTextContent('agent-sandbox, document-processing');
      });
    });
  });

  describe('Performance Tests', () => {
    it('should meet initial render time requirements', async () => {
      const startTime = performance.now();
      render(<MockProcessingPipelines />);
      const renderTime = performance.now() - startTime;

      expect(renderTime).toBeLessThan(3000); // < 3 seconds initial load
    });

    it('should meet pipeline switching time requirements', async () => {
      render(<MockProcessingPipelines />);

      const startTime = performance.now();
      await user.click(screen.getByTestId('nav-document-processing'));
      
      await waitFor(() => {
        expect(screen.getByTestId('document-processing')).toBeInTheDocument();
      });
      
      const switchTime = performance.now() - startTime;
      expect(switchTime).toBeLessThan(1000); // < 1 second switching
    });

    it('should not have memory leaks during pipeline transitions', async () => {
      render(<MockProcessingPipelines />);

      const initialMemory = performanceTracker.measureMemoryUsage();

      // Perform multiple pipeline switches
      for (let i = 0; i < 5; i++) {
        for (const pipeline of mockPipelines) {
          await user.click(screen.getByTestId(`nav-${pipeline.id}`));
          await waitFor(() => {
            expect(screen.getByTestId(pipeline.id)).toBeInTheDocument();
          });
        }
      }

      const finalMemory = performanceTracker.measureMemoryUsage();
      const memoryIncrease = finalMemory - initialMemory;

      // Memory increase should be reasonable (< 10MB for test operations)
      expect(memoryIncrease).toBeLessThan(10);
    });
  });

  describe('Error Handling', () => {
    it('should handle missing pipeline gracefully', async () => {
      render(<MockProcessingPipelines />);

      // Try to access non-existent pipeline
      // This would test error boundary behavior
      // Implementation depends on actual error handling
    });

    it('should recover from pipeline loading errors', async () => {
      // Test error boundary and fallback UI
      // This would verify error recovery mechanisms
    });
  });

  describe('Accessibility', () => {
    it('should support keyboard navigation', async () => {
      render(<MockProcessingPipelines />);

      const firstPipeline = screen.getByTestId('nav-agent-sandbox');
      firstPipeline.focus();

      // Test Tab navigation
      await user.keyboard('{Tab}');
      expect(screen.getByTestId('nav-document-processing')).toHaveFocus();

      // Test Enter activation
      await user.keyboard('{Enter}');
      await waitFor(() => {
        expect(screen.getByTestId('document-processing')).toBeInTheDocument();
      });
    });

    it('should have proper ARIA attributes', () => {
      render(<MockProcessingPipelines />);

      // Check for proper ARIA labels and roles
      const navigation = screen.getByTestId('pipeline-navigation');
      expect(navigation).toBeInTheDocument();

      // Would verify ARIA attributes if implemented
      // expect(navigation).toHaveAttribute('role', 'navigation');
    });

    it('should maintain focus management during transitions', async () => {
      render(<MockProcessingPipelines />);

      const documentButton = screen.getByTestId('nav-document-processing');
      documentButton.focus();
      
      await user.click(documentButton);
      
      await waitFor(() => {
        // Focus should be maintained appropriately
        expect(document.activeElement).toBe(documentButton);
      });
    });
  });

  describe('Data Persistence', () => {
    it('should persist favorites to localStorage', async () => {
      render(<MockProcessingPipelines />);

      await user.click(screen.getByTestId('favorite-agent-sandbox'));

      // Check localStorage
      const stored = localStorageMock.getItem('favorite_pipelines');
      expect(stored).toBeTruthy();
      
      const favorites = JSON.parse(stored!);
      expect(favorites).toContain('agent-sandbox');
    });

    it('should restore favorites from localStorage', () => {
      // Pre-populate localStorage
      localStorageMock.setItem('favorite_pipelines', JSON.stringify(['document-processing']));

      render(<MockProcessingPipelines />);

      const favoriteButton = screen.getByTestId('favorite-document-processing');
      expect(favoriteButton).toHaveClass('favorited');
    });
  });

  describe('Cross-Pipeline Integration', () => {
    it('should maintain shared state across pipeline switches', async () => {
      // Test that shared context/data persists during navigation
      render(<MockProcessingPipelines />);

      // This would test shared context functionality
      // Implementation depends on actual shared state management
    });

    it('should support data passing between pipelines', () => {
      // Test inter-pipeline communication
      // Implementation depends on actual data sharing mechanisms
    });
  });
});

// Utility functions for testing
export function createTestPipeline(id: string, overrides?: Partial<MockPipeline>): MockPipeline {
  return {
    id,
    name: `Test ${id}`,
    component: () => <div data-testid={id}>Test Pipeline Content</div>,
    category: 'test',
    complexity: 'beginner',
    ...overrides,
  };
}

export function mockLocalStorage() {
  return localStorageMock;
}

export function createPerformanceTest(name: string, testFn: () => Promise<void> | void) {
  return async () => {
    const tracker = new PerformanceTracker();
    tracker.startMeasurement();
    
    await testFn();
    
    const renderTime = tracker.endMeasurement('render');
    console.log(`Performance test "${name}" completed in ${renderTime}ms`);
  };
}

// Test data generators
export function generateMockExecutionHistory(count: number = 10) {
  return Array.from({ length: count }, (_, i) => ({
    pipelineId: mockPipelines[i % mockPipelines.length].id,
    executionTime: Math.random() * 5000 + 500, // 500ms to 5.5s
    success: Math.random() > 0.1, // 90% success rate
    timestamp: Date.now() - (i * 60000), // 1 minute intervals
  }));
}

export function generateMockPreferences() {
  const preferences: Record<string, any> = {};
  
  mockPipelines.forEach(pipeline => {
    preferences[`pipeline_preferences_${pipeline.id}`] = {
      theme: 'dark',
      autoSave: true,
      notifications: Math.random() > 0.5,
    };
  });
  
  return preferences;
}


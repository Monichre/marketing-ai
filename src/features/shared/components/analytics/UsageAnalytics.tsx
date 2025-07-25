"use client";

import { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

// Analytics data interfaces
export interface PipelineExecutionStats {
  pipelineId: string;
  executionTime: number;
  success: boolean;
  timestamp: number;
  userId?: string;
  inputSize?: number;
  outputSize?: number;
}

export interface UsageStats {
  totalExecutions: number;
  avgExecutionTime: number;
  mostUsedPipelines: Array<{ pipelineId: string; name: string; count: number; avgTime: number }>;
  successRate: number;
  errorPatterns: Array<{ type: string; count: number }>;
  dailyUsage: Array<{ date: string; executions: number; avgTime: number }>;
  categoryUsage: Array<{ category: string; count: number; percentage: number }>;
  timeOfDayUsage: Array<{ hour: number; count: number }>;
}

// Color palette for charts
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658'];

// Local storage analytics manager
class AnalyticsManager {
  private static readonly STORAGE_KEY = 'pipeline_analytics';
  private static readonly MAX_ENTRIES = 1000; // Limit stored entries

  static addExecution(stats: PipelineExecutionStats): void {
    try {
      const existing = this.getExecutions();
      const updated = [stats, ...existing].slice(0, this.MAX_ENTRIES);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to store analytics data:', error);
    }
  }

  static getExecutions(): PipelineExecutionStats[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.warn('Failed to load analytics data:', error);
      return [];
    }
  }

  static clearAnalytics(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.warn('Failed to clear analytics data:', error);
    }
  }

  static exportAnalytics(): string {
    const data = {
      executions: this.getExecutions(),
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };
    return JSON.stringify(data, null, 2);
  }

  static importAnalytics(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      if (data.executions && Array.isArray(data.executions)) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data.executions));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to import analytics data:', error);
      return false;
    }
  }
}

// Pipeline metadata for enriching analytics
const PIPELINE_METADATA: Record<string, { name: string; category: string }> = {
  'agent-sandbox': { name: 'AI Agent Sandbox', category: 'ai-agents' },
  'document-processing': { name: 'Document Processor', category: 'document-processing' },
  'pdf-processing': { name: 'PDF Processor', category: 'document-processing' },
  'prompt-processing': { name: 'Prompt Engineer', category: 'content-generation' },
  'web-scraping': { name: 'Web Scraper', category: 'data-analysis' },
  'ai-tools': { name: 'AI Tool Suite', category: 'ai-agents' },
  'profile-enrichment': { name: 'Profile Enricher', category: 'automation' },
};

// Hook for analytics data processing
function useAnalytics(): UsageStats {
  const [executions, setExecutions] = useState<PipelineExecutionStats[]>([]);

  useEffect(() => {
    setExecutions(AnalyticsManager.getExecutions());
  }, []);

  return useMemo(() => {
    if (executions.length === 0) {
      return {
        totalExecutions: 0,
        avgExecutionTime: 0,
        mostUsedPipelines: [],
        successRate: 0,
        errorPatterns: [],
        dailyUsage: [],
        categoryUsage: [],
        timeOfDayUsage: [],
      };
    }

    const totalExecutions = executions.length;
    const successfulExecutions = executions.filter(e => e.success);
    const successRate = (successfulExecutions.length / totalExecutions) * 100;
    const avgExecutionTime = executions.reduce((sum, e) => sum + e.executionTime, 0) / totalExecutions;

    // Most used pipelines
    const pipelineUsage = executions.reduce((acc, exec) => {
      const key = exec.pipelineId;
      if (!acc[key]) {
        acc[key] = { count: 0, totalTime: 0 };
      }
      acc[key].count++;
      acc[key].totalTime += exec.executionTime;
      return acc;
    }, {} as Record<string, { count: number; totalTime: number }>);

    const mostUsedPipelines = Object.entries(pipelineUsage)
      .map(([pipelineId, stats]) => ({
        pipelineId,
        name: PIPELINE_METADATA[pipelineId]?.name || pipelineId,
        count: stats.count,
        avgTime: stats.totalTime / stats.count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Daily usage (last 30 days)
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
    const recentExecutions = executions.filter(e => e.timestamp > thirtyDaysAgo);
    const dailyUsage = recentExecutions.reduce((acc, exec) => {
      const date = new Date(exec.timestamp).toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { executions: 0, totalTime: 0 };
      }
      acc[date].executions++;
      acc[date].totalTime += exec.executionTime;
      return acc;
    }, {} as Record<string, { executions: number; totalTime: number }>);

    const dailyUsageArray = Object.entries(dailyUsage)
      .map(([date, stats]) => ({
        date,
        executions: stats.executions,
        avgTime: stats.totalTime / stats.executions,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Category usage
    const categoryUsage = executions.reduce((acc, exec) => {
      const category = PIPELINE_METADATA[exec.pipelineId]?.category || 'unknown';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const categoryUsageArray = Object.entries(categoryUsage)
      .map(([category, count]) => ({
        category: category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()),
        count,
        percentage: (count / totalExecutions) * 100,
      }))
      .sort((a, b) => b.count - a.count);

    // Time of day usage
    const timeOfDayUsage = executions.reduce((acc, exec) => {
      const hour = new Date(exec.timestamp).getHours();
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    const timeOfDayUsageArray = Array.from({ length: 24 }, (_, hour) => ({
      hour,
      count: timeOfDayUsage[hour] || 0,
    }));

    // Error patterns (simplified)
    const failedExecutions = executions.filter(e => !e.success);
    const errorPatterns = [
      { type: 'Execution Failures', count: failedExecutions.length },
      { type: 'Timeout Errors', count: failedExecutions.filter(e => e.executionTime > 30000).length },
      { type: 'Quick Failures', count: failedExecutions.filter(e => e.executionTime < 1000).length },
    ].filter(pattern => pattern.count > 0);

    return {
      totalExecutions,
      avgExecutionTime,
      mostUsedPipelines,
      successRate,
      errorPatterns,
      dailyUsage: dailyUsageArray,
      categoryUsage: categoryUsageArray,
      timeOfDayUsage: timeOfDayUsageArray,
    };
  }, [executions]);
}

// Main analytics dashboard component
export function UsageAnalytics() {
  const stats = useAnalytics();
  const [selectedTab, setSelectedTab] = useState<'overview' | 'usage' | 'performance' | 'export'>('overview');

  const formatTime = (ms: number) => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleExport = () => {
    const data = AnalyticsManager.exportAnalytics();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pipeline-analytics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (AnalyticsManager.importAnalytics(content)) {
          window.location.reload(); // Refresh to show imported data
        } else {
          alert('Failed to import analytics data. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all analytics data? This cannot be undone.')) {
      AnalyticsManager.clearAnalytics();
      window.location.reload();
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pipeline Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400">Usage insights and performance metrics</p>
        </div>
        
        {/* Tab Navigation */}
        <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'usage', label: 'Usage' },
            { key: 'performance', label: 'Performance' },
            { key: 'export', label: 'Export' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSelectedTab(tab.key as any)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                selectedTab === tab.key
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Tab */}
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalExecutions}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Executions</div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{formatTime(stats.avgExecutionTime)}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Avg Execution Time</div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="text-2xl font-bold text-green-600">{stats.successRate.toFixed(1)}%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Success Rate</div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.mostUsedPipelines.length}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Active Pipelines</div>
            </div>
          </div>

          {/* Most Used Pipelines */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Most Used Pipelines</h3>
            <div className="space-y-3">
              {stats.mostUsedPipelines.slice(0, 5).map((pipeline, index) => (
                <div key={pipeline.pipelineId} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">{pipeline.name}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {pipeline.count} executions • Avg {formatTime(pipeline.avgTime)}
                      </div>
                    </div>
                  </div>
                  <div className="text-lg font-semibold text-gray-900 dark:text-white">{pipeline.count}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Usage Tab */}
      {selectedTab === 'usage' && (
        <div className="space-y-6">
          {/* Daily Usage Chart */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Daily Usage (Last 30 Days)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.dailyUsage}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tickFormatter={formatDate} className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  labelFormatter={(value) => formatDate(value as string)}
                  formatter={(value: any, name: string) => [
                    name === 'executions' ? value : formatTime(value),
                    name === 'executions' ? 'Executions' : 'Avg Time'
                  ]}
                />
                <Line type="monotone" dataKey="executions" stroke="#0088FE" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Category Usage */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Usage by Category</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={stats.categoryUsage}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="count"
                    label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                  >
                    {stats.categoryUsage.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Usage by Time of Day</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={stats.timeOfDayUsage}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="hour" tickFormatter={(hour) => `${hour}:00`} className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip labelFormatter={(hour) => `${hour}:00 - ${hour + 1}:00`} />
                  <Bar dataKey="count" fill="#00C49F" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Performance Tab */}
      {selectedTab === 'performance' && (
        <div className="space-y-6">
          {/* Performance Metrics */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Pipeline Performance</h3>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={stats.mostUsedPipelines.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  className="text-xs"
                />
                <YAxis tickFormatter={formatTime} className="text-xs" />
                <Tooltip formatter={(value: any) => [formatTime(value), 'Avg Execution Time']} />
                <Bar dataKey="avgTime" fill="#FFBB28" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Error Analysis */}
          {stats.errorPatterns.length > 0 && (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Error Analysis</h3>
              <div className="space-y-3">
                {stats.errorPatterns.map((pattern, index) => (
                  <div key={pattern.type} className="flex items-center justify-between">
                    <div className="text-gray-900 dark:text-white">{pattern.type}</div>
                    <div className="text-red-600 font-semibold">{pattern.count}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Export Tab */}
      {selectedTab === 'export' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Data Management</h3>
            
            <div className="space-y-4">
              <div>
                <button
                  onClick={handleExport}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Export Analytics Data
                </button>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Download all analytics data as a JSON file for backup or analysis.
                </p>
              </div>
              
              <div>
                <label className="block">
                  <span className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors cursor-pointer inline-block">
                    Import Analytics Data
                  </span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    className="hidden"
                  />
                </label>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Import previously exported analytics data.
                </p>
              </div>
              
              <div>
                <button
                  onClick={handleClearData}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Clear All Data
                </button>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Permanently delete all stored analytics data. This cannot be undone.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Function to track pipeline execution (to be called from pipeline components)
export function trackPipelineExecution(
  pipelineId: string,
  executionTime: number,
  success: boolean,
  options?: {
    userId?: string;
    inputSize?: number;
    outputSize?: number;
  }
): void {
  const stats: PipelineExecutionStats = {
    pipelineId,
    executionTime,
    success,
    timestamp: Date.now(),
    ...options,
  };
  
  AnalyticsManager.addExecution(stats);
}

export { AnalyticsManager };
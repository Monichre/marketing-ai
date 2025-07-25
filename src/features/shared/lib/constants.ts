import type { PipelineTheme, AnimationConfig } from "./types"

/**
 * Pipeline Categories and their metadata
 */
export const PIPELINE_CATEGORIES = {
  "ai-agents": {
    name: "AI Agents",
    description: "AI-powered automation and decision-making tools",
    color: "#2563eb",
    icon: "🤖",
  },
  "document-processing": {
    name: "Document Processing",
    description: "Upload, analyze, and extract insights from documents",
    color: "#059669",
    icon: "📄",
  },
  "data-analysis": {
    name: "Data Analysis",
    description: "Statistical analysis and data visualization tools",
    color: "#7c3aed",
    icon: "📊",
  },
  "content-generation": {
    name: "Content Generation",
    description: "AI-powered content creation and writing assistance",
    color: "#dc2626",
    icon: "✍️",
  },
  "automation": {
    name: "Automation",
    description: "Workflow automation and task scheduling",
    color: "#ea580c",
    icon: "⚙️",
  },
  "custom": {
    name: "Custom",
    description: "User-defined and experimental pipelines",
    color: "#6b7280",
    icon: "🔧",
  },
} as const

/**
 * Default theme configuration
 */
export const DEFAULT_THEME: PipelineTheme = {
  colors: {
    primary: "#2563eb",
    secondary: "#dbeafe",
    accent: "#3b82f6",
    background: "#ffffff",
    surface: "#f8fafc",
    text: "#1f2937",
    textSecondary: "#6b7280",
    border: "#e5e7eb",
    success: "#10b981",
    warning: "#f59e0b",
    error: "#ef4444",
  },
  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
  },
  borderRadius: {
    sm: "0.25rem",
    md: "0.375rem",
    lg: "0.5rem",
    full: "9999px",
  },
  shadows: {
    sm: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  },
}

/**
 * Animation configurations
 */
export const ANIMATIONS: Record<string, AnimationConfig> = {
  slideInLeft: {
    type: "slide",
    direction: "left",
    duration: 0.3,
    easing: "ease-out",
  },
  slideInRight: {
    type: "slide",
    direction: "right",
    duration: 0.3,
    easing: "ease-out",
  },
  fadeIn: {
    type: "fade",
    duration: 0.2,
    easing: "ease-in-out",
  },
  scaleIn: {
    type: "scale",
    duration: 0.2,
    easing: "ease-out",
  },
  bounceIn: {
    type: "bounce",
    duration: 0.5,
    easing: "ease-out",
  },
} as const

/**
 * Motion variants for Framer Motion
 */
export const MOTION_VARIANTS = {
  container: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
    exit: {
      opacity: 0,
      transition: {
        staggerChildren: 0.05,
        staggerDirection: -1,
      },
    },
  },
  item: {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 24,
      },
    },
    exit: {
      opacity: 0,
      y: -20,
      transition: {
        duration: 0.2,
      },
    },
  },
  slideLeft: {
    hidden: { opacity: 0, x: -50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30,
      },
    },
    exit: {
      opacity: 0,
      x: -50,
      transition: {
        duration: 0.2,
      },
    },
  },
  slideRight: {
    hidden: { opacity: 0, x: 50 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30,
      },
    },
    exit: {
      opacity: 0,
      x: 50,
      transition: {
        duration: 0.2,
      },
    },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 25,
      },
    },
    exit: {
      opacity: 0,
      scale: 0.8,
      transition: {
        duration: 0.2,
      },
    },
  },
} as const

/**
 * Layout constants
 */
export const LAYOUT = {
  header: {
    height: "4rem",
    zIndex: 50,
  },
  sidebar: {
    width: "16rem",
    collapsedWidth: "4rem",
  },
  content: {
    maxWidth: "80rem",
    padding: "1.5rem",
  },
  footer: {
    height: "3rem",
  },
  breakpoints: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
    "2xl": "1536px",
  },
} as const

/**
 * Status icons and colors
 */
export const STATUS_CONFIG = {
  idle: {
    icon: "⏸️",
    color: "#6b7280",
    bgColor: "#f3f4f6",
    label: "Idle",
  },
  loading: {
    icon: "⏳",
    color: "#3b82f6",
    bgColor: "#dbeafe",
    label: "Loading",
  },
  processing: {
    icon: "⚡",
    color: "#8b5cf6",
    bgColor: "#ede9fe",
    label: "Processing",
  },
  paused: {
    icon: "⏸️",
    color: "#f59e0b",
    bgColor: "#fef3c7",
    label: "Paused",
  },
  success: {
    icon: "✅",
    color: "#10b981",
    bgColor: "#d1fae5",
    label: "Success",
  },
  error: {
    icon: "❌",
    color: "#ef4444",
    bgColor: "#fee2e2",
    label: "Error",
  },
  cancelled: {
    icon: "🚫",
    color: "#6b7280",
    bgColor: "#f3f4f6",
    label: "Cancelled",
  },
} as const

/**
 * Pipeline complexity indicators
 */
export const COMPLEXITY_CONFIG = {
  beginner: {
    label: "Beginner",
    color: "#10b981",
    icon: "🟢",
    description: "Easy to use, no technical knowledge required",
  },
  intermediate: {
    label: "Intermediate",
    color: "#f59e0b",
    icon: "🟡",
    description: "Some technical understanding helpful",
  },
  advanced: {
    label: "Advanced",
    color: "#ef4444",
    icon: "🟠",
    description: "Requires technical expertise",
  },
  expert: {
    label: "Expert",
    color: "#7c2d12",
    icon: "🔴",
    description: "For developers and power users only",
  },
} as const

/**
 * Default pipeline settings
 */
export const DEFAULT_PIPELINE_CONFIG = {
  maxRetries: 3,
  timeout: 300000, // 5 minutes
  parallelExecution: false,
  saveResults: true,
  notifyOnComplete: true,
} as const

/**
 * Error codes and messages
 */
export const ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  EXECUTION_ERROR: "EXECUTION_ERROR",
  NETWORK_ERROR: "NETWORK_ERROR",
  TIMEOUT_ERROR: "TIMEOUT_ERROR",
  RATE_LIMIT_ERROR: "RATE_LIMIT_ERROR",
  INSUFFICIENT_RESOURCES: "INSUFFICIENT_RESOURCES",
  PIPELINE_NOT_FOUND: "PIPELINE_NOT_FOUND",
  INVALID_INPUT: "INVALID_INPUT",
  UNAUTHORIZED: "UNAUTHORIZED",
  UNKNOWN_ERROR: "UNKNOWN_ERROR",
} as const

export const ERROR_MESSAGES = {
  [ERROR_CODES.VALIDATION_ERROR]: "Invalid input provided",
  [ERROR_CODES.EXECUTION_ERROR]: "Pipeline execution failed",
  [ERROR_CODES.NETWORK_ERROR]: "Network connection error",
  [ERROR_CODES.TIMEOUT_ERROR]: "Operation timed out",
  [ERROR_CODES.RATE_LIMIT_ERROR]: "Rate limit exceeded",
  [ERROR_CODES.INSUFFICIENT_RESOURCES]: "Insufficient resources to complete operation",
  [ERROR_CODES.PIPELINE_NOT_FOUND]: "Pipeline not found",
  [ERROR_CODES.INVALID_INPUT]: "Invalid input format",
  [ERROR_CODES.UNAUTHORIZED]: "Unauthorized access",
  [ERROR_CODES.UNKNOWN_ERROR]: "An unexpected error occurred",
} as const

/**
 * Local storage keys
 */
export const STORAGE_KEYS = {
  ACTIVE_PIPELINE: "processing-pipelines:active-pipeline",
  NAVIGATION_HISTORY: "processing-pipelines:navigation-history",
  USER_PREFERENCES: "processing-pipelines:user-preferences",
  PIPELINE_RESULTS: "processing-pipelines:results",
  RECENT_INPUTS: "processing-pipelines:recent-inputs",
} as const

/**
 * API endpoints (if using external APIs)
 */
export const API_ENDPOINTS = {
  PIPELINES: "/api/pipelines",
  EXECUTE: "/api/pipelines/execute",
  STATUS: "/api/pipelines/status",
  RESULTS: "/api/pipelines/results",
} as const 
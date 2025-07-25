# Three Column Layout Implementation - Pseudocode

## 1. High-Level Architecture

```
ThreeColumnLayout
├── LeftSidebar (256px fixed)
│   ├── SearchBar (height: 28px)
│   ├── NavigationSection
│   │   ├── SidebarNavItem (Fire Enrich - active)
│   │   ├── SidebarNavItem (Document Hub)
│   │   └── SidebarNavItem (SEO Audit)
│   ├── ChatHistorySection
│   │   ├── SectionHeader (collapsible)
│   │   ├── ChatListItem[] (height: 44px each)
│   │   └── ShowAllButton
│   └── UpgradeCard
├── CenterContent (fluid width, min: 400px)
│   ├── Header (44px fixed height)
│   └── MainContent (Fire Enrich functionality)
└── RightSidebar (504px fixed)
    ├── TabBar (Chat/AI/Tools)
    ├── ChatInterface
    │   ├── MessageHistory
    │   ├── FloatingActionButton
    │   └── MessageInput
    └── UserAvatar
```

## 2. Color Token Implementation

```typescript
// Add to globals.css - Dark theme color tokens from spec
:root.dark {
  --bg-primary: #1C1C1E;      // Main canvas background
  --bg-secondary: #2C2C2E;    // Sidebar backgrounds  
  --bg-tertiary: #38383A;     // Hover states, selected items
  --bg-input: #1C1C1E;        // Search input background
  --text-primary: #FFFFFF;    // Main headings, active text
  --text-secondary: #8E8E93;  // Secondary text, timestamps
  --text-tertiary: #636366;   // Placeholder text, disabled states
  --border-primary: #38383A;  // Dividers, input borders
  --border-secondary: #48484A; // Button borders
  --accent-blue: #007AFF;     // Links, primary actions
  --icon-primary: #8E8E93;    // Default icon color
  --icon-secondary: #636366;  // Inactive icons
}
```

## 3. Component Design Patterns (SOLID Principles)

### Single Responsibility Principle (SRP)
```typescript
// Each component has one responsibility
SearchBar: ONLY handles search input and events
SidebarNavItem: ONLY renders navigation items with state
ChatListItem: ONLY renders chat history items
TabBar: ONLY manages tab switching
```

### Open/Closed Principle (OCP)
```typescript
// Components extend through props, not modification
interface SidebarNavItemProps {
  variant?: 'default' | 'active' | 'disabled'
  icon?: ComponentType
  onClick?: () => void
  children: ReactNode
}

interface SectionProps {
  size?: 'compact' | 'default' | 'spacious'
  className?: string
}
```

### Interface Segregation Principle (ISP)
```typescript
// Focused interfaces for specific behaviors
interface Searchable {
  onSearch: (query: string) => void
}

interface Collapsible {
  isExpanded: boolean
  onToggle: () => void
}

interface Navigable {
  href?: string
  onClick?: () => void
}
```

### Dependency Inversion Principle (DIP)
```typescript
// Components depend on abstractions, not concretions
interface LayoutProps {
  leftSidebar: ReactNode
  centerContent: ReactNode  
  rightSidebar: ReactNode
}

// Layout doesn't know about specific sidebar implementations
function ThreeColumnLayout({ leftSidebar, centerContent, rightSidebar }: LayoutProps)
```

## 4. Implementation Steps

### Step 1: Create Layout Foundation
```typescript
// src/components/layout/three-column-layout.tsx
EXPORT ThreeColumnLayout = ({leftSidebar, centerContent, rightSidebar}) => {
  RETURN (
    <div className="flex h-screen bg-[--bg-primary] overflow-hidden">
      {/* Left Sidebar - 256px fixed */}
      <aside className="w-64 bg-[--bg-secondary] flex flex-col">
        {leftSidebar}
      </aside>
      
      {/* Center Content - fluid */}
      <main className="flex-1 min-w-[400px] bg-[--bg-primary]">  
        {centerContent}
      </main>
      
      {/* Right Sidebar - 504px fixed */}
      <aside className="w-[504px] bg-[--bg-secondary] flex flex-col">
        {rightSidebar}
      </aside>
    </div>
  )
}
```

### Step 2: Create Search Component
```typescript
// src/components/layout/search-bar.tsx
EXPORT SearchBar = ({ onSearch, placeholder = "Search" }) => {
  STATE [query, setQuery] = useState("")
  
  FUNCTION handleSubmit(e) {
    e.preventDefault()
    onSearch?.(query)
  }
  
  RETURN (
    <form onSubmit={handleSubmit} className="relative p-2">
      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 
                        w-4 h-4 text-[--icon-primary]" />
      <input 
        className="w-full h-7 pl-7 pr-3 rounded-md bg-[--bg-input] 
                   border border-[--border-primary] text-[--text-primary]
                   placeholder-[--text-tertiary] text-sm"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
    </form>
  )
}
```

### Step 3: Create Navigation Components
```typescript
// src/components/layout/sidebar-nav-item.tsx
EXPORT SidebarNavItem = ({ 
  icon: Icon, 
  children, 
  isActive = false, 
  onClick 
}) => {
  RETURN (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-2 w-full h-7 px-3 rounded-md text-sm
        transition-colors duration-150
        ${isActive 
          ? 'bg-[--bg-tertiary] text-[--text-primary]' 
          : 'text-[--text-secondary] hover:bg-[--bg-tertiary] hover:text-[--text-primary]'
        }
      `}
    >
      {Icon && <Icon className="w-4 h-4" />}
      <span className="truncate">{children}</span>
    </button>
  )
}
```

### Step 4: Create Collapsible Section
```typescript
// src/components/layout/sidebar-section.tsx
EXPORT SidebarSection = ({ 
  title, 
  children, 
  defaultExpanded = true 
}) => {
  STATE [isExpanded, setIsExpanded] = useState(defaultExpanded)
  
  RETURN (
    <div className="px-2">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center justify-between w-full h-6 px-3 
                   text-[--text-secondary] hover:text-[--text-primary] text-sm"
      >
        <span>{title}</span>
        <ChevronRight 
          className={`w-3 h-3 transition-transform duration-200 
                     ${isExpanded ? 'rotate-90' : ''}`} 
        />
      </button>
      
      {isExpanded && (
        <div className="mt-1 space-y-1">
          {children}
        </div>
      )}
    </div>
  )
}
```

### Step 5: Create Chat Components
```typescript
// src/components/layout/chat-list-item.tsx
EXPORT ChatListItem = ({ 
  title, 
  isPinned = false, 
  onClick 
}) => {
  RETURN (
    <button
      onClick={onClick}
      className="flex items-center gap-2 w-full h-11 px-3 rounded-md
                 text-left hover:bg-[--bg-tertiary] transition-colors"
    >
      {isPinned && <Pin className="w-4 h-4 text-[--icon-primary]" />}
      <span className="truncate text-[--text-primary] text-sm">{title}</span>
    </button>
  )
}

// src/components/layout/tab-bar.tsx  
EXPORT TabBar = ({ tabs, activeTab, onTabChange }) => {
  RETURN (
    <div className="flex h-11 border-b border-[--border-primary]">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`
            flex-1 flex items-center justify-center gap-2 text-sm
            transition-colors duration-150
            ${activeTab === tab.id 
              ? 'text-[--accent-blue] border-b-2 border-[--accent-blue]' 
              : 'text-[--text-secondary] hover:text-[--text-primary]'
            }
          `}
        >
          {tab.icon && <tab.icon className="w-5 h-5" />}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  )
}
```

### Step 6: Create Right Sidebar Layout
```typescript
// src/components/layout/right-sidebar.tsx
EXPORT RightSidebar = () => {
  STATE [activeTab, setActiveTab] = useState('chat')
  
  CONST tabs = [
    { id: 'chat', label: 'Chat', icon: MessageCircle },
    { id: 'ai', label: 'AI', icon: Sparkles },
    { id: 'tools', label: 'Tools', icon: Wrench }
  ]
  
  RETURN (
    <div className="flex flex-col h-full">
      <TabBar 
        tabs={tabs} 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
      />
      
      <div className="flex-1 p-4">
        {activeTab === 'chat' && <ChatInterface />}
        {activeTab === 'ai' && <AIAssistant />}
        {activeTab === 'tools' && <ToolsPanel />}
      </div>
      
      <div className="p-4 border-t border-[--border-primary]">
        <UserAvatar />
      </div>
    </div>
  )
}
```

### Step 7: Update Main Layout
```typescript
// src/app/layout.tsx - Update root layout
EXPORT RootLayout = ({ children }) => {
  RETURN (
    <html lang="en" className="dark">
      <body className="font-sans bg-[--bg-primary] text-[--text-primary]">
        <ThreeColumnLayout
          leftSidebar={<LeftSidebar />}
          centerContent={children}
          rightSidebar={<RightSidebar />}
        />
        <Toaster />
      </body>
    </html>
  )
}
```

### Step 8: Responsive Behavior
```css
/* Responsive breakpoints in globals.css */
@media (max-width: 1200px) {
  .right-sidebar {
    transform: translateX(100%);
    transition: transform 0.3s ease;
  }
  
  .right-sidebar.open {
    transform: translateX(0);
  }
}

@media (max-width: 768px) {
  .left-sidebar {
    position: fixed;
    z-index: 50;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }
  
  .left-sidebar.open {
    transform: translateX(0);
  }
  
  .center-content {
    width: 100%;
  }
}
```

## 5. Data Flow Architecture

```
User Interaction -> Component Event -> State Update -> UI Re-render

SearchBar: user input -> onSearch -> parent state -> filter results
Navigation: click -> route change -> active state -> visual feedback  
Chat: message -> API call -> chat history -> UI update
Tabs: click -> state change -> content switch -> animation
```

## 6. Performance Optimizations

```typescript
// Memoization for expensive operations
CONST MemoizedChatList = memo(ChatList)
CONST MemoizedSearchResults = memo(SearchResults, areEqual)

// Virtualization for large lists
CONST VirtualizedChatHistory = useMemo(() => (
  <VirtualList 
    items={chatHistory}
    itemHeight={44}
    renderItem={ChatListItem}
  />
), [chatHistory])

// Code splitting for right sidebar content
CONST ChatInterface = lazy(() => import('./chat-interface'))
CONST AIAssistant = lazy(() => import('./ai-assistant'))
```

## 7. Testing Strategy

```typescript
// Component tests
describe('ThreeColumnLayout', () => {
  test('renders all three sections')
  test('maintains responsive behavior')
  test('handles sidebar collapse/expand')
})

describe('SearchBar', () => {
  test('submits search on enter')
  test('calls onSearch with query')
  test('clears input on escape')
})

// Integration tests  
describe('Navigation', () => {
  test('updates active state on route change')
  test('keyboard navigation works')
  test('screen reader accessibility')
})
``` 
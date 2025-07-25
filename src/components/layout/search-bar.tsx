'use client'

import {useState, FormEvent} from 'react'
import {Search} from 'lucide-react'

export interface SearchBarProps {
  onSearch?: (query: string) => void
  placeholder?: string
  className?: string
}

export const SearchBar = ({
  onSearch,
  placeholder = 'Search',
  className = '',
}: SearchBarProps) => {
  const [query, setQuery] = useState('')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSearch?.(query)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setQuery('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`relative p-2 ${className}`}>
      <Search
        className='absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4'
        style={{color: 'var(--icon-primary)'}}
      />
      <input
        type='text'
        className='w-full h-7 pl-7 pr-3 rounded-md text-sm border transition-colors focus:outline-none'
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: 'var(--border-primary)',
          color: 'var(--text-primary)',
        }}
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
      />
    </form>
  )
}

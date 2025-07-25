'use client'

import React from 'react'

export const GradientDemo = () => {
  const gradients = [
    {
      name: 'Horizontal',
      className: 'gradient-blue-horizontal',
      description: 'Left to right gradient',
    },
    {
      name: 'Vertical',
      className: 'gradient-blue-vertical',
      description: 'Top to bottom gradient',
    },
    {
      name: 'Diagonal',
      className: 'gradient-blue-diagonal',
      description: '45 degree diagonal gradient',
    },
    {
      name: 'Custom Stops',
      className: 'gradient-blue-custom-stops',
      description: 'Custom color stop positions',
    },
    {
      name: 'Reverse Horizontal',
      className: 'gradient-blue-reverse-horizontal',
      description: 'Right to left gradient',
    },
    {
      name: 'Reverse Vertical',
      className: 'gradient-blue-reverse-vertical',
      description: 'Bottom to top gradient',
    },
    {
      name: 'Reverse Diagonal',
      className: 'gradient-blue-diagonal-reverse',
      description: '-45 degree diagonal gradient',
    },
    {
      name: 'Radial',
      className: 'gradient-blue-radial',
      description: 'Circular radial gradient',
    },
  ]

  const cardGradients = [
    {
      name: 'Card Horizontal',
      className: 'palette-card-blue-horizontal',
      description: 'Card with horizontal gradient styling',
    },
    {
      name: 'Card Vertical',
      className: 'palette-card-blue-vertical',
      description: 'Card with vertical gradient styling',
    },
    {
      name: 'Card Diagonal',
      className: 'palette-card-blue-diagonal',
      description: 'Card with diagonal gradient styling',
    },
  ]

  return (
    <div className='p-8 space-y-8'>
      <div>
        <h1 className='text-3xl font-bold mb-2'>
          Blue Gradient Utilities Demo
        </h1>
        <p className='text-gray-600 mb-8'>
          Showcase of all available blue gradient styles using #303AB2, #418FDE,
          and #151F6D
        </p>
      </div>

      {/* Basic Gradients */}
      <section>
        <h2 className='text-2xl font-semibold mb-4'>
          Basic Gradient Backgrounds
        </h2>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          {gradients.map((gradient) => (
            <div key={gradient.name} className='space-y-2'>
              <div
                className={`${gradient.className} h-32 rounded-lg flex items-center justify-center`}
              >
                <span className='text-white font-medium text-center px-4'>
                  {gradient.name}
                </span>
              </div>
              <div className='text-sm'>
                <p className='font-medium'>{gradient.name}</p>
                <p className='text-gray-500'>{gradient.description}</p>
                <code className='text-xs bg-gray-100 px-2 py-1 rounded'>
                  {gradient.className}
                </code>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Card Components */}
      <section>
        <h2 className='text-2xl font-semibold mb-4'>
          Card Components with Gradients
        </h2>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
          {cardGradients.map((card) => (
            <div key={card.name} className='space-y-2'>
              <div className={`${card.className} p-6 rounded-lg`}>
                <h3 className='text-xl font-semibold mb-2'>{card.name}</h3>
                <p className='mb-4'>
                  This card demonstrates the {card.description.toLowerCase()}{' '}
                  with proper text contrast and styling.
                </p>
                <button className='bg-white/20 hover:bg-white/30 px-4 py-2 rounded transition-colors'>
                  Action Button
                </button>
              </div>
              <div className='text-sm'>
                <p className='font-medium'>{card.name}</p>
                <p className='text-gray-500'>{card.description}</p>
                <code className='text-xs bg-gray-100 px-2 py-1 rounded'>
                  {card.className}
                </code>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CSS Custom Properties Demo */}
      <section>
        <h2 className='text-2xl font-semibold mb-4'>CSS Custom Properties</h2>
        <div className='space-y-4'>
          <div
            className='h-24 rounded-lg flex items-center justify-center'
            style={{background: 'var(--gradient-blue-horizontal)'}}
          >
            <span className='text-white font-medium'>
              Using var(--gradient-blue-horizontal)
            </span>
          </div>
          <div
            className='h-24 rounded-lg flex items-center justify-center'
            style={{background: 'var(--gradient-blue-diagonal)'}}
          >
            <span className='text-white font-medium'>
              Using var(--gradient-blue-diagonal)
            </span>
          </div>
        </div>
      </section>

      {/* Usage Examples */}
      <section>
        <h2 className='text-2xl font-semibold mb-4'>Usage Examples</h2>
        <div className='bg-gray-50 p-6 rounded-lg'>
          <h3 className='font-semibold mb-3'>CSS Classes:</h3>
          <pre className='text-sm bg-white p-4 rounded border overflow-x-auto'>
            {`<div className="gradient-blue-horizontal">Horizontal Gradient</div>
<div className="gradient-blue-diagonal">Diagonal Gradient</div>
<div className="palette-card-blue-vertical">Card with Gradient</div>`}
          </pre>

          <h3 className='font-semibold mb-3 mt-6'>CSS Custom Properties:</h3>
          <pre className='text-sm bg-white p-4 rounded border overflow-x-auto'>
            {`<div style={{background: 'var(--gradient-blue-horizontal)'}}>
  Inline Style with CSS Variable
</div>`}
          </pre>

          <h3 className='font-semibold mb-3 mt-6'>Available CSS Variables:</h3>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-2 text-sm'>
            <code>--gradient-blue-horizontal</code>
            <code>--gradient-blue-vertical</code>
            <code>--gradient-blue-diagonal</code>
            <code>--gradient-blue-custom-stops</code>
            <code>--gradient-blue-reverse-horizontal</code>
            <code>--gradient-blue-reverse-vertical</code>
            <code>--gradient-blue-diagonal-reverse</code>
            <code>--gradient-blue-radial</code>
          </div>
        </div>
      </section>
    </div>
  )
}

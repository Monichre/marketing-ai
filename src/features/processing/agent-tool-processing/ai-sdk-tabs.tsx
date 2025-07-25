'use client'

import {useState} from 'react'

import {type AIAgent} from './lib/schema'

import {SubBlockDescription} from './block-intro'

import {DirectionAwareTabs} from './direction-aware-tabs'
import {StreamObjectArray} from './stream-object'
import {StreamingText} from './stream-text'
import {GenerateObject} from './generate-object'
import {GenerateText} from './generate-text'

export default function VercelAISdkTabs() {
  const [streamedAgents, setStreamedAgents] = useState<AIAgent[]>([])
  const [singleAgent, setSingleAgent] = useState<AIAgent | null>(null)
  const [analysis, setAnalysis] = useState<string>('')
  const [streamedText, setStreamedText] = useState<string>('')

  const tabs = [
    {
      id: 0,
      label: 'streamObject',
      content: (
        <div className='border border-border/50 w-full flex flex-col items-center p-4 rounded-3xl gap-3'>
          <SubBlockDescription
            title='streamObject()'
            description='Stream object data from Vercel AI SDK.'
            link='https://sdk.vercel.ai/docs/reference/ai-sdk-core/stream-object'
          />
          <StreamObjectArray
            agents={streamedAgents}
            setAgents={setStreamedAgents}
          />
        </div>
      ),
    },

    {
      id: 1,
      label: 'generateObject',
      content: (
        <div className='border border-border/50 w-full flex flex-col items-center p-4 rounded-3xl gap-3'>
          <SubBlockDescription
            title='generateObject()'
            description='Generate object data from Vercel AI SDK.'
            link='https://sdk.vercel.ai/docs/reference/ai-sdk-core/generate-object'
          />
          <GenerateObject agent={singleAgent} setAgent={setSingleAgent} />
        </div>
      ),
    },
    {
      id: 2,
      label: 'streamText',
      content: (
        <div className='border border-border/50 w-full flex flex-col items-center p-4 rounded-3xl gap-3'>
          <SubBlockDescription
            title='streamText()'
            description='Stream text data from Vercel AI SDK.'
            link='https://sdk.vercel.ai/docs/reference/ai-sdk-core/stream-text'
          />
          <StreamingText
            generation={streamedText}
            setGeneration={setStreamedText}
          />
        </div>
      ),
    },
    {
      id: 3,
      label: 'generateText',
      content: (
        <div className='border border-border/50 w-full flex flex-col items-center rounded-3xl gap-3 p-4'>
          <SubBlockDescription
            title='generateText()'
            description='Generate text data from Vercel AI SDK.'
            link='https://sdk.vercel.ai/docs/reference/ai-sdk-core/generate-text'
          />
          <GenerateText analysis={analysis} setAnalysis={setAnalysis} />
        </div>
      ),
    },
  ]

  return (
    <div className='pt-8 lg:pt-24'>
      <DirectionAwareTabs tabs={tabs} />
    </div>
  )
}

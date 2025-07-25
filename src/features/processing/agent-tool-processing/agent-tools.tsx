import VercelAISdkTabs from '@/features/agent-tool-processing/ai-sdk-tabs'
import {BlockPreviewIntro} from '@/features/agent-tool-processing/block-intro'

export const AgentTools = () => {
  return (
    <div>
      <div className='hidden lg:block absolute top-6 left-2'>
        <BlockPreviewIntro
          title='Vercel AI SDK Core'
          description='Vercel AI SDK Core is a library that provides a set of tools for building AI agents.'
        />
      </div>
      <div className='flex flex-col gap-4 max-w-4xl mx-auto'>
        <VercelAISdkTabs />
      </div>
    </div>
  )
}

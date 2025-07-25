'use client'

import {SeoAudit} from '@/features/seo/seo-audit'
import {ThreeColumnLayout} from '@/components/layout/three-column-layout'
import {LeftSidebar} from '@/components/layout/left-sidebar'
import {RightSidebar} from '@/components/layout/right-sidebar'

export default function SeoAuditPage() {
  return (
    <ThreeColumnLayout
      leftSidebar={<LeftSidebar />}
      centerContent={
        <div className='flex flex-col h-full w-full'>
          {/* Center content container with proper padding from spec */}
          <div className='flex-1 flex items-center justify-center px-10 py-[60px]'>
            <div className='w-full max-w-4xl'>
              <SeoAudit />
            </div>
          </div>
        </div>
      }
      rightSidebar={<RightSidebar />}
      showLeftSidebar={true}
      showRightSidebar={true}
      leftSidebarWidth={256}
      rightSidebarWidth={516}
      collapsible={true}
      minCenterWidth={400}
      centerContentClassName='bg-[#1C1C1E]'
    />
  )
}

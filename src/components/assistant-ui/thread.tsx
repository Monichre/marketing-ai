import {
  ActionBarPrimitive,
  BranchPickerPrimitive,
  ComposerPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
} from '@assistant-ui/react'
import type {FC} from 'react'
import {
  ArrowDownIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  PencilIcon,
  RefreshCwIcon,
  SendHorizontalIcon,
  Square,
} from 'lucide-react'
import {cn} from '@/lib/utils/cn'

import {Button} from '@/components/ui/button'
import {MarkdownText} from './markdown-text'
import {TooltipIconButton} from '@/components/assistant-ui/tooltip-icon-button'

export const Thread: FC = () => {
  return (
    <ThreadPrimitive.Root className='flex flex-col h-full'>
      <ThreadPrimitive.Viewport className='flex-1 overflow-y-auto'>
        <ThreadWelcome />

        <ThreadPrimitive.Messages
          components={{
            UserMessage: UserMessage,
            EditComposer: EditComposer,
            AssistantMessage: AssistantMessage,
          }}
        />

        <ThreadPrimitive.If empty={false}>
          <div className='h-4' />
        </ThreadPrimitive.If>

        <div className='sticky bottom-0 bg-white dark:bg-zinc-950 border-t'>
          <ThreadScrollToBottom />
          <Composer />
        </div>
      </ThreadPrimitive.Viewport>
    </ThreadPrimitive.Root>
  )
}

const ThreadScrollToBottom: FC = () => {
  return (
    <ThreadPrimitive.ScrollToBottom asChild>
      <TooltipIconButton
        tooltip='Scroll to bottom'
        variant='outline'
        className='absolute right-4 -top-10 z-10'
      >
        <ArrowDownIcon />
      </TooltipIconButton>
    </ThreadPrimitive.ScrollToBottom>
  )
}

const ThreadWelcome: FC = () => {
  return (
    <ThreadPrimitive.Empty>
      <div className='flex flex-col items-center justify-center h-full p-8'>
        <div className='text-center'>
          <p className='text-lg font-medium text-zinc-900 dark:text-zinc-100 mb-2'>
            How can I help you today?
          </p>
          <p className='text-sm text-zinc-600 dark:text-zinc-400 mb-6'>
            I'm aware of your current context and can help with your work
          </p>
        </div>
        <ThreadWelcomeSuggestions />
      </div>
    </ThreadPrimitive.Empty>
  )
}

const ThreadWelcomeSuggestions: FC = () => {
  return (
    <div className='grid grid-cols-1 gap-2 w-full max-w-md'>
      <ThreadPrimitive.Suggestion
        className='p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer'
        prompt='Help me understand my current data'
        method='replace'
        autoSend
      >
        <span className='text-sm text-zinc-900 dark:text-zinc-100'>
          Help me understand my current data
        </span>
      </ThreadPrimitive.Suggestion>
      <ThreadPrimitive.Suggestion
        className='p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer'
        prompt='What should I do next?'
        method='replace'
        autoSend
      >
        <span className='text-sm text-zinc-900 dark:text-zinc-100'>
          What should I do next?
        </span>
      </ThreadPrimitive.Suggestion>
    </div>
  )
}

const Composer: FC = () => {
  return (
    <ComposerPrimitive.Root className='flex items-end gap-2 p-4'>
      <ComposerPrimitive.Input
        rows={1}
        autoFocus
        placeholder='Ask me anything about your current work...'
        className='flex-1 min-h-[44px] max-h-32 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 dark:placeholder-zinc-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
      />
      <ComposerAction />
    </ComposerPrimitive.Root>
  )
}

const ComposerAction: FC = () => {
  return (
    <>
      <ThreadPrimitive.If running={false}>
        <ComposerPrimitive.Send asChild>
          <Button size='sm' className='shrink-0'>
            <SendHorizontalIcon className='h-4 w-4' />
          </Button>
        </ComposerPrimitive.Send>
      </ThreadPrimitive.If>
      <ThreadPrimitive.If running>
        <ComposerPrimitive.Cancel asChild>
          <Button size='sm' variant='outline' className='shrink-0'>
            <Square className='h-4 w-4' />
          </Button>
        </ComposerPrimitive.Cancel>
      </ThreadPrimitive.If>
    </>
  )
}

const UserMessage: FC = () => {
  return (
    <MessagePrimitive.Root className='flex gap-3 p-4'>
      <div className='w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-medium'>
        U
      </div>
      <div className='flex-1'>
        <UserActionBar />
        <div className='text-zinc-900 dark:text-zinc-100'>
          <MessagePrimitive.Parts />
        </div>
        <BranchPicker className='mt-2' />
      </div>
    </MessagePrimitive.Root>
  )
}

const UserActionBar: FC = () => {
  return (
    <ActionBarPrimitive.Root
      hideWhenRunning
      autohide='not-last'
      className='flex items-center gap-1 mb-2'
    >
      <ActionBarPrimitive.Edit asChild>
        <TooltipIconButton tooltip='Edit' size='sm'>
          <PencilIcon className='h-3 w-3' />
        </TooltipIconButton>
      </ActionBarPrimitive.Edit>
    </ActionBarPrimitive.Root>
  )
}

const EditComposer: FC = () => {
  return (
    <ComposerPrimitive.Root className='flex flex-col gap-2 p-4 bg-zinc-50 dark:bg-zinc-900 rounded-lg'>
      <ComposerPrimitive.Input className='min-h-[44px] p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent' />
      <div className='flex items-center gap-2 justify-end'>
        <ComposerPrimitive.Cancel asChild>
          <Button variant='ghost' size='sm'>
            Cancel
          </Button>
        </ComposerPrimitive.Cancel>
        <ComposerPrimitive.Send asChild>
          <Button size='sm'>Send</Button>
        </ComposerPrimitive.Send>
      </div>
    </ComposerPrimitive.Root>
  )
}

const AssistantMessage: FC = () => {
  return (
    <MessagePrimitive.Root className='flex gap-3 p-4'>
      <div className='w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-sm font-medium'>
        AI
      </div>
      <div className='flex-1'>
        <div className='text-zinc-900 dark:text-zinc-100 prose prose-sm dark:prose-invert max-w-none'>
          <MessagePrimitive.Parts components={{Text: MarkdownText}} />
        </div>
        <AssistantActionBar />
        <BranchPicker className='mt-2' />
      </div>
    </MessagePrimitive.Root>
  )
}

const AssistantActionBar: FC = () => {
  return (
    <ActionBarPrimitive.Root
      hideWhenRunning
      autohide='not-last'
      autohideFloat='single-branch'
      className='flex items-center gap-1 mt-2'
    >
      <ActionBarPrimitive.Copy asChild>
        <TooltipIconButton tooltip='Copy' size='sm'>
          <MessagePrimitive.If copied>
            <CheckIcon className='h-3 w-3' />
          </MessagePrimitive.If>
          <MessagePrimitive.If copied={false}>
            <CopyIcon className='h-3 w-3' />
          </MessagePrimitive.If>
        </TooltipIconButton>
      </ActionBarPrimitive.Copy>
      <ActionBarPrimitive.Reload asChild>
        <TooltipIconButton tooltip='Refresh' size='sm'>
          <RefreshCwIcon className='h-3 w-3' />
        </TooltipIconButton>
      </ActionBarPrimitive.Reload>
    </ActionBarPrimitive.Root>
  )
}

const BranchPicker: FC<BranchPickerPrimitive.Root.Props> = ({
  className,
  ...rest
}) => {
  return (
    <BranchPickerPrimitive.Root
      hideWhenSingleBranch
      className={cn('flex items-center gap-1', className)}
      {...rest}
    >
      <BranchPickerPrimitive.Previous asChild>
        <TooltipIconButton tooltip='Previous' size='sm'>
          <ChevronLeftIcon className='h-3 w-3' />
        </TooltipIconButton>
      </BranchPickerPrimitive.Previous>
      <span className='text-xs text-zinc-500 dark:text-zinc-400'>
        <BranchPickerPrimitive.Number /> / <BranchPickerPrimitive.Count />
      </span>
      <BranchPickerPrimitive.Next asChild>
        <TooltipIconButton tooltip='Next' size='sm'>
          <ChevronRightIcon className='h-3 w-3' />
        </TooltipIconButton>
      </BranchPickerPrimitive.Next>
    </BranchPickerPrimitive.Root>
  )
}

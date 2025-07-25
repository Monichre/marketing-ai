"use client";

import { AssistantRuntimeProvider } from "@assistant-ui/react";
import { Thread } from "@/components/ui/assistant/thread";
import { useChatRuntime } from "@assistant-ui/react-ai-sdk";

export const Assistant = () => {
  const runtime = useChatRuntime({
    api: "/api/ai/assistant",
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <div className="h-full w-full">
        <Thread />
      </div>
    </AssistantRuntimeProvider>
  );
};
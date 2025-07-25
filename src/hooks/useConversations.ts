import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useUser } from '@clerk/nextjs';
import type { Conversation, Message } from '@/lib/db/schema';

interface ConversationWithLastMessage extends Conversation {
  messages: Message[];
}

export function useConversations() {
  const { user } = useUser();
  
  return useQuery<ConversationWithLastMessage[]>({
    queryKey: ['conversations', user?.id],
    queryFn: async () => {
      const res = await fetch('/api/chat');
      if (!res.ok) {
        throw new Error('Failed to fetch conversations');
      }
      return res.json();
    },
    enabled: !!user?.id,
  });
}

export function useConversation(conversationId: string | null) {
  const { user } = useUser();
  
  return useQuery<Conversation & { messages: Message[] }>({
    queryKey: ['conversation', conversationId],
    queryFn: async () => {
      const res = await fetch(`/api/chat?conversationId=${conversationId}`);
      if (!res.ok) {
        throw new Error('Failed to fetch conversation');
      }
      return res.json();
    },
    enabled: !!user?.id && !!conversationId,
  });
}

export function useDeleteConversation() {
  const queryClient = useQueryClient();
  const { user } = useUser();
  
  return useMutation({
    mutationFn: async (conversationId: string) => {
      const res = await fetch(`/api/chat/${conversationId}`, {
        method: 'DELETE',
      });
      
      if (!res.ok) {
        throw new Error('Failed to delete conversation');
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations', user?.id] });
    },
  });
}
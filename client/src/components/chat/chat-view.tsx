import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import MessageBubble from "./message-bubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

interface ChatViewProps {
  conversationId: string;
  onBack?: () => void;
}

export default function ChatView({ conversationId, onBack }: ChatViewProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messageContent, setMessageContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Handle Marsh Bot special case
  const isMarshBot = conversationId === 'marshbot';

  const { data: messages, isLoading: loadingMessages } = useQuery({
    queryKey: ['/api/conversations', conversationId, 'messages'],
    enabled: !isMarshBot,
  });

  const { data: conversation, isLoading: loadingConversation } = useQuery({
    queryKey: ['/api/conversations', conversationId],
    enabled: !isMarshBot,
  });

  // Mock messages for Marsh Bot
  const marshBotMessages = [
    {
      id: '1',
      content: "Hi! I'm Marsh Bot, your AI study assistant. I can help you with coursework, answer questions, or provide explanations. How can I assist you today? 🤖",
      isFromBot: true,
      createdAt: new Date().toISOString(),
      sender: null,
    }
  ];

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (isMarshBot) {
        return apiRequest('POST', '/api/marshbot/chat', { message: content });
      } else {
        return apiRequest('POST', `/api/conversations/${conversationId}/messages`, { content });
      }
    },
    onSuccess: () => {
      setMessageContent("");
      if (!isMarshBot) {
        queryClient.invalidateQueries({ queryKey: ['/api/conversations', conversationId, 'messages'] });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!messageContent.trim()) return;
    sendMessageMutation.mutate(messageContent.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, marshBotMessages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [messageContent]);

  const displayMessages = isMarshBot ? marshBotMessages : messages || [];
  const isLoading = isMarshBot ? false : (loadingMessages || loadingConversation);

  // Get conversation info
  let conversationName = 'Marsh Bot';
  let conversationStatus = 'Online • AI Assistant';
  let conversationAvatar = null;

  if (!isMarshBot && conversation && typeof conversation === 'object') {
    const otherParticipant = conversation.participants && Array.isArray(conversation.participants) 
      ? conversation.participants.find((p: any) => p.user?.id !== user?.id)
      : null;
    if (otherParticipant) {
      conversationName = otherParticipant.user.firstName && otherParticipant.user.lastName
        ? `${otherParticipant.user.firstName} ${otherParticipant.user.lastName}`
        : otherParticipant.user.username || 'Unknown User';
      conversationStatus = 'Online';
      conversationAvatar = otherParticipant.user.profileImageUrl;
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-neutral-200 bg-white">
        <div className="flex items-center space-x-3">
          {onBack && (
            <Button variant="ghost" size="sm" onClick={onBack} data-testid="button-back-to-list">
              <i className="fas fa-arrow-left"></i>
            </Button>
          )}
          {isMarshBot ? (
            <div className="w-10 h-10 bg-gradient-to-br from-accent to-purple-600 rounded-full flex items-center justify-center">
              <i className="fas fa-robot text-white"></i>
            </div>
          ) : (
            <Avatar className="w-10 h-10" data-testid="img-chat-avatar">
              <AvatarImage src={conversationAvatar} />
              <AvatarFallback>
                {conversationName.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
          )}
          <div>
            <h3 className="font-semibold text-neutral-900" data-testid="text-conversation-name">
              {conversationName}
            </h3>
            <p className={`text-sm ${isMarshBot ? 'text-secondary' : 'text-neutral-500'}`}>
              {conversationStatus}
            </p>
          </div>
          {isMarshBot && (
            <Badge variant="secondary" className="bg-accent text-white ml-2">AI Assistant</Badge>
          )}
        </div>
        <Button variant="ghost" size="sm" data-testid="button-chat-options">
          <i className="fas fa-ellipsis-v"></i>
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-neutral-50">
        {isLoading ? (
          <div className="space-y-4 max-w-4xl mx-auto">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start space-x-3">
                <Skeleton className="w-8 h-8 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-16 w-3/4 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4 max-w-4xl mx-auto">
            {displayMessages && Array.isArray(displayMessages) && displayMessages.map((message: any, index: number) => (
              <MessageBubble 
                key={message?.id || index} 
                message={message} 
                isOwnMessage={message?.senderId === user?.id}
                isFromBot={message?.isFromBot || isMarshBot}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-neutral-200 bg-white">
        <div className="flex items-end space-x-3">
          <Button variant="ghost" size="sm" className="text-neutral-400 hover:text-neutral-600 mb-2" data-testid="button-attach-file">
            <i className="fas fa-paperclip"></i>
          </Button>
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              placeholder={isMarshBot ? "Message Marsh Bot..." : "Type a message..."}
              className="resize-none border-neutral-200 focus:ring-2 focus:ring-primary focus:border-transparent min-h-[44px] max-h-32"
              rows={1}
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              onKeyPress={handleKeyPress}
              data-testid="textarea-message-input"
            />
            {isMarshBot && (
              <div className="absolute right-2 bottom-2 text-xs text-neutral-400 pointer-events-none">
                Type @marsh to summon me in group chats
              </div>
            )}
          </div>
          <Button 
            className={isMarshBot ? "bg-accent hover:bg-purple-600" : "bg-primary hover:bg-blue-600"}
            onClick={handleSendMessage}
            disabled={!messageContent.trim() || sendMessageMutation.isPending}
            data-testid="button-send-message"
          >
            {sendMessageMutation.isPending ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              <i className="fas fa-paper-plane"></i>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

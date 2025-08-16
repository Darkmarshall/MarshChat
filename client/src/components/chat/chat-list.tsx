import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface ChatListProps {
  conversations: any[];
  onConversationSelect: (conversationId: string) => void;
  selectedConversationId: string | null;
  isLoading: boolean;
}

export default function ChatList({ conversations, onConversationSelect, selectedConversationId, isLoading }: ChatListProps) {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4">
        <div className="relative">
          <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400"></i>
          <Input 
            type="text" 
            placeholder="Search conversations..." 
            className="pl-10"
            data-testid="input-search-conversations"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          // Loading skeletons
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center p-4 border-b border-neutral-100">
              <Skeleton className="w-12 h-12 rounded-full" />
              <div className="ml-3 flex-1">
                <Skeleton className="h-4 w-24 mb-1" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="w-5 h-5 rounded-full" />
            </div>
          ))
        ) : (
          <>
            {/* Marsh Bot Chat - Always first */}
            <div 
              className={cn(
                "flex items-center p-4 hover:bg-neutral-50 cursor-pointer border-b border-neutral-100",
                selectedConversationId === 'marshbot' && "bg-blue-50"
              )}
              onClick={() => onConversationSelect('marshbot')}
              data-testid="chat-item-marshbot"
            >
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-accent to-purple-600 rounded-full flex items-center justify-center">
                  <i className="fas fa-robot text-white"></i>
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-secondary rounded-full border-2 border-white"></div>
              </div>
              <div className="ml-3 flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-neutral-900">Marsh Bot</h3>
                  <span className="text-xs text-neutral-500">Online</span>
                </div>
                <p className="text-sm text-neutral-600 truncate">Ready to help with your studies! 🤖</p>
              </div>
              <div className="ml-2">
                <Badge variant="secondary" className="bg-accent text-white">AI</Badge>
              </div>
            </div>

            {/* Regular conversations */}
            {conversations.map((conversation) => {
              const otherParticipant = conversation.participants.find((p: any) => p.user.id !== 'current-user');
              const displayName = otherParticipant?.user.firstName && otherParticipant?.user.lastName
                ? `${otherParticipant.user.firstName} ${otherParticipant.user.lastName}`
                : otherParticipant?.user.username || 'Unknown User';

              return (
                <div 
                  key={conversation.id}
                  className={cn(
                    "flex items-center p-4 hover:bg-neutral-50 cursor-pointer border-b border-neutral-100",
                    selectedConversationId === conversation.id && "bg-blue-50"
                  )}
                  onClick={() => onConversationSelect(conversation.id)}
                  data-testid={`chat-item-${conversation.id}`}
                >
                  <div className="relative">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={otherParticipant?.user.profileImageUrl} />
                      <AvatarFallback>
                        {otherParticipant?.user.firstName?.[0]}{otherParticipant?.user.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-secondary rounded-full border-2 border-white"></div>
                  </div>
                  <div className="ml-3 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-neutral-900 truncate" data-testid="text-conversation-name">
                        {displayName}
                      </h3>
                      <span className="text-xs text-neutral-500">
                        {conversation.lastMessage && formatDistanceToNow(new Date(conversation.lastMessage.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-600 truncate" data-testid="text-last-message">
                      {conversation.lastMessage?.content || 'No messages yet'}
                    </p>
                  </div>
                  {conversation.unreadCount > 0 && (
                    <div className="ml-2">
                      <span className="bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {conversation.unreadCount}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}

        {/* Empty state */}
        {!isLoading && conversations.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12" data-testid="text-no-conversations">
            <i className="fas fa-comments text-neutral-300 text-4xl mb-4"></i>
            <h3 className="text-lg font-semibold text-neutral-700 mb-2">No conversations yet</h3>
            <p className="text-neutral-500 text-center">Start chatting with your classmates or Marsh Bot!</p>
          </div>
        )}
      </div>
    </div>
  );
}

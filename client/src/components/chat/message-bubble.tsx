import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: {
    id: string;
    content: string;
    createdAt: string;
    senderId?: string;
    isFromBot?: boolean;
    sender?: {
      id: string;
      username: string;
      firstName?: string;
      lastName?: string;
      profileImageUrl?: string;
    };
  };
  isOwnMessage: boolean;
  isFromBot: boolean;
}

export default function MessageBubble({ message, isOwnMessage, isFromBot }: MessageBubbleProps) {
  const { user } = useAuth();

  if (isFromBot) {
    return (
      <div className="flex items-start space-x-3" data-testid="message-bot">
        <div className="w-8 h-8 bg-gradient-to-br from-accent to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-robot text-white text-sm"></i>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white p-3 rounded-lg rounded-tl-sm max-w-lg">
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          <span className="text-xs opacity-75 block mt-1">
            {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
          </span>
        </div>
      </div>
    );
  }

  if (isOwnMessage) {
    return (
      <div className="flex items-start space-x-3 justify-end" data-testid="message-own">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-3 rounded-lg rounded-tr-sm max-w-sm">
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          <span className="text-xs opacity-75 block mt-1">
            {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
          </span>
        </div>
        <Avatar className="w-8 h-8 flex-shrink-0" data-testid="img-own-avatar">
          <AvatarImage src={user?.profileImageUrl} />
          <AvatarFallback>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </AvatarFallback>
        </Avatar>
      </div>
    );
  }

  const senderName = message.sender?.firstName && message.sender?.lastName
    ? `${message.sender.firstName} ${message.sender.lastName}`
    : message.sender?.username || 'Unknown User';

  return (
    <div className="flex items-start space-x-3" data-testid="message-other">
      <Avatar className="w-8 h-8 flex-shrink-0" data-testid="img-sender-avatar">
        <AvatarImage src={message.sender?.profileImageUrl} />
        <AvatarFallback>
          {message.sender?.firstName?.[0]}{message.sender?.lastName?.[0]}
        </AvatarFallback>
      </Avatar>
      <div className="bg-white border border-neutral-200 p-3 rounded-lg rounded-tl-sm max-w-sm">
        <div className="text-xs text-neutral-500 mb-1" data-testid="text-sender-name">
          {senderName}
        </div>
        <p className="text-sm text-neutral-800 whitespace-pre-wrap">{message.content}</p>
        <span className="text-xs text-neutral-500 block mt-1">
          {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
        </span>
      </div>
    </div>
  );
}

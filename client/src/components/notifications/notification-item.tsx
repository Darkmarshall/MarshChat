import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface NotificationItemProps {
  notification: {
    id: string;
    type: string;
    title: string;
    content: string;
    isRead: boolean;
    createdAt: string;
    fromUser?: {
      id: string;
      username: string;
      firstName?: string;
      lastName?: string;
      profileImageUrl?: string;
    };
  };
}

export default function NotificationItem({ notification }: NotificationItemProps) {
  const markAsReadMutation = useMutation({
    mutationFn: () => apiRequest('PATCH', `/api/notifications/${notification.id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/counts'] });
    },
  });

  const handleClick = () => {
    if (!notification.isRead) {
      markAsReadMutation.mutate();
    }
  };

  const getNotificationIcon = () => {
    switch (notification.type) {
      case 'message':
        return { icon: 'fas fa-comment', color: 'bg-blue-500' };
      case 'post_like':
        return { icon: 'fas fa-heart', color: 'bg-red-500' };
      case 'post_comment':
        return { icon: 'fas fa-comment-dots', color: 'bg-green-500' };
      case 'friend_request':
        return { icon: 'fas fa-user-plus', color: 'bg-orange-500' };
      case 'mention':
        return { icon: 'fas fa-at', color: 'bg-purple-500' };
      case 'bot_suggestion':
        return { icon: 'fas fa-robot', color: 'bg-accent' };
      default:
        return { icon: 'fas fa-bell', color: 'bg-neutral-500' };
    }
  };

  const { icon, color } = getNotificationIcon();
  const isUnread = !notification.isRead;

  return (
    <div 
      className={cn(
        "p-4 rounded-lg cursor-pointer transition-colors",
        isUnread 
          ? "bg-blue-50 border-l-4 border-primary" 
          : "bg-white border border-neutral-200",
        "hover:shadow-sm"
      )}
      onClick={handleClick}
      data-testid={`notification-${notification.id}`}
    >
      <div className="flex items-start space-x-3">
        {notification.fromUser ? (
          <Avatar className="w-10 h-10" data-testid="img-notification-avatar">
            <AvatarImage src={notification.fromUser.profileImageUrl} />
            <AvatarFallback>
              {notification.fromUser.firstName?.[0]}{notification.fromUser.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
        ) : (
          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", color)}>
            <i className={cn(icon, "text-white text-sm")}></i>
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className={cn(
            "text-sm",
            isUnread ? "text-neutral-900 font-medium" : "text-neutral-800"
          )} data-testid="text-notification-content">
            {notification.content}
          </p>
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-neutral-500" data-testid="text-notification-time">
              {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
            </p>
            {isUnread && (
              <div className="w-2 h-2 bg-primary rounded-full" data-testid="indicator-unread"></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface User {
  id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
}

interface UserMenuProps {
  user: User;
  currentUserId: string;
  areFriends?: boolean;
  friendshipStatus?: string | null;
}

export default function UserMenu({ user, currentUserId, areFriends, friendshipStatus }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const sendFriendRequestMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/friend-requests', { addresseeId: user.id }),
  });

  const blockUserMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/users/block', { userId: user.id }),
  });

  const reportUserMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/users/report', { userId: user.id }),
  });

  const handleInspectProfile = () => {
    // Navigate to user profile
    window.location.href = `/users/${user.username}`;
  };

  const handleSendMessage = () => {
    // Create or navigate to conversation
    console.log('Send message to:', user.id);
  };

  const handleAddFriend = () => {
    sendFriendRequestMutation.mutate();
  };

  const handleBlock = () => {
    if (confirm(`Are you sure you want to block ${user.firstName} ${user.lastName}?`)) {
      blockUserMutation.mutate();
    }
  };

  const handleReport = () => {
    if (confirm(`Report ${user.firstName} ${user.lastName} for inappropriate behavior?`)) {
      reportUserMutation.mutate();
    }
  };

  const displayName = user.firstName && user.lastName 
    ? `${user.firstName} ${user.lastName}`
    : user.username;

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-auto p-1"
          onContextMenu={(e) => {
            e.preventDefault();
            setIsOpen(true);
          }}
          data-testid={`button-user-menu-${user.id}`}
        >
          <Avatar className="w-8 h-8">
            <AvatarImage src={user.profileImageUrl} />
            <AvatarFallback className="text-xs">
              {user.firstName?.[0]}{user.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48" data-testid="menu-user-options">
        <div className="px-2 py-1.5 text-sm font-medium text-neutral-900">
          {displayName}
        </div>
        <div className="px-2 py-1 text-xs text-neutral-500">
          {user.username}
        </div>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={handleInspectProfile} data-testid="menu-item-inspect">
          <i className="fas fa-eye mr-2 w-4"></i>
          Inspect Profile
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={handleSendMessage} data-testid="menu-item-message">
          <i className="fas fa-comment mr-2 w-4"></i>
          Send Message
        </DropdownMenuItem>
        
        {!areFriends && friendshipStatus !== 'pending' && (
          <DropdownMenuItem 
            onClick={handleAddFriend}
            disabled={sendFriendRequestMutation.isPending}
            data-testid="menu-item-add-friend"
          >
            <i className="fas fa-user-plus mr-2 w-4"></i>
            Add Friend
          </DropdownMenuItem>
        )}
        
        {friendshipStatus === 'pending' && (
          <DropdownMenuItem disabled data-testid="menu-item-request-sent">
            <i className="fas fa-clock mr-2 w-4"></i>
            Request Sent
          </DropdownMenuItem>
        )}
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          onClick={handleBlock}
          className="text-orange-600 focus:text-orange-600"
          disabled={blockUserMutation.isPending}
          data-testid="menu-item-block"
        >
          <i className="fas fa-ban mr-2 w-4"></i>
          Block User
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          onClick={handleReport}
          className="text-red-600 focus:text-red-600"
          disabled={reportUserMutation.isPending}
          data-testid="menu-item-report"
        >
          <i className="fas fa-flag mr-2 w-4"></i>
          Report User
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";

interface ProfileHeaderProps {
  user: {
    id: string;
    username: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
    bio?: string;
    email?: string;
    createdAt: string;
  };
  isOwnProfile?: boolean;
  friendsCount?: number;
  mutualFriendsCount?: number;
}

export default function ProfileHeader({ 
  user, 
  isOwnProfile = true, 
  friendsCount = 24,
  mutualFriendsCount = 0 
}: ProfileHeaderProps) {
  const displayName = user.firstName && user.lastName 
    ? `${user.firstName} ${user.lastName}`
    : user.username;

  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="flex items-start space-x-6">
          <div className="relative">
            <Avatar className="w-24 h-24" data-testid="img-profile-avatar">
              <AvatarImage src={user.profileImageUrl} />
              <AvatarFallback className="text-2xl">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            {isOwnProfile && (
              <Button 
                size="sm" 
                className="absolute bottom-0 right-0 rounded-full p-2 h-8 w-8"
                data-testid="button-edit-avatar"
              >
                <i className="fas fa-camera text-sm"></i>
              </Button>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-neutral-900 mb-1" data-testid="text-profile-name">
                  {displayName}
                </h2>
                <p className="text-neutral-600 mb-2" data-testid="text-profile-username">
                  {user.username}
                </p>
                {user.bio && (
                  <p className="text-neutral-700 mb-4 max-w-md" data-testid="text-profile-bio">
                    {user.bio}
                  </p>
                )}
                <div className="flex items-center space-x-4 text-sm text-neutral-600">
                  <span data-testid="text-join-date">
                    <i className="fas fa-calendar mr-1"></i>
                    Joined {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                  </span>
                  <span data-testid="text-friends-count">
                    <i className="fas fa-users mr-1"></i>
                    {friendsCount} classmates
                  </span>
                  {!isOwnProfile && mutualFriendsCount > 0 && (
                    <span className="text-primary" data-testid="text-mutual-friends">
                      <i className="fas fa-user-friends mr-1"></i>
                      {mutualFriendsCount} mutual friends
                    </span>
                  )}
                </div>
              </div>
              {!isOwnProfile && (
                <div className="flex items-center space-x-2">
                  <Button size="sm" data-testid="button-send-message">
                    <i className="fas fa-comment mr-1"></i>
                    Message
                  </Button>
                  <Button size="sm" variant="outline" data-testid="button-add-friend">
                    <i className="fas fa-user-plus mr-1"></i>
                    Add Friend
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

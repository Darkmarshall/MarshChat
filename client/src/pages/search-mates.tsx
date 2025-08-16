import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function SearchMates() {
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['/api/users/search', { q: searchQuery }],
    enabled: searchQuery.length > 2,
  });

  const { data: friendRequests } = useQuery({
    queryKey: ['/api/friend-requests'],
  });

  return (
    <div>
      <header className="bg-white border-b border-neutral-200 px-4 py-4 md:px-6 md:py-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900" data-testid="text-page-title">Search for Mates</h1>
          <p className="text-neutral-600">Find and connect with your classmates</p>
        </div>
      </header>

      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400"></i>
            <Input
              placeholder="Search by name or username..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
          </div>
        </div>

        {/* Friend Requests Section */}
        {friendRequests && friendRequests.length > 0 && (
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-neutral-900 mb-4">Friend Requests</h2>
            <div className="space-y-3">
              {friendRequests.map((request: any) => (
                <Card key={request.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Avatar data-testid="img-user-avatar">
                          <AvatarImage src={request.requester.profileImageUrl} />
                          <AvatarFallback>
                            {request.requester.firstName?.[0]}{request.requester.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-neutral-900" data-testid="text-user-name">
                            {request.requester.firstName} {request.requester.lastName}
                          </p>
                          <p className="text-sm text-neutral-500" data-testid="text-username">
                            {request.requester.username}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button size="sm" data-testid="button-accept-request">
                          Accept
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-decline-request">
                          Decline
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Search Results */}
        {searchQuery.length > 2 && (
          <div>
            <h2 className="text-lg font-semibold text-neutral-900 mb-4">Search Results</h2>
            {isLoading ? (
              <div className="text-center py-8" data-testid="text-searching">
                <i className="fas fa-spinner fa-spin text-neutral-400 text-2xl mb-2"></i>
                <p className="text-neutral-500">Searching...</p>
              </div>
            ) : searchResults?.length === 0 ? (
              <div className="text-center py-8" data-testid="text-no-results">
                <i className="fas fa-user-friends text-neutral-300 text-3xl mb-2"></i>
                <p className="text-neutral-500">No users found matching "{searchQuery}"</p>
              </div>
            ) : (
              <div className="space-y-3">
                {searchResults?.map((user: any) => (
                  <Card key={user.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar data-testid="img-search-user-avatar">
                            <AvatarImage src={user.profileImageUrl} />
                            <AvatarFallback>
                              {user.firstName?.[0]}{user.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-neutral-900" data-testid="text-search-user-name">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-sm text-neutral-500" data-testid="text-search-username">
                              {user.username}
                            </p>
                            {user.bio && (
                              <p className="text-sm text-neutral-600 mt-1">{user.bio}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {user.areFriends ? (
                            <Badge variant="secondary">Friends</Badge>
                          ) : user.friendshipStatus === 'pending' ? (
                            <Badge variant="outline">Request Sent</Badge>
                          ) : (
                            <Button size="sm" data-testid="button-add-friend">
                              <i className="fas fa-user-plus mr-1"></i>
                              Add Friend
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Initial State */}
        {searchQuery.length <= 2 && (!friendRequests || friendRequests.length === 0) && (
          <div className="text-center py-12" data-testid="text-search-prompt">
            <i className="fas fa-search text-neutral-300 text-4xl mb-4"></i>
            <h3 className="text-lg font-semibold text-neutral-700 mb-2">Find Your Classmates</h3>
            <p className="text-neutral-500">Start typing to search for students in your class</p>
          </div>
        )}
      </div>
    </div>
  );
}

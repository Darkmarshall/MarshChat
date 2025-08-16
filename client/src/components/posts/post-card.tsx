import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

interface PostCardProps {
  post: {
    id: string;
    content: string;
    createdAt: string;
    mediaUrls?: string[];
    mediaTypes?: string[];
    isLiked: boolean;
    likesCount: number;
    commentsCount: number;
    author: {
      id: string;
      username: string;
      firstName?: string;
      lastName?: string;
      profileImageUrl?: string;
    };
  };
}

export default function PostCard({ post }: PostCardProps) {
  const [showComments, setShowComments] = useState(false);

  const likeMutation = useMutation({
    mutationFn: () => 
      post.isLiked 
        ? apiRequest('DELETE', `/api/posts/${post.id}/like`)
        : apiRequest('POST', `/api/posts/${post.id}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    },
  });

  const displayName = post.author.firstName && post.author.lastName 
    ? `${post.author.firstName} ${post.author.lastName}`
    : post.author.username;

  return (
    <article className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-6" data-testid={`post-${post.id}`}>
      <div className="flex items-start space-x-4">
        <Avatar className="w-12 h-12" data-testid="img-post-author-avatar">
          <AvatarImage src={post.author.profileImageUrl} />
          <AvatarFallback>
            {post.author.firstName?.[0]}{post.author.lastName?.[0]}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold text-neutral-900" data-testid="text-post-author">
                {displayName}
              </h3>
              <p className="text-sm text-neutral-500" data-testid="text-post-time">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </p>
            </div>
            <button className="text-neutral-400 hover:text-neutral-600" data-testid="button-post-options">
              <i className="fas fa-ellipsis-h"></i>
            </button>
          </div>
          
          <div className="mb-4">
            <p className="text-neutral-800 mb-4" data-testid="text-post-content">
              {post.content}
            </p>
            
            {/* Media attachments */}
            {post.mediaUrls && post.mediaUrls.length > 0 && (
              <div className="space-y-3">
                {post.mediaUrls.map((url, index) => {
                  const mediaType = post.mediaTypes?.[index] || '';
                  
                  if (mediaType.startsWith('image/')) {
                    return (
                      <img 
                        key={index}
                        src={url} 
                        alt="Post attachment"
                        className="rounded-lg w-full h-48 object-cover"
                        data-testid="img-post-media"
                      />
                    );
                  } else if (mediaType.startsWith('video/')) {
                    return (
                      <video 
                        key={index}
                        src={url} 
                        controls
                        className="rounded-lg w-full h-48"
                        data-testid="video-post-media"
                      />
                    );
                  } else if (mediaType === 'application/pdf') {
                    return (
                      <div key={index} className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
                        <div className="flex items-center space-x-3">
                          <i className="fas fa-file-pdf text-red-500 text-xl"></i>
                          <div className="flex-1">
                            <p className="font-medium text-neutral-900">PDF Document</p>
                            <p className="text-sm text-neutral-500">Click to view</p>
                          </div>
                          <Button size="sm" variant="outline" data-testid="button-view-pdf">
                            <i className="fas fa-external-link-alt mr-1"></i>
                            View
                          </Button>
                        </div>
                      </div>
                    );
                  } else if (mediaType.startsWith('audio/')) {
                    return (
                      <div key={index} className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
                        <div className="flex items-center space-x-3">
                          <i className="fas fa-file-audio text-primary text-xl"></i>
                          <div className="flex-1">
                            <p className="font-medium text-neutral-900">Audio Recording</p>
                            <audio src={url} controls className="w-full mt-2" data-testid="audio-post-media" />
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            )}
            
            {/* Marsh Bot Response */}
            {post.content.includes('@marsh') && (
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-4 border-l-4 border-accent mb-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-accent to-purple-600 rounded-full flex items-center justify-center">
                    <i className="fas fa-robot text-white text-sm"></i>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="font-semibold text-accent">Marsh Bot</span>
                      <Badge variant="secondary" className="bg-accent text-white">AI Assistant</Badge>
                    </div>
                    <p className="text-neutral-800 text-sm">
                      I see you mentioned me! I'm here to help with any questions you have about your studies. Feel free to ask me anything! 🤖
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <button 
                className={cn(
                  "flex items-center space-x-2 transition-colors",
                  post.isLiked 
                    ? "text-red-500" 
                    : "text-neutral-600 hover:text-red-500"
                )}
                onClick={() => likeMutation.mutate()}
                disabled={likeMutation.isPending}
                data-testid="button-like-post"
              >
                <i className={post.isLiked ? "fas fa-heart" : "far fa-heart"}></i>
                <span className="text-sm">{post.likesCount}</span>
              </button>
              <button 
                className="flex items-center space-x-2 text-neutral-600 hover:text-primary transition-colors"
                onClick={() => setShowComments(!showComments)}
                data-testid="button-toggle-comments"
              >
                <i className="far fa-comment"></i>
                <span className="text-sm">{post.commentsCount} thoughts</span>
              </button>
              <button className="flex items-center space-x-2 text-neutral-600 hover:text-secondary transition-colors" data-testid="button-share-post">
                <i className="fas fa-share"></i>
                <span className="text-sm">Share</span>
              </button>
            </div>
          </div>
          
          {/* Comments section would go here */}
          {showComments && (
            <div className="mt-4 pt-4 border-t border-neutral-200" data-testid="section-comments">
              <p className="text-sm text-neutral-500">Comments coming soon...</p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

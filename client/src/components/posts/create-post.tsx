import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function CreatePost() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState("public");

  const createPostMutation = useMutation({
    mutationFn: async (data: { content: string; visibility: string }) => {
      const formData = new FormData();
      formData.append('content', data.content);
      formData.append('visibility', data.visibility);
      
      return apiRequest('POST', '/api/posts', formData);
    },
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: "Post created",
        description: "Your idea has been shared with your classmates!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!content.trim()) return;
    
    createPostMutation.mutate({
      content: content.trim(),
      visibility,
    });
  };

  if (!user || typeof user !== 'object') return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-6">
      <div className="flex items-start space-x-4">
        <Avatar className="w-12 h-12" data-testid="img-current-user-avatar">
          <AvatarImage src={user?.profileImageUrl || undefined} />
          <AvatarFallback>
            {user?.firstName?.[0] || 'U'}{user?.lastName?.[0] || ''}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <Textarea
            placeholder="Share an idea with your classmates..."
            className="resize-none border-neutral-200 focus:ring-2 focus:ring-primary focus:border-transparent"
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            data-testid="textarea-post-content"
          />
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center space-x-4">
              <button className="flex items-center space-x-2 text-neutral-600 hover:text-primary" data-testid="button-add-photo">
                <i className="fas fa-image"></i>
                <span className="text-sm">Photo</span>
              </button>
              <button className="flex items-center space-x-2 text-neutral-600 hover:text-primary" data-testid="button-add-video">
                <i className="fas fa-video"></i>
                <span className="text-sm">Video</span>
              </button>
              <button className="flex items-center space-x-2 text-neutral-600 hover:text-primary" data-testid="button-add-pdf">
                <i className="fas fa-file-pdf"></i>
                <span className="text-sm">PDF</span>
              </button>
              <button className="flex items-center space-x-2 text-neutral-600 hover:text-primary" data-testid="button-add-audio">
                <i className="fas fa-microphone"></i>
                <span className="text-sm">Audio</span>
              </button>
            </div>
            <div className="flex items-center space-x-3">
              <Select value={visibility} onValueChange={setVisibility}>
                <SelectTrigger className="w-32" data-testid="select-post-visibility">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="friends">Friends Only</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                onClick={handleSubmit}
                disabled={!content.trim() || createPostMutation.isPending}
                data-testid="button-share-post"
              >
                {createPostMutation.isPending ? 'Sharing...' : 'Share'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

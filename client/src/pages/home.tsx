import { useQuery } from "@tanstack/react-query";
import CreatePost from "@/components/posts/create-post";
import PostCard from "@/components/posts/post-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: posts, isLoading } = useQuery({
    queryKey: ['/api/posts'],
  });

  return (
    <div>
      <header className="bg-white border-b border-neutral-200 px-4 py-4 md:px-6 md:py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900" data-testid="text-page-title">Idea Page</h1>
            <p className="text-neutral-600">Share your thoughts with classmates</p>
          </div>
          <Button data-testid="button-new-idea">
            <i className="fas fa-plus mr-2"></i>New Idea
          </Button>
        </div>
      </header>

      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <CreatePost />
        
        <div className="space-y-6">
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <div className="flex items-start space-x-4">
                  <Skeleton className="w-12 h-12 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-4 w-24 mb-4" />
                    <Skeleton className="h-20 w-full mb-4" />
                    <div className="flex items-center space-x-4">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : posts && Array.isArray(posts) && posts.length === 0 ? (
            <div className="text-center py-12" data-testid="text-no-posts">
              <i className="fas fa-lightbulb text-neutral-300 text-4xl mb-4"></i>
              <h3 className="text-lg font-semibold text-neutral-700 mb-2">No ideas yet</h3>
              <p className="text-neutral-500">Be the first to share an idea with your classmates!</p>
            </div>
          ) : (
            posts && Array.isArray(posts) && posts.map((post: any) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

import { useAuth } from "@/hooks/useAuth";
import ProfileHeader from "@/components/profile/profile-header";
import { Card, CardContent } from "@/components/ui/card";

export default function Profile() {
  const { user } = useAuth();

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <header className="bg-white border-b border-neutral-200 px-4 py-4 md:px-6 md:py-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900" data-testid="text-page-title">Profile</h1>
          <p className="text-neutral-600">Your personal information and activity</p>
        </div>
      </header>

      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <ProfileHeader user={user} />

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg border border-neutral-200 p-4 text-center" data-testid="card-posts-stat">
            <div className="text-2xl font-bold text-primary">47</div>
            <div className="text-sm text-neutral-600">Ideas Posted</div>
          </div>
          <div className="bg-white rounded-lg border border-neutral-200 p-4 text-center" data-testid="card-thoughts-stat">
            <div className="text-2xl font-bold text-secondary">156</div>
            <div className="text-sm text-neutral-600">Thoughts</div>
          </div>
          <div className="bg-white rounded-lg border border-neutral-200 p-4 text-center" data-testid="card-likes-stat">
            <div className="text-2xl font-bold text-accent">89</div>
            <div className="text-sm text-neutral-600">Likes Received</div>
          </div>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-3 bg-neutral-50 rounded-lg" data-testid="activity-item">
                <i className="fas fa-lightbulb text-primary mt-1"></i>
                <div className="flex-1">
                  <p className="text-sm text-neutral-800">Posted about sustainable energy research</p>
                  <p className="text-xs text-neutral-500">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-neutral-50 rounded-lg" data-testid="activity-item">
                <i className="fas fa-comment text-secondary mt-1"></i>
                <div className="flex-1">
                  <p className="text-sm text-neutral-800">Added a thought to Mike's algorithm post</p>
                  <p className="text-xs text-neutral-500">4 hours ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-neutral-50 rounded-lg" data-testid="activity-item">
                <i className="fas fa-heart text-red-500 mt-1"></i>
                <div className="flex-1">
                  <p className="text-sm text-neutral-800">Liked Emma's chemistry study group post</p>
                  <p className="text-xs text-neutral-500">6 hours ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

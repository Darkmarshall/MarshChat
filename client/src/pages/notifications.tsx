import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import NotificationItem from "@/components/notifications/notification-item";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Notifications() {
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['/api/notifications'],
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => apiRequest('PATCH', '/api/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/counts'] });
    },
  });

  return (
    <div>
      <header className="bg-white border-b border-neutral-200 px-4 py-4 md:px-6 md:py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900" data-testid="text-page-title">Notifications</h1>
            <p className="text-neutral-600">Stay updated with your activities</p>
          </div>
          <Button 
            variant="ghost" 
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            data-testid="button-mark-all-read"
          >
            Mark all read
          </Button>
        </div>
      </header>

      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <div className="space-y-3">
          {isLoading ? (
            // Loading skeletons
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white border border-neutral-200 p-4 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </div>
            ))
          ) : notifications && Array.isArray(notifications) && notifications.length === 0 ? (
            <div className="text-center py-12" data-testid="text-no-notifications">
              <i className="fas fa-bell text-neutral-300 text-4xl mb-4"></i>
              <h3 className="text-lg font-semibold text-neutral-700 mb-2">No notifications</h3>
              <p className="text-neutral-500">You're all caught up!</p>
            </div>
          ) : (
            <div>
              {notifications && Array.isArray(notifications) && notifications.map((notification: any) => (
                <NotificationItem key={notification.id} notification={notification} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

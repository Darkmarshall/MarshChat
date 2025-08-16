import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

const navItems = [
  { id: 'ideas', path: '/', icon: 'fas fa-lightbulb', label: 'Ideas' },
  { id: 'inbox', path: '/inbox', icon: 'fas fa-comments', label: 'Inbox' },
  { id: 'notifications', path: '/notifications', icon: 'fas fa-bell', label: 'Alerts' },
  { id: 'profile', path: '/profile', icon: 'fas fa-user', label: 'Profile' },
];

export default function Navigation() {
  const [location, setLocation] = useLocation();
  
  const { data: counts } = useQuery({
    queryKey: ['/api/notifications/counts'],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 z-50 md:hidden">
      <div className="flex justify-around items-center py-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={cn(
              "flex flex-col items-center p-2",
              location === item.path ? "text-primary" : "text-neutral-500"
            )}
            onClick={() => setLocation(item.path)}
            data-testid={`nav-${item.id}`}
          >
            <div className="relative">
              <i className={cn(item.icon, "text-xl")}></i>
              {item.id === 'inbox' && counts?.messages > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {counts.messages > 99 ? '99+' : counts.messages}
                </span>
              )}
              {item.id === 'notifications' && counts?.notifications > 0 && (
                <span className="notification-dot absolute -top-1 -right-1 bg-secondary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {counts.notifications > 99 ? '99+' : counts.notifications}
                </span>
              )}
            </div>
            <span className={cn(
              "text-xs mt-1",
              location === item.path ? "text-primary font-medium" : "text-neutral-500"
            )}>
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}

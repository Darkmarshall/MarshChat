import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const sidebarItems = [
  { id: 'ideas', path: '/', icon: 'fas fa-lightbulb', label: 'Idea Page' },
  { id: 'inbox', path: '/inbox', icon: 'fas fa-comments', label: 'Inbox' },
  { id: 'notifications', path: '/notifications', icon: 'fas fa-bell', label: 'Notifications' },
  { id: 'search', path: '/search', icon: 'fas fa-user-friends', label: 'Search Mates' },
  { id: 'settings', path: '/settings', icon: 'fas fa-cog', label: 'Settings' },
];

export default function Sidebar() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  
  const { data: counts } = useQuery({
    queryKey: ['/api/notifications/counts'],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  return (
    <aside className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-white border-r border-neutral-200 flex-col z-40">
      <div className="p-6 border-b border-neutral-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
            <i className="fas fa-graduation-cap text-white text-lg"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold text-neutral-900" data-testid="text-app-name">ClassMate</h1>
            <p className="text-sm text-neutral-500">Student Hub</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {sidebarItems.map((item) => (
            <li key={item.id}>
              <button
                className={cn(
                  "w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors",
                  location === item.path
                    ? "bg-primary text-white"
                    : "text-neutral-700 hover:bg-neutral-100"
                )}
                onClick={() => setLocation(item.path)}
                data-testid={`sidebar-${item.id}`}
              >
                <div className="relative">
                  <i className={item.icon}></i>
                  {item.id === 'inbox' && counts?.messages > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                      {counts.messages > 9 ? '9+' : counts.messages}
                    </span>
                  )}
                  {item.id === 'notifications' && counts?.notifications > 0 && (
                    <span className="notification-dot absolute -top-1 -right-1 bg-secondary text-white text-xs rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                      {counts.notifications > 9 ? '9+' : counts.notifications}
                    </span>
                  )}
                </div>
                <span className="font-medium">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-neutral-200">
        <div 
          className="flex items-center space-x-3 p-3 rounded-lg hover:bg-neutral-50 cursor-pointer"
          onClick={() => setLocation('/profile')}
          data-testid="sidebar-profile"
        >
          <Avatar className="w-10 h-10">
            <AvatarImage src={user?.profileImageUrl} />
            <AvatarFallback>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-neutral-900 truncate" data-testid="text-user-display-name">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-neutral-500" data-testid="text-user-username">
              {user?.username}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

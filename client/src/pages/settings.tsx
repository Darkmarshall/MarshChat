import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    displayName: '',
    username: '',
    email: '',
    bio: '',
    showRealNameToMutuals: true,
    allowExternalInvitations: true,
    messageNotifications: true,
    postInteractions: true,
    marshBotSuggestions: true,
    marshBotStyle: 'friendly',
    autoRespondMentions: true,
  });

  useEffect(() => {
    if (user) {
      setSettings({
        displayName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
        username: user.username || '',
        email: user.email || '',
        bio: user.bio || '',
        showRealNameToMutuals: user.showRealNameToMutuals ?? true,
        allowExternalInvitations: user.allowExternalInvitations ?? true,
        messageNotifications: true,
        postInteractions: true,
        marshBotSuggestions: true,
        marshBotStyle: 'friendly',
        autoRespondMentions: true,
      });
    }
  }, [user]);

  const handleSave = () => {
    // TODO: Implement settings save
    toast({
      title: "Settings saved",
      description: "Your preferences have been updated.",
    });
  };

  return (
    <div>
      <header className="bg-white border-b border-neutral-200 px-4 py-4 md:px-6 md:py-6">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900" data-testid="text-page-title">Settings</h1>
          <p className="text-neutral-600">Manage your account and preferences</p>
        </div>
      </header>

      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <div className="space-y-6">
          {/* Account Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="displayName">Display Name</Label>
                <Input 
                  id="displayName"
                  value={settings.displayName}
                  onChange={(e) => setSettings(prev => ({ ...prev, displayName: e.target.value }))}
                  data-testid="input-display-name"
                />
              </div>
              <div>
                <Label htmlFor="username">Username</Label>
                <Input 
                  id="username"
                  value={settings.username}
                  onChange={(e) => setSettings(prev => ({ ...prev, username: e.target.value }))}
                  data-testid="input-username"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email"
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings(prev => ({ ...prev, email: e.target.value }))}
                  data-testid="input-email"
                />
              </div>
              <div>
                <Label htmlFor="bio">Bio</Label>
                <Textarea 
                  id="bio"
                  value={settings.bio}
                  onChange={(e) => setSettings(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell your classmates about yourself..."
                  data-testid="input-bio"
                />
              </div>
            </CardContent>
          </Card>

          {/* Privacy Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Privacy Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-900">Show real name to mutual friends</p>
                  <p className="text-sm text-neutral-600">Others will see @username instead</p>
                </div>
                <Switch 
                  checked={settings.showRealNameToMutuals}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, showRealNameToMutuals: checked }))}
                  data-testid="switch-real-name"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-900">Allow external invitations</p>
                  <p className="text-sm text-neutral-600">Let others invite you to private messages</p>
                </div>
                <Switch 
                  checked={settings.allowExternalInvitations}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, allowExternalInvitations: checked }))}
                  data-testid="switch-external-invitations"
                />
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-900">Message notifications</p>
                  <p className="text-sm text-neutral-600">Get notified of new messages</p>
                </div>
                <Switch 
                  checked={settings.messageNotifications}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, messageNotifications: checked }))}
                  data-testid="switch-message-notifications"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-900">Post interactions</p>
                  <p className="text-sm text-neutral-600">Likes, comments, and shares</p>
                </div>
                <Switch 
                  checked={settings.postInteractions}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, postInteractions: checked }))}
                  data-testid="switch-post-interactions"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-900">Marsh Bot suggestions</p>
                  <p className="text-sm text-neutral-600">AI study reminders and tips</p>
                </div>
                <Switch 
                  checked={settings.marshBotSuggestions}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, marshBotSuggestions: checked }))}
                  data-testid="switch-bot-suggestions"
                />
              </div>
            </CardContent>
          </Card>

          {/* Marsh Bot Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Marsh Bot Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="botStyle">Response Style</Label>
                <Select value={settings.marshBotStyle} onValueChange={(value) => setSettings(prev => ({ ...prev, marshBotStyle: value }))}>
                  <SelectTrigger data-testid="select-bot-style">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="friendly">Friendly & Detailed</SelectItem>
                    <SelectItem value="concise">Concise & Direct</SelectItem>
                    <SelectItem value="academic">Academic & Formal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-neutral-900">Auto-respond to @mentions</p>
                  <p className="text-sm text-neutral-600">Marsh Bot joins conversations when mentioned</p>
                </div>
                <Switch 
                  checked={settings.autoRespondMentions}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, autoRespondMentions: checked }))}
                  data-testid="switch-auto-respond"
                />
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={handleSave} data-testid="button-save-settings">
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

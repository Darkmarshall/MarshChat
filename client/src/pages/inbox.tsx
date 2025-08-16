import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ChatList from "@/components/chat/chat-list";
import ChatView from "@/components/chat/chat-view";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Inbox() {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const isMobile = useIsMobile();

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['/api/conversations'],
  });

  const handleConversationSelect = (conversationId: string) => {
    setSelectedConversationId(conversationId);
    if (isMobile) {
      setShowMobileChat(true);
    }
  };

  const handleBackToList = () => {
    setShowMobileChat(false);
    setSelectedConversationId(null);
  };

  return (
    <div>
      <header className="bg-white border-b border-neutral-200 px-4 py-4 md:px-6 md:py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900" data-testid="text-page-title">Inbox</h1>
            <p className="text-neutral-600">Messages and conversations</p>
          </div>
          <Button data-testid="button-new-chat">
            <i className="fas fa-edit mr-2"></i>New Chat
          </Button>
        </div>
      </header>

      <div className="flex h-screen">
        {/* Chat List */}
        <div className={`w-full md:w-1/3 border-r border-neutral-200 bg-white ${isMobile && showMobileChat ? 'hidden' : ''}`}>
          <ChatList 
            conversations={conversations || []}
            onConversationSelect={handleConversationSelect}
            selectedConversationId={selectedConversationId}
            isLoading={isLoading}
          />
        </div>

        {/* Chat View */}
        <div className={`flex-1 ${isMobile ? (showMobileChat ? 'block' : 'hidden') : 'flex'} flex-col`}>
          {selectedConversationId ? (
            <ChatView 
              conversationId={selectedConversationId}
              onBack={isMobile ? handleBackToList : undefined}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center bg-neutral-50" data-testid="text-no-conversation">
              <div className="text-center">
                <i className="fas fa-comments text-neutral-300 text-4xl mb-4"></i>
                <h3 className="text-lg font-semibold text-neutral-700 mb-2">Select a conversation</h3>
                <p className="text-neutral-500">Choose a chat to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

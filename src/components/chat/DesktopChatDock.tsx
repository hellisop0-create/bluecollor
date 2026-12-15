import React from 'react';
import { Minus, Maximize2, X } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../context/AuthContext';
import { ChatWindowContent } from './ChatWindowContent';

export function DesktopChatDock() {
  const { firebaseUser } = useAuth();
  const {
    conversations,
    openChatWindows,
    toggleMinimizeChatWindow,
    closeChatWindow,
  } = useMarketplace();

  if (!firebaseUser || openChatWindows.length === 0) return null;

  return (
    <div className="hidden md:flex fixed bottom-16 right-22 z-40 items-end gap-3 pointer-events-none">
      {openChatWindows.map((win) => {
        const conv = conversations.find((c) => c.id === win.conversationId);
        if (!conv) return null;
        const isCustomer = conv.customerId === firebaseUser.uid;
        const peerName = isCustomer ? conv.professionalName : conv.customerName;

        return (
          <div
            key={win.conversationId}
            className="pointer-events-auto w-80 bc-surface-elevated rounded-t-2xl overflow-hidden flex flex-col border-b-0"
          >
            {win.minimized ? (
              <div className="flex items-center justify-between px-3.5 py-2.5 bg-[var(--bc-bg-secondary)] border-b border-[var(--bc-border)]">
                <button
                  type="button"
                  onClick={() => toggleMinimizeChatWindow(win.conversationId)}
                  className="text-left text-sm font-semibold text-white truncate flex-1 cursor-pointer"
                >
                  {peerName}
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleMinimizeChatWindow(win.conversationId)}
                    aria-label="Expand chat"
                    className="p-1.5 rounded-lg hover:bg-white/10 text-[#A7B5C7] hover:text-white cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => closeChatWindow(win.conversationId)}
                    aria-label="Close chat"
                    className="p-1.5 rounded-lg hover:bg-white/10 text-[#A7B5C7] hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-[430px] flex flex-col">
                <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--bc-bg-elevated)] border-b border-[var(--bc-border)]">
                  <span className="text-[11px] font-medium text-[#8CC8FF] truncate">
                    Live Chat · Blue Collor
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleMinimizeChatWindow(win.conversationId)}
                      aria-label="Minimize chat"
                      className="p-1 rounded-md hover:bg-[var(--bc-bg-card)] text-[var(--bc-text-secondary)] hover:text-[var(--bc-text-primary)] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => closeChatWindow(win.conversationId)}
                      aria-label="Close chat"
                      className="p-1 rounded-md hover:bg-[var(--bc-bg-card)] text-[var(--bc-text-secondary)] hover:text-[var(--bc-text-primary)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 min-h-0">
                  <ChatWindowContent conversation={conv} compact />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

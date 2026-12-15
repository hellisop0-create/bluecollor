import React, { useEffect, useRef, useState } from 'react';
import { Send, Image as ImageIcon, CheckCheck, ArrowLeft, Loader2 } from 'lucide-react';
import { ChatMessage, Conversation } from '../../types/marketplace';
import {
  markConversationRead,
  sendChatMessage,
  subscribeConversationMessages,
} from '../../services/chat/chatService';
import { uploadFileToStorage } from '../../services/firebase/storage';
import { useAuth } from '../../context/AuthContext';
import { formatRelativeTime } from '../../utils/formatters';
import { ResilientImage } from '../common/ResilientImage';

interface ChatWindowContentProps {
  conversation: Conversation;
  onBack?: () => void;
  compact?: boolean;
}

export function ChatWindowContent({
  conversation,
  onBack,
  compact = false,
}: ChatWindowContentProps) {
  const { firebaseUser, userProfile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const uid = firebaseUser?.uid || '';
  const isCustomer = conversation.customerId === uid;
  const peerName = isCustomer ? conversation.professionalName : conversation.customerName;
  const peerPhoto = isCustomer ? conversation.professionalPhoto : conversation.customerPhoto;

  useEffect(() => {
    if (!uid) return;
    const unsub = subscribeConversationMessages(conversation.id, (msgs) => {
      setMessages(msgs);
      void markConversationRead(conversation.id, uid);
    });
    return unsub;
  }, [conversation.id, uid]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !text.trim() || sending) return;
    setSending(true);
    setError('');
    try {
      await sendChatMessage({
        conversation,
        senderId: uid,
        senderName: userProfile?.fullName || firebaseUser?.displayName || 'Member',
        text: text.trim(),
      });
      setText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uid) return;
    setUploadingImage(true);
    setError('');
    try {
      const url = await uploadFileToStorage(`chat/${conversation.id}/${uid}`, file);
      await sendChatMessage({
        conversation,
        senderId: uid,
        senderName: userProfile?.fullName || firebaseUser?.displayName || 'Member',
        imageUrl: url,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bc-bg-main)]">
      {/* Conversation Bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--bc-border)] bg-[var(--bc-bg-secondary)] shrink-0 safe-top">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to conversations"
            className="min-w-[44px] min-h-[44px] -ml-2 rounded-xl text-[var(--bc-text-secondary)] hover:text-[var(--bc-text-primary)] hover:bg-[var(--bc-bg-elevated)] cursor-pointer flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[var(--bc-border)]">
          <ResilientImage src={peerPhoto} alt={peerName} fallbackLabel={peerName.slice(0, 2)} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--bc-text-primary)] truncate">{peerName}</p>
          <p className="text-[11px] text-[var(--bc-text-secondary)] truncate">
            {isCustomer ? 'Service Professional' : 'Customer'}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div
        className={`flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[var(--bc-bg-main)] ${
          compact ? 'max-h-[300px]' : ''
        }`}
      >
        {messages.length === 0 ? (
          <div className="py-10 text-center text-xs text-[var(--bc-text-secondary)]">
            No messages yet. Start the conversation below.
          </div>
        ) : (
          messages.map((msg) => {
            const mine = msg.senderId === uid;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    mine
                      ? 'bg-[#2684FF] text-white'
                      : 'bg-[var(--bc-bg-card)] text-[var(--bc-text-primary)] border border-[var(--bc-border)]'
                  }`}
                >
                  {msg.imageUrl && (
                    <div className="mb-2 rounded-xl overflow-hidden max-w-[240px]">
                      <ResilientImage
                        src={msg.imageUrl}
                        alt="Attachment"
                        className="w-full h-auto object-cover"
                      />
                    </div>
                  )}
                  {msg.text && <p className="whitespace-pre-wrap break-words">{msg.text}</p>}
                </div>
                <div className="flex items-center gap-1 mt-1 text-[11px] text-[var(--bc-text-secondary)]">
                  <span>{formatRelativeTime(msg.createdAt)}</span>
                  {mine && <CheckCheck className="w-3.5 h-3.5 text-[#4DA3FF]" />}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="px-4 py-2 text-xs text-[#EF5350] bg-[#EF5350]/10 border-t border-[#EF5350]/20">
          {error}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 px-3 py-2.5 border-t border-[var(--bc-border)] bg-[var(--bc-bg-secondary)] shrink-0 safe-bottom"
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleImagePick}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploadingImage}
          aria-label="Attach image"
          className="min-w-[44px] min-h-[44px] rounded-xl text-[var(--bc-text-secondary)] hover:text-[#4DA3FF] hover:bg-[var(--bc-bg-elevated)] transition-colors cursor-pointer shrink-0 flex items-center justify-center"
        >
          {uploadingImage ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ImageIcon className="w-4 h-4" />
          )}
        </button>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message..."
          className="bc-input flex-1 min-w-0"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          aria-label="Send message"
          className="bc-btn-primary inline-flex items-center justify-center w-11 h-11 rounded-xl disabled:opacity-45 cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

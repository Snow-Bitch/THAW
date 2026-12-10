import {useEffect, useRef, useState} from 'react';
import {ArrowLeft, Send, Smartphone, X} from 'lucide-react';
import {evaluateCondition, interpolateText} from '../engine/evaluator';
import type {PlayerState, WorldConfig} from '../engine/types';

interface PhoneModalProps {
  isOpen: boolean;
  state: PlayerState;
  world: WorldConfig;
  onClose: () => void;
  onMarkRead: (contactId: string) => void;
  onSendReply: (contactId: string, replyId: string) => void;
  onSendCustom: (contactId: string, text: string) => void;
}

export function PhoneModal({
  isOpen,
  state,
  world,
  onClose,
  onMarkRead,
  onSendReply,
  onSendCustom,
}: PhoneModalProps) {
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread = selectedContactId ? state.phone?.[selectedContactId] : undefined;
  const messageCount = activeThread?.messages.length ?? 0;

  useEffect(() => {
    if (isOpen && selectedContactId) {
      messagesEndRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [isOpen, selectedContactId, messageCount]);

  if (!isOpen) return null;

  const contactsList = Object.values(world.contacts ?? {});
  const sortedContacts = [...contactsList].sort((a, b) => {
    const tA = state.phone?.[a.id];
    const tB = state.phone?.[b.id];
    const unreadDiff = (tB?.unread ?? 0) - (tA?.unread ?? 0);
    if (unreadDiff !== 0) return unreadDiff;
    return (tB?.messages.length ?? 0) - (tA?.messages.length ?? 0);
  });

  const activeContact = selectedContactId
    ? world.contacts?.[selectedContactId]
    : undefined;

  const pendingReplyOptions = (activeThread?.pendingReplies ?? [])
    .map((id) => world.phoneReplies?.[id])
    .filter(
      (r): r is NonNullable<typeof r> =>
        Boolean(r) && evaluateCondition(r.condition, state, world),
    );

  const handleOpenContact = (contactId: string) => {
    setSelectedContactId(contactId);
    setDraftText('');
    onMarkRead(contactId);
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContactId || !draftText.trim()) return;
    onSendCustom(selectedContactId, draftText);
    setDraftText('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="phone-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
    >
      <div className="w-full max-w-sm h-[580px] max-h-[88vh] bg-[#FAFAFA] dark:bg-[#161616] text-[#1A1A1A] dark:text-[#EEEEEE] border-2 border-[#C8C8C8] dark:border-[#3A3A3A] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Handheld Status Bar */}
        <div className="px-4 py-2.5 bg-[#EBEBEB] dark:bg-[#1F1F1F] border-b border-[#D4D4D4] dark:border-[#303030] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Smartphone className="w-3.5 h-3.5 text-[#2457B3] dark:text-[#78A6F5] shrink-0" aria-hidden="true" />
            <span className="text-[11px] font-medium text-[#444444] dark:text-[#B0B0B0] tabular-nums truncate">
              Day {state.day} · {state.shift}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Phone"
            className="min-h-[30px] min-w-[30px] inline-flex items-center justify-center rounded text-[#555555] dark:text-[#AAAAAA] hover:text-[#111111] dark:hover:text-white hover:bg-[#DCDCDC] dark:hover:bg-[#2E2E2E] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* View 1: Inbox / Contacts */}
        {!selectedContactId || !activeContact ? (
          <>
            <div className="px-4 py-3 border-b border-[#E0E0E0] dark:border-[#2C2C2C] shrink-0">
              <h2 id="phone-modal-title" className="font-display text-2xl font-semibold">
                Messages
              </h2>
              <p className="text-xs text-[#666666] dark:text-[#9A9A9A] mt-0.5">
                Burner Line · {String(state.flags.cover_name ?? 'Valerie Mercer')}
              </p>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#E4E4E4] dark:divide-[#292929]">
              {sortedContacts.map((contact) => {
                const thread = state.phone?.[contact.id];
                const lastMsg = thread?.messages[thread.messages.length - 1];
                const unread = thread?.unread ?? 0;
                const hasPending = (thread?.pendingReplies.length ?? 0) > 0;

                return (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => handleOpenContact(contact.id)}
                    aria-label={`Open conversation with ${contact.name}`}
                    className="w-full text-left px-4 py-3.5 hover:bg-[#EFEFEF] dark:hover:bg-[#222222] flex flex-col gap-1 cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-[#111111] dark:text-[#F2F2F2]">
                        {contact.name}
                      </span>
                      {unread > 0 ? (
                        <span className="text-[11px] font-semibold text-[#2457B3] dark:text-[#78A6F5] tabular-nums shrink-0">
                          {unread} unread
                        </span>
                      ) : hasPending ? (
                        <span className="text-[11px] font-medium text-[#8A5A19] dark:text-[#D4A056] shrink-0">
                          Reply waiting
                        </span>
                      ) : lastMsg ? (
                        <span className="text-[11px] text-[#777777] dark:text-[#888888] tabular-nums shrink-0">
                          {lastMsg.timestamp}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-[11px] text-[#666666] dark:text-[#9A9A9A]">
                      {contact.role}
                    </p>
                    <p className="text-xs text-[#444444] dark:text-[#C0C0C0] truncate mt-0.5">
                      {lastMsg
                        ? `${lastMsg.sender === 'player' ? 'You: ' : ''}${lastMsg.text}`
                        : 'No messages yet.'}
                    </p>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          /* View 2: Active Conversation */
          <>
            <div className="px-3 py-2.5 bg-white dark:bg-[#1B1B1B] border-b border-[#DCDCDC] dark:border-[#2E2E2E] flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedContactId(null)}
                aria-label="Back to Contacts"
                className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded hover:bg-[#EFEFEF] dark:hover:bg-[#2A2A2A] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h2 id="phone-modal-title" className="text-sm font-semibold truncate">
                  {activeContact.name}
                </h2>
                <p className="text-[11px] text-[#666666] dark:text-[#9A9A9A] truncate">
                  {activeContact.role}
                </p>
              </div>
            </div>

            {/* Message History */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F4F4F4] dark:bg-[#121212]">
              {!activeThread || activeThread.messages.length === 0 ? (
                <p className="text-xs text-[#777777] dark:text-[#888888] text-center py-8">
                  No messages exchanged with {activeContact.name} yet.
                </p>
              ) : (
                activeThread.messages.map((msg) => {
                  const isPlayer = msg.sender === 'player';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isPlayer ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[84%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                          isPlayer
                            ? 'bg-[#2457B3] dark:bg-[#4F7FD4] text-white'
                            : 'bg-white dark:bg-[#242424] text-[#1A1A1A] dark:text-[#EEEEEE] border border-[#DCDCDC] dark:border-[#333333]'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="mt-1 text-[10px] text-[#777777] dark:text-[#888888] tabular-nums px-1">
                        {msg.timestamp}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply Choices or Freeform Input */}
            <div className="p-3 bg-white dark:bg-[#1B1B1B] border-t border-[#DCDCDC] dark:border-[#2E2E2E] shrink-0 space-y-2">
              {pendingReplyOptions.length > 0 ? (
                <div className="space-y-1.5" role="group" aria-label="Message Replies">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#666666] dark:text-[#9A9A9A]">
                    Select Reply
                  </p>
                  {pendingReplyOptions.map((reply) => (
                    <button
                      key={reply.id}
                      type="button"
                      onClick={() => onSendReply(activeContact.id, reply.id)}
                      className="w-full text-left px-3 py-2 rounded border border-[#CCCCCC] dark:border-[#3A3A3A] bg-[#F7F9FC] dark:bg-[#222834] hover:border-[#2457B3] dark:hover:border-[#6897E8] text-xs cursor-pointer"
                    >
                      <p className="font-semibold text-[#2457B3] dark:text-[#78A6F5]">
                        {reply.label}
                      </p>
                      <p className="text-[#333333] dark:text-[#D6D6D6] mt-0.5">
                        “{interpolateText(reply.text, state, world)}”
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleSubmitCustom} className="flex items-center gap-2">
                  <label htmlFor="phone-compose-input" className="sr-only">
                    Write a message to {activeContact.name}
                  </label>
                  <input
                    id="phone-compose-input"
                    type="text"
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    placeholder={`Message ${activeContact.name}...`}
                    className="flex-1 min-w-0 min-h-[38px] px-3 py-1.5 text-xs rounded border border-[#CCCCCC] dark:border-[#3A3A3A] bg-[#FAFAFA] dark:bg-[#121212] text-[#1A1A1A] dark:text-[#EEEEEE] placeholder:text-[#888888] focus:outline-2 focus:outline-offset-1 focus:outline-[#2457B3] dark:focus:outline-[#6897E8]"
                  />
                  <button
                    type="submit"
                    disabled={!draftText.trim()}
                    aria-label="Send Message"
                    className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded bg-[#2457B3] hover:bg-[#1D4896] dark:bg-[#4F7FD4] dark:hover:bg-[#6190E3] text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

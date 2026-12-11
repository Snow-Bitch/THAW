import {useEffect, useState} from 'react';
import {ArrowLeft, Battery, Send, Signal, Wifi} from 'lucide-react';
import {interpolateText} from '../engine/gameEngine';
import type {GameState, GameWorld} from '../engine/types';

function contactLabel(contactId: string, state: GameState, world: GameWorld): string {
  const base = world.contacts[contactId];
  if (!base) return contactId;
  if (contactId === 'mom') {
    if (
      state.flags.mom_identified === true ||
      state.flags.met_mom === true ||
      state.flags.mom_meeting_scheduled === true
    ) {
      return 'Mom';
    }
    return 'Unknown Number';
  }
  return base.name;
}

interface PhoneViewProps {
  state: GameState;
  world: GameWorld;
  onMarkRead: (contactId: string) => void;
  onSendReply: (contactId: string, replyId: string) => void;
  onSendCustom: (contactId: string, text: string) => void;
  onClose: () => void;
}

export function PhoneView({
  state,
  world,
  onMarkRead,
  onSendReply,
  onSendCustom,
  onClose,
}: PhoneViewProps) {
  const contactIds = Object.keys(state.phone).filter((id) => world.contacts[id]);
  const preferred =
    (typeof state.flags.pending_phone_contact === 'string' &&
    state.phone[state.flags.pending_phone_contact]
      ? String(state.flags.pending_phone_contact)
      : null) ??
    contactIds.find((id) => (state.phone[id]?.unread ?? 0) > 0) ??
    contactIds[0] ??
    '';
  const [selectedId, setSelectedId] = useState<string>(preferred);
  const [draft, setDraft] = useState('');
  const [inConversation, setInConversation] = useState<boolean>(true);

  useEffect(() => {
    if (preferred && preferred !== selectedId) {
      setSelectedId(preferred);
    }
  }, [preferred, selectedId]);

  useEffect(() => {
    if (selectedId && (state.phone[selectedId]?.unread ?? 0) > 0) {
      onMarkRead(selectedId);
    }
  }, [onMarkRead, selectedId, state.phone]);

  const activeContact = world.contacts[selectedId];
  const thread = state.phone[selectedId] ?? {
    unread: 0,
    messages: [],
    pendingReplyIds: [],
  };

  const pendingReplies = thread.pendingReplyIds
    .map((id) => world.phoneReplies[id])
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .filter((r) => (r.condition ? r.condition(state, world) : true));

  return (
    <div className="max-w-md mx-auto py-2 sm:py-4">
      {/* Back button above phone */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] text-xs font-medium text-[var(--accent-primary)] cursor-pointer transition-colors shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Exit Phone & Return to Game</span>
        </button>
      </div>

      {/* Realistic Smartphone Chassis */}
      <div className="w-full max-w-[390px] mx-auto rounded-[42px] border-[8px] border-[#181822] dark:border-[#2a2a38] bg-[var(--bg-card)] shadow-2xl overflow-hidden flex flex-col relative ring-1 ring-white/10">
        
        {/* Smartphone Status Bar */}
        <div className="bg-[var(--bg-secondary)] px-6 pt-3 pb-2 flex items-center justify-between text-[11px] font-semibold text-[var(--text-secondary)] select-none shrink-0 relative">
          <span>9:41</span>
          
          {/* Dynamic Island / Notch */}
          <div className="absolute left-1/2 -translate-x-1/2 top-2 w-28 h-5 bg-[#121216] rounded-full flex items-center justify-center gap-2 px-2 shadow-inner">
            <div className="w-2.5 h-2.5 rounded-full bg-[#08080a] ring-1 ring-white/10" />
            <div className="w-2 h-2 rounded-full bg-[#0a1a24]" />
          </div>

          <div className="flex items-center gap-1.5">
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Phone Screen App Header / Navigation */}
        <div className="bg-[var(--bg-secondary)] px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
          {inConversation && activeContact ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setInConversation(false)}
                className="w-7 h-7 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--accent-primary)]/20 cursor-pointer"
                title="Back to Inbox"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm"
                style={{backgroundColor: activeContact.accentColor}}
              >
                {activeContact.avatarInitial}
              </div>
              <div>
                <div className="text-xs font-bold text-[var(--text-primary)] truncate max-w-[170px]">
                  {contactLabel(selectedId, state, world)}
                </div>
                <div className="text-[10px] text-[var(--text-muted)] truncate max-w-[170px]">
                  {activeContact.role}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full px-1">
              <span className="font-display text-base font-bold text-[var(--text-primary)]">
                Messages
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] font-medium">
                {contactIds.length} chats
              </span>
            </div>
          )}
        </div>

        {/* Phone Body Content Area */}
        <div className="flex-1 bg-[var(--bg-primary)] flex flex-col h-[540px] overflow-hidden relative">
          {!inConversation || !activeContact ? (
            /* Inbox View */
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {contactIds.length === 0 ? (
                <div className="p-8 text-center text-xs text-[var(--text-muted)] space-y-2">
                  <p>No messages yet.</p>
                  <p>Incoming texts will appear here automatically as your day progresses.</p>
                </div>
              ) : (
                contactIds.map((cid) => {
                  const c = world.contacts[cid];
                  const displayName = contactLabel(cid, state, world);
                  const th = state.phone[cid];
                  const unread = th?.unread ?? 0;
                  const lastMsg = th?.messages[th.messages.length - 1];

                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => {
                        setSelectedId(cid);
                        setInConversation(true);
                        onMarkRead(cid);
                      }}
                      className="w-full text-left p-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/50 transition-all flex items-center gap-3 cursor-pointer shadow-sm group"
                    >
                      <span
                        className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-md group-hover:scale-105 transition-transform"
                        style={{backgroundColor: c.accentColor}}
                      >
                        {c.avatarInitial}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                            {displayName}
                          </span>
                          {unread > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[var(--accent-secondary)] text-white text-[10px] font-bold tabular-nums">
                              {unread}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">
                          {c.role}
                        </div>
                        {lastMsg && (
                          <div className="mt-0.5 text-[11px] text-[var(--text-secondary)] truncate">
                            {lastMsg.sender === 'player' ? 'You: ' : ''}{lastMsg.text}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          ) : (
            /* Active Chat Thread View */
            <div className="flex-1 flex flex-col h-full overflow-hidden">
              <div className="flex-1 p-3 space-y-2.5 overflow-y-auto">
                {thread.messages.length === 0 ? (
                  <p className="text-[11px] text-[var(--text-muted)] text-center py-16">
                    Say hello or wait for a reply.
                  </p>
                ) : (
                  thread.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        m.sender === 'player'
                          ? 'items-end'
                          : m.sender === 'system'
                            ? 'items-center'
                            : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed shadow-sm ${
                          m.sender === 'player'
                            ? 'bg-[var(--accent-primary)] text-white font-medium rounded-br-xs'
                            : m.sender === 'system'
                              ? 'bg-[var(--accent-danger)]/15 text-[var(--accent-danger)] text-[10px] text-center'
                              : 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-bl-xs'
                        }`}
                      >
                        {interpolateText(m.text, state, world)}
                      </div>
                      <span className="mt-0.5 text-[9px] text-[var(--text-muted)] px-1">
                        {m.timestamp}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Suggested Reply Chips */}
              {pendingReplies.length > 0 && (
                <div className="p-2.5 bg-[var(--bg-secondary)] border-t border-[var(--border-subtle)] space-y-1.5 shrink-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-primary)] px-1">
                    Suggested Replies
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    {pendingReplies.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => onSendReply(selectedId, r.id)}
                        className="px-2.5 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--accent-primary)]/40 hover:bg-[var(--accent-primary)] hover:text-white text-[11px] font-medium text-[var(--text-primary)] cursor-pointer transition-colors shadow-xs"
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Message Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  onSendCustom(selectedId, draft);
                  setDraft('');
                }}
                className="p-2.5 bg-[var(--bg-secondary)] border-t border-[var(--border-subtle)] flex items-center gap-1.5 shrink-0"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Text message..."
                  aria-label="Text message input"
                  className="flex-1 min-h-[34px] px-3 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="w-8 h-8 rounded-full bg-[var(--accent-primary)] text-white inline-flex items-center justify-center cursor-pointer hover:opacity-90 shrink-0 shadow-sm"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Home Indicator Bar */}
        <div className="bg-[var(--bg-secondary)] py-2 flex items-center justify-center shrink-0">
          <div className="w-32 h-1 bg-[var(--border-default)] rounded-full" />
        </div>
      </div>
    </div>
  );
}


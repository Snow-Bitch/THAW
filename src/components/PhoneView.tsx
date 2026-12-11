import {useEffect, useState} from 'react';
import {ArrowLeft, Send, Smartphone} from 'lucide-react';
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
  // Only show numbers you have actually heard from (thread exists)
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
    <div className="max-w-5xl mx-auto space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] text-xs font-medium text-[var(--accent-primary)] cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to location</span>
          </button>
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-6 h-6 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
                Phone
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Texts only appear after someone messages you.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[520px]">
        {/* Contact List */}
        <div className="md:col-span-4 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-subtle)] p-2.5 space-y-1.5">
          {contactIds.length === 0 && (
            <div className="p-4 text-xs text-[var(--text-muted)] text-center">
              No conversations yet. When someone texts you, the thread shows up here.
            </div>
          )}
          {contactIds.map((cid) => {
            const c = world.contacts[cid];
            const displayName = contactLabel(cid, state, world);
            const th = state.phone[cid];
            const unread = th?.unread ?? 0;
            const lastMsg = th?.messages[th.messages.length - 1];
            const isSelected = selectedId === cid;

            return (
              <button
                key={cid}
                type="button"
                onClick={() => {
                  setSelectedId(cid);
                  onMarkRead(cid);
                }}
                className={`w-full text-left p-3 rounded-[10px] border transition-colors flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                    : 'bg-transparent border-transparent hover:bg-[var(--bg-tertiary)]'
                }`}
              >
                <span
                  className="w-9 h-9 rounded-[9px] flex items-center justify-center text-xs font-bold text-[#0a0a0f] shrink-0"
                  style={{backgroundColor: c.accentColor}}
                >
                  {c.avatarInitial}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {displayName}
                    </span>
                    {unread > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-[var(--accent-secondary)] text-white text-[10px] font-bold tabular-nums">
                        {unread}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">
                    {c.role}
                  </div>
                  {lastMsg && (
                    <div className="mt-1 text-xs text-[var(--text-secondary)] truncate">
                      {lastMsg.text}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Message Thread */}
        <div className="md:col-span-8 rounded-[14px] bg-[var(--bg-card)] border border-[var(--border-default)] flex flex-col overflow-hidden">
          {activeContact && (
            <>
              <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {contactLabel(selectedId, state, world)}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {activeContact.role}
                  </div>
                </div>
              </div>

              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
                {thread.messages.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] text-center py-12">
                    No messages in this thread yet.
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
                        className={`max-w-[82%] px-3.5 py-2.5 rounded-[12px] text-sm leading-relaxed ${
                          m.sender === 'player'
                            ? 'bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] font-medium'
                            : m.sender === 'system'
                              ? 'bg-[var(--accent-danger)]/15 text-[var(--accent-danger)] text-xs'
                              : 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                        }`}
                      >
                        {interpolateText(m.text, state, world)}
                      </div>
                      <span className="mt-1 text-[10px] text-[var(--text-muted)]">
                        {m.timestamp}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Scripted Quick Replies */}
              {pendingReplies.length > 0 && (
                <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-tertiary)]/50 space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                    Suggested Replies
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {pendingReplies.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => onSendReply(selectedId, r.id)}
                        className="px-3 py-1.5 rounded-[8px] bg-[var(--bg-card)] border border-[var(--accent-primary)]/50 hover:bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-primary)] cursor-pointer transition-colors"
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Message Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  onSendCustom(selectedId, draft);
                  setDraft('');
                }}
                className="p-3 border-t border-[var(--border-subtle)] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${contactLabel(selectedId, state, world)}...`}
                  aria-label={`Message ${contactLabel(selectedId, state, world)}`}
                  className="flex-1 min-h-[38px] px-3 rounded-[8px] bg-[var(--bg-tertiary)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <button
                  type="submit"
                  aria-label="Send Message"
                  className="min-h-[38px] px-4 rounded-[8px] bg-[var(--accent-primary)] text-white dark:text-[#0a0a0f] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Send</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

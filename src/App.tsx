import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Smartphone,
  Sun,
  Undo2,
  X,
} from 'lucide-react';
import {CityMapView} from './components/CityMapView';
import {LocationHubView} from './components/LocationHubView';
import {PhoneView} from './components/PhoneView';
import {MANUAL_SLOT_IDS, SettingsSavesView} from './components/SettingsSavesView';
import {SceneStage} from './components/SceneStage';
import {Sidebar} from './components/Sidebar';
import {StashView} from './components/StashView';
import {StoriesView} from './components/StoriesView';
import {TitleScreen} from './components/TitleScreen';
import {
  advanceSceneBeat,
  buyClothingItem,
  buyInventoryItem,
  chooseSceneOption,
  cloneState,
  createInitialState,
  deleteLocalSlot,
  equipBestSalonOutfit,
  equipClothingItem,
  getActiveSceneAndBeat,
  getTotalUnreadMessages,
  listLocalSaveSlots,
  loadFromLocalSlot,
  markPhoneThreadRead,
  passTimeSlot,
  performRoomAction,
  promotePlayerIfEligible,
  saveToLocalSlot,
  selectSubLocation,
  sendCustomPhoneMessage,
  sendPhoneReply,
  startScene,
  skipActiveScene,
  sleepAtApartment,
  submitSceneInput,
  talkToNpc,
  togglePinNpc,
  travelToLocation,
  unequipClothingSlot,
  useInventoryItem,
  rewindToMorettiFriday,
} from './engine/gameEngine';
import type {
  ClothingSlot,
  GameState,
  MainView,
  RoomAction,
  SaveSlotData,
  SceneChoice,
} from './engine/types';
import {GAME_WORLD} from './game/world';

type GamePhase = 'title' | 'playing';
type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'velvet_ledger_theme';

// Keep unused imports from tree-shake complaints if needed
void buyClothingItem;
void buyInventoryItem;

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'dark';
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  const [phase, setPhase] = useState<GamePhase>(autostart ? 'playing' : 'title');
  const [activeView, setActiveView] = useState<MainView>('location');

  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialState(GAME_WORLD),
  );
  const [undoStack, setUndoStack] = useState<GameState[]>([]);
  const [redoStack, setRedoStack] = useState<GameState[]>([]);
  const [sidebarHidden, setSidebarHidden] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [saveRefreshKey, setSaveRefreshKey] = useState(0);

  // Force Phone open only while must_check_phone is set (clears when the thread is opened).
  // Unfinished Mom texts still block other actions via obligations, without trapping the UI.
  useEffect(() => {
    if (phase !== 'playing') return;
    if (activeView === 'phone') return;
    if (gameState.flags.must_check_phone === true) {
      setActiveView('phone');
    }
  }, [phase, gameState.flags.must_check_phone, activeView]);

  // Soft chime when a new unread text arrives
  const prevUnreadRef = useRef(0);
  useEffect(() => {
    if (phase !== 'playing') {
      prevUnreadRef.current = getTotalUnreadMessages(gameState);
      return;
    }
    const unread = getTotalUnreadMessages(gameState);
    if (unread > prevUnreadRef.current) {
      try {
        const Ctx = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
        const ctx = new Ctx();
        const now = ctx.currentTime;
        const playTone = (freq: number, start: number, dur: number) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.0001, now + start);
          gain.gain.exponentialRampToValueAtTime(0.12, now + start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + start);
          osc.stop(now + start + dur + 0.02);
        };
        playTone(880, 0, 0.12);
        playTone(1174.66, 0.1, 0.16);
        window.setTimeout(() => void ctx.close(), 500);
      } catch {
        // Audio may be blocked until a user gesture; ignore.
      }
    }
    prevUnreadRef.current = unread;
  }, [phase, gameState]);


  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme]);

  useEffect(() => {
    document.body.dataset.state =
      phase === 'playing' && gameState.gameOverReason
        ? 'gameover'
        : phase;
  }, [gameState.gameOverReason, phase]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const savedSlots = useMemo(() => {
    void saveRefreshKey;
    const allIds = ['autosave', ...MANUAL_SLOT_IDS];
    const loaded = listLocalSaveSlots(allIds);
    return [
      {slotId: 'autosave', title: 'Auto-Save', data: loaded[0]},
      {slotId: 'slot1', title: 'Slot I', data: loaded[1]},
      {slotId: 'slot2', title: 'Slot II', data: loaded[2]},
      {slotId: 'slot3', title: 'Slot III', data: loaded[3]},
    ];
  }, [saveRefreshKey]);

  const latestSave = useMemo(() => {
    const populated = savedSlots
      .map((s) => s.data)
      .filter((d): d is SaveSlotData => d !== null)
      .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
    return populated[0] ?? null;
  }, [savedSlots]);

  const persistAutosave = useCallback((nextState: GameState) => {
    saveToLocalSlot('autosave', 'Auto-Save', nextState, GAME_WORLD);
    setSaveRefreshKey((k) => k + 1);
  }, []);

  const commitTransition = useCallback(
    (nextState: GameState, recordHistory = true) => {
      // Blocked story-rail clicks set __noHistory so they don't eat Undo steps
      const skipHistory = nextState.flags.__noHistory === true;
      let cleaned = nextState;
      if (skipHistory) {
        cleaned = {
          ...nextState,
          flags: {...nextState.flags},
        };
        delete cleaned.flags.__noHistory;
      }
      if (recordHistory && !skipHistory) {
        setUndoStack((prev) => [...prev.slice(-19), gameState]);
        setRedoStack([]);
      }
      setGameState(cleaned);
      persistAutosave(cleaned);
    },
    [gameState, persistAutosave],
  );

  const handleStartNew = useCallback(() => {
    const fresh = createInitialState(GAME_WORLD);
    setGameState(fresh);
    setUndoStack([]);
    setRedoStack([]);
    setActiveView('location');
    setPhase('playing');
    persistAutosave(fresh);
  }, [persistAutosave]);

  const handleRewindFriday = useCallback(() => {
    const next = rewindToMorettiFriday(gameState);
    setGameState(next);
    setUndoStack([]);
    setRedoStack([]);
    setActiveView('location');
    setPhase('playing');
    persistAutosave(next);
  }, [gameState, persistAutosave]);

  const handleContinueLatest = useCallback(() => {
    const target = latestSave ?? loadFromLocalSlot('autosave');
    if (target) {
      setGameState(target.state);
      setUndoStack([]);
      setRedoStack([]);
      setActiveView('location');
      setPhase('playing');
    } else {
      handleStartNew();
    }
  }, [handleStartNew, latestSave]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, gameState]);
    setGameState(prev);
    persistAutosave(prev);
  }, [gameState, persistAutosave, undoStack]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, gameState]);
    setGameState(next);
    persistAutosave(next);
  }, [gameState, persistAutosave, redoStack]);

  const handleSaveSlot = useCallback(
    (slotId: string, label: string) => {
      saveToLocalSlot(slotId, label, gameState, GAME_WORLD);
      setSaveRefreshKey((k) => k + 1);
    },
    [gameState],
  );

  const handleLoadSlot = useCallback(
    (data: SaveSlotData) => {
      setGameState(data.state);
      setUndoStack([]);
      setRedoStack([]);
      setPhase('playing');
      setActiveView('location');
      if (data.slotId !== 'autosave') {
        persistAutosave(data.state);
      }
    },
    [persistAutosave],
  );

  const handleDeleteSlot = useCallback((slotId: string) => {
    deleteLocalSlot(slotId);
    setSaveRefreshKey((k) => k + 1);
  }, []);

  const handleSelectView = useCallback((view: MainView) => {
    setActiveView(view);
    setMobileDrawerOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  // Scene & Hub handlers
  const handleContinueScene = useCallback(() => {
    commitTransition(advanceSceneBeat(gameState, GAME_WORLD));
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, [commitTransition, gameState]);

  const handleChooseOption = useCallback(
    (choice: SceneChoice) => {
      let next = chooseSceneOption(gameState, choice, GAME_WORLD);
      const openPhone = next.flags.pending_phone_open === true;
      if (openPhone) {
        next = {
          ...next,
          flags: {...next.flags, pending_phone_open: false},
        };
      }
      commitTransition(next);
      if (openPhone) {
        setActiveView('phone');
      }
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [commitTransition, gameState],
  );

  const handleSubmitInput = useCallback(
    (val: string) => {
      commitTransition(submitSceneInput(gameState, val, GAME_WORLD));
    },
    [commitTransition, gameState],
  );

  const handleSkipScene = useCallback(() => {
    commitTransition(skipActiveScene(gameState, GAME_WORLD));
  }, [commitTransition, gameState]);

  const handleSelectSubLocation = useCallback(
    (subId: string | null) => {
      const next = selectSubLocation(gameState, subId, GAME_WORLD);
      commitTransition(next, next.activeScene !== null);
    },
    [commitTransition, gameState],
  );

  const handlePerformAction = useCallback(
    (action: RoomAction) => {
      if (action.id === 'open_wardrobe' || action.id === 'open_wardrobe_hint') {
        setActiveView('wardrobe');
        return;
      }
      commitTransition(performRoomAction(gameState, action, GAME_WORLD));
      if (action.id === 'wear_uniform') {
        setActiveView('location');
      }
    },
    [commitTransition, gameState],
  );

  const handleTalkNpc = useCallback(
    (npcId: string) => {
      commitTransition(talkToNpc(gameState, npcId, GAME_WORLD));
    },
    [commitTransition, gameState],
  );

  const handleTravel = useCallback(
    (locationId: string) => {
      const next = travelToLocation(gameState, locationId, GAME_WORLD);
      commitTransition(next);
      setActiveView('location');
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [commitTransition, gameState],
  );

  const handlePassTime = useCallback(() => {
    commitTransition(passTimeSlot(gameState, GAME_WORLD));
    setActiveView('location');
  }, [commitTransition, gameState]);

  const handleSleep = useCallback(() => {
    commitTransition(sleepAtApartment(gameState, GAME_WORLD));
    setActiveView('location');
  }, [commitTransition, gameState]);

  const handleTogglePinNpc = useCallback(
    (npcId: string) => {
      const next = togglePinNpc(gameState, npcId);
      setGameState(next);
      persistAutosave(next);
    },
    [gameState, persistAutosave],
  );

  const handleEquipClothing = useCallback(
    (clothId: string) => {
      let next = equipClothingItem(gameState, clothId, GAME_WORLD);
      // Tutorial: detect full Harbor Slice uniform equipped via wardrobe UI
      if (
        next.flags.tut_hygiene_done === true &&
        next.flags.tut_uniform_on !== true &&
        next.equipped.top === 'pizza_polo' &&
        next.equipped.bottom === 'pizza_slacks' &&
        next.equipped.footwear === 'sneakers_cheap'
      ) {
        next = {
          ...next,
          flags: {
            ...next.flags,
            tut_uniform_on: true,
            tutorial_day1_done: true,
          },
          unlockedLocationIds: next.unlockedLocationIds.includes('pizza_job')
            ? next.unlockedLocationIds
            : [...next.unlockedLocationIds, 'pizza_job'],
          lastActivity: {
            title: 'Uniform On',
            body: 'Harbor Slice unlocked. Press Travel · City Map (top bar or sidebar) and select Harbor Slice.',
            changes: next.lastActivity?.changes ?? [],
          },
        };
      }
      commitTransition(next, false);
    },
    [commitTransition, gameState],
  );

  const handleUnequipSlot = useCallback(
    (slot: ClothingSlot) => {
      commitTransition(unequipClothingSlot(gameState, slot), false);
    },
    [commitTransition, gameState],
  );

  const handleEquipBestSalon = useCallback(() => {
    commitTransition(equipBestSalonOutfit(gameState, GAME_WORLD), false);
  }, [commitTransition, gameState]);

  const handleUseItem = useCallback(
    (itemId: string) => {
      commitTransition(useInventoryItem(gameState, itemId, GAME_WORLD), false);
    },
    [commitTransition, gameState],
  );

  const handlePromote = useCallback(() => {
    commitTransition(promotePlayerIfEligible(gameState, GAME_WORLD));
  }, [commitTransition, gameState]);

  const handleMarkPhoneRead = useCallback(
    (contactId: string) => {
      let next = markPhoneThreadRead(gameState, contactId, GAME_WORLD);
      // Reading Moretti's text only marks it seen — dread plays after leaving Phone.
      if (
        contactId === 'moretti' &&
        next.flags.moretti_contacted === true &&
        next.flags.moretti_dread_done !== true
      ) {
        next = {
          ...next,
          flags: {...next.flags, moretti_text_read: true},
        };
      }
      if (next !== gameState) {
        commitTransition(next, false);
      }
    },
    [commitTransition, gameState],
  );

  const handleClosePhone = useCallback(() => {
    let next = gameState;
    if (
      next.flags.moretti_contacted === true &&
      next.flags.moretti_text_read === true &&
      next.flags.moretti_dread_done !== true &&
      GAME_WORLD.scenes.scene_moretti_dread
    ) {
      next = startScene(next, 'scene_moretti_dread', GAME_WORLD);
      commitTransition(next);
      setActiveView('location');
      return;
    }
    setActiveView('location');
  }, [commitTransition, gameState]);

  const handleSendPhoneReply = useCallback(
    (contactId: string, replyId: string) => {
      commitTransition(sendPhoneReply(gameState, contactId, replyId, GAME_WORLD));
    },
    [commitTransition, gameState],
  );

  const handleSendCustomPhone = useCallback(
    (contactId: string, text: string) => {
      commitTransition(
        sendCustomPhoneMessage(gameState, contactId, text, GAME_WORLD),
        false,
      );
    },
    [commitTransition, gameState],
  );

  const handleDismissToast = useCallback(() => {
    const next = cloneState(gameState);
    next.lastActivity = null;
    setGameState(next);
  }, [gameState]);

  // Keyboard shortcuts during gameplay (1-9 for scene choices, Escape for Settings)
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          // redo handled below via button; shift+z → redo
          setRedoStack((rs) => {
            if (rs.length === 0) return rs;
            return rs;
          });
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (mobileDrawerOpen) setMobileDrawerOpen(false);
        else setActiveView((v) => (v === 'settings' ? 'location' : 'settings'));
        return;
      }

      if (activeView !== 'location') return;
      const active = getActiveSceneAndBeat(gameState, GAME_WORLD);
      if (!active) return;

      const visibleChoices = (active.beat.choices ?? []).filter((ch) =>
        ch.condition ? ch.condition(gameState, GAME_WORLD) : true,
      );
      const num = Number(e.key);
      if (num >= 1 && num <= 9 && visibleChoices[num - 1]) {
        const picked = visibleChoices[num - 1];
        const reason = picked.lockedReason
          ? picked.lockedReason(gameState, GAME_WORLD)
          : null;
        if (!reason) {
          e.preventDefault();
          handleChooseOption(picked);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView, gameState, handleChooseOption, handleRedo, handleUndo, mobileDrawerOpen, phase]);

  const unreadMessages = getTotalUnreadMessages(gameState);
  const inActiveScene =
    gameState.activeScene !== null || gameState.gameOverReason !== null;

  if (phase === 'title') {
    return (
      <TitleScreen
        theme={theme}
        latestSave={latestSave}
        onToggleTheme={toggleTheme}
        onStartNew={handleStartNew}
        onContinueLatest={handleContinueLatest}
        onOpenLoad={() => {
          setPhase('playing');
          setActiveView('settings');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Desktop Persistent Collapsible Left Sidebar (Second Skin 260px) */}
      {!sidebarHidden ? (
        <div className="hidden lg:block lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen relative z-20">
          <Sidebar
            state={gameState}
            world={GAME_WORLD}
            theme={theme}
            activeView={activeView}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onToggleTheme={toggleTheme}
            onSelectView={handleSelectView}
            onOpenLoadSection={() => handleSelectView('settings')}
            onPassTime={handlePassTime}
            onSleep={handleSleep}
            onTogglePinNpc={handleTogglePinNpc}
          />
          <button
            type="button"
            onClick={() => setSidebarHidden(true)}
            aria-label="Hide sidebar"
            title="Hide sidebar"
            className="absolute top-3 -right-3.5 w-7 h-7 rounded-full bg-[var(--bg-card)] border border-[var(--border-default)] hover:border-[var(--accent-primary)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent-primary)] shadow cursor-pointer"
          >
            <PanelLeftClose className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="hidden lg:flex fixed top-4 left-4 z-30">
          <button
            type="button"
            onClick={() => setSidebarHidden(false)}
            aria-label="Show sidebar"
            className="min-h-[36px] px-3 rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-default)] hover:border-[var(--accent-primary)] text-xs font-medium inline-flex items-center gap-1.5 shadow cursor-pointer"
          >
            <PanelLeftOpen className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Sidebar</span>
          </button>
        </div>
      )}

      {/* Top bar — phone always reachable */}
      <div className="sticky top-0 z-30 h-13 px-4 bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 lg:pl-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open sidebar"
            className="lg:hidden min-h-[34px] min-w-[34px] rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-default)] inline-flex items-center justify-center cursor-pointer"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="font-display text-lg font-bold truncate">
            The House Always Wins
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs tabular-nums">
          <span className="font-semibold text-[var(--accent-tertiary)]">
            ${gameState.stats.cash}
          </span>
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
            className="min-h-[32px] px-2.5 rounded-[6px] bg-[var(--bg-card)] border border-[var(--border-default)] inline-flex items-center gap-1.5 cursor-pointer hover:border-[var(--accent-primary)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Undo2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span className="hidden sm:inline font-medium">Undo</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectView('phone')}
            aria-label="Phone"
            className="min-h-[32px] px-2.5 rounded-[6px] bg-[var(--bg-card)] border border-[var(--border-default)] inline-flex items-center gap-1.5 cursor-pointer hover:border-[var(--accent-primary)]"
          >
            <Smartphone className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span className="hidden sm:inline font-medium">Phone</span>
            {unreadMessages > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent-secondary)] text-white text-[10px] font-bold inline-flex items-center justify-center">
                {unreadMessages}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            className="min-h-[32px] min-w-[32px] rounded-[6px] bg-[var(--bg-card)] border border-[var(--border-default)] inline-flex items-center justify-center cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Main Content Stage */}
      <main className="flex-1 min-w-0 px-5 sm:px-8 lg:px-10 py-6 sm:py-8">
        {activeView === 'location' &&
          (inActiveScene ? (
            <SceneStage
              state={gameState}
              world={GAME_WORLD}
              onContinue={handleContinueScene}
              onChoose={handleChooseOption}
              onSubmitInput={handleSubmitInput}
              onSkip={handleSkipScene}
              onRestartRun={handleStartNew}
              onOpenSaves={() => handleSelectView('settings')}
              onRewindFriday={handleRewindFriday}
            />
          ) : (
            <LocationHubView
              state={gameState}
              world={GAME_WORLD}
              onOpenMap={() => handleSelectView('map')}
              onSelectSubLocation={handleSelectSubLocation}
              onPerformAction={handlePerformAction}
              onTalkNpc={handleTalkNpc}
              onDismissToast={handleDismissToast}
            />
          ))}

        {activeView === 'map' && (
          <CityMapView
            state={gameState}
            world={GAME_WORLD}
            onTravel={handleTravel}
            onBackToLocation={() => handleSelectView('location')}
          />
        )}

        {activeView === 'stories' && (
          <StoriesView
            state={gameState}
            world={GAME_WORLD}
            onJumpToMap={() => handleSelectView('map')}
            onPromote={handlePromote}
          />
        )}

        {activeView === 'phone' && (
          <PhoneView
            state={gameState}
            world={GAME_WORLD}
            onMarkRead={handleMarkPhoneRead}
            onSendReply={handleSendPhoneReply}
            onSendCustom={handleSendCustomPhone}
            onClose={handleClosePhone}
          />
        )}

        {(activeView === 'inventory' || activeView === 'wardrobe') && (
          <StashView
            state={gameState}
            world={GAME_WORLD}
            mode={activeView === 'wardrobe' ? 'wardrobe' : 'inventory'}
            onEquipClothing={handleEquipClothing}
            onUnequipSlot={handleUnequipSlot}
            onEquipBestSalon={handleEquipBestSalon}
            onUseItem={handleUseItem}
            onClose={() => setActiveView('location')}
          />
        )}

        {activeView === 'settings' && (
          <SettingsSavesView
            theme={theme}
            canSaveCurrent={true}
            currentState={gameState}
            world={GAME_WORLD}
            slots={savedSlots}
            onToggleTheme={toggleTheme}
            onSaveSlot={handleSaveSlot}
            onLoadSlot={handleLoadSlot}
            onDeleteSlot={handleDeleteSlot}
            onImportSave={handleLoadSlot}
            onRestartGame={handleStartNew}
            onReturnTitle={() => setPhase('title')}
          />
        )}
      </main>

      {/* Mobile Sidebar Slide-Over */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Sidebar"
          className="fixed inset-0 z-50 lg:hidden flex bg-black/65"
        >
          <div className="w-[270px] max-w-[85vw] h-full relative">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close Sidebar"
              className="absolute top-3 right-3 z-10 min-h-[32px] min-w-[32px] rounded-[8px] bg-[var(--bg-card)] border border-[var(--border-default)] inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <Sidebar
              state={gameState}
              world={GAME_WORLD}
              theme={theme}
              activeView={activeView}
              canUndo={undoStack.length > 0}
              canRedo={redoStack.length > 0}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onToggleTheme={toggleTheme}
              onSelectView={handleSelectView}
              onOpenLoadSection={() => handleSelectView('settings')}
              onPassTime={handlePassTime}
              onSleep={handleSleep}
              onTogglePinNpc={handleTogglePinNpc}
            />
          </div>
          <div
            className="flex-1"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
}

import {useCallback, useEffect, useMemo, useState} from 'react';
import {MapPin, Menu, Moon, PanelLeftOpen, Smartphone, Sun, X} from 'lucide-react';
import {PassageView} from './components/PassageView';
import {PhoneModal} from './components/PhoneModal';
import {MANUAL_SLOT_IDS, SaveLoadModal} from './components/SaveLoadModal';
import {type DossierTab, StatusSidebar} from './components/StatusSidebar';
import {TitleScreen} from './components/TitleScreen';
import {TravelModal} from './components/TravelModal';
import {
  applyChoice,
  applyTextInput,
  canTravel,
  createInitialState,
  deleteLocalSlot,
  equipClothingItem,
  getAvailableNpcsAtLocation,
  getAvailableScenesAtLocation,
  getTotalUnreadMessages,
  listLocalSaveSlots,
  loadFromLocalSlot,
  markPhoneThreadRead,
  promotePlayerIfEligible,
  renderPassage,
  saveToLocalSlot,
  sendCustomPhoneMessage,
  sendPhoneReply,
  talkToNpc,
  travelToLocation,
  triggerLocationScene,
  unequipClothingSlot,
  useInventoryItem,
} from './engine/engine';
import type {Choice, ClothingSlot, PlayerState, SaveSlotData} from './engine/types';
import {STORY_PASSAGES, WORLD_CONFIG} from './story';

type GamePhase = 'title' | 'playing';
type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'velvet_ledger_theme';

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
  const [playerState, setPlayerState] = useState<PlayerState>(() =>
    createInitialState(WORLD_CONFIG, STORY_PASSAGES),
  );
  const [undoStack, setUndoStack] = useState<PlayerState[]>([]);
  const [redoStack, setRedoStack] = useState<PlayerState[]>([]);
  const [dossierTab, setDossierTab] = useState<DossierTab>('status');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [travelOpen, setTravelOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveRefreshKey, setSaveRefreshKey] = useState(0);

  // Sync theme to <html>.dark class and persist
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme]);

  // Sync game state to body attribute
  useEffect(() => {
    document.body.dataset.state = saveModalOpen && phase === 'playing' ? 'paused' : phase;
  }, [phase, saveModalOpen]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const savedSlots = useMemo(() => {
    void saveRefreshKey;
    const allIds = ['autosave', ...MANUAL_SLOT_IDS];
    const loaded = listLocalSaveSlots(allIds);
    return [
      {slotId: 'autosave', title: 'Auto-Save', data: loaded[0]},
      {slotId: 'slot1', title: 'Ledger Slot I', data: loaded[1]},
      {slotId: 'slot2', title: 'Ledger Slot II', data: loaded[2]},
      {slotId: 'slot3', title: 'Ledger Slot III', data: loaded[3]},
    ];
  }, [saveRefreshKey]);

  const latestSave = useMemo(() => {
    const populated = savedSlots
      .map((s) => s.data)
      .filter((d): d is SaveSlotData => d !== null)
      .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
    return populated[0] ?? null;
  }, [savedSlots]);

  const persistAutosave = useCallback((nextState: PlayerState) => {
    saveToLocalSlot('autosave', 'Auto-Save', nextState, STORY_PASSAGES, WORLD_CONFIG);
    setSaveRefreshKey((k) => k + 1);
  }, []);

  const handleStartNew = useCallback(() => {
    const fresh = createInitialState(WORLD_CONFIG, STORY_PASSAGES);
    setPlayerState(fresh);
    setUndoStack([]);
    setRedoStack([]);
    setDossierTab('status');
    setPhase('playing');
    persistAutosave(fresh);
  }, [persistAutosave]);

  const handleContinueLatest = useCallback(() => {
    const target = latestSave ?? loadFromLocalSlot('autosave');
    if (target) {
      setPlayerState(target.state);
      setUndoStack([]);
      setRedoStack([]);
      setPhase('playing');
    } else {
      handleStartNew();
    }
  }, [handleStartNew, latestSave]);

  const currentPassageObj =
    STORY_PASSAGES[playerState.currentPassageId] ??
    STORY_PASSAGES[WORLD_CONFIG.startPassageId];

  const renderedPassage = useMemo(
    () => renderPassage(currentPassageObj, playerState, WORLD_CONFIG),
    [currentPassageObj, playerState],
  );

  const travelAllowed = useMemo(
    () => canTravel(playerState, STORY_PASSAGES),
    [playerState],
  );

  const npcsHere = useMemo(
    () =>
      travelAllowed
        ? getAvailableNpcsAtLocation(
            playerState,
            playerState.currentLocationId,
            WORLD_CONFIG,
          )
        : [],
    [playerState, travelAllowed],
  );

  const scenesHere = useMemo(
    () =>
      travelAllowed
        ? getAvailableScenesAtLocation(
            playerState,
            playerState.currentLocationId,
            WORLD_CONFIG,
          )
        : [],
    [playerState, travelAllowed],
  );

  const handleSelectChoice = useCallback(
    (choice: Choice) => {
      setUndoStack((prev) => [...prev.slice(-19), playerState]);
      setRedoStack([]);
      const next = applyChoice(playerState, choice, STORY_PASSAGES, WORLD_CONFIG);
      setPlayerState(next);
      persistAutosave(next);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [persistAutosave, playerState],
  );

  const handleSubmitTextInput = useCallback(
    (field: string, value: string, nextPassageId: string) => {
      setUndoStack((prev) => [...prev.slice(-19), playerState]);
      setRedoStack([]);
      const next = applyTextInput(
        playerState,
        field,
        value,
        nextPassageId,
        STORY_PASSAGES,
        WORLD_CONFIG,
      );
      setPlayerState(next);
      persistAutosave(next);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [persistAutosave, playerState],
  );

  const handleGoBack = useCallback(() => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, playerState]);
    setPlayerState(previous);
    persistAutosave(previous);
  }, [persistAutosave, playerState, undoStack]);

  const handleGoForward = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, playerState]);
    setPlayerState(next);
    persistAutosave(next);
  }, [persistAutosave, playerState, redoStack]);

  const handleEquipClothing = useCallback(
    (itemId: string) => {
      const next = equipClothingItem(playerState, itemId, WORLD_CONFIG);
      setPlayerState(next);
      persistAutosave(next);
    },
    [persistAutosave, playerState],
  );

  const handleUnequipSlot = useCallback(
    (slot: ClothingSlot) => {
      const next = unequipClothingSlot(playerState, slot, WORLD_CONFIG);
      setPlayerState(next);
      persistAutosave(next);
    },
    [persistAutosave, playerState],
  );

  const handleUseItem = useCallback(
    (itemId: string) => {
      const next = useInventoryItem(playerState, itemId, WORLD_CONFIG);
      setPlayerState(next);
      persistAutosave(next);
    },
    [persistAutosave, playerState],
  );

  const handlePromoteRank = useCallback(() => {
    const next = promotePlayerIfEligible(playerState, WORLD_CONFIG);
    setPlayerState(next);
    persistAutosave(next);
  }, [persistAutosave, playerState]);

  const handleSaveSlot = useCallback(
    (slotId: string, label: string) => {
      saveToLocalSlot(slotId, label, playerState, STORY_PASSAGES, WORLD_CONFIG);
      setSaveRefreshKey((k) => k + 1);
    },
    [playerState],
  );

  const handleLoadSlot = useCallback(
    (data: SaveSlotData) => {
      setPlayerState(data.state);
      setUndoStack([]);
      setRedoStack([]);
      setPhase('playing');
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

  const handleMarkPhoneRead = useCallback(
    (contactId: string) => {
      const next = markPhoneThreadRead(playerState, contactId);
      if (next !== playerState) {
        setPlayerState(next);
        persistAutosave(next);
      }
    },
    [persistAutosave, playerState],
  );

  const handleSendPhoneReply = useCallback(
    (contactId: string, replyId: string) => {
      const next = sendPhoneReply(playerState, contactId, replyId, WORLD_CONFIG);
      setPlayerState(next);
      persistAutosave(next);
    },
    [persistAutosave, playerState],
  );

  const handleSendCustomPhone = useCallback(
    (contactId: string, text: string) => {
      const next = sendCustomPhoneMessage(playerState, contactId, text, WORLD_CONFIG);
      setPlayerState(next);
      persistAutosave(next);
    },
    [persistAutosave, playerState],
  );

  const handleTravelToLocation = useCallback(
    (locationId: string) => {
      if (!canTravel(playerState, STORY_PASSAGES)) return;
      setUndoStack((prev) => [...prev.slice(-19), playerState]);
      setRedoStack([]);
      const next = travelToLocation(playerState, locationId, STORY_PASSAGES, WORLD_CONFIG);
      setPlayerState(next);
      persistAutosave(next);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [persistAutosave, playerState],
  );

  const handleTalkToNpc = useCallback(
    (npcId: string) => {
      if (!canTravel(playerState, STORY_PASSAGES)) return;
      setUndoStack((prev) => [...prev.slice(-19), playerState]);
      setRedoStack([]);
      const next = talkToNpc(playerState, npcId, STORY_PASSAGES, WORLD_CONFIG);
      setPlayerState(next);
      persistAutosave(next);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [persistAutosave, playerState],
  );

  const handleTriggerScene = useCallback(
    (sceneId: string) => {
      if (!canTravel(playerState, STORY_PASSAGES)) return;
      setUndoStack((prev) => [...prev.slice(-19), playerState]);
      setRedoStack([]);
      const next = triggerLocationScene(playerState, sceneId, STORY_PASSAGES, WORLD_CONFIG);
      setPlayerState(next);
      persistAutosave(next);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    [persistAutosave, playerState],
  );

  const unreadMessages = getTotalUnreadMessages(playerState);

  // Keyboard shortcuts during gameplay (1-9 choices, Escape for modals)
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (travelOpen) setTravelOpen(false);
        else if (phoneOpen) setPhoneOpen(false);
        else if (mobileSidebarOpen) setMobileSidebarOpen(false);
        else setSaveModalOpen((open) => !open);
        return;
      }

      if (saveModalOpen || mobileSidebarOpen || phoneOpen || travelOpen) return;

      const num = Number(e.key);
      if (num >= 1 && num <= 9) {
        const availableChoices = renderedPassage.choices.filter((c) => c.available);
        const picked = availableChoices[num - 1];
        if (picked) {
          e.preventDefault();
          handleSelectChoice(picked.choice);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleSelectChoice,
    mobileSidebarOpen,
    phase,
    phoneOpen,
    renderedPassage.choices,
    saveModalOpen,
    travelOpen,
  ]);

  if (phase === 'title') {
    return (
      <>
        <TitleScreen
          theme={theme}
          latestSave={latestSave}
          onToggleTheme={toggleTheme}
          onStartNew={handleStartNew}
          onContinueLatest={handleContinueLatest}
          onOpenLoadModal={() => setSaveModalOpen(true)}
        />
        <SaveLoadModal
          isOpen={saveModalOpen}
          canSaveCurrent={false}
          currentState={playerState}
          passages={STORY_PASSAGES}
          world={WORLD_CONFIG}
          slots={savedSlots}
          onClose={() => setSaveModalOpen(false)}
          onSaveSlot={handleSaveSlot}
          onLoadSlot={handleLoadSlot}
          onDeleteSlot={handleDeleteSlot}
          onImportSave={handleLoadSlot}
          onRestartGame={handleStartNew}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#111111] text-[#1A1A1A] dark:text-[#EEEEEE] flex flex-col lg:flex-row">
      {/* Desktop Classic SugarCube Left Sidebar */}
      {!sidebarCollapsed ? (
        <div className="hidden lg:block lg:w-76 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
          <StatusSidebar
            state={playerState}
            world={WORLD_CONFIG}
            theme={theme}
            inScene={renderedPassage.isInScene}
            activeTab={dossierTab}
            canGoBack={undoStack.length > 0}
            canGoForward={redoStack.length > 0}
            onTabChange={setDossierTab}
            onGoBack={handleGoBack}
            onGoForward={handleGoForward}
            onCollapseSidebar={() => setSidebarCollapsed(true)}
            onEquipClothing={handleEquipClothing}
            onUnequipSlot={handleUnequipSlot}
            onUseItem={handleUseItem}
            onPromoteRank={handlePromoteRank}
            onOpenTravel={() => setTravelOpen(true)}
            onOpenPhone={() => setPhoneOpen(true)}
            onOpenSaves={() => setSaveModalOpen(true)}
            onReturnTitle={() => setPhase('title')}
            onToggleTheme={toggleTheme}
          />
        </div>
      ) : (
        <div className="hidden lg:flex lg:fixed lg:top-4 lg:left-4 lg:z-30 items-center gap-2">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            aria-label="Expand Sidebar"
            title="Expand Sidebar"
            className="min-h-[38px] px-3 py-1.5 bg-[#F0F0F0] dark:bg-[#1B1B1B] hover:bg-[#E4E4E4] dark:hover:bg-[#282828] border border-[#D0D0D0] dark:border-[#353535] rounded text-xs font-medium inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4 text-[#2457B3] dark:text-[#78A6F5]" aria-hidden="true" />
            <span>Menu</span>
          </button>
          <button
            type="button"
            onClick={() => setTravelOpen(true)}
            aria-label={renderedPassage.isInScene ? 'Open City Map (In Scene)' : 'Open City Map'}
            className="min-h-[38px] px-3 py-1.5 bg-[#F0F0F0] dark:bg-[#1B1B1B] hover:bg-[#E4E4E4] dark:hover:bg-[#282828] border border-[#D0D0D0] dark:border-[#353535] rounded text-xs font-medium inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <MapPin className="w-4 h-4 text-[#2457B3] dark:text-[#78A6F5]" aria-hidden="true" />
            <span>Travel</span>
          </button>
          <button
            type="button"
            onClick={() => setPhoneOpen(true)}
            aria-label={unreadMessages > 0 ? `Open Phone (${unreadMessages} unread)` : 'Open Phone'}
            className="min-h-[38px] px-3 py-1.5 bg-[#F0F0F0] dark:bg-[#1B1B1B] hover:bg-[#E4E4E4] dark:hover:bg-[#282828] border border-[#D0D0D0] dark:border-[#353535] rounded text-xs font-medium inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Smartphone className="w-4 h-4 text-[#2457B3] dark:text-[#78A6F5]" aria-hidden="true" />
            <span>{unreadMessages > 0 ? `Phone (${unreadMessages})` : 'Phone'}</span>
          </button>
        </div>
      )}

      {/* Mobile Compact Header Bar (< lg) */}
      <div className="lg:hidden sticky top-0 z-30 bg-[#F0F0F0] dark:bg-[#1B1B1B] border-b border-[#D6D6D6] dark:border-[#333333] px-4 h-13 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open Sidebar Menu"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded border border-[#CCCCCC] dark:border-[#3A3A3A] bg-white dark:bg-[#252525] cursor-pointer"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="font-display text-lg font-semibold truncate">
            Velvet Ledger
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold tabular-nums text-[#2457B3] dark:text-[#78A6F5]">
            ${playerState.stats.debt.toLocaleString('en-US')}
          </span>
          <button
            type="button"
            onClick={() => setTravelOpen(true)}
            aria-label={renderedPassage.isInScene ? 'Open City Map (In Scene)' : 'Open City Map'}
            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded border border-[#CCCCCC] dark:border-[#3A3A3A] bg-white dark:bg-[#252525] cursor-pointer"
          >
            <MapPin
              className={`w-3.5 h-3.5 ${
                renderedPassage.isInScene
                  ? 'text-[#8A5A19] dark:text-[#D4A056]'
                  : 'text-[#2457B3] dark:text-[#78A6F5]'
              }`}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={() => setPhoneOpen(true)}
            aria-label={unreadMessages > 0 ? `Open Phone (${unreadMessages} unread)` : 'Open Phone'}
            className="min-h-[34px] px-2.5 inline-flex items-center justify-center gap-1 rounded border border-[#CCCCCC] dark:border-[#3A3A3A] bg-white dark:bg-[#252525] text-xs font-medium cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#2457B3] dark:text-[#78A6F5]" aria-hidden="true" />
            {unreadMessages > 0 && (
              <span className="tabular-nums font-semibold text-[#2457B3] dark:text-[#78A6F5]">
                {unreadMessages}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded border border-[#CCCCCC] dark:border-[#3A3A3A] bg-white dark:bg-[#252525] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-[#78A6F5]" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#2457B3]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Main Centered SugarCube Passage Column */}
      <main className="flex-1 min-w-0 px-5 sm:px-10 lg:px-14 py-8 sm:py-12">
        <PassageView
          passage={renderedPassage}
          lastChanges={playerState.lastChanges}
          npcsHere={npcsHere}
          scenesHere={scenesHere}
          onSelectChoice={handleSelectChoice}
          onSubmitTextInput={handleSubmitTextInput}
          onTalkNpc={handleTalkToNpc}
          onTriggerScene={handleTriggerScene}
          onOpenTravel={() => setTravelOpen(true)}
        />
      </main>

      {/* Mobile Slide-Over SugarCube Left Drawer */}
      {mobileSidebarOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Story Sidebar"
          className="fixed inset-0 z-40 lg:hidden flex bg-black/60"
        >
          <div className="w-80 max-w-[85vw] h-full relative">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close Sidebar"
              className="absolute top-3 right-3 z-10 min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded border border-[#CCCCCC] dark:border-[#3A3A3A] bg-white dark:bg-[#252525] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
            <StatusSidebar
              state={playerState}
              world={WORLD_CONFIG}
              theme={theme}
              inScene={renderedPassage.isInScene}
              activeTab={dossierTab}
              canGoBack={undoStack.length > 0}
              canGoForward={redoStack.length > 0}
              onTabChange={setDossierTab}
              onGoBack={handleGoBack}
              onGoForward={handleGoForward}
              onEquipClothing={handleEquipClothing}
              onUnequipSlot={handleUnequipSlot}
              onUseItem={handleUseItem}
              onPromoteRank={handlePromoteRank}
              onOpenTravel={() => {
                setMobileSidebarOpen(false);
                setTravelOpen(true);
              }}
              onOpenPhone={() => {
                setMobileSidebarOpen(false);
                setPhoneOpen(true);
              }}
              onOpenSaves={() => {
                setMobileSidebarOpen(false);
                setSaveModalOpen(true);
              }}
              onReturnTitle={() => {
                setMobileSidebarOpen(false);
                setPhase('title');
              }}
              onToggleTheme={toggleTheme}
            />
          </div>
          <div
            className="flex-1"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      <TravelModal
        isOpen={travelOpen}
        inScene={renderedPassage.isInScene}
        state={playerState}
        world={WORLD_CONFIG}
        onClose={() => setTravelOpen(false)}
        onTravel={handleTravelToLocation}
      />

      <PhoneModal
        isOpen={phoneOpen}
        state={playerState}
        world={WORLD_CONFIG}
        onClose={() => setPhoneOpen(false)}
        onMarkRead={handleMarkPhoneRead}
        onSendReply={handleSendPhoneReply}
        onSendCustom={handleSendCustomPhone}
      />

      <SaveLoadModal
        isOpen={saveModalOpen}
        canSaveCurrent={true}
        currentState={playerState}
        passages={STORY_PASSAGES}
        world={WORLD_CONFIG}
        slots={savedSlots}
        onClose={() => setSaveModalOpen(false)}
        onSaveSlot={handleSaveSlot}
        onLoadSlot={handleLoadSlot}
        onDeleteSlot={handleDeleteSlot}
        onImportSave={handleLoadSlot}
        onRestartGame={handleStartNew}
      />
    </div>
  );
}

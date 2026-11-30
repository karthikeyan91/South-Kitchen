import { useEffect, useMemo, useState } from 'react';
import { SOUTH_INDIAN_RECIPES } from './data/recipes';
import {
  AppTab,
  DayKey,
  DietaryPreferences,
  FamilySessionData,
  GroceryAisle,
  MealSlotKey,
  Recipe,
  StoredProfile,
  WeekKey,
} from './types';
import {
  aggregateGroceryList,
  buildQuickWeekPlan,
  copyWeekPlan,
  countPlannedMeals,
  QuickPlanPreset,
} from './utils/mealPlanner';
import {
  createDefaultSessionData,
  loadStoreSnapshot,
  parseProfileBackup,
  persistStoreSnapshot,
  StoreSnapshot,
} from './utils/sessionStore';
import { playKitchenChime } from './utils/sound';
import {
  addSecondsToTimer,
  createTimer,
  pauseTimer,
  resetTimer,
  startOrResumeTimer,
  syncTimersAtTimestamp,
} from './utils/timerUtils';
import { ActiveTimerBanner } from './components/ActiveTimerBanner';
import { GroceryView } from './components/GroceryView';
import { MealPickerModal } from './components/MealPickerModal';
import { PlannerView } from './components/PlannerView';
import { RecipeDetailSheet } from './components/RecipeDetailSheet';
import { RecipesView } from './components/RecipesView';
import { SessionProfileModal } from './components/SessionProfileModal';
import { TimersView } from './components/TimersView';
import { TopNav } from './components/TopNav';

const THEME_STORAGE_KEY = 'adukkalai_theme_v1';

function loadInitialTheme(): 'light' | 'dark' {
  try {
    if (typeof window === 'undefined') return 'dark';
    const saved =
      window.sessionStorage.getItem(THEME_STORAGE_KEY) ||
      window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [store, setStore] = useState<StoreSnapshot>(() => loadStoreSnapshot());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadInitialTheme());
  const [activeTab, setActiveTab] = useState<AppTab>('planner');
  const [activeWeek, setActiveWeek] = useState<WeekKey>('thisWeek');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [pickerTarget, setPickerTarget] = useState<{ day: DayKey; slot: MealSlotKey } | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const activeProfile = useMemo<StoredProfile>(() => {
    return (
      store.profiles.find((p) => p.id === store.activeProfileId) ?? store.profiles[0]
    );
  }, [store]);

  const sessionData = activeProfile.data;

  // Persist every state mutation to both sessionStorage and localStorage
  useEffect(() => {
    persistStoreSnapshot(store);
  }, [store]);

  // Sync dark mode class and persist across reloads
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
    }
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(THEME_STORAGE_KEY, theme);
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      }
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Keep page heading in view when switching primary views
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [activeTab]);

  const updateActiveSession = (updater: (prev: FamilySessionData) => FamilySessionData) => {
    setStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((profile) =>
        profile.id === prev.activeProfileId
          ? {
              ...profile,
              data: {
                ...updater(profile.data),
                updatedAt: new Date().toISOString(),
              },
            }
          : profile
      ),
    }));
  };

  // Live 1-second tick whenever any timer is running
  const hasRunningTimer = sessionData.timers.some((t) => t.status === 'running');

  useEffect(() => {
    if (!hasRunningTimer) return;

    const intervalId = window.setInterval(() => {
      const currentNow = Date.now();
      setNowMs(currentNow);
      setStore((prev) => {
        let chimeNeeded = false;
        const nextProfiles = prev.profiles.map((profile) => {
          if (profile.id !== prev.activeProfileId) return profile;
          const { timers, newlyCompletedIds } = syncTimersAtTimestamp(
            profile.data.timers,
            currentNow
          );
          if (newlyCompletedIds.length > 0) {
            chimeNeeded = true;
            return {
              ...profile,
              data: {
                ...profile.data,
                timers,
                updatedAt: new Date().toISOString(),
              },
            };
          }
          return profile;
        });
        if (chimeNeeded) {
          playKitchenChime();
        }
        return chimeNeeded ? { ...prev, profiles: nextProfiles } : prev;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [hasRunningTimer]);

  // Derived grocery list for active week
  const groceryItems = useMemo(
    () =>
      aggregateGroceryList(
        sessionData.plans[activeWeek],
        SOUTH_INDIAN_RECIPES,
        sessionData.preferences.familyServings,
        sessionData.customGroceries[activeWeek] ?? [],
        sessionData.checkedGroceries[activeWeek] ?? {}
      ),
    [
      sessionData.plans,
      sessionData.preferences.familyServings,
      sessionData.customGroceries,
      sessionData.checkedGroceries,
      activeWeek,
    ]
  );

  const visibleUncheckedGroceries = useMemo(
    () =>
      groceryItems.filter(
        (item) => (!sessionData.hidePantryStaples || !item.isPantryStaple) && !item.checked
      ).length,
    [groceryItems, sessionData.hidePantryStaples]
  );

  const runningTimersCount = useMemo(
    () => sessionData.timers.filter((t) => t.status === 'running').length,
    [sessionData.timers]
  );

  // Handlers
  const handleUpdatePreferences = (next: DietaryPreferences) => {
    updateActiveSession((prev) => ({
      ...prev,
      preferences: next,
    }));
  };

  const handleAssignMeal = (
    week: WeekKey,
    day: DayKey,
    slot: MealSlotKey,
    recipeId: string | null
  ) => {
    updateActiveSession((prev) => ({
      ...prev,
      plans: {
        ...prev.plans,
        [week]: {
          ...prev.plans[week],
          [day]: {
            ...prev.plans[week][day],
            [slot]: recipeId,
          },
        },
      },
    }));
  };

  const handleCopyThisWeekToNext = () => {
    updateActiveSession((prev) => ({
      ...prev,
      plans: {
        ...prev.plans,
        nextWeek: copyWeekPlan(prev.plans.thisWeek),
      },
    }));
  };

  const handleSaveTemplate = (name: string) => {
    updateActiveSession((prev) => ({
      ...prev,
      templates: [
        {
          id: `tmpl-${Date.now()}`,
          name,
          savedAt: new Date().toISOString(),
          plan: copyWeekPlan(prev.plans[activeWeek]),
        },
        ...prev.templates,
      ],
    }));
  };

  const handleApplyTemplate = (templateId: string) => {
    updateActiveSession((prev) => {
      const tmpl = prev.templates.find((t) => t.id === templateId);
      if (!tmpl) return prev;
      return {
        ...prev,
        plans: {
          ...prev.plans,
          [activeWeek]: copyWeekPlan(tmpl.plan),
        },
      };
    });
  };

  const handleAutoPlanWeek = (preset: QuickPlanPreset) => {
    updateActiveSession((prev) => ({
      ...prev,
      plans: {
        ...prev.plans,
        [activeWeek]: buildQuickWeekPlan(SOUTH_INDIAN_RECIPES, prev.preferences, preset),
      },
    }));
  };

  const handleToggleGroceryItem = (key: string) => {
    updateActiveSession((prev) => {
      const weekChecked = prev.checkedGroceries[activeWeek] ?? {};
      return {
        ...prev,
        checkedGroceries: {
          ...prev.checkedGroceries,
          [activeWeek]: {
            ...weekChecked,
            [key]: !weekChecked[key],
          },
        },
      };
    });
  };

  const handleAddCustomGrocery = (name: string, quantityText: string, aisle: GroceryAisle) => {
    updateActiveSession((prev) => ({
      ...prev,
      customGroceries: {
        ...prev.customGroceries,
        [activeWeek]: [
          ...(prev.customGroceries[activeWeek] ?? []),
          {
            id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name,
            quantityText,
            aisle,
          },
        ],
      },
    }));
  };

  const handleRemoveCustomGrocery = (customId: string) => {
    updateActiveSession((prev) => ({
      ...prev,
      customGroceries: {
        ...prev.customGroceries,
        [activeWeek]: (prev.customGroceries[activeWeek] ?? []).filter(
          (item) => item.id !== customId
        ),
      },
    }));
  };

  const handleClearCheckedGroceries = () => {
    updateActiveSession((prev) => ({
      ...prev,
      checkedGroceries: {
        ...prev.checkedGroceries,
        [activeWeek]: {},
      },
    }));
  };

  const handleToggleHidePantry = () => {
    updateActiveSession((prev) => ({
      ...prev,
      hidePantryStaples: !prev.hidePantryStaples,
    }));
  };

  // Timer handlers
  const handleStartTimer = (label: string, durationMinutes: number, recipeTitle?: string) => {
    const now = Date.now();
    setNowMs(now);
    const newTimer = createTimer(
      `timer-${now}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      durationMinutes,
      now,
      { autoStart: true, recipeTitle }
    );
    updateActiveSession((prev) => ({
      ...prev,
      timers: [newTimer, ...prev.timers],
    }));
  };

  const handleToggleTimerRun = (id: string) => {
    const now = Date.now();
    setNowMs(now);
    updateActiveSession((prev) => ({
      ...prev,
      timers: prev.timers.map((timer) => {
        if (timer.id !== id) return timer;
        return timer.status === 'running'
          ? pauseTimer(timer, now)
          : startOrResumeTimer(timer, now);
      }),
    }));
  };

  const handleResetTimer = (id: string) => {
    updateActiveSession((prev) => ({
      ...prev,
      timers: prev.timers.map((t) => (t.id === id ? resetTimer(t) : t)),
    }));
  };

  const handleAddMinuteToTimer = (id: string) => {
    const now = Date.now();
    setNowMs(now);
    updateActiveSession((prev) => ({
      ...prev,
      timers: prev.timers.map((t) => (t.id === id ? addSecondsToTimer(t, 60, now) : t)),
    }));
  };

  const handleDeleteTimer = (id: string) => {
    updateActiveSession((prev) => ({
      ...prev,
      timers: prev.timers.filter((t) => t.id !== id),
    }));
  };

  // Profile & Backup handlers
  const handleSelectProfile = (profileId: string) => {
    setStore((prev) => ({ ...prev, activeProfileId: profileId }));
  };

  const handleCreateProfile = (name: string, copyCurrentSetup: boolean) => {
    const baseData = copyCurrentSetup
      ? JSON.parse(JSON.stringify(sessionData)) as FamilySessionData
      : createDefaultSessionData();

    const newProfile: StoredProfile = {
      id: `profile-${Date.now()}`,
      name,
      mode: 'profile',
      createdAt: new Date().toISOString(),
      data: {
        ...baseData,
        updatedAt: new Date().toISOString(),
      },
    };

    setStore((prev) => ({
      profiles: [...prev.profiles, newProfile],
      activeProfileId: newProfile.id,
    }));
  };

  const handleImportBackup = (rawJson: string): { ok: boolean; message: string } => {
    const parsed = parseProfileBackup(rawJson);
    if (!parsed) {
      return {
        ok: false,
        message: 'Invalid backup file. Please choose a valid Adukkalai JSON export.',
      };
    }

    const importedProfile: StoredProfile = {
      id: `profile-${Date.now()}`,
      name: parsed.profileName,
      mode: 'profile',
      createdAt: new Date().toISOString(),
      data: {
        ...parsed.data,
        updatedAt: new Date().toISOString(),
      },
    };

    setStore((prev) => ({
      profiles: [...prev.profiles, importedProfile],
      activeProfileId: importedProfile.id,
    }));

    return {
      ok: true,
      message: `Loaded "${importedProfile.name}" into your active session.`,
    };
  };

  return (
    <div className="min-h-screen bg-[#F8F9F7] text-[#171C18] transition-colors duration-200 dark:bg-[#111512] dark:text-[#EFF3EF]">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        profileName={activeProfile.name}
        profileMode={activeProfile.mode}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        runningTimersCount={runningTimersCount}
        uncheckedGroceryCount={visibleUncheckedGroceries}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      {activeTab !== 'timers' && (
        <ActiveTimerBanner
          timers={sessionData.timers}
          nowMs={nowMs}
          onOpenTimers={() => setActiveTab('timers')}
          onTogglePause={handleToggleTimerRun}
        />
      )}

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-5 sm:px-6 sm:pt-7 md:pb-12">
        {activeTab === 'planner' && (
          <PlannerView
            activeWeek={activeWeek}
            onChangeWeek={setActiveWeek}
            weekPlan={sessionData.plans[activeWeek]}
            thisWeekCount={countPlannedMeals(sessionData.plans.thisWeek)}
            nextWeekCount={countPlannedMeals(sessionData.plans.nextWeek)}
            recipes={SOUTH_INDIAN_RECIPES}
            preferences={sessionData.preferences}
            templates={sessionData.templates}
            onUpdatePreferences={handleUpdatePreferences}
            onOpenMealPicker={(day, slot) => setPickerTarget({ day, slot })}
            onOpenRecipe={setSelectedRecipe}
            onCopyThisWeekToNext={handleCopyThisWeekToNext}
            onSaveTemplate={handleSaveTemplate}
            onApplyTemplate={handleApplyTemplate}
            onAutoPlanWeek={handleAutoPlanWeek}
            onQuickStartTimer={(label, mins, recipeTitle) =>
              handleStartTimer(label, mins, recipeTitle)
            }
            onNavigateToGroceries={() => setActiveTab('groceries')}
          />
        )}

        {activeTab === 'recipes' && (
          <RecipesView
            recipes={SOUTH_INDIAN_RECIPES}
            preferences={sessionData.preferences}
            onUpdatePreferences={handleUpdatePreferences}
            onOpenRecipe={setSelectedRecipe}
            onQuickStartTimer={(label, mins, recipeTitle) => {
              handleStartTimer(label, mins, recipeTitle);
            }}
          />
        )}

        {activeTab === 'groceries' && (
          <GroceryView
            activeWeek={activeWeek}
            onChangeWeek={setActiveWeek}
            items={groceryItems}
            familyServings={sessionData.preferences.familyServings}
            hidePantryStaples={sessionData.hidePantryStaples}
            onToggleHidePantry={handleToggleHidePantry}
            onToggleItem={handleToggleGroceryItem}
            onAddCustomItem={handleAddCustomGrocery}
            onRemoveCustomItem={handleRemoveCustomGrocery}
            onClearChecked={handleClearCheckedGroceries}
          />
        )}

        {activeTab === 'timers' && (
          <TimersView
            timers={sessionData.timers}
            nowMs={nowMs}
            onStartPreset={(label, mins) => handleStartTimer(label, mins)}
            onToggleRun={handleToggleTimerRun}
            onResetTimer={handleResetTimer}
            onAddMinute={handleAddMinuteToTimer}
            onDeleteTimer={handleDeleteTimer}
          />
        )}
      </main>

      <RecipeDetailSheet
        recipe={selectedRecipe}
        defaultServings={sessionData.preferences.familyServings}
        activeWeek={activeWeek}
        onClose={() => setSelectedRecipe(null)}
        onAssignToPlan={(week, day, slot, recipeId) =>
          handleAssignMeal(week, day, slot, recipeId)
        }
        onStartStepTimer={(label, minutes, recipeTitle) => {
          handleStartTimer(label, minutes, recipeTitle);
        }}
      />

      {pickerTarget && (
        <MealPickerModal
          isOpen={Boolean(pickerTarget)}
          dayKey={pickerTarget.day}
          slotKey={pickerTarget.slot}
          currentRecipeId={sessionData.plans[activeWeek][pickerTarget.day][pickerTarget.slot]}
          recipes={SOUTH_INDIAN_RECIPES}
          preferences={sessionData.preferences}
          onSelectRecipe={(recipeId) =>
            handleAssignMeal(activeWeek, pickerTarget.day, pickerTarget.slot, recipeId)
          }
          onClearSlot={() =>
            handleAssignMeal(activeWeek, pickerTarget.day, pickerTarget.slot, null)
          }
          onClose={() => setPickerTarget(null)}
        />
      )}

      <SessionProfileModal
        isOpen={profileModalOpen}
        profiles={store.profiles}
        activeProfile={activeProfile}
        theme={theme}
        onChangeTheme={setTheme}
        onClose={() => setProfileModalOpen(false)}
        onSelectProfile={handleSelectProfile}
        onCreateProfile={handleCreateProfile}
        onImportBackup={handleImportBackup}
      />
    </div>
  );
}

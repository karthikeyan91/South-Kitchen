import { BookOpen, CalendarDays, Moon, ShoppingBasket, Sun, Timer, UserRound } from 'lucide-react';
import { AppTab } from '../types';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  profileName: string;
  profileMode: 'guest' | 'profile';
  onOpenProfileModal: () => void;
  runningTimersCount: number;
  uncheckedGroceryCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_ITEMS: { key: AppTab; label: string; icon: typeof CalendarDays }[] = [
  { key: 'planner', label: 'Planner', icon: CalendarDays },
  { key: 'recipes', label: 'Recipes', icon: BookOpen },
  { key: 'groceries', label: 'Groceries', icon: ShoppingBasket },
  { key: 'timers', label: 'Timers', icon: Timer },
];

export function TopNav({
  activeTab,
  onSelectTab,
  profileName,
  profileMode,
  onOpenProfileModal,
  runningTimersCount,
  uncheckedGroceryCount,
  theme,
  onToggleTheme,
}: TopNavProps) {
  return (
    <>
      {/* Desktop & Mobile Top Bar (Strict 3-Zone Contract on desktop, compact 52px on mobile) */}
      <header className="sticky top-0 z-30 border-b border-[#E4E8E2] bg-[#F8F9F7]/95 backdrop-blur-md dark:border-[#262F29] dark:bg-[#111512]/95">
        <div className="mx-auto flex h-[52px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 md:h-16">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('planner')}
            className="font-display text-xl font-semibold tracking-tight text-[#171C18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E5631] cursor-pointer dark:text-[#EFF3EF] dark:focus-visible:outline-[#5CC27E]"
          >
            Adukkalai
          </button>

          {/* Zone 2: Clean single-line text navigation links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onSelectTab(item.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E5631] dark:focus-visible:outline-[#5CC27E] ${
                    isActive
                      ? 'text-[#1E5631] dark:text-[#6FD090]'
                      : 'text-[#545E56] hover:text-[#171C18] dark:text-[#A3AEA5] dark:hover:text-[#EFF3EF]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.key === 'groceries' && uncheckedGroceryCount > 0 && (
                    <span className="ml-1.5 font-mono text-xs tabular-nums text-[#545E56] dark:text-[#8E9B91]">
                      ({uncheckedGroceryCount})
                    </span>
                  )}
                  {item.key === 'timers' && runningTimersCount > 0 && (
                    <span className="ml-1.5 font-mono text-xs tabular-nums text-[#B87D14] dark:text-[#E6B04B]">
                      ({runningTimersCount})
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#1E5631] dark:bg-[#6FD090]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Switcher + Primary Session/Profile Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDE3DC] bg-white text-[#343C36] transition-colors hover:bg-[#EFF2EE] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5631] dark:border-[#2C3630] dark:bg-[#191F1B] dark:text-[#D5DDD7] dark:hover:bg-[#222A25] dark:focus-visible:outline-[#5CC27E]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#E6B04B]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenProfileModal}
              aria-label={`Open session settings for ${profileName}`}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1E5631] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#174426] active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5631] dark:bg-[#256B3D] dark:hover:bg-[#2D7E49] dark:focus-visible:outline-[#5CC27E]"
            >
              <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="max-w-[116px] truncate">
                {profileMode === 'guest' ? 'Guest Session' : profileName}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (Thumb-Zone Navigation, 64px height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E4E8E2] bg-white/95 backdrop-blur-md pb-safe md:hidden dark:border-[#262F29] dark:bg-[#161B18]/95"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectTab(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1E5631] dark:focus-visible:outline-[#5CC27E] ${
                  isActive
                    ? 'text-[#1E5631] dark:text-[#6FD090]'
                    : 'text-[#545E56] dark:text-[#96A298]'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
                  {item.key === 'timers' && runningTimersCount > 0 && (
                    <span className="sr-only">{runningTimersCount} active timers</span>
                  )}
                </div>
                <span className="text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
                  {item.label}
                  {item.key === 'timers' && runningTimersCount > 0 ? ` (${runningTimersCount})` : ''}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

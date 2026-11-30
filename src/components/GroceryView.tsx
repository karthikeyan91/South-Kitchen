import { FormEvent, useMemo, useState } from 'react';
import { Check, ClipboardCheck, Copy, Plus, Trash2 } from 'lucide-react';
import { AISLE_ORDER } from '../data/recipes';
import { AggregatedGroceryItem, GroceryAisle, WeekKey } from '../types';
import { formatGroceryListPlainText } from '../utils/mealPlanner';

interface GroceryViewProps {
  activeWeek: WeekKey;
  onChangeWeek: (week: WeekKey) => void;
  items: AggregatedGroceryItem[];
  familyServings: number;
  hidePantryStaples: boolean;
  onToggleHidePantry: () => void;
  onToggleItem: (key: string) => void;
  onAddCustomItem: (name: string, quantityText: string, aisle: GroceryAisle) => void;
  onRemoveCustomItem: (customId: string) => void;
  onClearChecked: () => void;
}

export function GroceryView({
  activeWeek,
  onChangeWeek,
  items,
  familyServings,
  hidePantryStaples,
  onToggleHidePantry,
  onToggleItem,
  onAddCustomItem,
  onRemoveCustomItem,
  onClearChecked,
}: GroceryViewProps) {
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('');
  const [itemAisle, setItemAisle] = useState<GroceryAisle>('Custom Family Items');
  const [formError, setFormError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const visibleItems = useMemo(
    () => (hidePantryStaples ? items.filter((item) => !item.isPantryStaple) : items),
    [items, hidePantryStaples]
  );

  const checkedCount = useMemo(
    () => visibleItems.filter((item) => item.checked).length,
    [visibleItems]
  );

  const groupedByAisle = useMemo(() => {
    const groups = new Map<GroceryAisle, AggregatedGroceryItem[]>();
    for (const aisle of AISLE_ORDER) {
      const aisleItems = visibleItems.filter((item) => item.aisle === aisle);
      if (aisleItems.length > 0) {
        groups.set(aisle, aisleItems);
      }
    }
    return groups;
  }, [visibleItems]);

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = itemName.trim();
    if (!trimmed) {
      setFormError('Please enter a grocery item name before adding.');
      return;
    }
    setFormError(null);
    onAddCustomItem(trimmed, itemQty.trim() || '1 pack', itemAisle);
    setItemName('');
    setItemQty('');
  };

  const handleCopyList = async () => {
    const text = formatGroceryListPlainText(
      visibleItems,
      activeWeek === 'thisWeek' ? 'This Week' : 'Next Week',
      familyServings
    );
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be unavailable in restricted contexts; still confirm visual action
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Header & Week Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#171C18] dark:text-[#EFF3EF]">
            Smart Family Grocery List
          </h1>
          <p className="mt-1 text-sm text-[#545E56] dark:text-[#A3AEA5]">
            Auto-combined from your planned meals and scaled for{' '}
            <span className="font-mono font-semibold tabular-nums text-[#171C18] dark:text-[#EFF3EF]">
              {familyServings}
            </span>{' '}
            servings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-xl border border-[#E4E8E2] bg-[#EFF2EE] p-1 dark:border-[#2A332D] dark:bg-[#161C18]">
            <button
              type="button"
              onClick={() => onChangeWeek('thisWeek')}
              aria-pressed={activeWeek === 'thisWeek'}
              className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                activeWeek === 'thisWeek'
                  ? 'bg-white text-[#171C18] shadow-xs dark:bg-[#263029] dark:text-[#EFF3EF]'
                  : 'text-[#545E56] hover:text-[#171C18] dark:text-[#96A298] dark:hover:text-[#EFF3EF]'
              }`}
            >
              This Week
            </button>
            <button
              type="button"
              onClick={() => onChangeWeek('nextWeek')}
              aria-pressed={activeWeek === 'nextWeek'}
              className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                activeWeek === 'nextWeek'
                  ? 'bg-white text-[#171C18] shadow-xs dark:bg-[#263029] dark:text-[#EFF3EF]'
                  : 'text-[#545E56] hover:text-[#171C18] dark:text-[#96A298] dark:hover:text-[#EFF3EF]'
              }`}
            >
              Next Week
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyList}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1E5631] px-4 text-xs font-semibold text-white hover:bg-[#174426] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
          >
            {copied ? (
              <>
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                <span>Copied List</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy for WhatsApp</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Two-Column Desktop Layout: Checklist + Quick-Add & Summary Rail */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* Toolbar Strip */}
          <div className="space-y-3 rounded-2xl border border-[#E4E8E2] bg-white px-4 py-3.5 sm:px-5 dark:border-[#2A332D] dark:bg-[#191F1B]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-[#303832] dark:text-[#B1BCB3]">
                <span className="font-mono font-semibold tabular-nums text-[#171C18] dark:text-[#EFF3EF]">
                  {checkedCount}
                </span>{' '}
                of{' '}
                <span className="font-mono font-semibold tabular-nums text-[#171C18] dark:text-[#EFF3EF]">
                  {visibleItems.length}
                </span>{' '}
                items in basket
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={hidePantryStaples}
                  onClick={onToggleHidePantry}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3 text-xs font-semibold text-[#171C18] hover:bg-[#EFF2EE] cursor-pointer whitespace-nowrap dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#EFF3EF] dark:hover:bg-[#2A332D]"
                >
                  <span>
                    {hidePantryStaples ? 'Show Spice Box Staples' : 'Hide Spice Box Staples'}
                  </span>
                </button>

                {checkedCount > 0 && (
                  <button
                    type="button"
                    onClick={onClearChecked}
                    className="min-h-[40px] rounded-lg px-3 text-xs font-semibold text-[#545E56] underline underline-offset-4 hover:text-[#171C18] cursor-pointer whitespace-nowrap dark:text-[#A3AEA5] dark:hover:text-[#EFF3EF]"
                  >
                    Uncheck all
                  </button>
                )}
              </div>
            </div>

            {visibleItems.length > 0 && (
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEFEA] dark:bg-[#232C26]"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-[#1E5631] transition-all duration-300 dark:bg-[#5CC27E]"
                  style={{ width: `${Math.round((checkedCount / visibleItems.length) * 100)}%` }}
                />
              </div>
            )}
          </div>

          {/* Aisle-Grouped List */}
          {visibleItems.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E8E2] bg-white p-8 text-center dark:border-[#2A332D] dark:bg-[#191F1B]">
              <h2 className="font-display text-xl font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                Your {activeWeek === 'thisWeek' ? 'This Week' : 'Next Week'} list is empty
              </h2>
              <p className="mt-2 text-sm text-[#545E56] dark:text-[#A3AEA5]">
                Assign recipes in the Weekly Planner (or copy This Week to Next Week) to populate
                ingredients automatically, or add a family item on the right.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {Array.from(groupedByAisle.entries()).map(([aisle, aisleItems]) => (
                <section
                  key={aisle}
                  aria-label={aisle}
                  className="rounded-2xl border border-[#E4E8E2] bg-white p-4 sm:p-5 dark:border-[#2A332D] dark:bg-[#191F1B]"
                >
                  <div className="flex items-baseline justify-between border-b border-[#ECEFEA] pb-3 dark:border-[#262F29]">
                    <h2 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                      {aisle}
                    </h2>
                    <span className="font-mono text-xs tabular-nums text-[#545E56] dark:text-[#A3AEA5]">
                      {aisleItems.filter((i) => i.checked).length}/{aisleItems.length}
                    </span>
                  </div>

                  <ul className="mt-1 divide-y divide-[#ECEFEA] dark:divide-[#262F29]">
                    {aisleItems.map((item) => (
                      <li key={item.key} className="flex items-center justify-between gap-3 py-1">
                        <button
                          type="button"
                          onClick={() => onToggleItem(item.key)}
                          aria-pressed={item.checked}
                          aria-label={`${item.checked ? 'Uncheck' : 'Check'} ${item.name}`}
                          className="flex min-h-[54px] flex-1 items-center gap-3.5 py-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5631] dark:focus-visible:outline-[#5CC27E]"
                        >
                          <span
                            aria-hidden="true"
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              item.checked
                                ? 'border-[#1E5631] bg-[#1E5631] text-white dark:border-[#2B7A46] dark:bg-[#256B3D]'
                                : 'border-[#C5CEC4] bg-white dark:border-[#3D4A42] dark:bg-[#131815]'
                            }`}
                          >
                            {item.checked && <Check className="h-4 w-4" strokeWidth={2.5} />}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-semibold transition-colors ${
                                item.checked
                                  ? 'text-[#848E86] line-through dark:text-[#6E7A71]'
                                  : 'text-[#171C18] dark:text-[#EFF3EF]'
                              }`}
                            >
                              {item.name}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-[#545E56] dark:text-[#96A298]">
                              {item.fromRecipes.slice(0, 2).join(', ')}
                              {item.fromRecipes.length > 2
                                ? ` +${item.fromRecipes.length - 2} more`
                                : ''}
                              {item.isPantryStaple ? ' · Spice box staple' : ''}
                            </p>
                          </div>

                          <span
                            className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                              item.checked
                                ? 'text-[#848E86] dark:text-[#6E7A71]'
                                : 'text-[#1E5631] dark:text-[#6FD090]'
                            }`}
                          >
                            {item.quantityDisplay}
                          </span>
                        </button>

                        {item.isCustom && item.customId && (
                          <button
                            type="button"
                            onClick={() => onRemoveCustomItem(item.customId!)}
                            aria-label={`Remove custom item ${item.name}`}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[#7A847C] hover:bg-[#FDF2F2] hover:text-[#9E2A2B] cursor-pointer dark:text-[#8E9B91] dark:hover:bg-[#2B1A1B] dark:hover:text-[#F08C8D]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>

        {/* Right Rail: Add Custom Family Item */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="rounded-2xl border border-[#E4E8E2] bg-white p-5 dark:border-[#2A332D] dark:bg-[#191F1B]">
            <h2 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
              Add Family Item
            </h2>
            <p className="mt-1 text-xs text-[#545E56] dark:text-[#A3AEA5]">
              Add filter coffee powder, idli rava, banana leaves, or snacks straight into this
              week’s shopping run.
            </p>

            <form onSubmit={handleAddSubmit} noValidate className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="custom-grocery-name"
                  className="mb-1 block text-xs font-semibold text-[#303832] dark:text-[#CBD4CD]"
                >
                  Item name
                </label>
                <input
                  id="custom-grocery-name"
                  type="text"
                  value={itemName}
                  onChange={(e) => {
                    setItemName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g. Chicory Filter Coffee Powder"
                  className="min-h-[44px] w-full rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3 text-sm text-[#171C18] focus:border-[#1E5631] focus:bg-white focus:outline-none dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF] dark:placeholder:text-[#6E7A71] dark:focus:border-[#5CC27E]"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-grocery-qty"
                  className="mb-1 block text-xs font-semibold text-[#303832] dark:text-[#CBD4CD]"
                >
                  Quantity
                </label>
                <input
                  id="custom-grocery-qty"
                  type="text"
                  value={itemQty}
                  onChange={(e) => setItemQty(e.target.value)}
                  placeholder="e.g. 500g pack or 2 bunches"
                  className="min-h-[44px] w-full rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3 text-sm text-[#171C18] focus:border-[#1E5631] focus:bg-white focus:outline-none dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF] dark:placeholder:text-[#6E7A71] dark:focus:border-[#5CC27E]"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-grocery-aisle"
                  className="mb-1 block text-xs font-semibold text-[#303832] dark:text-[#CBD4CD]"
                >
                  Store aisle
                </label>
                <select
                  id="custom-grocery-aisle"
                  value={itemAisle}
                  onChange={(e) => setItemAisle(e.target.value as GroceryAisle)}
                  className="min-h-[44px] w-full rounded-lg border border-[#DDE3DC] bg-white px-3 text-sm text-[#171C18] dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF]"
                >
                  {AISLE_ORDER.map((aisle) => (
                    <option key={aisle} value={aisle}>
                      {aisle}
                    </option>
                  ))}
                </select>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-semibold text-[#9E2A2B] dark:text-[#F08C8D]">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1E5631] px-4 text-sm font-semibold text-white hover:bg-[#174426] cursor-pointer dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add to Grocery List</span>
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[#E4E8E2] bg-white p-5 dark:border-[#2A332D] dark:bg-[#191F1B]">
            <h2 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
              Indian Store Tip
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#545E56] dark:text-[#A3AEA5]">
              Pick fresh curry leaves and drumsticks first, then check your spice box
              (anjaraipetti) staples toggle above so you only buy what is running low.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}

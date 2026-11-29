import { ChangeEvent, FormEvent, useState } from 'react';
import { Check, Download, Moon, Sun, Upload, UserPlus, Users, X } from 'lucide-react';
import { StoredProfile } from '../types';
import { encodeProfileBackup } from '../utils/sessionStore';

interface SessionProfileModalProps {
  isOpen: boolean;
  profiles: StoredProfile[];
  activeProfile: StoredProfile;
  theme: 'light' | 'dark';
  onChangeTheme: (theme: 'light' | 'dark') => void;
  onClose: () => void;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string, copyCurrentSetup: boolean) => void;
  onImportBackup: (rawJson: string) => { ok: boolean; message: string };
}

export function SessionProfileModal({
  isOpen,
  profiles,
  activeProfile,
  theme,
  onChangeTheme,
  onClose,
  onSelectProfile,
  onCreateProfile,
  onImportBackup,
}: SessionProfileModalProps) {
  const [newProfileName, setNewProfileName] = useState('');
  const [copySetup, setCopySetup] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newProfileName.trim();
    if (!cleaned) {
      setFormError('Enter a family or kitchen profile name.');
      return;
    }
    setFormError(null);
    onCreateProfile(cleaned, copySetup);
    setNewProfileName('');
  };

  const handleExport = () => {
    const json = encodeProfileBackup(activeProfile);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug = activeProfile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.href = url;
    link.download = `adukkalai-${slug}-plan.json`;
    link.click();
    URL.revokeObjectURL(url);
    setImportFeedback({
      ok: true,
      message: 'Exported your full weekly plan, templates, and dietary setup.',
    });
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportBackup(text);
      setImportFeedback(result);
    } catch {
      setImportFeedback({ ok: false, message: 'Could not read that backup file.' });
    }
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[2px] md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-profile-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-xl md:rounded-2xl dark:border dark:border-[#2A332D] dark:bg-[#191F1B]">
        <div className="flex justify-center pt-3 md:hidden" aria-hidden="true">
          <div className="h-1.5 w-10 rounded-full bg-[#D5DCD4] dark:bg-[#3A453E]" />
        </div>

        <div className="flex items-start justify-between gap-4 border-b border-[#E4E8E2] px-5 py-4 sm:px-6 dark:border-[#262F29]">
          <div>
            <p className="text-xs font-medium text-[#1E5631] dark:text-[#6FD090]">
              Session Persistence · No Login Required
            </p>
            <h2
              id="session-profile-title"
              className="mt-0.5 font-display text-2xl font-semibold text-[#171C18] dark:text-[#EFF3EF]"
            >
              Guest & Family Profiles
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close session settings"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E4E8E2] text-[#545E56] hover:bg-[#F4F6F3] cursor-pointer dark:border-[#2F3A33] dark:text-[#A3AEA5] dark:hover:bg-[#222A25]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6 px-5 py-5 sm:px-6">
          <p className="text-sm leading-relaxed text-[#545E56] dark:text-[#A3AEA5]">
            Your dietary preferences, weekly meal plans, saved templates, grocery checks, and active
            timers save automatically in this browser session—no repeated sign-ins needed.
          </p>

          {/* Appearance Theme Toggle */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E4E8E2] bg-[#F8F9F7] px-4 py-3 dark:border-[#2A332D] dark:bg-[#141916]">
            <div>
              <p className="text-xs font-semibold text-[#171C18] dark:text-[#EFF3EF]">Appearance</p>
              <p className="text-xs text-[#545E56] dark:text-[#A3AEA5]">
                Comfortable night-time cooking view
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-lg bg-[#EAEFEA] p-1 dark:bg-[#1E2621]">
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                aria-pressed={theme === 'light'}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white text-[#171C18] shadow-xs'
                    : 'text-[#545E56] hover:text-[#171C18] dark:text-[#96A298] dark:hover:text-[#EFF3EF]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-[#2B3730] text-[#EFF3EF] shadow-xs'
                    : 'text-[#545E56] hover:text-[#171C18] dark:text-[#96A298] dark:hover:text-[#EFF3EF]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          {/* Switch Active Profile / Guest Mode */}
          <div>
            <h3 className="flex items-center gap-2 text-xs font-semibold text-[#303832] dark:text-[#CBD4CD]">
              <Users className="h-4 w-4 text-[#1E5631] dark:text-[#6FD090]" aria-hidden="true" />
              <span>Active Kitchen Mode</span>
            </h3>

            <div className="mt-2.5 divide-y divide-[#ECEFEA] rounded-xl border border-[#E4E8E2] overflow-hidden dark:divide-[#262F29] dark:border-[#2A332D]">
              {profiles.map((profile) => {
                const isActive = profile.id === activeProfile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => onSelectProfile(profile.id)}
                    className={`flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F2F7F3] dark:bg-[#1D2B22]'
                        : 'bg-white hover:bg-[#F8FAF7] dark:bg-[#191F1B] dark:hover:bg-[#202722]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                        {profile.name}
                      </p>
                      <p className="text-xs text-[#545E56] dark:text-[#A3AEA5]">
                        {profile.mode === 'guest' ? 'Guest access mode' : 'Saved family profile'}
                        <span aria-hidden="true"> · </span>
                        {profile.data.preferences.familyServings} servings
                      </p>
                    </div>
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E5631] dark:text-[#6FD090]">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Active
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#545E56] dark:text-[#A3AEA5]">
                        Switch
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Create Named Family Profile */}
          <form onSubmit={handleCreate} noValidate className="space-y-3 border-t border-[#ECEFEA] pt-5 dark:border-[#262F29]">
            <h3 className="flex items-center gap-2 text-xs font-semibold text-[#303832] dark:text-[#CBD4CD]">
              <UserPlus className="h-4 w-4 text-[#1E5631] dark:text-[#6FD090]" aria-hidden="true" />
              <span>Create Family Profile (Local Session Account)</span>
            </h3>

            <div className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="new-family-profile-name" className="sr-only">
                Family profile name
              </label>
              <input
                id="new-family-profile-name"
                type="text"
                value={newProfileName}
                onChange={(e) => {
                  setNewProfileName(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="e.g. Indran Family or Parents Visiting"
                className="min-h-[44px] flex-1 rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3 text-sm text-[#171C18] focus:border-[#1E5631] focus:bg-white focus:outline-none dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF] dark:placeholder:text-[#6E7A71] dark:focus:border-[#5CC27E]"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-lg bg-[#1E5631] px-4 text-xs font-semibold text-white hover:bg-[#174426] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
              >
                Create & Switch
              </button>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#545E56] cursor-pointer dark:text-[#A3AEA5]">
              <input
                type="checkbox"
                checked={copySetup}
                onChange={(e) => setCopySetup(e.target.checked)}
                className="h-4 w-4 rounded border-[#C5CEC4] accent-[#1E5631]"
              />
              <span>Carry over current dietary filters and weekly meal plan</span>
            </label>

            {formError && (
              <p role="alert" className="text-xs font-semibold text-[#9E2A2B] dark:text-[#F08C8D]">
                {formError}
              </p>
            )}
          </form>

          {/* Portable Backup Export / Import (Cross-Device Transfer without DB) */}
          <div className="space-y-3 border-t border-[#ECEFEA] pt-5 dark:border-[#262F29]">
            <h3 className="text-xs font-semibold text-[#303832] dark:text-[#CBD4CD]">
              Transfer Setup Between Devices
            </h3>
            <p className="text-xs leading-relaxed text-[#545E56] dark:text-[#A3AEA5]">
              Export your weekly menu, templates, and dietary preferences as a backup file to load
              on another phone or tablet anytime.
            </p>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DDE3DC] bg-white px-4 text-xs font-semibold text-[#171C18] hover:bg-[#F4F6F3] cursor-pointer dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#EFF3EF] dark:hover:bg-[#2A332D]"
              >
                <Download className="h-4 w-4 text-[#1E5631] dark:text-[#6FD090]" aria-hidden="true" />
                <span>Export Plan Backup</span>
              </button>

              <label className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DDE3DC] bg-white px-4 text-xs font-semibold text-[#171C18] hover:bg-[#F4F6F3] cursor-pointer dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#EFF3EF] dark:hover:bg-[#2A332D]">
                <Upload className="h-4 w-4 text-[#1E5631] dark:text-[#6FD090]" aria-hidden="true" />
                <span>Import Backup File</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportFile}
                  className="sr-only"
                />
              </label>
            </div>

            {importFeedback && (
              <p
                role="status"
                className={`text-xs font-semibold ${
                  importFeedback.ok
                    ? 'text-[#1E5631] dark:text-[#6FD090]'
                    : 'text-[#9E2A2B] dark:text-[#F08C8D]'
                }`}
              >
                {importFeedback.message}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

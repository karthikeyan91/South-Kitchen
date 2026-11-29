import { DEFAULT_THIS_WEEK_PLAN, EMPTY_WEEK_PLAN } from '../data/recipes';
import { FamilySessionData, StoredProfile } from '../types';
import { copyWeekPlan } from './mealPlanner';

const STORAGE_PROFILES_KEY = 'adukkalai_profiles_v1';
const STORAGE_ACTIVE_PROFILE_KEY = 'adukkalai_active_profile_id_v1';
const SESSION_SNAPSHOT_KEY = 'adukkalai_session_snapshot_v1';

export function createDefaultSessionData(): FamilySessionData {
  const now = new Date().toISOString();
  return {
    preferences: {
      activeTags: ['vegetarian'],
      excludedIngredients: [],
      familyServings: 4,
      maxSpiceLevel: 'Spiced',
    },
    plans: {
      thisWeek: copyWeekPlan(DEFAULT_THIS_WEEK_PLAN),
      nextWeek: copyWeekPlan(EMPTY_WEEK_PLAN),
    },
    templates: [
      {
        id: 'tmpl-classic-south',
        name: 'Weekday Tiffin & Sambar Rotation',
        savedAt: now,
        plan: copyWeekPlan(DEFAULT_THIS_WEEK_PLAN),
      },
    ],
    checkedGroceries: {
      thisWeek: {},
      nextWeek: {},
    },
    customGroceries: {
      thisWeek: [],
      nextWeek: [],
    },
    hidePantryStaples: false,
    timers: [],
    updatedAt: now,
  };
}

export function createDefaultGuestProfile(): StoredProfile {
  return {
    id: 'guest-session',
    name: 'Guest Kitchen',
    mode: 'guest',
    createdAt: new Date().toISOString(),
    data: createDefaultSessionData(),
  };
}

export interface StoreSnapshot {
  profiles: StoredProfile[];
  activeProfileId: string;
}

export function loadStoreSnapshot(): StoreSnapshot {
  const fallbackGuest = createDefaultGuestProfile();

  try {
    const rawSession = typeof window !== 'undefined' ? window.sessionStorage.getItem(SESSION_SNAPSHOT_KEY) : null;
    const rawLocal = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_PROFILES_KEY) : null;
    const rawActiveId = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_ACTIVE_PROFILE_KEY) : null;

    if (rawLocal) {
      const parsed = JSON.parse(rawLocal) as StoredProfile[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const activeId =
          rawActiveId && parsed.some((p) => p.id === rawActiveId)
            ? rawActiveId
            : parsed[0].id;
        return { profiles: parsed, activeProfileId: activeId };
      }
    }

    if (rawSession) {
      const parsed = JSON.parse(rawSession) as StoreSnapshot;
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly if storage is unavailable or corrupted
  }

  return {
    profiles: [fallbackGuest],
    activeProfileId: fallbackGuest.id,
  };
}

export function persistStoreSnapshot(snapshot: StoreSnapshot): void {
  try {
    if (typeof window === 'undefined') return;
    window.sessionStorage.setItem(SESSION_SNAPSHOT_KEY, JSON.stringify(snapshot));
    window.localStorage.setItem(STORAGE_PROFILES_KEY, JSON.stringify(snapshot.profiles));
    window.localStorage.setItem(STORAGE_ACTIVE_PROFILE_KEY, snapshot.activeProfileId);
  } catch {
    // Storage quota or private browsing restriction
  }
}

export function encodeProfileBackup(profile: StoredProfile): string {
  const payload = {
    version: 1,
    app: 'adukkalai',
    exportedAt: new Date().toISOString(),
    profileName: profile.name,
    data: profile.data,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseProfileBackup(rawJson: string): { profileName: string; data: FamilySessionData } | null {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || parsed.app !== 'adukkalai' || !parsed.data || !parsed.data.plans || !parsed.data.preferences) {
      return null;
    }
    return {
      profileName: typeof parsed.profileName === 'string' && parsed.profileName.trim() ? parsed.profileName.trim() : 'Imported Family Plan',
      data: parsed.data as FamilySessionData,
    };
  } catch {
    return null;
  }
}

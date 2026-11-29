import { EditorialArtMotif, RegionName } from '../types';

interface EditorialDishArtProps {
  motif?: EditorialArtMotif;
  localName: string;
  region: RegionName;
  title: string;
  className?: string;
}

const MOTIF_BG: Record<EditorialArtMotif, string> = {
  'curry-leaf': 'bg-[#EDF2EC] text-[#1E5631] dark:bg-[#1C2A21] dark:text-[#86DFA3]',
  'clay-pot': 'bg-[#F3EFE8] text-[#5C4026] dark:bg-[#27201A] dark:text-[#DFB78D]',
  'mortar-pestle': 'bg-[#EFEFF0] text-[#353C38] dark:bg-[#222724] dark:text-[#C8D2CA]',
  'lemon-rice': 'bg-[#F6F2E4] text-[#7A5912] dark:bg-[#2A2416] dark:text-[#ECC773]',
  'spinach-dal': 'bg-[#EAF1EC] text-[#1F4F35] dark:bg-[#192820] dark:text-[#82D9A2]',
  'batter-vessel': 'bg-[#F1F1EE] text-[#3B423D] dark:bg-[#212622] dark:text-[#CDD6CE]',
};

export function EditorialDishArt({
  motif = 'curry-leaf',
  localName,
  region,
  title,
  className = '',
}: EditorialDishArtProps) {
  const palette = MOTIF_BG[motif];

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden p-5 ${palette} ${className}`}
      role="img"
      aria-label={`${title} — ${region} recipe illustration`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium tracking-wide opacity-75">{region}</span>
        <span className="text-sm font-medium opacity-80">{localName}</span>
      </div>

      <div className="my-auto flex items-center justify-center py-2">
        {motif === 'curry-leaf' && (
          <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
            <path d="M12 60C28 48 48 34 76 12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            <path d="M26 49C18 42 18 32 28 32C33 32 34 40 26 49Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
            <path d="M40 39C32 31 33 21 43 22C48 22 48 31 40 39Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.5" />
            <path d="M55 28C48 20 50 11 59 12C64 13 63 22 55 28Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
            <path d="M36 44C44 48 53 45 52 36C51 31 43 34 36 44Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" />
            <path d="M51 33C60 36 68 32 66 24C65 19 57 23 51 33Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        )}

        {motif === 'clay-pot' && (
          <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
            <path d="M22 30H66C66 48 57 59 44 59C31 59 22 48 22 30Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
            <ellipse cx="44" cy="30" rx="22" ry="5" stroke="currentColor" strokeWidth="1.75" />
            <path d="M34 19C34 15 38 14 38 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
            <path d="M44 17C44 12 48 11 48 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
            <path d="M54 19C54 15 58 14 58 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          </svg>
        )}

        {motif === 'mortar-pestle' && (
          <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
            <path d="M23 33H65C63 48 56 57 44 57C32 57 25 48 23 33Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
            <path d="M34 57H54L56 62H32L34 57Z" stroke="currentColor" strokeWidth="1.5" />
            <path d="M46 33L61 12C63 9 67 11 65 15L52 33" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            <circle cx="35" cy="24" r="2.2" fill="currentColor" opacity="0.55" />
            <circle cx="41" cy="21" r="1.8" fill="currentColor" opacity="0.4" />
          </svg>
        )}

        {motif === 'lemon-rice' && (
          <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
            <circle cx="44" cy="36" r="22" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.75" />
            <circle cx="44" cy="36" r="16" stroke="currentColor" strokeWidth="1.25" strokeDasharray="3 3" opacity="0.7" />
            <path d="M44 20V52M28 36H60M33 25L55 47M55 25L33 47" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
          </svg>
        )}

        {motif === 'spinach-dal' && (
          <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
            <path d="M44 58V22" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            <path d="M44 52C26 50 18 35 28 22C36 16 44 26 44 38" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.6" />
            <path d="M44 52C62 50 70 35 60 22C52 16 44 26 44 38" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="44" cy="14" r="2.5" fill="currentColor" opacity="0.5" />
          </svg>
        )}

        {motif === 'batter-vessel' && (
          <svg width="88" height="72" viewBox="0 0 88 72" fill="none" aria-hidden="true">
            <rect x="26" y="24" width="36" height="34" rx="8" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" />
            <path d="M22 24H66" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            <path d="M35 16H53" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            <path d="M44 16V24" stroke="currentColor" strokeWidth="1.75" />
            <circle cx="38" cy="39" r="3.5" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
            <circle cx="50" cy="43" r="4.5" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
          </svg>
        )}
      </div>

      <div className="flex items-center justify-between text-xs opacity-70">
        <span>House recipe</span>
        <span className="font-mono tabular-nums">Adukkalai</span>
      </div>
    </div>
  );
}

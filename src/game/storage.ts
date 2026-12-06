import type { ActiveCaseRecord, DriveMode, GraphicsQuality, MissionId } from './types';

const SAVE_KEY = 'narayanganj_chronicles_save_v1';

export interface SavedChroniclesState {
  version: 1;
  savedAt: number;
  taka: number;
  respect: number;
  chaaPoints: number;
  wave: number;
  collectedIds: string[];
  completedMissions: MissionId[];
  ownedProperties: string[];
  pendingIncome: number;
  ownedVehicles: Array<Exclude<DriveMode, 'foot'>>;
  activeOutfitId: string;
  sunglassesEquipped?: boolean;
  vehiclePaintHex: string;
  activeCases: ActiveCaseRecord[];
  graphicsQuality: GraphicsQuality;
}

function normalizeGraphicsQuality(raw: unknown, fallback: GraphicsQuality): GraphicsQuality {
  if (raw === 'smooth' || raw === 'low') return 'smooth';
  if (raw === 'standard' || raw === 'med' || raw === 'high') return 'standard';
  if (raw === 'ultra') return 'ultra';
  return fallback;
}
const VALID_VEHICLES = new Set<Exclude<DriveMode, 'foot'>>([
  'rickshaw',
  'cng',
  'motorbike',
  'car',
  'suv',
  'supercar',
  'armored_boat',
  'helicopter',
]);

export function loadSavedState(defaultQuality: GraphicsQuality = 'standard'): SavedChroniclesState | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedChroniclesState>;
    if (!parsed || typeof parsed !== 'object') return null;

    const vehicles = Array.isArray(parsed.ownedVehicles)
      ? parsed.ownedVehicles.filter((v): v is Exclude<DriveMode, 'foot'> => VALID_VEHICLES.has(v))
      : [];
    const baseVehicles: Array<Exclude<DriveMode, 'foot'>> = Array.from(
      new Set(['rickshaw', 'cng', 'car', ...vehicles])
    );

    return {
      version: 1,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      taka: typeof parsed.taka === 'number' && Number.isFinite(parsed.taka) ? Math.max(0, Math.round(parsed.taka)) : 2500,
      respect: typeof parsed.respect === 'number' && Number.isFinite(parsed.respect) ? Math.max(0, Math.round(parsed.respect)) : 0,
      chaaPoints: typeof parsed.chaaPoints === 'number' && Number.isFinite(parsed.chaaPoints) ? Math.max(0, Math.round(parsed.chaaPoints)) : 0,
      wave: typeof parsed.wave === 'number' && parsed.wave >= 1 ? Math.round(parsed.wave) : 1,
      collectedIds: Array.isArray(parsed.collectedIds) ? parsed.collectedIds.filter((s) => typeof s === 'string') : [],
      completedMissions: Array.isArray(parsed.completedMissions)
        ? (parsed.completedMissions.filter((s) => typeof s === 'string') as MissionId[])
        : [],
      ownedProperties: Array.isArray(parsed.ownedProperties)
        ? parsed.ownedProperties.filter((s) => typeof s === 'string')
        : [],
      pendingIncome:
        typeof parsed.pendingIncome === 'number' && Number.isFinite(parsed.pendingIncome)
          ? Math.max(0, Math.round(parsed.pendingIncome))
          : 0,
      ownedVehicles: baseVehicles,
      activeOutfitId: typeof parsed.activeOutfitId === 'string' ? parsed.activeOutfitId : 'street_jacket',
      sunglassesEquipped: Boolean(parsed.sunglassesEquipped),
      vehiclePaintHex: typeof parsed.vehiclePaintHex === 'string' ? parsed.vehiclePaintHex : '#d63638',
      activeCases: Array.isArray(parsed.activeCases) ? parsed.activeCases : [],
      graphicsQuality: normalizeGraphicsQuality(parsed.graphicsQuality, defaultQuality),
    };
  } catch {
    return null;
  }
}

export function persistSavedState(state: SavedChroniclesState): void {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota / private browsing restrictions gracefully
  }
}

export function clearSavedState(): void {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
}

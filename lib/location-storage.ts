const STORAGE_KEY = "build2gether-location";

export interface StoredLocation {
  district: string;
  state: string;
  locationString: string;
}

export function loadStoredLocation(): StoredLocation | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as unknown;
    if (data && typeof data === "object" && "locationString" in data) {
      const d = data as Record<string, unknown>;
      return {
        district: typeof d.district === "string" ? d.district : "",
        state: typeof d.state === "string" ? d.state : "",
        locationString: typeof d.locationString === "string" ? d.locationString : "",
      };
    }
  } catch {
    /* ignore */
  }
  return null;
}

export function saveStoredLocation(info: StoredLocation): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(info));
  } catch {
    /* ignore */
  }
}

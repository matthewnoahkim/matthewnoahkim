import fs from 'fs';
import path from 'path';

export interface SiteSettings {
  codingGateEnabled: boolean;
}

const SETTINGS_PATH = path.join(process.cwd(), 'content', 'site-settings.json');

const DEFAULT_SETTINGS: SiteSettings = {
  codingGateEnabled: true,
};

export function readSiteSettings(): SiteSettings {
  try {
    if (!fs.existsSync(SETTINGS_PATH)) return { ...DEFAULT_SETTINGS };
    const data = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf8')) as Partial<SiteSettings>;
    return {
      codingGateEnabled: data.codingGateEnabled !== false,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function writeSiteSettings(patch: Partial<SiteSettings>): SiteSettings {
  const next = { ...readSiteSettings(), ...patch };
  fs.mkdirSync(path.dirname(SETTINGS_PATH), { recursive: true });
  fs.writeFileSync(SETTINGS_PATH, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
  return next;
}

export function isCodingGateEnabled(): boolean {
  return readSiteSettings().codingGateEnabled;
}

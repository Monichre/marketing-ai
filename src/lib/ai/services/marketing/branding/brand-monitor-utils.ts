export function analyzeBrandSignals(_: { url: string }) {
  return { signals: [] };
}

export function validateUrl(url: string): boolean {
  try { new URL(url.startsWith('http') ? url : `https://${url}`); return true; } catch { return false; }
}

export function validateCompetitorUrl(url: string): boolean {
  return validateUrl(url);
}

export function detectServiceType(company: { name?: string }): string {
  return 'service';
}

export function getIndustryCompetitors(_: string): string[] {
  return [];
}

export function normalizeCompetitorName(name: string): string {
  return name.trim();
}

export function assignUrlToCompetitor(name: string, url: string): { name: string; url: string } {
  return { name: normalizeCompetitorName(name), url };
}


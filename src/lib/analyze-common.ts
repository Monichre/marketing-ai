export function createSSEMessage(event: any) {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export async function performAnalysis(_: any) {
  return { results: [], summary: {} };
}
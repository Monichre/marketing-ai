export const storage = {
  async put(_: string, __: any) { return true },
  async get(_: string) { return null },
  async delete(_: string) { return true },
};

export async function getIndexes() { return []; }
export async function saveIndex(_: any) { return true; }
export async function deleteIndex(_: string) { return true; }
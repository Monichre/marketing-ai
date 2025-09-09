export const eq = (..._args: any[]) => true as any;
export const and = (..._args: any[]) => true as any;
export const desc = (x: any) => x;

export const relations = (_table: any, fn: any) => fn({ one: (_: any, __?: any) => ({}), many: (_: any) => ({}) });
export const pgTable = (_name: string, _shape: any) => ({ $inferSelect: {}, $inferInsert: {} } as any)
export const text = (_: string) => ({} as any)
export const timestamp = (_: string) => ({ defaultNow: () => ({ $onUpdate: (_: any) => ({}) }) } as any)
export const uuid = (_: string) => ({ primaryKey: () => ({ defaultRandom: () => ({}) }) } as any)
export const boolean = (_: string) => ({ default: (_: any) => ({}) } as any)
export const jsonb = (_: string) => ({} as any)
export const integer = (_: string) => ({ default: (_: any) => ({}) } as any)
export const pgEnum = (_: string, __: string[]) => ((name: string) => ({ notNull: () => ({}) })) as any

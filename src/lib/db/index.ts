export const brandAnalyses = {
  id: 'id',
  userId: 'userId',
} as any;

export const db = {
  query: {
    brandAnalyses: {
      async findFirst(_: any) {
        return null;
      },
    },
  },
  delete(_table: any) {
    return {
      where() {
        return {
          returning() {
            return [] as any[];
          },
        };
      },
    };
  },
} as any;
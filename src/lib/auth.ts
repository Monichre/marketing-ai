export const auth = {
  api: {
    async getSession({ headers }: { headers: Headers }) {
      return { user: { id: 'stub-user' } } as any;
    },
  },
};
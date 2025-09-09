export class Autumn {
  constructor(_: any) {}
  async check(_: any) {
    return { data: { allowed: true, balance: 100 } } as any;
  }
  async track(_: any) {
    return { ok: true } as any;
  }
}


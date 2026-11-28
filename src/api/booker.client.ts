import type { APIRequestContext } from '@playwright/test';
import { requiredEnv } from '../config/apps';

export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: { checkin: string; checkout: string };
  additionalneeds?: string;
};

export class BookerClient {
  private token?: string;

  constructor(private readonly request: APIRequestContext) {}

  async authenticate(): Promise<string> {
    const response = await this.request.post('/auth', {
      data: {
        username: requiredEnv('BOOKER_USERNAME'),
        password: requiredEnv('BOOKER_PASSWORD')
      }
    });
    if (!response.ok()) throw new Error(`Booker auth failed: ${response.status()}`);
    const result = (await response.json()) as { token: string };
    this.token = result.token;
    return this.token;
  }

  async create(booking: Booking) {
    return this.request.post('/booking', { data: booking });
  }

  async read(id: number) {
    return this.request.get(`/booking/${id}`);
  }

  async replace(id: number, booking: Booking) {
    return this.request.put(`/booking/${id}`, {
      data: booking,
      headers: { Cookie: `token=${this.token ?? ''}` }
    });
  }

  async patch(id: number, changes: Partial<Booking>) {
    return this.request.patch(`/booking/${id}`, {
      data: changes,
      headers: { Cookie: `token=${this.token ?? ''}` }
    });
  }

  async delete(id: number, token = this.token) {
    return this.request.delete(`/booking/${id}`, {
      headers: { Cookie: `token=${token ?? ''}` }
    });
  }
}

export function sampleBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: 'Taylor',
    lastname: `Automation-${Date.now()}`,
    totalprice: 180,
    depositpaid: true,
    bookingdates: { checkin: '2027-01-10', checkout: '2027-01-13' },
    additionalneeds: 'Breakfast',
    ...overrides
  };
}

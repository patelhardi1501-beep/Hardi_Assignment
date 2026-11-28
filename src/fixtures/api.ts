import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { BookerClient, sampleBooking, type Booking } from '../api/booker.client';
import { CreatedBookingSchema } from '../api/schemas';

type CreatedTestBooking = { id: number; booking: Booking; client: BookerClient };
type ApiFixtures = { booker: BookerClient; createdBooking: CreatedTestBooking };

export const test = base.extend<ApiFixtures>({
  booker: async ({ request }, use) => {
    await use(new BookerClient(request as APIRequestContext));
  },
  createdBooking: async ({ booker }, use) => {
    const booking = sampleBooking();
    const response = await booker.create(booking);
    if (!response.ok()) throw new Error(`Booking setup failed: ${response.status()}`);
    const created = CreatedBookingSchema.parse(await response.json());
    await booker.authenticate();
    let cleanupError: Error | undefined;
    try {
      await use({ id: created.bookingid, booking, client: booker });
    } finally {
      const cleanup = await booker.delete(created.bookingid);
      if (![200, 201, 404, 405].includes(cleanup.status())) {
        cleanupError = new Error(`Booking cleanup failed: ${cleanup.status()}`);
      }
    }
    if (cleanupError) throw cleanupError;
  }
});

export { expect };

import { test, expect } from '../../src/fixtures/api';
import { BookingSchema } from '../../src/api/schemas';
import { sampleBooking } from '../../src/api/booker.client';

test.describe('Restful-Booker @regression', () => {
  test('creates, reads, replaces, patches, and deletes isolated booking data @smoke', async ({
    booker,
    createdBooking
  }) => {
    const { id } = createdBooking;

    const read = await booker.read(id);
    expect(read.ok()).toBeTruthy();
    expect(BookingSchema.parse(await read.json()).firstname).toBe(createdBooking.booking.firstname);

    const replacement = sampleBooking({ firstname: 'Updated', lastname: `Put-${Date.now()}` });
    const put = await booker.replace(id, replacement);
    expect(put.ok()).toBeTruthy();
    expect(BookingSchema.parse(await put.json()).firstname).toBe('Updated');

    const patch = await booker.patch(id, { additionalneeds: 'Late checkout' });
    expect(patch.ok()).toBeTruthy();
    expect((await patch.json()).additionalneeds).toBe('Late checkout');

    const deleted = await booker.delete(id);
    expect([200, 201]).toContain(deleted.status());
    expect((await booker.read(id)).status()).toBe(404);

  });

  test('rejects an invalid token for a protected delete', async ({ request, createdBooking }) => {
    const response = await request.delete(`/booking/${createdBooking.id}`, {
      headers: { Cookie: 'token=invalid-token' }
    });
    expect([401, 403]).toContain(response.status());
  });

  test('reports a missing booking id', async ({ booker }) => {
    const response = await booker.read(987654321);
    expect(response.status()).toBe(404);
  });

  test('does not accept a structurally invalid booking payload', async ({ request }) => {
    const response = await request.post('/booking', { data: { firstname: 42 } });
    // This service currently rejects the malformed type with plain-text HTTP 500.
    // Do not parse the error as JSON; the success payload schema is checked in the lifecycle test.
    expect([400, 422, 500]).toContain(response.status());
    expect(await response.text()).not.toBe('');
  });
});

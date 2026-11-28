import { expect, type Locator, type Page } from '@playwright/test';

export class TodoPage {
  readonly input: Locator;
  readonly items: Locator;

  constructor(private readonly page: Page) {
    this.input = page.getByPlaceholder('What needs to be done?');
    this.items = page.getByTestId('todo-item');
  }

  async open(): Promise<void> {
    await this.page.goto('./');
    await expect(this.input).toBeVisible();
  }

  async add(text: string): Promise<void> {
    await this.input.fill(text);
    await this.input.press('Enter');
  }

  item(text: string): Locator {
    return this.items.filter({ hasText: text });
  }
}

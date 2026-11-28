import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { test as base, expect, type BrowserContext, type Page } from '@playwright/test';
import { LoginPage } from '../pages/saucedemo/login.page';
import { appConfig, requiredEnv } from '../config/apps';

type Fixtures = {
  standardUserPage: Page;
  performanceUserPage: Page;
};
type WorkerFixtures = {
  standardState: string;
  performanceState: string;
};

async function createState(context: BrowserContext, username: string, password: string, file: string) {
  const page = await context.newPage();
  const login = new LoginPage(page);
  await login.open();
  await login.login(username, password);
  await page.getByText('Products', { exact: true }).waitFor({ state: 'visible' });
  await context.storageState({ path: file });
  await context.close();
}

export const test = base.extend<Fixtures, WorkerFixtures>({
  standardState: [
    async ({ browser }, use, workerInfo) => {
      const directory = path.join(workerInfo.project.outputDir, 'auth');
      await mkdir(directory, { recursive: true });
      const file = path.join(directory, `standard-${workerInfo.workerIndex}.json`);
      const context = await browser.newContext({ baseURL: appConfig.saucedemo.baseURL });
      await createState(
        context,
        requiredEnv('SAUCEDEMO_USERNAME'),
        requiredEnv('SAUCEDEMO_PASSWORD'),
        file
      );
      await use(file);
    },
    { scope: 'worker' }
  ],
  performanceState: [
    async ({ browser }, use, workerInfo) => {
      const directory = path.join(workerInfo.project.outputDir, 'auth');
      await mkdir(directory, { recursive: true });
      const file = path.join(directory, `performance-${workerInfo.workerIndex}.json`);
      const context = await browser.newContext({ baseURL: appConfig.saucedemo.baseURL });
      await createState(
        context,
        requiredEnv('SAUCEDEMO_PERFORMANCE_USERNAME'),
        requiredEnv('SAUCEDEMO_PASSWORD'),
        file
      );
      await use(file);
    },
    { scope: 'worker' }
  ],
  standardUserPage: async ({ browser, standardState }, use) => {
    const context = await browser.newContext({
      baseURL: appConfig.saucedemo.baseURL,
      storageState: standardState
    });
    await use(await context.newPage());
    await context.close();
  },
  performanceUserPage: async ({ browser, performanceState }, use) => {
    const context = await browser.newContext({
      baseURL: appConfig.saucedemo.baseURL,
      storageState: performanceState
    });
    await use(await context.newPage());
    await context.close();
  }
});

export { expect };

export type AppDefinition = {
  baseURL: string;
  roles: Record<string, string | undefined>;
  tags: string[];
};

export const appConfig: Record<string, AppDefinition> = {
  saucedemo: {
    baseURL: process.env.SAUCEDEMO_BASE_URL ?? 'https://www.saucedemo.com',
    roles: {
      standard: process.env.SAUCEDEMO_USERNAME,
      locked: process.env.SAUCEDEMO_LOCKED_USERNAME,
      problem: process.env.SAUCEDEMO_PROBLEM_USERNAME,
      performance: process.env.SAUCEDEMO_PERFORMANCE_USERNAME
    },
    tags: ['@smoke', '@regression']
  },
  todomvc: {
    baseURL: process.env.TODOMVC_BASE_URL ?? 'https://demo.playwright.dev/todomvc/',
    roles: {},
    tags: ['@smoke', '@regression']
  }
};

export function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

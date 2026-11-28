import { test, expect } from '@playwright/test';
import { TodoPage } from '../../src/pages/todomvc.page';

test.describe('TodoMVC @regression', () => {
  test('creates and completes a todo @smoke', async ({ page }) => {
    const todos = new TodoPage(page);
    await todos.open();
    await todos.add('Prepare the assignment');
    const todo = todos.item('Prepare the assignment');
    await expect(todo).toBeVisible();
    await todo.getByRole('checkbox').check();
    await expect(todo).toHaveClass(/completed/);
  });

  test('filters active todos', async ({ page }) => {
    const todos = new TodoPage(page);
    await todos.open();
    await todos.add('Active task');
    await todos.add('Finished task');
    await todos.item('Finished task').getByRole('checkbox').check();
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(todos.item('Active task')).toBeVisible();
    await expect(todos.item('Finished task')).toHaveCount(0);
  });

  test('clears completed todos', async ({ page }) => {
    const todos = new TodoPage(page);
    await todos.open();
    await todos.add('Remove me');
    await todos.item('Remove me').getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Clear completed' }).click();
    await expect(todos.item('Remove me')).toHaveCount(0);
  });
});

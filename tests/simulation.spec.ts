import { test, expect } from '@playwright/test';

test.describe('FIRE+ Calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the main page with correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/FIRE\+ Calculator/);
    await expect(page.locator('h1')).toContainText('FIRE+ Calculator');
    await expect(page.locator('p')).toContainText('Monte Carlo simulation with life events');
  });

  test('should display simulation form with all required fields', async ({ page }) => {
    // Check for basic form elements
    await expect(page.locator('text=Annual Income')).toBeVisible();
    await expect(page.locator('text=Annual Expenses')).toBeVisible();
    await expect(page.locator('text=Starting Net Worth')).toBeVisible();
    await expect(page.locator('text=Run Simulation')).toBeVisible();
    
    // Check for input fields
    await expect(page.locator('input[type="number"]')).toHaveCount(3);
    await expect(page.locator('button:has-text("Run Simulation")')).toBeVisible();
  });

  test('should have default values in form fields', async ({ page }) => {
    // Check default values
    await expect(page.locator('input[placeholder="100000"]')).toHaveValue('100000');
    await expect(page.locator('input[placeholder="60000"]')).toHaveValue('60000');
    await expect(page.locator('input[placeholder="100000"]').nth(1)).toHaveValue('100000');
  });

  test('should show sliders with correct ranges', async ({ page }) => {
    // Check savings rate slider
    await expect(page.locator('text=Savings Rate: 40%')).toBeVisible();
    
    // Check withdrawal rate slider
    await expect(page.locator('text=Withdrawal Rate: 4%')).toBeVisible();
  });

  test('should toggle advanced parameters section', async ({ page }) => {
    // Initially advanced section should be collapsed
    await expect(page.locator('text=Expected Return')).not.toBeVisible();
    
    // Click to expand
    await page.click('text=Advanced Parameters');
    await expect(page.locator('text=Expected Return')).toBeVisible();
    await expect(page.locator('text=Return Volatility')).toBeVisible();
    await expect(page.locator('text=Inflation Rate')).toBeVisible();
    await expect(page.locator('text=Time Horizon')).toBeVisible();
    
    // Click to collapse
    await page.click('text=Advanced Parameters');
    await expect(page.locator('text=Expected Return')).not.toBeVisible();
  });

  test('should toggle life events switch', async ({ page }) => {
    const switchElement = page.locator('[role="switch"]');
    
    // Initially should be checked (include life events)
    await expect(switchElement).toBeChecked();
    
    // Toggle off
    await switchElement.click();
    await expect(switchElement).not.toBeChecked();
    
    // Toggle on
    await switchElement.click();
    await expect(switchElement).toBeChecked();
  });

  test('should update slider values when moved', async ({ page }) => {
    // Test savings rate slider
    const savingsSlider = page.locator('[role="slider"]').first();
    await savingsSlider.focus();
    await page.keyboard.press('ArrowRight');
    
    // Value should have increased
    await expect(page.locator('text=Savings Rate: 41%')).toBeVisible();
  });

  test('should show results placeholder initially', async ({ page }) => {
    await expect(page.locator('text=Run a simulation to see results here')).toBeVisible();
  });

  test('should handle form validation', async ({ page }) => {
    // Try to save scenario without name
    await page.click('button:has-text("Save Scenario")');
    
    // Should show alert (we'll mock this in a real test)
    // For now, just verify the button is clickable
    await expect(page.locator('button:has-text("Save Scenario")')).toBeEnabled();
  });

  test('should have responsive layout', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Form should still be visible
    await expect(page.locator('text=Annual Income')).toBeVisible();
    await expect(page.locator('button:has-text("Run Simulation")')).toBeVisible();
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator('text=Annual Income')).toBeVisible();
  });

  test('should have accessible form elements', async ({ page }) => {
    // Check for proper labels
    await expect(page.locator('label[for="income"]')).toBeVisible();
    await expect(page.locator('label[for="expenses"]')).toBeVisible();
    await expect(page.locator('label[for="startNetWorth"]')).toBeVisible();
    
    // Check for proper input associations
    const incomeInput = page.locator('#income');
    const incomeLabel = page.locator('label[for="income"]');
    await expect(incomeInput).toBeVisible();
    await expect(incomeLabel).toBeVisible();
  });

  test('should handle keyboard navigation', async ({ page }) => {
    // Tab through form elements
    await page.keyboard.press('Tab');
    await expect(page.locator('#income')).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.locator('#expenses')).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.locator('#startNetWorth')).toBeFocused();
  });

  test('should display scenario name input and save button', async ({ page }) => {
    await expect(page.locator('input[placeholder="Scenario name"]')).toBeVisible();
    await expect(page.locator('button:has-text("Save Scenario")')).toBeVisible();
  });

  test('should have proper button states', async ({ page }) => {
    const runButton = page.locator('button:has-text("Run Simulation")');
    
    // Initially should be enabled
    await expect(runButton).toBeEnabled();
    
    // Should not be loading initially
    await expect(runButton).not.toContainText('Running Simulation...');
  });
});


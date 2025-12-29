import { ElementHandle, Page } from 'puppeteer';
import assert from 'assert';

export async function slide(page: Page, sliderElement: ElementHandle, offset: number): Promise<void> {
  const boundingBox = await sliderElement.boundingBox();
  assert.ok(boundingBox !== null);

  const sliderX = boundingBox.x + 5;
  const sliderY = boundingBox.y;

  await page.mouse.move(sliderX, sliderY);
  await page.mouse.down();
  await page.mouse.move(sliderX + offset, sliderY);
  await page.mouse.up();
}

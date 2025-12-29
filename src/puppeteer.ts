import puppeteer from 'puppeteer';
import { slide } from './utils.ts';
import { TResult } from './types.ts';
import { setTimeout } from 'timers/promises';
import assert from 'assert';
import { MODEL_YEAR } from './const.ts';

export async function getInformation(modelYear: number): Promise<Array<TResult>> {
  const result: Array<TResult> = [];
  const browser = await puppeteer.launch({
    headless: false
  });
  const page = await browser.newPage();
  await page.goto('https://www.displayspecifications.com/en/display-finder');
  await page.setViewport({ width: 1080, height: 1024 });

  await page.select('select[name="select_time"]', MODEL_YEAR[modelYear]); // 2024/2025 year
  await page.select('select[name="display_type"]', 'ips'); // IPS

  const displaySizeSliders = await page.$$('#display_size_class .thumb');
  await slide(page, displaySizeSliders[0], 34); // min 26 size
  await slide(page, displaySizeSliders[1], -120); // max 28 size

  const displayResolutionSlider = await page.$('#display_resolution .thumb');
  assert.ok(displayResolutionSlider !== null);
  await slide(page, displayResolutionSlider, 110); // 3840x2160 resolution

  const digitalHzSlider = await page.$('#digital_hz .thumb');
  assert.ok(digitalHzSlider !== null);
  await slide(page, digitalHzSlider, 55); // min 120 Hz frequency

  const listingContainer = await page.waitForSelector('.model-listing-container-80');
  assert.ok(listingContainer !== null);

  const modelUrls = await listingContainer.evaluate((containerElement: Element) =>
    Array.from(containerElement.children).map(
      (childrenElement: Element) => (childrenElement.querySelector('a') as HTMLAnchorElement).href
    )
  );

  for (const modelUrl of modelUrls) {
    await page.goto(modelUrl, { waitUntil: 'domcontentloaded' });
    const frequenciesHeader = await page.waitForSelector('h2.header::-p-text(Frequencies)');
    assert.ok(frequenciesHeader !== null);

    const frequenciesSection = await frequenciesHeader.evaluateHandle((element: HTMLHeadingElement) => element.parentElement as HTMLElement);
    const frequenciesTable = await frequenciesSection.evaluateHandle((element: HTMLElement) => element.nextElementSibling as Element);
    const frequenciesText = await frequenciesTable.evaluate((element: Element) => (element as HTMLElement).innerText.toLowerCase());

    if (frequenciesText.includes('dual')) {
      const pageTitle = await page.title();
      const modelPanelCell = await page.$('td::-p-text(Panel model)');
      let modelPanel = '';

      if (modelPanelCell) {
        const modelPanelText = await modelPanelCell.evaluateHandle((element: Element) => element.nextElementSibling as Element);
        modelPanel = await modelPanelText.evaluate((element: Element) => (element as HTMLElement).innerText);
      }

      result.push({
        title: pageTitle.replace(' - Specifications', ''),
        url: modelUrl,
        modelPanel,
        dualMode: frequenciesText.slice(frequenciesText.indexOf('dual')),
        modelYear: `${modelYear}`
      });
    }

    await setTimeout(3000);
  }

  await browser.close();

  return result.sort((firstResult: TResult, secondResult: TResult) => firstResult.title.localeCompare(secondResult.title));
}

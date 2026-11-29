import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { Browser } from 'puppeteer';

puppeteer.use(StealthPlugin());

let browserPromise: Promise<Browser> | null = null;

const launchBrowser = async (): Promise<Browser> => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: '/usr/bin/chromium-browser',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    protocolTimeout: 300000,
  });
  browser.on('disconnected', () => {
    browserPromise = null;
  });
  return browser;
};

const getBrowser = (): Promise<Browser> => {
  if (!browserPromise) {
    browserPromise = launchBrowser().catch((error) => {
      browserPromise = null;
      throw error;
    });
  }
  return browserPromise;
};

const BLOCKED_RESOURCES = ['image', 'media', 'font', 'stylesheet'];

const isFirstParty = (url: string): boolean => {
  try {
    return /investing\.com$|cloudflare|challenges\./.test(new URL(url).hostname);
  } catch {
    return false;
  }
};

const readPage = async (
  url: string,
  javaScript: boolean
): Promise<{ rate: string; update: string }> => {
  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    page.setDefaultNavigationTimeout(180000);
    page.setDefaultTimeout(180000);

    await page.setJavaScriptEnabled(javaScript);
    await page.setRequestInterception(true);
    page.on('request', (request) => {
      const blocked =
        BLOCKED_RESOURCES.includes(request.resourceType()) ||
        (javaScript && !isFirstParty(request.url()));
      if (blocked) {
        request.abort();
      } else {
        request.continue();
      }
    });

    await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 180000,
    });

    const rate = await page.$eval(
      '[data-test="instrument-price-last"]',
      (el: Element) => el.textContent!.trim()
    );

    const update = await page.$eval(
      '[data-test="instrument-price-change"]',
      (el: Element) => el.textContent!.trim()
    );

    return {
      rate,
      update,
    };
  } finally {
    await page.close();
  }
};

export const parsePage = async (
  url: string
): Promise<{ rate: string; update: string }> => {
  try {
    return await readPage(url, false);
  } catch (error) {
    console.error(`parsePage: retry with JavaScript for ${url}:`, error);
    return await readPage(url, true);
  }
};

export const closeBrowser = async (): Promise<void> => {
  if (browserPromise) {
    const browser = await browserPromise;
    browserPromise = null;
    if (browser.isConnected()) {
      await browser.close();
    }
  }
};

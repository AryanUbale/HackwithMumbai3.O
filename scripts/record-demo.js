const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  console.log('Starting Playwright Video Recording Script...');
  let browser;
  try {
    console.log('Launching browser...');
    browser = await chromium.launch({
      headless: true
    });
    
    // Set up context with video recording
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: {
        dir: path.join(__dirname, '../videos'),
        size: { width: 1280, height: 720 }
      }
    });

    // Inject localStorage demo mode variables before page loads
    await context.addInitScript(() => {
      window.localStorage.setItem('demo_mode', 'true');
      window.localStorage.setItem('demo_usdm_balance', '500');
    });

    const page = await context.newPage();
    
    // Listen for browser logs and errors
    page.on('console', msg => {
      console.log(`[BROWSER LOG] [${msg.type()}] ${msg.text()}`);
    });
    page.on('pageerror', err => {
      console.error('[BROWSER ERROR]', err);
    });
    
    console.log('Navigating to Landing Page...');
    await page.goto('http://localhost:3000/', { timeout: 90000 });
    await page.waitForTimeout(3000);

    // Get current title & URL to confirm page load
    const title = await page.title();
    const url = await page.url();
    console.log(`Loaded page: "${title}" at URL: ${url}`);

    // 1. Landing Page - Estimator Slider
    console.log('Testing Gas Savings Estimator...');
    const slider = page.locator('input[type="range"]');
    if (await slider.isVisible()) {
      // Scroll slider into view
      await slider.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      
      // Drag the slider
      await slider.fill('35');
      await slider.dispatchEvent('input');
      await slider.dispatchEvent('change');
      await page.waitForTimeout(3000);
    } else {
      console.log('Slider range input was not found or not visible.');
    }

    // Scroll back to top
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await page.waitForTimeout(1500);

    // 2. Click Explore Link
    console.log('Navigating to Explore page...');
    const exploreLink = page.locator('a[href="/explore"]:visible').first();
    await exploreLink.scrollIntoViewIfNeeded();
    await exploreLink.click();
    await page.waitForTimeout(3000);

    // 3. Faucet claim
    console.log('Claiming 500 USDM from Faucet...');
    const faucetBtn = page.locator('button:has-text("Get 500 USDM")');
    if (await faucetBtn.isVisible()) {
      await faucetBtn.click();
      console.log('Clicked Faucet button, waiting for mock transaction to finish...');
      await page.waitForTimeout(4000); 
    } else {
      console.log('Faucet button not visible.');
    }

    // 4. Click Dashboard Link
    console.log('Navigating to Dashboard page...');
    const dashboardLink = page.locator('a[href="/dashboard"]:visible').first();
    await dashboardLink.scrollIntoViewIfNeeded();
    await dashboardLink.click();
    await page.waitForTimeout(3000);

    // 5. Create Creator Pass
    console.log('Creating Creator Pass...');
    // Select Niche
    const nicheBtn = page.locator('button:has-text("Web3 Solidity Educator")');
    if (await nicheBtn.isVisible()) {
      await nicheBtn.click();
      await page.waitForTimeout(1000);
    }
    
    // Click Generate AI Description
    const genBtn = page.locator('button:has-text("Generate AI Description")');
    if (await genBtn.isVisible()) {
      await genBtn.click();
      await page.waitForTimeout(2500); 
    }

    // Fill in Creator Pass Name
    await page.fill('input[placeholder="e.g. Jesse Pollak Access Pass"]', 'Solidity Masterclass Pass');
    await page.waitForTimeout(500);

    // Fill in Price
    await page.fill('input[placeholder="0 for free mint"]', '12');
    await page.waitForTimeout(500);

    // Choose cover artwork (select the second template)
    const templates = page.locator('button:has(img[alt="template"])');
    if (await templates.count() >= 2) {
      await templates.nth(1).click();
      await page.waitForTimeout(1000);
    }

    // Click Submit
    const deployBtn = page.locator('button:has-text("Deploy Pass Gaslessly via UGF")');
    await deployBtn.click();
    console.log('Submitted Creator Pass deployment, waiting for simulated UGF modals...');
    await page.waitForTimeout(7000); 

    // 6. Go to Explore page to mint
    console.log('Navigating back to Explore page to mint pass...');
    await exploreLink.click();
    await page.waitForTimeout(3000);

    // Find the newly created pass ("Solidity Masterclass Pass") and mint it
    const passCard = page.locator('div.group:has-text("Solidity Masterclass Pass")');
    if (await passCard.isVisible()) {
      console.log('Found new Creator Pass, clicking Mint Access Pass...');
      const mintBtn = passCard.locator('button:has-text("Mint Access Pass")');
      await mintBtn.click();
      console.log('Waiting for step-by-step UGF mint transitions...');
      await page.waitForTimeout(9000); 
    } else {
      console.log('Created pass not found in list immediately, minting first available...');
      const firstMintBtn = page.locator('button:has-text("Mint Access Pass")').first();
      if (await firstMintBtn.isVisible()) {
        await firstMintBtn.click();
        await page.waitForTimeout(9000);
      }
    }

    // 7. Go to Profile Page
    console.log('Navigating to Profile page...');
    const profileLink = page.locator('a[href="/profile"]:visible').first();
    await profileLink.scrollIntoViewIfNeeded();
    await profileLink.click();
    await page.waitForTimeout(4000);

    // 8. Go to Analytics Page
    console.log('Navigating to Analytics page...');
    const analyticsLink = page.locator('a[href="/analytics"]:visible').first();
    await analyticsLink.scrollIntoViewIfNeeded();
    await analyticsLink.click();
    await page.waitForTimeout(4000);

    console.log('Recording completed. Closing context & waiting for video to finalize...');
    const video = page.video();
    await context.close();

    if (video) {
      const destDir = 'C:\\Users\\Aryan\\.gemini\\antigravity\\brain\\51f9d382-f9c7-4570-99c9-6be9514de1ef';
      const destPath = path.join(destDir, 'mintpass_demo.webm');
      
      if (!fs.existsSync(destDir)){
        fs.mkdirSync(destDir, { recursive: true });
      }

      console.log(`Saving video to final destination: ${destPath}`);
      await video.saveAs(destPath);
      console.log('Video successfully saved!');
    } else {
      console.error('No video object was found.');
    }

    await browser.close();
  } catch (err) {
    console.error('Error during recording script:', err);
    if (browser) await browser.close();
  }
})();

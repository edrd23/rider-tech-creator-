const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', error => console.error('BROWSER ERROR:', error.message));

  console.log('Navigating to page...');
  await page.goto('http://localhost:3000/project/test-project-123', { waitUntil: 'networkidle' });
  
  await browser.close();
})();

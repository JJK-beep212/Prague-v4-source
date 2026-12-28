const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({channel:'msedge'});try{let page=await b.newPage({viewport:{width:1100,height:700}});page.on('pageerror',console.error);page.on('console',m=>console.log(m.text().slice(0,180)));await page.goto(require('url').pathToFileURL(require('path').resolve('Prague-v4.html')).href);await page.waitForSelector('canvas:nth-of-type(2)',{state:'attached',timeout:30000});await page.waitForTimeout(1400);await page.screenshot({path:'scene.jpg'});console.log(await page.locator('body').innerText())}finally{await b.close()}})()


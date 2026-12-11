const {spawn}=require('node:child_process');
const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
let child,browser;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const {dependency}=await import('../scripts/dependencies.mjs');const {chromium}=require(dependency('playwright'));
 const dir=path.resolve('artifacts/portable-data-'+Date.now());await fs.mkdir(dir,{recursive:true});
 const executable=path.resolve('release',require('../package.json').build.portable.artifactName);const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
 const launch=async()=>{child=spawn(executable,['--remote-debugging-port=9335','--battlebook-data='+dir],{windowsHide:true,stdio:'ignore',env});child.on('error',console.error);let ready=false;for(let i=0;i<100;i++){try{const response=await fetch('http://127.0.0.1:9335/json/version');if(response.ok){ready=true;break;}}catch{}await pause(300);}assert.ok(ready,'Portable executable opens a debugger endpoint within 30 seconds');browser=await chromium.connectOverCDP('http://127.0.0.1:9335');const page=browser.contexts()[0].pages()[0];await page.getByRole('heading',{name:'Trainer HQ.',exact:true}).waitFor();return page;};
 const close=async()=>{const p=browser.contexts()[0].pages()[0];await p.close();await browser.close().catch(()=>{});browser=null;for(let i=0;i<50&&child.exitCode===null;i++)await pause(200);assert.notEqual(child.exitCode,null,'Portable launcher exits after window closes');child=null;};
 let page=await launch();assert.equal(await page.locator('.team-card').count(),2);await page.locator('.team-card').first().getByRole('button',{name:'Log win',exact:true}).click();await page.getByText('Win logged for Sandstorm.',{exact:false}).waitFor();await page.getByRole('navigation',{name:'Team shortcuts'}).getByRole('button',{name:'Sandstorm',exact:true}).click();assert.equal(await page.locator('.bench-card').count(),4);await page.locator('[data-bench-slot="0"]').getByRole('button',{name:'Swap in',exact:true}).click();await page.getByRole('button',{name:'Swap & save lineup',exact:true}).click();await page.getByText('Lineup swapped. Both builds and previous results are preserved.',{exact:false}).waitFor();await close();
 page=await launch();assert.equal(await page.locator('.team-card').count(),2);const saved=JSON.parse(await fs.readFile(path.join(dir,'journal.json'),'utf8'));assert.equal(saved.matches.length,1);assert.equal(saved.teams[0].benchSlots[0].name,'Tyranitar');assert.equal(saved.teams[0].versions.at(-1).roster[0].name,'Tyrantrum');assert.equal(saved.matches[0].versionId,'sand-v2');await close();
 console.log('PASS: actual portable .exe extracts and launches, saves a match and bench swap with preserved historical lineup, exits cleanly, and preserves the journal on relaunch.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{await browser?.close().catch(()=>{});if(child&&child.exitCode===null)child.kill();});

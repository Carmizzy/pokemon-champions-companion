import {app,BrowserWindow,ipcMain,shell,session} from 'electron';
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {JournalStore} from './store.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));app.setName('Battlebook Champions');
const isolated=process.argv.find(x=>x.startsWith('--battlebook-data='));if(isolated)app.setPath('userData',isolated.slice('--battlebook-data='.length));
let window,store;
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(window){if(window.isMinimized())window.restore();window.focus();}});
 app.whenReady().then(()=>{
  store=new JournalStore(app.getPath('userData'));
  const entry=pathToFileURL(path.join(here,'../dist/index.html')).href;
  const trusted=e=>{if(e.senderFrame!==window.webContents.mainFrame||e.senderFrame.url.split('#')[0]!==entry)throw new Error('Untrusted application page.');};
  ipcMain.handle('reference:sprite',async(e,relative)=>{trusted(e);if(typeof relative!=='string'||!/^pokemon\/(?:database\/)?[a-z0-9-]+\.png$/.test(relative))throw new Error('Invalid reference sprite path.');return [...await readFile(path.join(here,'../dist',relative))];});
  ipcMain.handle('journal:load',async e=>{trusted(e);return store.load();});
  ipcMain.handle('journal:save',async(e,data)=>{trusted(e);if(JSON.stringify(data).length>20_000_000)throw new Error('Save is too large.');return store.save(data);});
  session.defaultSession.setPermissionRequestHandler((_wc,_p,callback)=>callback(false));
  window=new BrowserWindow({width:1440,height:990,minWidth:390,minHeight:600,backgroundColor:'#0c101c',title:'Battlebook · Pokémon Champions',autoHideMenuBar:true,icon:path.join(here,'../dist/app-icon.png'),webPreferences:{preload:path.join(here,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true}});
  window.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return {action:'deny'};});
  window.webContents.on('will-navigate',(e,url)=>{if(url!==entry)e.preventDefault();});window.loadURL(entry);
 });
 app.on('before-quit',e=>{if(store?.queue&&!app.finishing){e.preventDefault();app.finishing=true;store.queue.finally(()=>app.quit());}});
 app.on('window-all-closed',()=>app.quit());
}

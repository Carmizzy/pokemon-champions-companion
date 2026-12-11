const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('battlebook',{load:()=>ipcRenderer.invoke('journal:load'),save:state=>ipcRenderer.invoke('journal:save',state),referenceSprite:path=>ipcRenderer.invoke('reference:sprite',path)});

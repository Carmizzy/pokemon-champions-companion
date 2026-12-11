import fs from 'node:fs/promises';
import path from 'node:path';
import {validateState} from '../src/model.mjs';
export class JournalStore {
 constructor(directory){this.directory=directory;this.file=path.join(directory,'journal.json');this.queue=Promise.resolve();}
 async load(){
  try{return {data:validateState(JSON.parse(await fs.readFile(this.file,'utf8'))),location:this.file};}
  catch(error){if(error.code==='ENOENT')return {data:null,location:this.file};
   try{return {data:validateState(JSON.parse(await fs.readFile(this.file+'.bak','utf8'))),location:this.file,recovered:true,error:'The main save could not be read. Your previous good save was recovered. Export a backup before continuing.'};}
   catch{throw new Error(`Your save could not be read. It has been preserved at ${this.file}. Restore a JSON backup to continue.`);}
  }
 }
 save(input){const data=validateState(input);const operation=this.queue.then(async()=>{await fs.mkdir(this.directory,{recursive:true});try{validateState(JSON.parse(await fs.readFile(this.file,'utf8')));await fs.copyFile(this.file,this.file+'.bak');}catch(e){if(e.code!=='ENOENT'&&e.code!=='EACCES'){/* Preserve an unreadable original before an explicit recovery save. */await fs.copyFile(this.file,this.file+'.unreadable').catch(()=>{});}else if(e.code==='EACCES')throw e;}
 const temp=this.file+'.tmp';await fs.writeFile(temp,JSON.stringify(data,null,2),'utf8');await fs.rename(temp,this.file);return {location:this.file};});this.queue=operation.catch(()=>{});return operation;}
}

import {createRequire} from 'node:module';
const local=createRequire(new URL('../package.json',import.meta.url));
const cached=createRequire(new URL('../../career-progress-tracker/package.json',import.meta.url));
export function dependency(name){try{return local.resolve(name);}catch{return cached.resolve(name);}}

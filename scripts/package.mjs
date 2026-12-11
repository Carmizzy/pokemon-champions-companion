import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {dependency} from './dependencies.mjs';
await import('./build.mjs');
const require=createRequire(import.meta.url),builder=require(dependency('electron-builder'));
// The renderer is bundled and the desktop uses only Node built-ins: no runtime npm packages.
// Traverse package.json directly so packaging also works on machines without an npm executable.
process.env.npm_config_user_agent='traversal';
await builder.build({targets:builder.Platform.WINDOWS.createTarget('portable',builder.Arch.x64),config:{npmRebuild:false,electronDist:join(dirname(dependency('electron')),'dist'),electronVersion:'39.8.10'}});

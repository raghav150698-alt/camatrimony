// Wrap an existing Linux-built OpenNext release without rebuilding its assets.
// Only generated Worker code is copied; no application data is included.
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {resolve,dirname,join,basename} from 'node:path';
const [configPath,scope,mode='false']=process.argv.slice(2);
if(!configPath||!['web','admin'].includes(scope)||!['true','false'].includes(mode))throw new Error('Usage: node scripts/prepare-maintenance-release.mjs <release-config.json> web|admin [true|false]');
const config=JSON.parse(readFileSync(configPath,'utf8'));
if(config.name!==`camatrimony-${scope}`||basename(config.main)!=='worker.js')throw new Error('Unexpected release config');
const artifactDir=dirname(resolve(config.main));
copyFileSync(resolve('infra/maintenance.mjs'),join(artifactDir,'maintenance.mjs'));
const entry=join(artifactDir,'maintenance-entry.mjs');
writeFileSync(entry,`import worker from './worker.js';
import {maintenanceResponse} from './maintenance.mjs';
export * from './worker.js';
export default {...worker, fetch(request,env,ctx) {
  return maintenanceResponse(request,env,'${scope}') ?? worker.fetch(request,env,ctx);
}};
`);
config.main=entry;
config.base_dir=artifactDir;
config.vars={...config.vars,MAINTENANCE_MODE:mode};
config.rules=[...(config.rules||[]),{type:'ESModule',globs:['worker.js','maintenance.mjs'],fallthrough:true}];
config.assets.run_worker_first=false;
const output=resolve(configPath).replace(/\.json$/,'.maintenance.json');
writeFileSync(output,JSON.stringify(config,null,2)+'\n');
console.log(output);

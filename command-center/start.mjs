import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from './lib/server.mjs';
const base=fileURLToPath(new URL('.',import.meta.url));
const app=await serve({dir:process.env.XAO_DATA||path.join(base,'.local'),memberPort:Number(process.env.XAO_PUBLIC_PORT||4173),operatorPort:Number(process.env.XAO_OPERATOR_PORT||4174),blank:process.argv.includes('--empty')});
console.log('Member preview '+app.member+'\nLocal editorial fixtures '+app.operator);
for(const sig of ['SIGINT','SIGTERM'])process.once(sig,async()=>{await app.close();process.exit(0);});

import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';

// Every writer takes the same exclusive lock, reads the latest state, and replaces it atomically.
export function fileStore(directory, initial) {
  fs.mkdirSync(directory,{recursive:true});
  const file=path.join(directory,'state.json'), lock=file+'.lock';
  function read(){ return JSON.parse(fs.readFileSync(file,'utf8')); }
  function write(fn){
    const fd=fs.openSync(lock,'wx');
    const temp=path.join(directory,randomUUID()+'.tmp');
    try {
      const state=fs.existsSync(file)?read():initial();
      const next=fn(state)??state;
      fs.writeFileSync(temp,JSON.stringify(next),{flag:'wx',flush:true,mode:0o600});
      fs.renameSync(temp,file);
      return next;
    } finally {
      try {fs.rmSync(temp,{force:true});} finally {fs.closeSync(fd);fs.unlinkSync(lock);}
    }
  }
  if(!fs.existsSync(file))write(s=>s);
  return {read,write};
}

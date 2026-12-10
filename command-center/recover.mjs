import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {empty} from './lib/catalog.mjs';
import {fileStore} from './lib/file-store.mjs';
import {pack,readArchiveFile} from './lib/portable.mjs';

function recover(args) {
  if (args.length < 1 || args.length > 2) {
    throw new Error('Usage: node recover.mjs <public-backup.json> [new-data-directory]');
  }
  const [filename,destination] = args;
  const archive = readArchiveFile(filename);
  console.log('Verified '+archive.catalog.proposals.length+' proposals · SHA-256 '+archive.sha256);
  if (!destination) return;

  try {
    mkdirSync(destination,{mode:0o700});
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error('Choose a new data directory. This path already exists.');
    throw error;
  }
  const store = fileStore(destination,()=>({...empty(),...archive.catalog}));
  if (pack(store.read()).sha256 !== archive.sha256) throw new Error('Recovered catalog checksum mismatch.');
  console.log('Recovery verified in '+path.resolve(destination));
}

try {
  recover(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Invalid backup JSON.' : error.message);
  process.exitCode=1;
}

// Reserve each result once, while allowing progress updates during that run.
import assert from 'node:assert/strict';
import { closeSync, ftruncateSync, openSync, realpathSync, writeSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';

export function createEvidence(path) {
  const root = realpathSync(resolve(import.meta.dirname, '..'));
  const output = resolve(realpathSync(dirname(resolve(path))), basename(path));
  assert(!output.startsWith(root + '/'), 'evidence must be outside checkout');
  // Exclusive creation also rejects symlinks and results from earlier runs.
  const fd = openSync(output, 'wx');
  return {
    write(value) {
      const bytes = Buffer.from(JSON.stringify(value, null, 2) + '\n');
      let offset = 0;
      while (offset < bytes.length) offset += writeSync(fd, bytes, offset, bytes.length - offset, offset);
      ftruncateSync(fd, bytes.length);
    },
    close() { closeSync(fd); },
  };
}

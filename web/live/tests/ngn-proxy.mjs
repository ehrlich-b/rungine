#!/usr/bin/env node
// Timestamp real NGN stdout on the host monotonic clock. This proxy does not
// choose moves, delay searches, or change the UCI transcript.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
const child = spawn(process.env.NGN_BINARY, [], { stdio: ['pipe', 'pipe', 'inherit'] });
let position = '';
createInterface({ input: process.stdin }).on('line', line => {
 if (line.startsWith('position ')) position = line;
 child.stdin.write(line + '\n');
});
createInterface({ input: child.stdout }).on('line', line => {
 if (line.startsWith('bestmove ')) {
  const sample = { enginePID: process.pid, positionHash: createHash('sha256').update(position).digest('hex'), move: line.split(/\s+/)[1], monoNs: process.hrtime.bigint().toString(), wallMs: Date.now() };
  appendFileSync(process.env.LIVE_ENGINE_LOG, JSON.stringify(sample) + '\n');
 }
 process.stdout.write(line + '\n');
});
child.on('error', error => { console.error(error); process.exit(1); });
child.on('exit', code => process.exit(code || 0));
process.on('SIGTERM', () => child.kill('SIGTERM'));

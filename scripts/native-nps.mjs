#!/usr/bin/env node
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { measure, options } from './wasm-nps.mjs';
const { values } = parseArgs({ options });
assert(values.native && !values.wasm && !values.simd, '--native is required');
await measure(values);

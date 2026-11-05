/* A tiny Wasm call_indirect bridge resolves the circular memory import.
 * Go can import these functions before its memory exists; the table is bound
 * to the SIMD exports before Go starts. Evaluation never crosses into JS. */
globalThis.createNGNSIMDBridge = async function () {
  const names = ['update16', 'update32', 'dot16', 'dot32'];
  const uleb = n => { const bytes = []; do { const b = n & 127; n >>>= 7; bytes.push(b | (n ? 128 : 0)); } while (n); return bytes; };
  const string = s => [s.length, ...new TextEncoder().encode(s)];
  const section = (id, bytes) => [id, ...uleb(bytes.length), ...bytes];
  // (type (func (param i32 i32 i32 i32 i32 i32 i32 i32)))
  // (type (func (param i32 i32 i32 i32) (result i64)))
  const types = [2, 0x60, 8, ...Array(8).fill(0x7f), 0, 0x60, 4, ...Array(4).fill(0x7f), 1, 0x7e];
  const exports = [4, ...names.flatMap((name, i) => [...string(name), 0, i])];
  const bodies = names.flatMap((_, i) => {
    const type = i < 2 ? 0 : 1, params = type === 0 ? 8 : 4;
    // local.get each argument; i32.const slot; call_indirect type; end.
    const body = [0, ...Array.from({ length: params }, (_, p) => [0x20, p]).flat(), 0x41, i, 0x11, type, 0, 0x0b];
    return [...uleb(body.length), ...body];
  });
  const bytes = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0,
    ...section(1, types),
    ...section(2, [1, ...string('env'), ...string('table'), 1, 0x70, 0, 4]),
    ...section(3, [4, 0, 0, 1, 1]), ...section(7, exports), ...section(10, [4, ...bodies])]);
  const table = new WebAssembly.Table({ element: 'anyfunc', initial: 4 });
  const { instance } = await WebAssembly.instantiate(bytes, { env: { table } });
  return { exports: instance.exports, bind: kernels => names.forEach((name, i) => table.set(i, kernels[name])) };
};

globalThis.instantiateNGN = async function (go, wasm, simd) {
  const bridge = await createNGNSIMDBridge();
  go.importObject.ngnsimd = bridge.exports;
  const { instance } = await WebAssembly.instantiate(wasm, go.importObject);
  const kernels = (await WebAssembly.instantiate(simd, { env: { memory: instance.exports.mem } })).instance.exports;
  bridge.bind(kernels);
  return instance;
};

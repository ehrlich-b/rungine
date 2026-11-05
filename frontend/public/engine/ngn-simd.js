/* Go exports its memory after instantiation. These synchronous trampolines
 * resolve the circular import without copying rows through JavaScript. */
globalThis.instantiateNGN = async function (go, wasm, simd) {
  let kernels;
  go.importObject.ngnsimd = Object.fromEntries(['update16', 'update32', 'dot16', 'dot32'].map(
    name => [name, (...args) => kernels[name](...args)]));
  const { instance } = await WebAssembly.instantiate(wasm, go.importObject);
  kernels = (await WebAssembly.instantiate(simd, { env: { memory: instance.exports.mem } })).instance.exports;
  return instance;
};

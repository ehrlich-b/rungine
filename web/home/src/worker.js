// This compute worker is a blob. Its supervisor and compressed engine live in
// the page, because the embedding frame has an opaque origin and cannot fetch.
onmessage = async ({data}) => {
  try {
    if (data.module) {
      const go = new Go();
      const instance = await WebAssembly.instantiate(data.module, go.importObject);
      go.run(instance).catch(error => postMessage({error:String(error)}));
      ngnCooperative(false);
      postMessage({ready:true});
    } else {
      const error = ngnCommand(data);
      if (error) postMessage({error});
    }
  } catch (error) { postMessage({error:String(error)}); }
};

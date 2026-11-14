var xo = Object.defineProperty;
var Hi = (t) => {
  throw TypeError(t);
};
var ko = (t, e, r) => e in t ? xo(t, e, { enumerable: !0, configurable: !0, writable: !0, value: r }) : t[e] = r;
var Y = (t, e, r) => ko(t, typeof e != "symbol" ? e + "" : e, r), Hs = (t, e, r) => e.has(t) || Hi("Cannot " + r);
var p = (t, e, r) => (Hs(t, e, "read from private field"), r ? r.call(t) : e.get(t)), Z = (t, e, r) => e.has(t) ? Hi("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, r), re = (t, e, r, n) => (Hs(t, e, "write to private field"), n ? n.call(t, r) : e.set(t, r), r), be = (t, e, r) => (Hs(t, e, "access private method"), r);
/*! Third-party licenses: chess.js (BSD-2-Clause)

Copyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice,
   this list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.


Svelte (MIT)

Copyright (c) 2016-2025 [Svelte Contributors](https://github.com/sveltejs/svelte/graphs/contributors)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
var ba = Array.isArray, Eo = Array.prototype.indexOf, An = Array.prototype.includes, Fs = Array.from, wa = Object.defineProperty, bn = Object.getOwnPropertyDescriptor, ya = Object.getOwnPropertyDescriptors, So = Object.prototype, Ao = Array.prototype, Ii = Object.getPrototypeOf, Gi = Object.isExtensible;
const rn = () => {
};
function Co(t) {
  for (var e = 0; e < t.length; e++)
    t[e]();
}
function xa() {
  var t, e, r = new Promise((n, s) => {
    t = n, e = s;
  });
  return { promise: r, resolve: t, reject: e };
}
const ot = 2, Cn = 4, ss = 8, ka = 1 << 24, lr = 16, Qt = 32, Dr = 64, oi = 128, jt = 512, He = 1024, at = 2048, cr = 4096, pt = 8192, Tt = 16384, vn = 32768, li = 1 << 25, Mn = 65536, ci = 1 << 17, Mo = 1 << 18, On = 1 << 19, Ea = 1 << 20, or = 1 << 25, un = 65536, Is = 1 << 21, Gn = 1 << 22, Lr = 1 << 23, nn = Symbol("$state"), Io = Symbol("legacy props"), To = Symbol(""), pr = new class extends Error {
  constructor() {
    super(...arguments);
    Y(this, "name", "StaleReactionError");
    Y(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}(), No = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
);
function Po() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Oo(t, e, r) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Ro(t) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function qo() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Lo(t) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Fo() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function jo(t) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function Do() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function $o() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Ko() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Bo() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
const Uo = 1, zo = 2, Sa = 4, Wo = 8, Ho = 16, Go = 1, Vo = 4, Qo = 8, Yo = 16, Aa = 1, Zo = 2, Ge = Symbol(), Ca = "http://www.w3.org/1999/xhtml";
function Xo() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Jo() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
function Ma(t) {
  return t === this.v;
}
function Ti(t, e) {
  return t != t ? e == e : t !== e || t !== null && typeof t == "object" || typeof t == "function";
}
function Ia(t) {
  return !Ti(t, this.v);
}
let Nt = null;
function In(t) {
  Nt = t;
}
function Rn(t, e = !1, r) {
  Nt = {
    p: Nt,
    i: !1,
    c: null,
    e: null,
    s: t,
    x: null,
    r: (
      /** @type {Effect} */
      ie
    ),
    l: null
  };
}
function qn(t) {
  var e = (
    /** @type {ComponentContext} */
    Nt
  ), r = e.e;
  if (r !== null) {
    e.e = null;
    for (var n of r)
      Ja(n);
  }
  return t !== void 0 && (e.x = t), e.i = !0, Nt = e.p, t ?? /** @type {T} */
  {};
}
function Ta() {
  return !0;
}
let Gr = [];
function Na() {
  var t = Gr;
  Gr = [], Co(t);
}
function Fr(t) {
  if (Gr.length === 0 && !Un) {
    var e = Gr;
    queueMicrotask(() => {
      e === Gr && Na();
    });
  }
  Gr.push(t);
}
function el() {
  for (; Gr.length > 0; )
    Na();
}
function Pa(t) {
  var e = ie;
  if (e === null)
    return ae.f |= Lr, t;
  if (!(e.f & vn) && !(e.f & Cn))
    throw t;
  qr(t, e);
}
function qr(t, e) {
  for (; e !== null; ) {
    if (e.f & oi) {
      if (!(e.f & vn))
        throw t;
      try {
        e.b.error(t);
        return;
      } catch (r) {
        t = r;
      }
    }
    e = e.parent;
  }
  throw t;
}
const tl = -7169;
function qe(t, e) {
  t.f = t.f & tl | e;
}
function Ni(t) {
  t.f & jt || t.deps === null ? qe(t, He) : qe(t, cr);
}
function Oa(t) {
  if (t !== null)
    for (const e of t)
      !(e.f & ot) || !(e.f & un) || (e.f ^= un, Oa(
        /** @type {Derived} */
        e.deps
      ));
}
function Ra(t, e, r) {
  t.f & at ? e.add(t) : t.f & cr && r.add(t), Oa(t.deps), qe(t, He);
}
function qa(t, e, r) {
  if (t == null)
    return e(void 0), rn;
  const n = It(
    () => t.subscribe(
      e,
      // @ts-expect-error
      r
    )
  );
  return n.unsubscribe ? () => n.unsubscribe() : n;
}
const mn = [];
function fs(t, e = rn) {
  let r = null;
  const n = /* @__PURE__ */ new Set();
  function s(c) {
    if (Ti(t, c) && (t = c, r)) {
      const o = !mn.length;
      for (const f of n)
        f[1](), mn.push(f, t);
      if (o) {
        for (let f = 0; f < mn.length; f += 2)
          mn[f][0](mn[f + 1]);
        mn.length = 0;
      }
    }
  }
  function i(c) {
    s(c(
      /** @type {T} */
      t
    ));
  }
  function l(c, o = rn) {
    const f = [c, o];
    return n.add(f), n.size === 1 && (r = e(s, i) || rn), c(
      /** @type {T} */
      t
    ), () => {
      n.delete(f), n.size === 0 && r && (r(), r = null);
    };
  }
  return { set: s, update: i, subscribe: l };
}
function ms(t) {
  let e;
  return qa(t, (r) => e = r)(), e;
}
let us = !1, fi = Symbol();
function hs(t, e, r) {
  const n = r[e] ?? (r[e] = {
    store: null,
    source: /* @__PURE__ */ Wa(void 0),
    unsubscribe: rn
  });
  if (n.store !== t && !(fi in r))
    if (n.unsubscribe(), n.store = t ?? null, t == null)
      n.source.v = void 0, n.unsubscribe = rn;
    else {
      var s = !0;
      n.unsubscribe = qa(t, (i) => {
        s ? n.source.v = i : L(n.source, i);
      }), s = !1;
    }
  return t && fi in r ? ms(t) : a(n.source);
}
function rl() {
  const t = {};
  function e() {
    Fi(() => {
      for (var r in t)
        t[r].unsubscribe();
      wa(t, fi, {
        enumerable: !1,
        value: !0
      });
    });
  }
  return [t, e];
}
function nl(t) {
  var e = us;
  try {
    return us = !1, [t(), us];
  } finally {
    us = e;
  }
}
const Wr = /* @__PURE__ */ new Set();
let se = null, Wt = null, ui = null, Un = !1, Gs = !1, _n = null, _s = null;
var Vi = 0;
let sl = 1;
var wn, yn, Zr, gr, sr, Zn, At, Xn, Pr, mr, ir, xn, kn, Xr, Ke, bs, La, ws, hi, ys, il;
const Ps = class Ps {
  constructor() {
    Z(this, Ke);
    Y(this, "id", sl++);
    /**
     * The current values of any signals that are updated in this batch.
     * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
     * They keys of this map are identical to `this.#previous`
     * @type {Map<Value, [any, boolean]>}
     */
    Y(this, "current", /* @__PURE__ */ new Map());
    /**
     * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
     * They keys of this map are identical to `this.#current`
     * @type {Map<Value, any>}
     */
    Y(this, "previous", /* @__PURE__ */ new Map());
    /**
     * When the batch is committed (and the DOM is updated), we need to remove old branches
     * and append new ones by calling the functions added inside (if/each/key/etc) blocks
     * @type {Set<(batch: Batch) => void>}
     */
    Z(this, wn, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    Z(this, yn, /* @__PURE__ */ new Set());
    /**
     * Callbacks that should run only when a fork is committed.
     * @type {Set<(batch: Batch) => void>}
     */
    Z(this, Zr, /* @__PURE__ */ new Set());
    /**
     * Async effects that are currently in flight
     * @type {Map<Effect, number>}
     */
    Z(this, gr, /* @__PURE__ */ new Map());
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    Z(this, sr, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    Z(this, Zn, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    Z(this, At, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    Z(this, Xn, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    Z(this, Pr, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    Z(this, mr, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    Z(this, ir, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    Z(this, xn, /* @__PURE__ */ new Set());
    Y(this, "is_fork", !1);
    Z(this, kn, !1);
    /** @type {Set<Batch>} */
    Z(this, Xr, /* @__PURE__ */ new Set());
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(e) {
    p(this, ir).has(e) || p(this, ir).set(e, { d: [], m: [] }), p(this, xn).delete(e);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(e, r = (n) => this.schedule(n)) {
    var n = p(this, ir).get(e);
    if (n) {
      p(this, ir).delete(e);
      for (var s of n.d)
        qe(s, at), r(s);
      for (s of n.m)
        qe(s, cr), r(s);
    }
    p(this, xn).add(e);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(e, r, n = !1) {
    e.v !== Ge && !this.previous.has(e) && this.previous.set(e, e.v), e.f & Lr || (this.current.set(e, [r, n]), Wt?.set(e, r)), this.is_fork || (e.v = r);
  }
  activate() {
    se = this;
  }
  deactivate() {
    se = null, Wt = null;
  }
  flush() {
    try {
      Gs = !0, se = this, be(this, Ke, ws).call(this);
    } finally {
      Vi = 0, ui = null, _n = null, _s = null, Gs = !1, se = null, Wt = null, sn.clear();
    }
  }
  discard() {
    for (const e of p(this, yn)) e(this);
    p(this, yn).clear(), p(this, Zr).clear(), Wr.delete(this);
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(e) {
    p(this, Xn).push(e);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(e, r) {
    let n = p(this, gr).get(r) ?? 0;
    if (p(this, gr).set(r, n + 1), e) {
      let s = p(this, sr).get(r) ?? 0;
      p(this, sr).set(r, s + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   * @param {boolean} skip - whether to skip updates (because this is triggered by a stale reaction)
   */
  decrement(e, r, n) {
    let s = p(this, gr).get(r) ?? 0;
    if (s === 1 ? p(this, gr).delete(r) : p(this, gr).set(r, s - 1), e) {
      let i = p(this, sr).get(r) ?? 0;
      i === 1 ? p(this, sr).delete(r) : p(this, sr).set(r, i - 1);
    }
    p(this, kn) || n || (re(this, kn, !0), Fr(() => {
      re(this, kn, !1), this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(e, r) {
    for (const n of e)
      p(this, Pr).add(n);
    for (const n of r)
      p(this, mr).add(n);
    e.clear(), r.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(e) {
    p(this, wn).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(e) {
    p(this, yn).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  on_fork_commit(e) {
    p(this, Zr).add(e);
  }
  run_fork_commit_callbacks() {
    for (const e of p(this, Zr)) e(this);
    p(this, Zr).clear();
  }
  settled() {
    return (p(this, Zn) ?? re(this, Zn, xa())).promise;
  }
  static ensure() {
    if (se === null) {
      const e = se = new Ps();
      Gs || (Wr.add(se), Un || Fr(() => {
        se === e && e.flush();
      }));
    }
    return se;
  }
  apply() {
    {
      Wt = null;
      return;
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(e) {
    if (ui = e, e.b?.is_pending && e.f & (Cn | ss | ka) && !(e.f & vn)) {
      e.b.defer_effect(e);
      return;
    }
    for (var r = e; r.parent !== null; ) {
      r = r.parent;
      var n = r.f;
      if (_n !== null && r === ie && (ae === null || !(ae.f & ot)))
        return;
      if (n & (Dr | Qt)) {
        if (!(n & He))
          return;
        r.f ^= He;
      }
    }
    p(this, At).push(r);
  }
};
wn = new WeakMap(), yn = new WeakMap(), Zr = new WeakMap(), gr = new WeakMap(), sr = new WeakMap(), Zn = new WeakMap(), At = new WeakMap(), Xn = new WeakMap(), Pr = new WeakMap(), mr = new WeakMap(), ir = new WeakMap(), xn = new WeakMap(), kn = new WeakMap(), Xr = new WeakMap(), Ke = new WeakSet(), bs = function() {
  return this.is_fork || p(this, sr).size > 0;
}, La = function() {
  for (const n of p(this, Xr))
    for (const s of p(n, sr).keys()) {
      for (var e = !1, r = s; r.parent !== null; ) {
        if (p(this, ir).has(r)) {
          e = !0;
          break;
        }
        r = r.parent;
      }
      if (!e)
        return !0;
    }
  return !1;
}, ws = function() {
  var c;
  if (Vi++ > 1e3 && (Wr.delete(this), al()), !be(this, Ke, bs).call(this)) {
    for (const o of p(this, Pr))
      p(this, mr).delete(o), qe(o, at), this.schedule(o);
    for (const o of p(this, mr))
      qe(o, cr), this.schedule(o);
  }
  const e = p(this, At);
  re(this, At, []), this.apply();
  var r = _n = [], n = [], s = _s = [];
  for (const o of e)
    try {
      be(this, Ke, hi).call(this, o, r, n);
    } catch (f) {
      throw Da(o), f;
    }
  if (se = null, s.length > 0) {
    var i = Ps.ensure();
    for (const o of s)
      i.schedule(o);
  }
  if (_n = null, _s = null, be(this, Ke, bs).call(this) || be(this, Ke, La).call(this)) {
    be(this, Ke, ys).call(this, n), be(this, Ke, ys).call(this, r);
    for (const [o, f] of p(this, ir))
      ja(o, f);
  } else {
    p(this, gr).size === 0 && Wr.delete(this), p(this, Pr).clear(), p(this, mr).clear();
    for (const o of p(this, wn)) o(this);
    p(this, wn).clear(), Qi(n), Qi(r), p(this, Zn)?.resolve();
  }
  var l = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    se
  );
  if (p(this, At).length > 0) {
    const o = l ?? (l = this);
    p(o, At).push(...p(this, At).filter((f) => !p(o, At).includes(f)));
  }
  l !== null && (Wr.add(l), be(c = l, Ke, ws).call(c));
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
hi = function(e, r, n) {
  e.f ^= He;
  for (var s = e.first; s !== null; ) {
    var i = s.f, l = (i & (Qt | Dr)) !== 0, c = l && (i & He) !== 0, o = c || (i & pt) !== 0 || p(this, ir).has(s);
    if (!o && s.fn !== null) {
      l ? s.f ^= He : i & Cn ? r.push(s) : as(s) && (i & lr && p(this, mr).add(s), Nn(s));
      var f = s.first;
      if (f !== null) {
        s = f;
        continue;
      }
    }
    for (; s !== null; ) {
      var u = s.next;
      if (u !== null) {
        s = u;
        break;
      }
      s = s.parent;
    }
  }
}, /**
 * @param {Effect[]} effects
 */
ys = function(e) {
  for (var r = 0; r < e.length; r += 1)
    Ra(e[r], p(this, Pr), p(this, mr));
}, il = function() {
  var u, v, d;
  for (const h of Wr) {
    var e = h.id < this.id, r = [];
    for (const [_, [x, y]] of this.current) {
      if (h.current.has(_)) {
        var n = (
          /** @type {[any, boolean]} */
          h.current.get(_)[0]
        );
        if (e && x !== n)
          h.current.set(_, [x, y]);
        else
          continue;
      }
      r.push(_);
    }
    var s = [...h.current.keys()].filter((_) => !this.current.has(_));
    if (s.length === 0)
      e && h.discard();
    else if (r.length > 0) {
      if (e)
        for (const _ of p(this, xn))
          h.unskip_effect(_, (x) => {
            var y;
            x.f & (lr | Gn) ? h.schedule(x) : be(y = h, Ke, ys).call(y, [x]);
          });
      h.activate();
      var i = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map();
      for (var c of r)
        Fa(c, s, i, l);
      l = /* @__PURE__ */ new Map();
      var o = [...h.current.keys()].filter(
        (_) => this.current.has(_) ? (
          /** @type {[any, boolean]} */
          this.current.get(_)[0] !== _
        ) : !0
      );
      for (const _ of p(this, Xn))
        !(_.f & (Tt | pt | ci)) && Pi(_, o, l) && (_.f & (Gn | lr) ? (qe(_, at), h.schedule(_)) : p(h, Pr).add(_));
      if (p(h, At).length > 0) {
        h.apply();
        for (var f of p(h, At))
          be(u = h, Ke, hi).call(u, f, [], []);
        re(h, At, []);
      }
      h.deactivate();
    }
  }
  for (const h of Wr)
    p(h, Xr).has(this) && (p(h, Xr).delete(this), p(h, Xr).size === 0 && !be(v = h, Ke, bs).call(v) && (h.activate(), be(d = h, Ke, ws).call(d)));
};
let hn = Ps;
function di(t) {
  var e = Un;
  Un = !0;
  try {
    var r;
    for (t && (se !== null && !se.is_fork && se.flush(), r = t()); ; ) {
      if (el(), se === null)
        return (
          /** @type {T} */
          r
        );
      se.flush();
    }
  } finally {
    Un = e;
  }
}
function al() {
  try {
    Fo();
  } catch (t) {
    qr(t, ui);
  }
}
let vr = null;
function Qi(t) {
  var e = t.length;
  if (e !== 0) {
    for (var r = 0; r < e; ) {
      var n = t[r++];
      if (!(n.f & (Tt | pt)) && as(n) && (vr = /* @__PURE__ */ new Set(), Nn(n), n.deps === null && n.first === null && n.nodes === null && n.teardown === null && n.ac === null && to(n), vr?.size > 0)) {
        sn.clear();
        for (const s of vr) {
          if (s.f & (Tt | pt)) continue;
          const i = [s];
          let l = s.parent;
          for (; l !== null; )
            vr.has(l) && (vr.delete(l), i.push(l)), l = l.parent;
          for (let c = i.length - 1; c >= 0; c--) {
            const o = i[c];
            o.f & (Tt | pt) || Nn(o);
          }
        }
        vr.clear();
      }
    }
    vr = null;
  }
}
function Fa(t, e, r, n) {
  if (!r.has(t) && (r.add(t), t.reactions !== null))
    for (const s of t.reactions) {
      const i = s.f;
      i & ot ? Fa(
        /** @type {Derived} */
        s,
        e,
        r,
        n
      ) : i & (Gn | lr) && !(i & at) && Pi(s, e, n) && (qe(s, at), Oi(
        /** @type {Effect} */
        s
      ));
    }
}
function Pi(t, e, r) {
  const n = r.get(t);
  if (n !== void 0) return n;
  if (t.deps !== null)
    for (const s of t.deps) {
      if (An.call(e, s))
        return !0;
      if (s.f & ot && Pi(
        /** @type {Derived} */
        s,
        e,
        r
      ))
        return r.set(
          /** @type {Derived} */
          s,
          !0
        ), !0;
    }
  return r.set(t, !1), !1;
}
function Oi(t) {
  se.schedule(t);
}
function ja(t, e) {
  if (!(t.f & Qt && t.f & He)) {
    t.f & at ? e.d.push(t) : t.f & cr && e.m.push(t), qe(t, He);
    for (var r = t.first; r !== null; )
      ja(r, e), r = r.next;
  }
}
function Da(t) {
  qe(t, He);
  for (var e = t.first; e !== null; )
    Da(e), e = e.next;
}
function ol(t) {
  let e = 0, r = dn(0), n;
  return () => {
    Li() && (a(r), ji(() => (e === 0 && (n = It(() => t(() => zn(r)))), e += 1, () => {
      Fr(() => {
        e -= 1, e === 0 && (n?.(), n = void 0, zn(r));
      });
    })));
  };
}
var ll = Mn | On;
function cl(t, e, r, n) {
  new fl(t, e, r, n);
}
var Rt, Mi, qt, Jr, _t, Lt, vt, Ct, _r, en, Or, En, Jn, es, br, Os, Ne, ul, hl, dl, vi, xs, ks, pi, gi;
class fl {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(e, r, n, s) {
    Z(this, Ne);
    /** @type {Boundary | null} */
    Y(this, "parent");
    Y(this, "is_pending", !1);
    /**
     * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
     * Inherited from parent boundary, or defaults to identity.
     * @type {(error: unknown) => unknown}
     */
    Y(this, "transform_error");
    /** @type {TemplateNode} */
    Z(this, Rt);
    /** @type {TemplateNode | null} */
    Z(this, Mi, null);
    /** @type {BoundaryProps} */
    Z(this, qt);
    /** @type {((anchor: Node) => void)} */
    Z(this, Jr);
    /** @type {Effect} */
    Z(this, _t);
    /** @type {Effect | null} */
    Z(this, Lt, null);
    /** @type {Effect | null} */
    Z(this, vt, null);
    /** @type {Effect | null} */
    Z(this, Ct, null);
    /** @type {DocumentFragment | null} */
    Z(this, _r, null);
    Z(this, en, 0);
    Z(this, Or, 0);
    Z(this, En, !1);
    /** @type {Set<Effect>} */
    Z(this, Jn, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    Z(this, es, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    Z(this, br, null);
    Z(this, Os, ol(() => (re(this, br, dn(p(this, en))), () => {
      re(this, br, null);
    })));
    re(this, Rt, e), re(this, qt, r), re(this, Jr, (i) => {
      var l = (
        /** @type {Effect} */
        ie
      );
      l.b = this, l.f |= oi, n(i);
    }), this.parent = /** @type {Effect} */
    ie.b, this.transform_error = s ?? this.parent?.transform_error ?? ((i) => i), re(this, _t, Di(() => {
      be(this, Ne, vi).call(this);
    }, ll));
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(e) {
    Ra(e, p(this, Jn), p(this, es));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!p(this, qt).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(e, r) {
    be(this, Ne, pi).call(this, e, r), re(this, en, p(this, en) + e), !(!p(this, br) || p(this, En)) && (re(this, En, !0), Fr(() => {
      re(this, En, !1), p(this, br) && Tn(p(this, br), p(this, en));
    }));
  }
  get_effect_pending() {
    return p(this, Os).call(this), a(
      /** @type {Source<number>} */
      p(this, br)
    );
  }
  /** @param {unknown} error */
  error(e) {
    if (!p(this, qt).onerror && !p(this, qt).failed)
      throw e;
    se?.is_fork ? (p(this, Lt) && se.skip_effect(p(this, Lt)), p(this, vt) && se.skip_effect(p(this, vt)), p(this, Ct) && se.skip_effect(p(this, Ct)), se.on_fork_commit(() => {
      be(this, Ne, gi).call(this, e);
    })) : be(this, Ne, gi).call(this, e);
  }
}
Rt = new WeakMap(), Mi = new WeakMap(), qt = new WeakMap(), Jr = new WeakMap(), _t = new WeakMap(), Lt = new WeakMap(), vt = new WeakMap(), Ct = new WeakMap(), _r = new WeakMap(), en = new WeakMap(), Or = new WeakMap(), En = new WeakMap(), Jn = new WeakMap(), es = new WeakMap(), br = new WeakMap(), Os = new WeakMap(), Ne = new WeakSet(), ul = function() {
  try {
    re(this, Lt, Ft(() => p(this, Jr).call(this, p(this, Rt))));
  } catch (e) {
    this.error(e);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
hl = function(e) {
  const r = p(this, qt).failed;
  r && re(this, Ct, Ft(() => {
    r(
      p(this, Rt),
      () => e,
      () => () => {
      }
    );
  }));
}, dl = function() {
  const e = p(this, qt).pending;
  e && (this.is_pending = !0, re(this, vt, Ft(() => e(p(this, Rt)))), Fr(() => {
    var r = re(this, _r, document.createDocumentFragment()), n = jr();
    r.append(n), re(this, Lt, be(this, Ne, ks).call(this, () => Ft(() => p(this, Jr).call(this, n)))), p(this, Or) === 0 && (p(this, Rt).before(r), re(this, _r, null), an(
      /** @type {Effect} */
      p(this, vt),
      () => {
        re(this, vt, null);
      }
    ), be(this, Ne, xs).call(
      this,
      /** @type {Batch} */
      se
    ));
  }));
}, vi = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), re(this, Or, 0), re(this, en, 0), re(this, Lt, Ft(() => {
      p(this, Jr).call(this, p(this, Rt));
    })), p(this, Or) > 0) {
      var e = re(this, _r, document.createDocumentFragment());
      Bi(p(this, Lt), e);
      const r = (
        /** @type {(anchor: Node) => void} */
        p(this, qt).pending
      );
      re(this, vt, Ft(() => r(p(this, Rt))));
    } else
      be(this, Ne, xs).call(
        this,
        /** @type {Batch} */
        se
      );
  } catch (r) {
    this.error(r);
  }
}, /**
 * @param {Batch} batch
 */
xs = function(e) {
  this.is_pending = !1, e.transfer_effects(p(this, Jn), p(this, es));
}, /**
 * @template T
 * @param {() => T} fn
 */
ks = function(e) {
  var r = ie, n = ae, s = Nt;
  fr(p(this, _t)), $t(p(this, _t)), In(p(this, _t).ctx);
  try {
    return hn.ensure(), e();
  } catch (i) {
    return Pa(i), null;
  } finally {
    fr(r), $t(n), In(s);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
pi = function(e, r) {
  var n;
  if (!this.has_pending_snippet()) {
    this.parent && be(n = this.parent, Ne, pi).call(n, e, r);
    return;
  }
  re(this, Or, p(this, Or) + e), p(this, Or) === 0 && (be(this, Ne, xs).call(this, r), p(this, vt) && an(p(this, vt), () => {
    re(this, vt, null);
  }), p(this, _r) && (p(this, Rt).before(p(this, _r)), re(this, _r, null)));
}, /**
 * @param {unknown} error
 */
gi = function(e) {
  p(this, Lt) && (wt(p(this, Lt)), re(this, Lt, null)), p(this, vt) && (wt(p(this, vt)), re(this, vt, null)), p(this, Ct) && (wt(p(this, Ct)), re(this, Ct, null));
  var r = p(this, qt).onerror;
  let n = p(this, qt).failed;
  var s = !1, i = !1;
  const l = () => {
    if (s) {
      Jo();
      return;
    }
    s = !0, i && Bo(), p(this, Ct) !== null && an(p(this, Ct), () => {
      re(this, Ct, null);
    }), be(this, Ne, ks).call(this, () => {
      be(this, Ne, vi).call(this);
    });
  }, c = (o) => {
    try {
      i = !0, r?.(o, l), i = !1;
    } catch (f) {
      qr(f, p(this, _t) && p(this, _t).parent);
    }
    n && re(this, Ct, be(this, Ne, ks).call(this, () => {
      try {
        return Ft(() => {
          var f = (
            /** @type {Effect} */
            ie
          );
          f.b = this, f.f |= oi, n(
            p(this, Rt),
            () => o,
            () => l
          );
        });
      } catch (f) {
        return qr(
          f,
          /** @type {Effect} */
          p(this, _t).parent
        ), null;
      }
    }));
  };
  Fr(() => {
    var o;
    try {
      o = this.transform_error(e);
    } catch (f) {
      qr(f, p(this, _t) && p(this, _t).parent);
      return;
    }
    o !== null && typeof o == "object" && typeof /** @type {any} */
    o.then == "function" ? o.then(
      c,
      /** @param {unknown} e */
      (f) => qr(f, p(this, _t) && p(this, _t).parent)
    ) : c(o);
  });
};
function vl(t, e, r, n) {
  const s = js;
  var i = t.filter((d) => !d.settled);
  if (r.length === 0 && i.length === 0) {
    n(e.map(s));
    return;
  }
  var l = (
    /** @type {Effect} */
    ie
  ), c = pl(), o = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((d) => d.promise)) : null;
  function f(d) {
    c();
    try {
      n(d);
    } catch (h) {
      l.f & Tt || qr(h, l);
    }
    Ts();
  }
  if (r.length === 0) {
    o.then(() => f(e.map(s)));
    return;
  }
  var u = $a();
  function v() {
    Promise.all(r.map((d) => /* @__PURE__ */ gl(d))).then((d) => f([...e.map(s), ...d])).catch((d) => qr(d, l)).finally(() => u());
  }
  o ? o.then(() => {
    c(), v(), Ts();
  }) : v();
}
function pl() {
  var t = (
    /** @type {Effect} */
    ie
  ), e = ae, r = Nt, n = (
    /** @type {Batch} */
    se
  );
  return function(i = !0) {
    fr(t), $t(e), In(r), i && !(t.f & Tt) && (n?.activate(), n?.apply());
  };
}
function Ts(t = !0) {
  fr(null), $t(null), In(null), t && se?.deactivate();
}
function $a() {
  var t = (
    /** @type {Effect} */
    ie
  ), e = (
    /** @type {Boundary} */
    t.b
  ), r = (
    /** @type {Batch} */
    se
  ), n = e.is_rendered();
  return e.update_pending_count(1, r), r.increment(n, t), (s = !1) => {
    e.update_pending_count(-1, r), r.decrement(n, t, s);
  };
}
// @__NO_SIDE_EFFECTS__
function js(t) {
  var e = ot | at;
  return ie !== null && (ie.f |= On), {
    ctx: Nt,
    deps: null,
    effects: null,
    equals: Ma,
    f: e,
    fn: t,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      Ge
    ),
    wv: 0,
    parent: ie,
    ac: null
  };
}
// @__NO_SIDE_EFFECTS__
function gl(t, e, r) {
  let n = (
    /** @type {Effect | null} */
    ie
  );
  n === null && Po();
  var s = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = dn(
    /** @type {V} */
    Ge
  ), l = !ae, c = /* @__PURE__ */ new Map();
  return Sl(() => {
    var o = (
      /** @type {Effect} */
      ie
    ), f = xa();
    s = f.promise;
    try {
      Promise.resolve(t()).then(f.resolve, f.reject).finally(Ts);
    } catch (h) {
      f.reject(h), Ts();
    }
    var u = (
      /** @type {Batch} */
      se
    );
    if (l) {
      if (o.f & vn)
        var v = $a();
      if (
        /** @type {Boundary} */
        n.b.is_rendered()
      )
        c.get(u)?.reject(pr), c.delete(u);
      else {
        for (const h of c.values())
          h.reject(pr);
        c.clear();
      }
      c.set(u, f);
    }
    const d = (h, _ = void 0) => {
      if (v) {
        var x = _ === pr;
        v(x);
      }
      if (!(_ === pr || o.f & Tt)) {
        if (u.activate(), _)
          i.f |= Lr, Tn(i, _);
        else {
          i.f & Lr && (i.f ^= Lr), Tn(i, h);
          for (const [y, E] of c) {
            if (c.delete(y), y === u) break;
            E.reject(pr);
          }
        }
        u.deactivate();
      }
    };
    f.promise.then(d, (h) => d(null, h || "unknown"));
  }), Fi(() => {
    for (const o of c.values())
      o.reject(pr);
  }), new Promise((o) => {
    function f(u) {
      function v() {
        u === s ? o(i) : f(s);
      }
      u.then(v, v);
    }
    f(s);
  });
}
// @__NO_SIDE_EFFECTS__
function M(t) {
  const e = /* @__PURE__ */ js(t);
  return so(e), e;
}
// @__NO_SIDE_EFFECTS__
function Ka(t) {
  const e = /* @__PURE__ */ js(t);
  return e.equals = Ia, e;
}
function ml(t) {
  var e = t.effects;
  if (e !== null) {
    t.effects = null;
    for (var r = 0; r < e.length; r += 1)
      wt(
        /** @type {Effect} */
        e[r]
      );
  }
}
function Ri(t) {
  var e, r = ie, n = t.parent;
  if (!Er && n !== null && n.f & (Tt | pt))
    return Xo(), t.v;
  fr(n);
  try {
    t.f &= ~un, ml(t), e = lo(t);
  } finally {
    fr(r);
  }
  return e;
}
function Ba(t) {
  var e = Ri(t);
  if (!t.equals(e) && (t.wv = ao(), (!se?.is_fork || t.deps === null) && (se !== null ? se.capture(t, e, !0) : t.v = e, t.deps === null))) {
    qe(t, He);
    return;
  }
  Er || (Wt !== null ? (Li() || se?.is_fork) && Wt.set(t, e) : Ni(t));
}
function _l(t) {
  if (t.effects !== null)
    for (const e of t.effects)
      (e.teardown || e.ac) && (e.teardown?.(), e.ac?.abort(pr), e.teardown = rn, e.ac = null, Vn(e, 0), $i(e));
}
function Ua(t) {
  if (t.effects !== null)
    for (const e of t.effects)
      e.teardown && Nn(e);
}
let mi = /* @__PURE__ */ new Set();
const sn = /* @__PURE__ */ new Map();
let za = !1;
function dn(t, e) {
  var r = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: t,
    reactions: null,
    equals: Ma,
    rv: 0,
    wv: 0
  };
  return r;
}
// @__NO_SIDE_EFFECTS__
function pe(t, e) {
  const r = dn(t);
  return so(r), r;
}
// @__NO_SIDE_EFFECTS__
function Wa(t, e = !1, r = !0) {
  const n = dn(t);
  return e || (n.equals = Ia), n;
}
function L(t, e, r = !1) {
  ae !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!Ht || ae.f & ci) && Ta() && ae.f & (ot | lr | Gn | ci) && (Dt === null || !An.call(Dt, t)) && Ko();
  let n = r ? kr(e) : e;
  return Tn(t, n, _s);
}
function Tn(t, e, r = null) {
  if (!t.equals(e)) {
    sn.set(t, Er ? e : t.v);
    var n = hn.ensure();
    if (n.capture(t, e), t.f & ot) {
      const s = (
        /** @type {Derived} */
        t
      );
      t.f & at && Ri(s), Wt === null && Ni(s);
    }
    t.wv = ao(), Ha(t, at, r), ie !== null && ie.f & He && !(ie.f & (Qt | Dr)) && (Ot === null ? Ml([t]) : Ot.push(t)), !n.is_fork && mi.size > 0 && !za && bl();
  }
  return e;
}
function bl() {
  za = !1;
  for (const t of mi)
    t.f & He && qe(t, cr), as(t) && Nn(t);
  mi.clear();
}
function zn(t) {
  L(t, t.v + 1);
}
function Ha(t, e, r) {
  var n = t.reactions;
  if (n !== null)
    for (var s = n.length, i = 0; i < s; i++) {
      var l = n[i], c = l.f, o = (c & at) === 0;
      if (o && qe(l, e), c & ot) {
        var f = (
          /** @type {Derived} */
          l
        );
        Wt?.delete(f), c & un || (c & jt && (ie === null || !(ie.f & Is)) && (l.f |= un), Ha(f, cr, r));
      } else if (o) {
        var u = (
          /** @type {Effect} */
          l
        );
        c & lr && vr !== null && vr.add(u), r !== null ? r.push(u) : Oi(u);
      }
    }
}
function kr(t) {
  if (typeof t != "object" || t === null || nn in t)
    return t;
  const e = Ii(t);
  if (e !== So && e !== Ao)
    return t;
  var r = /* @__PURE__ */ new Map(), n = ba(t), s = /* @__PURE__ */ pe(0), i = on, l = (c) => {
    if (on === i)
      return c();
    var o = ae, f = on;
    $t(null), Xi(i);
    var u = c();
    return $t(o), Xi(f), u;
  };
  return n && r.set("length", /* @__PURE__ */ pe(
    /** @type {any[]} */
    t.length
  )), new Proxy(
    /** @type {any} */
    t,
    {
      defineProperty(c, o, f) {
        (!("value" in f) || f.configurable === !1 || f.enumerable === !1 || f.writable === !1) && Do();
        var u = r.get(o);
        return u === void 0 ? l(() => {
          var v = /* @__PURE__ */ pe(f.value);
          return r.set(o, v), v;
        }) : L(u, f.value, !0), !0;
      },
      deleteProperty(c, o) {
        var f = r.get(o);
        if (f === void 0) {
          if (o in c) {
            const u = l(() => /* @__PURE__ */ pe(Ge));
            r.set(o, u), zn(s);
          }
        } else
          L(f, Ge), zn(s);
        return !0;
      },
      get(c, o, f) {
        if (o === nn)
          return t;
        var u = r.get(o), v = o in c;
        if (u === void 0 && (!v || bn(c, o)?.writable) && (u = l(() => {
          var h = kr(v ? c[o] : Ge), _ = /* @__PURE__ */ pe(h);
          return _;
        }), r.set(o, u)), u !== void 0) {
          var d = a(u);
          return d === Ge ? void 0 : d;
        }
        return Reflect.get(c, o, f);
      },
      getOwnPropertyDescriptor(c, o) {
        var f = Reflect.getOwnPropertyDescriptor(c, o);
        if (f && "value" in f) {
          var u = r.get(o);
          u && (f.value = a(u));
        } else if (f === void 0) {
          var v = r.get(o), d = v?.v;
          if (v !== void 0 && d !== Ge)
            return {
              enumerable: !0,
              configurable: !0,
              value: d,
              writable: !0
            };
        }
        return f;
      },
      has(c, o) {
        if (o === nn)
          return !0;
        var f = r.get(o), u = f !== void 0 && f.v !== Ge || Reflect.has(c, o);
        if (f !== void 0 || ie !== null && (!u || bn(c, o)?.writable)) {
          f === void 0 && (f = l(() => {
            var d = u ? kr(c[o]) : Ge, h = /* @__PURE__ */ pe(d);
            return h;
          }), r.set(o, f));
          var v = a(f);
          if (v === Ge)
            return !1;
        }
        return u;
      },
      set(c, o, f, u) {
        var v = r.get(o), d = o in c;
        if (n && o === "length")
          for (var h = f; h < /** @type {Source<number>} */
          v.v; h += 1) {
            var _ = r.get(h + "");
            _ !== void 0 ? L(_, Ge) : h in c && (_ = l(() => /* @__PURE__ */ pe(Ge)), r.set(h + "", _));
          }
        if (v === void 0)
          (!d || bn(c, o)?.writable) && (v = l(() => /* @__PURE__ */ pe(void 0)), L(v, kr(f)), r.set(o, v));
        else {
          d = v.v !== Ge;
          var x = l(() => kr(f));
          L(v, x);
        }
        var y = Reflect.getOwnPropertyDescriptor(c, o);
        if (y?.set && y.set.call(u, f), !d) {
          if (n && typeof o == "string") {
            var E = (
              /** @type {Source<number>} */
              r.get("length")
            ), A = Number(o);
            Number.isInteger(A) && A >= E.v && L(E, A + 1);
          }
          zn(s);
        }
        return !0;
      },
      ownKeys(c) {
        a(s);
        var o = Reflect.ownKeys(c).filter((v) => {
          var d = r.get(v);
          return d === void 0 || d.v !== Ge;
        });
        for (var [f, u] of r)
          u.v !== Ge && !(f in c) && o.push(f);
        return o;
      },
      setPrototypeOf() {
        $o();
      }
    }
  );
}
var Yi, Ga, Va, Qa;
function wl() {
  if (Yi === void 0) {
    Yi = window, Ga = /Firefox/.test(navigator.userAgent);
    var t = Element.prototype, e = Node.prototype, r = Text.prototype;
    Va = bn(e, "firstChild").get, Qa = bn(e, "nextSibling").get, Gi(t) && (t.__click = void 0, t.__className = void 0, t.__attributes = null, t.__style = void 0, t.__e = void 0), Gi(r) && (r.__t = void 0);
  }
}
function jr(t = "") {
  return document.createTextNode(t);
}
// @__NO_SIDE_EFFECTS__
function wr(t) {
  return (
    /** @type {TemplateNode | null} */
    Va.call(t)
  );
}
// @__NO_SIDE_EFFECTS__
function is(t) {
  return (
    /** @type {TemplateNode | null} */
    Qa.call(t)
  );
}
function K(t, e) {
  return /* @__PURE__ */ wr(t);
}
function yr(t, e = !1) {
  {
    var r = /* @__PURE__ */ wr(t);
    return r instanceof Comment && r.data === "" ? /* @__PURE__ */ is(r) : r;
  }
}
function W(t, e = 1, r = !1) {
  let n = t;
  for (; e--; )
    n = /** @type {TemplateNode} */
    /* @__PURE__ */ is(n);
  return n;
}
function yl(t) {
  t.textContent = "";
}
function Ya() {
  return !1;
}
function Za(t, e, r) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElementNS(Ca, t, void 0)
  );
}
function qi(t) {
  var e = ae, r = ie;
  $t(null), fr(null);
  try {
    return t();
  } finally {
    $t(e), fr(r);
  }
}
function Xa(t) {
  ie === null && (ae === null && Lo(), qo()), Er && Ro();
}
function xl(t, e) {
  var r = e.last;
  r === null ? e.last = e.first = t : (r.next = t, t.prev = r, e.last = t);
}
function ur(t, e) {
  var r = ie;
  r !== null && r.f & pt && (t |= pt);
  var n = {
    ctx: Nt,
    deps: null,
    nodes: null,
    f: t | at | jt,
    first: null,
    fn: e,
    last: null,
    next: null,
    parent: r,
    b: r && r.b,
    prev: null,
    teardown: null,
    wv: 0,
    ac: null
  };
  se?.register_created_effect(n);
  var s = n;
  if (t & Cn)
    _n !== null ? _n.push(n) : hn.ensure().schedule(n);
  else if (e !== null) {
    try {
      Nn(n);
    } catch (l) {
      throw wt(n), l;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    !(s.f & On) && (s = s.first, t & lr && t & Mn && s !== null && (s.f |= Mn));
  }
  if (s !== null && (s.parent = r, r !== null && xl(s, r), ae !== null && ae.f & ot && !(t & Dr))) {
    var i = (
      /** @type {Derived} */
      ae
    );
    (i.effects ?? (i.effects = [])).push(s);
  }
  return n;
}
function Li() {
  return ae !== null && !Ht;
}
function Fi(t) {
  const e = ur(ss, null);
  return qe(e, He), e.teardown = t, e;
}
function Et(t) {
  Xa();
  var e = (
    /** @type {Effect} */
    ie.f
  ), r = !ae && (e & Qt) !== 0 && (e & vn) === 0;
  if (r) {
    var n = (
      /** @type {ComponentContext} */
      Nt
    );
    (n.e ?? (n.e = [])).push(t);
  } else
    return Ja(t);
}
function Ja(t) {
  return ur(Cn | Ea, t);
}
function kl(t) {
  return Xa(), ur(ss | Ea, t);
}
function El(t) {
  hn.ensure();
  const e = ur(Dr | On, t);
  return (r = {}) => new Promise((n) => {
    r.outro ? an(e, () => {
      wt(e), n(void 0);
    }) : (wt(e), n(void 0));
  });
}
function Ds(t) {
  return ur(Cn, t);
}
function Sl(t) {
  return ur(Gn | On, t);
}
function ji(t, e = 0) {
  return ur(ss | e, t);
}
function ce(t, e = [], r = [], n = []) {
  vl(n, e, r, (s) => {
    ur(ss, () => t(...s.map(a)));
  });
}
function Di(t, e = 0) {
  var r = ur(lr | e, t);
  return r;
}
function Ft(t) {
  return ur(Qt | On, t);
}
function eo(t) {
  var e = t.teardown;
  if (e !== null) {
    const r = Er, n = ae;
    Zi(!0), $t(null);
    try {
      e.call(null);
    } finally {
      Zi(r), $t(n);
    }
  }
}
function $i(t, e = !1) {
  var r = t.first;
  for (t.first = t.last = null; r !== null; ) {
    const s = r.ac;
    s !== null && qi(() => {
      s.abort(pr);
    });
    var n = r.next;
    r.f & Dr ? r.parent = null : wt(r, e), r = n;
  }
}
function Al(t) {
  for (var e = t.first; e !== null; ) {
    var r = e.next;
    e.f & Qt || wt(e), e = r;
  }
}
function wt(t, e = !0) {
  var r = !1;
  (e || t.f & Mo) && t.nodes !== null && t.nodes.end !== null && (Cl(
    t.nodes.start,
    /** @type {TemplateNode} */
    t.nodes.end
  ), r = !0), qe(t, li), $i(t, e && !r), Vn(t, 0);
  var n = t.nodes && t.nodes.t;
  if (n !== null)
    for (const i of n)
      i.stop();
  eo(t), t.f ^= li, t.f |= Tt;
  var s = t.parent;
  s !== null && s.first !== null && to(t), t.next = t.prev = t.teardown = t.ctx = t.deps = t.fn = t.nodes = t.ac = t.b = null;
}
function Cl(t, e) {
  for (; t !== null; ) {
    var r = t === e ? null : /* @__PURE__ */ is(t);
    t.remove(), t = r;
  }
}
function to(t) {
  var e = t.parent, r = t.prev, n = t.next;
  r !== null && (r.next = n), n !== null && (n.prev = r), e !== null && (e.first === t && (e.first = n), e.last === t && (e.last = r));
}
function an(t, e, r = !0) {
  var n = [];
  ro(t, n, !0);
  var s = () => {
    r && wt(t), e && e();
  }, i = n.length;
  if (i > 0) {
    var l = () => --i || s();
    for (var c of n)
      c.out(l);
  } else
    s();
}
function ro(t, e, r) {
  if (!(t.f & pt)) {
    t.f ^= pt;
    var n = t.nodes && t.nodes.t;
    if (n !== null)
      for (const c of n)
        (c.is_global || r) && e.push(c);
    for (var s = t.first; s !== null; ) {
      var i = s.next;
      if (!(s.f & Dr)) {
        var l = (s.f & Mn) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (s.f & Qt) !== 0 && (t.f & lr) !== 0;
        ro(s, e, l ? r : !1);
      }
      s = i;
    }
  }
}
function Ki(t) {
  no(t, !0);
}
function no(t, e) {
  if (t.f & pt) {
    t.f ^= pt, t.f & He || (qe(t, at), hn.ensure().schedule(t));
    for (var r = t.first; r !== null; ) {
      var n = r.next, s = (r.f & Mn) !== 0 || (r.f & Qt) !== 0;
      no(r, s ? e : !1), r = n;
    }
    var i = t.nodes && t.nodes.t;
    if (i !== null)
      for (const l of i)
        (l.is_global || e) && l.in();
  }
}
function Bi(t, e) {
  if (t.nodes)
    for (var r = t.nodes.start, n = t.nodes.end; r !== null; ) {
      var s = r === n ? null : /* @__PURE__ */ is(r);
      e.append(r), r = s;
    }
}
let Es = !1, Er = !1;
function Zi(t) {
  Er = t;
}
let ae = null, Ht = !1;
function $t(t) {
  ae = t;
}
let ie = null;
function fr(t) {
  ie = t;
}
let Dt = null;
function so(t) {
  ae !== null && (Dt === null ? Dt = [t] : Dt.push(t));
}
let bt = null, St = 0, Ot = null;
function Ml(t) {
  Ot = t;
}
let io = 1, Vr = 0, on = Vr;
function Xi(t) {
  on = t;
}
function ao() {
  return ++io;
}
function as(t) {
  var e = t.f;
  if (e & at)
    return !0;
  if (e & ot && (t.f &= ~un), e & cr) {
    for (var r = (
      /** @type {Value[]} */
      t.deps
    ), n = r.length, s = 0; s < n; s++) {
      var i = r[s];
      if (as(
        /** @type {Derived} */
        i
      ) && Ba(
        /** @type {Derived} */
        i
      ), i.wv > t.wv)
        return !0;
    }
    e & jt && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    Wt === null && qe(t, He);
  }
  return !1;
}
function oo(t, e, r = !0) {
  var n = t.reactions;
  if (n !== null && !(Dt !== null && An.call(Dt, t)))
    for (var s = 0; s < n.length; s++) {
      var i = n[s];
      i.f & ot ? oo(
        /** @type {Derived} */
        i,
        e,
        !1
      ) : e === i && (r ? qe(i, at) : i.f & He && qe(i, cr), Oi(
        /** @type {Effect} */
        i
      ));
    }
}
function lo(t) {
  var x;
  var e = bt, r = St, n = Ot, s = ae, i = Dt, l = Nt, c = Ht, o = on, f = t.f;
  bt = /** @type {null | Value[]} */
  null, St = 0, Ot = null, ae = f & (Qt | Dr) ? null : t, Dt = null, In(t.ctx), Ht = !1, on = ++Vr, t.ac !== null && (qi(() => {
    t.ac.abort(pr);
  }), t.ac = null);
  try {
    t.f |= Is;
    var u = (
      /** @type {Function} */
      t.fn
    ), v = u();
    t.f |= vn;
    var d = t.deps, h = se?.is_fork;
    if (bt !== null) {
      var _;
      if (h || Vn(t, St), d !== null && St > 0)
        for (d.length = St + bt.length, _ = 0; _ < bt.length; _++)
          d[St + _] = bt[_];
      else
        t.deps = d = bt;
      if (Li() && t.f & jt)
        for (_ = St; _ < d.length; _++)
          ((x = d[_]).reactions ?? (x.reactions = [])).push(t);
    } else !h && d !== null && St < d.length && (Vn(t, St), d.length = St);
    if (Ta() && Ot !== null && !Ht && d !== null && !(t.f & (ot | cr | at)))
      for (_ = 0; _ < /** @type {Source[]} */
      Ot.length; _++)
        oo(
          Ot[_],
          /** @type {Effect} */
          t
        );
    if (s !== null && s !== t) {
      if (Vr++, s.deps !== null)
        for (let y = 0; y < r; y += 1)
          s.deps[y].rv = Vr;
      if (e !== null)
        for (const y of e)
          y.rv = Vr;
      Ot !== null && (n === null ? n = Ot : n.push(.../** @type {Source[]} */
      Ot));
    }
    return t.f & Lr && (t.f ^= Lr), v;
  } catch (y) {
    return Pa(y);
  } finally {
    t.f ^= Is, bt = e, St = r, Ot = n, ae = s, Dt = i, In(l), Ht = c, on = o;
  }
}
function Il(t, e) {
  let r = e.reactions;
  if (r !== null) {
    var n = Eo.call(r, t);
    if (n !== -1) {
      var s = r.length - 1;
      s === 0 ? r = e.reactions = null : (r[n] = r[s], r.pop());
    }
  }
  if (r === null && e.f & ot && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (bt === null || !An.call(bt, e))) {
    var i = (
      /** @type {Derived} */
      e
    );
    i.f & jt && (i.f ^= jt, i.f &= ~un), i.v !== Ge && Ni(i), _l(i), Vn(i, 0);
  }
}
function Vn(t, e) {
  var r = t.deps;
  if (r !== null)
    for (var n = e; n < r.length; n++)
      Il(t, r[n]);
}
function Nn(t) {
  var e = t.f;
  if (!(e & Tt)) {
    qe(t, He);
    var r = ie, n = Es;
    ie = t, Es = !0;
    try {
      e & (lr | ka) ? Al(t) : $i(t), eo(t);
      var s = lo(t);
      t.teardown = typeof s == "function" ? s : null, t.wv = io;
      var i;
    } finally {
      Es = n, ie = r;
    }
  }
}
async function Ji() {
  await Promise.resolve(), di();
}
function a(t) {
  var e = t.f, r = (e & ot) !== 0;
  if (ae !== null && !Ht) {
    var n = ie !== null && (ie.f & Tt) !== 0;
    if (!n && (Dt === null || !An.call(Dt, t))) {
      var s = ae.deps;
      if (ae.f & Is)
        t.rv < Vr && (t.rv = Vr, bt === null && s !== null && s[St] === t ? St++ : bt === null ? bt = [t] : bt.push(t));
      else {
        (ae.deps ?? (ae.deps = [])).push(t);
        var i = t.reactions;
        i === null ? t.reactions = [ae] : An.call(i, ae) || i.push(ae);
      }
    }
  }
  if (Er && sn.has(t))
    return sn.get(t);
  if (r) {
    var l = (
      /** @type {Derived} */
      t
    );
    if (Er) {
      var c = l.v;
      return (!(l.f & He) && l.reactions !== null || fo(l)) && (c = Ri(l)), sn.set(l, c), c;
    }
    var o = (l.f & jt) === 0 && !Ht && ae !== null && (Es || (ae.f & jt) !== 0), f = (l.f & vn) === 0;
    as(l) && (o && (l.f |= jt), Ba(l)), o && !f && (Ua(l), co(l));
  }
  if (Wt?.has(t))
    return Wt.get(t);
  if (t.f & Lr)
    throw t.v;
  return t.v;
}
function co(t) {
  if (t.f |= jt, t.deps !== null)
    for (const e of t.deps)
      (e.reactions ?? (e.reactions = [])).push(t), e.f & ot && !(e.f & jt) && (Ua(
        /** @type {Derived} */
        e
      ), co(
        /** @type {Derived} */
        e
      ));
}
function fo(t) {
  if (t.v === Ge) return !0;
  if (t.deps === null) return !1;
  for (const e of t.deps)
    if (sn.has(e) || e.f & ot && fo(
      /** @type {Derived} */
      e
    ))
      return !0;
  return !1;
}
function It(t) {
  var e = Ht;
  try {
    return Ht = !0, t();
  } finally {
    Ht = e;
  }
}
function Tl(t) {
  if (!(typeof t != "object" || !t || t instanceof EventTarget)) {
    if (nn in t)
      _i(t);
    else if (!Array.isArray(t))
      for (let e in t) {
        const r = t[e];
        typeof r == "object" && r && nn in r && _i(r);
      }
  }
}
function _i(t, e = /* @__PURE__ */ new Set()) {
  if (typeof t == "object" && t !== null && // We don't want to traverse DOM elements
  !(t instanceof EventTarget) && !e.has(t)) {
    e.add(t), t instanceof Date && t.getTime();
    for (let n in t)
      try {
        _i(t[n], e);
      } catch {
      }
    const r = Ii(t);
    if (r !== Object.prototype && r !== Array.prototype && r !== Map.prototype && r !== Set.prototype && r !== Date.prototype) {
      const n = ya(r);
      for (let s in n) {
        const i = n[s].get;
        if (i)
          try {
            i.call(t);
          } catch {
          }
      }
    }
  }
}
const Nl = ["touchstart", "touchmove"];
function Pl(t) {
  return Nl.includes(t);
}
const Qr = Symbol("events"), uo = /* @__PURE__ */ new Set(), bi = /* @__PURE__ */ new Set();
function Ol(t, e, r, n = {}) {
  function s(i) {
    if (n.capture || wi.call(e, i), !i.cancelBubble)
      return qi(() => r?.call(this, i));
  }
  return t.startsWith("pointer") || t.startsWith("touch") || t === "wheel" ? Fr(() => {
    e.addEventListener(t, s, n);
  }) : e.addEventListener(t, s, n), s;
}
function ds(t, e, r, n, s) {
  var i = { capture: n, passive: s }, l = Ol(t, e, r, i);
  (e === document.body || // @ts-ignore
  e === window || // @ts-ignore
  e === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  e instanceof HTMLMediaElement) && Fi(() => {
    e.removeEventListener(t, l, i);
  });
}
function it(t, e, r) {
  (e[Qr] ?? (e[Qr] = {}))[t] = r;
}
function $s(t) {
  for (var e = 0; e < t.length; e++)
    uo.add(t[e]);
  for (var r of bi)
    r(t);
}
let ea = null;
function wi(t) {
  var e = this, r = (
    /** @type {Node} */
    e.ownerDocument
  ), n = t.type, s = t.composedPath?.() || [], i = (
    /** @type {null | Element} */
    s[0] || t.target
  );
  ea = t;
  var l = 0, c = ea === t && t[Qr];
  if (c) {
    var o = s.indexOf(c);
    if (o !== -1 && (e === document || e === /** @type {any} */
    window)) {
      t[Qr] = e;
      return;
    }
    var f = s.indexOf(e);
    if (f === -1)
      return;
    o <= f && (l = o);
  }
  if (i = /** @type {Element} */
  s[l] || t.target, i !== e) {
    wa(t, "currentTarget", {
      configurable: !0,
      get() {
        return i || r;
      }
    });
    var u = ae, v = ie;
    $t(null), fr(null);
    try {
      for (var d, h = []; i !== null; ) {
        var _ = i.assignedSlot || i.parentNode || /** @type {any} */
        i.host || null;
        try {
          var x = i[Qr]?.[n];
          x != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          t.target === i) && x.call(i, t);
        } catch (y) {
          d ? h.push(y) : d = y;
        }
        if (t.cancelBubble || _ === e || _ === null)
          break;
        i = _;
      }
      if (d) {
        for (let y of h)
          queueMicrotask(() => {
            throw y;
          });
        throw d;
      }
    } finally {
      t[Qr] = e, delete t.currentTarget, $t(u), fr(v);
    }
  }
}
const Rl = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (t) => t
  })
);
function ql(t) {
  return (
    /** @type {string} */
    Rl?.createHTML(t) ?? t
  );
}
function ho(t) {
  var e = Za("template");
  return e.innerHTML = ql(t.replaceAll("<!>", "<!---->")), e.content;
}
function Qn(t, e) {
  var r = (
    /** @type {Effect} */
    ie
  );
  r.nodes === null && (r.nodes = { start: t, end: e, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function fe(t, e) {
  var r = (e & Aa) !== 0, n = (e & Zo) !== 0, s, i = !t.startsWith("<!>");
  return () => {
    s === void 0 && (s = ho(i ? t : "<!>" + t), r || (s = /** @type {TemplateNode} */
    /* @__PURE__ */ wr(s)));
    var l = (
      /** @type {TemplateNode} */
      n || Ga ? document.importNode(s, !0) : s.cloneNode(!0)
    );
    if (r) {
      var c = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ wr(l)
      ), o = (
        /** @type {TemplateNode} */
        l.lastChild
      );
      Qn(c, o);
    } else
      Qn(l, l);
    return l;
  };
}
// @__NO_SIDE_EFFECTS__
function Ll(t, e, r = "svg") {
  var n = !t.startsWith("<!>"), s = (e & Aa) !== 0, i = "<".concat(r, ">").concat(n ? t : "<!>" + t, "</").concat(r, ">"), l;
  return () => {
    if (!l) {
      var c = (
        /** @type {DocumentFragment} */
        ho(i)
      ), o = (
        /** @type {Element} */
        /* @__PURE__ */ wr(c)
      );
      if (s)
        for (l = document.createDocumentFragment(); /* @__PURE__ */ wr(o); )
          l.appendChild(
            /** @type {TemplateNode} */
            /* @__PURE__ */ wr(o)
          );
      else
        l = /** @type {Element} */
        /* @__PURE__ */ wr(o);
    }
    var f = (
      /** @type {TemplateNode} */
      l.cloneNode(!0)
    );
    if (s) {
      var u = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ wr(f)
      ), v = (
        /** @type {TemplateNode} */
        f.lastChild
      );
      Qn(u, v);
    } else
      Qn(f, f);
    return f;
  };
}
// @__NO_SIDE_EFFECTS__
function Yt(t, e) {
  return /* @__PURE__ */ Ll(t, e, "svg");
}
function Wn() {
  var t = document.createDocumentFragment(), e = document.createComment(""), r = jr();
  return t.append(e, r), Qn(e, r), t;
}
function Q(t, e) {
  t !== null && t.before(
    /** @type {Node} */
    e
  );
}
function Fl() {
  var t;
  return (t = window.__svelte ?? (window.__svelte = {})).uid ?? (t.uid = 1), "c".concat(window.__svelte.uid++);
}
function Me(t, e) {
  var r = e == null ? "" : typeof e == "object" ? "".concat(e) : e;
  r !== (t.__t ?? (t.__t = t.nodeValue)) && (t.__t = r, t.nodeValue = "".concat(r));
}
function jl(t, e) {
  return Dl(t, e);
}
const vs = /* @__PURE__ */ new Map();
function Dl(t, { target: e, anchor: r, props: n = {}, events: s, context: i, intro: l = !0, transformError: c }) {
  wl();
  var o = void 0, f = El(() => {
    var u = r ?? e.appendChild(jr());
    cl(
      /** @type {TemplateNode} */
      u,
      {
        pending: () => {
        }
      },
      (h) => {
        Rn({});
        var _ = (
          /** @type {ComponentContext} */
          Nt
        );
        i && (_.c = i), s && (n.$$events = s), o = t(h, n) || {}, qn();
      },
      c
    );
    var v = /* @__PURE__ */ new Set(), d = (h) => {
      for (var _ = 0; _ < h.length; _++) {
        var x = h[_];
        if (!v.has(x)) {
          v.add(x);
          var y = Pl(x);
          for (const j of [e, document]) {
            var E = vs.get(j);
            E === void 0 && (E = /* @__PURE__ */ new Map(), vs.set(j, E));
            var A = E.get(x);
            A === void 0 ? (j.addEventListener(x, wi, { passive: y }), E.set(x, 1)) : E.set(x, A + 1);
          }
        }
      }
    };
    return d(Fs(uo)), bi.add(d), () => {
      for (var h of v)
        for (const y of [e, document]) {
          var _ = (
            /** @type {Map<string, number>} */
            vs.get(y)
          ), x = (
            /** @type {number} */
            _.get(h)
          );
          --x == 0 ? (y.removeEventListener(h, wi), _.delete(h), _.size === 0 && vs.delete(y)) : _.set(h, x);
        }
      bi.delete(d), u !== r && u.parentNode?.removeChild(u);
    };
  });
  return yi.set(o, f), o;
}
let yi = /* @__PURE__ */ new WeakMap();
function ta(t, e) {
  const r = yi.get(t);
  return r ? (yi.delete(t), r(e)) : Promise.resolve();
}
var zt, ar, Mt, tn, ts, rs, Rs;
class $l {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(e, r = !0) {
    /** @type {TemplateNode} */
    Y(this, "anchor");
    /** @type {Map<Batch, Key>} */
    Z(this, zt, /* @__PURE__ */ new Map());
    /**
     * Map of keys to effects that are currently rendered in the DOM.
     * These effects are visible and actively part of the document tree.
     * Example:
     * ```
     * {#if condition}
     * 	foo
     * {:else}
     * 	bar
     * {/if}
     * ```
     * Can result in the entries `true->Effect` and `false->Effect`
     * @type {Map<Key, Effect>}
     */
    Z(this, ar, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    Z(this, Mt, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    Z(this, tn, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    Z(this, ts, !0);
    /**
     * @param {Batch} batch
     */
    Z(this, rs, (e) => {
      if (p(this, zt).has(e)) {
        var r = (
          /** @type {Key} */
          p(this, zt).get(e)
        ), n = p(this, ar).get(r);
        if (n)
          Ki(n), p(this, tn).delete(r);
        else {
          var s = p(this, Mt).get(r);
          s && (p(this, ar).set(r, s.effect), p(this, Mt).delete(r), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), n = s.effect);
        }
        for (const [i, l] of p(this, zt)) {
          if (p(this, zt).delete(i), i === e)
            break;
          const c = p(this, Mt).get(l);
          c && (wt(c.effect), p(this, Mt).delete(l));
        }
        for (const [i, l] of p(this, ar)) {
          if (i === r || p(this, tn).has(i)) continue;
          const c = () => {
            if (Array.from(p(this, zt).values()).includes(i)) {
              var f = document.createDocumentFragment();
              Bi(l, f), f.append(jr()), p(this, Mt).set(i, { effect: l, fragment: f });
            } else
              wt(l);
            p(this, tn).delete(i), p(this, ar).delete(i);
          };
          p(this, ts) || !n ? (p(this, tn).add(i), an(l, c, !1)) : c();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    Z(this, Rs, (e) => {
      p(this, zt).delete(e);
      const r = Array.from(p(this, zt).values());
      for (const [n, s] of p(this, Mt))
        r.includes(n) || (wt(s.effect), p(this, Mt).delete(n));
    });
    this.anchor = e, re(this, ts, r);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(e, r) {
    var n = (
      /** @type {Batch} */
      se
    ), s = Ya();
    if (r && !p(this, ar).has(e) && !p(this, Mt).has(e))
      if (s) {
        var i = document.createDocumentFragment(), l = jr();
        i.append(l), p(this, Mt).set(e, {
          effect: Ft(() => r(l)),
          fragment: i
        });
      } else
        p(this, ar).set(
          e,
          Ft(() => r(this.anchor))
        );
    if (p(this, zt).set(n, e), s) {
      for (const [c, o] of p(this, ar))
        c === e ? n.unskip_effect(o) : n.skip_effect(o);
      for (const [c, o] of p(this, Mt))
        c === e ? n.unskip_effect(o.effect) : n.skip_effect(o.effect);
      n.oncommit(p(this, rs)), n.ondiscard(p(this, Rs));
    } else
      p(this, rs).call(this, n);
  }
}
zt = new WeakMap(), ar = new WeakMap(), Mt = new WeakMap(), tn = new WeakMap(), ts = new WeakMap(), rs = new WeakMap(), Rs = new WeakMap();
function ye(t, e, r = !1) {
  var n = new $l(t), s = r ? Mn : 0;
  function i(l, c) {
    n.ensure(l, c);
  }
  Di(() => {
    var l = !1;
    e((c, o = 0) => {
      l = !0, i(o, c);
    }), l || i(-1, null);
  }, s);
}
function Hn(t, e) {
  return e;
}
function Kl(t, e, r) {
  for (var n = [], s = e.length, i, l = e.length, c = 0; c < s; c++) {
    let v = e[c];
    an(
      v,
      () => {
        if (i) {
          if (i.pending.delete(v), i.done.add(v), i.pending.size === 0) {
            var d = (
              /** @type {Set<EachOutroGroup>} */
              t.outrogroups
            );
            xi(t, Fs(i.done)), d.delete(i), d.size === 0 && (t.outrogroups = null);
          }
        } else
          l -= 1;
      },
      !1
    );
  }
  if (l === 0) {
    var o = n.length === 0 && r !== null;
    if (o) {
      var f = (
        /** @type {Element} */
        r
      ), u = (
        /** @type {Element} */
        f.parentNode
      );
      yl(u), u.append(f), t.items.clear();
    }
    xi(t, e, !o);
  } else
    i = {
      pending: new Set(e),
      done: /* @__PURE__ */ new Set()
    }, (t.outrogroups ?? (t.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function xi(t, e, r = !0) {
  var n;
  if (t.pending.size > 0) {
    n = /* @__PURE__ */ new Set();
    for (const l of t.pending.values())
      for (const c of l)
        n.add(
          /** @type {EachItem} */
          t.items.get(c).e
        );
  }
  for (var s = 0; s < e.length; s++) {
    var i = e[s];
    if (n?.has(i)) {
      i.f |= or;
      const l = document.createDocumentFragment();
      Bi(i, l);
    } else
      wt(e[s], r);
  }
}
var ra;
function xr(t, e, r, n, s, i = null) {
  var l = t, c = /* @__PURE__ */ new Map(), o = (e & Sa) !== 0;
  if (o) {
    var f = (
      /** @type {Element} */
      t
    );
    l = f.appendChild(jr());
  }
  var u = null, v = /* @__PURE__ */ Ka(() => {
    var j = r();
    return ba(j) ? j : j == null ? [] : Fs(j);
  }), d, h = /* @__PURE__ */ new Map(), _ = !0;
  function x(j) {
    A.effect.f & Tt || (A.pending.delete(j), A.fallback = u, Bl(A, d, l, e, n), u !== null && (d.length === 0 ? u.f & or ? (u.f ^= or, Kn(u, null, l)) : Ki(u) : an(u, () => {
      u = null;
    })));
  }
  function y(j) {
    A.pending.delete(j);
  }
  var E = Di(() => {
    d = /** @type {V[]} */
    a(v);
    for (var j = d.length, z = /* @__PURE__ */ new Set(), I = (
      /** @type {Batch} */
      se
    ), D = Ya(), J = 0; J < j; J += 1) {
      var ue = d[J], le = n(ue, J), C = _ ? null : c.get(le);
      C ? (C.v && Tn(C.v, ue), C.i && Tn(C.i, J), D && I.unskip_effect(C.e)) : (C = Ul(
        c,
        _ ? l : ra ?? (ra = jr()),
        ue,
        le,
        J,
        s,
        e,
        r
      ), _ || (C.e.f |= or), c.set(le, C)), z.add(le);
    }
    if (j === 0 && i && !u && (_ ? u = Ft(() => i(l)) : (u = Ft(() => i(ra ?? (ra = jr()))), u.f |= or)), j > z.size && Oo(), !_)
      if (h.set(I, z), D) {
        for (const [te, we] of c)
          z.has(te) || I.skip_effect(we.e);
        I.oncommit(x), I.ondiscard(y);
      } else
        x(I);
    a(v);
  }), A = { effect: E, items: c, pending: h, outrogroups: null, fallback: u };
  _ = !1;
}
function Dn(t) {
  for (; t !== null && !(t.f & Qt); )
    t = t.next;
  return t;
}
function Bl(t, e, r, n, s) {
  var i = (n & Wo) !== 0, l = e.length, c = t.items, o = Dn(t.effect.first), f, u = null, v, d = [], h = [], _, x, y, E;
  if (i)
    for (E = 0; E < l; E += 1)
      _ = e[E], x = s(_, E), y = /** @type {EachItem} */
      c.get(x).e, y.f & or || (y.nodes?.a?.measure(), (v ?? (v = /* @__PURE__ */ new Set())).add(y));
  for (E = 0; E < l; E += 1) {
    if (_ = e[E], x = s(_, E), y = /** @type {EachItem} */
    c.get(x).e, t.outrogroups !== null)
      for (const C of t.outrogroups)
        C.pending.delete(y), C.done.delete(y);
    if (y.f & pt && (Ki(y), i && (y.nodes?.a?.unfix(), (v ?? (v = /* @__PURE__ */ new Set())).delete(y))), y.f & or)
      if (y.f ^= or, y === o)
        Kn(y, null, r);
      else {
        var A = u ? u.next : o;
        y === t.effect.last && (t.effect.last = y.prev), y.prev && (y.prev.next = y.next), y.next && (y.next.prev = y.prev), Mr(t, u, y), Mr(t, y, A), Kn(y, A, r), u = y, d = [], h = [], o = Dn(u.next);
        continue;
      }
    if (y !== o) {
      if (f !== void 0 && f.has(y)) {
        if (d.length < h.length) {
          var j = h[0], z;
          u = j.prev;
          var I = d[0], D = d[d.length - 1];
          for (z = 0; z < d.length; z += 1)
            Kn(d[z], j, r);
          for (z = 0; z < h.length; z += 1)
            f.delete(h[z]);
          Mr(t, I.prev, D.next), Mr(t, u, I), Mr(t, D, j), o = j, u = D, E -= 1, d = [], h = [];
        } else
          f.delete(y), Kn(y, o, r), Mr(t, y.prev, y.next), Mr(t, y, u === null ? t.effect.first : u.next), Mr(t, u, y), u = y;
        continue;
      }
      for (d = [], h = []; o !== null && o !== y; )
        (f ?? (f = /* @__PURE__ */ new Set())).add(o), h.push(o), o = Dn(o.next);
      if (o === null)
        continue;
    }
    y.f & or || d.push(y), u = y, o = Dn(y.next);
  }
  if (t.outrogroups !== null) {
    for (const C of t.outrogroups)
      C.pending.size === 0 && (xi(t, Fs(C.done)), t.outrogroups?.delete(C));
    t.outrogroups.size === 0 && (t.outrogroups = null);
  }
  if (o !== null || f !== void 0) {
    var J = [];
    if (f !== void 0)
      for (y of f)
        y.f & pt || J.push(y);
    for (; o !== null; )
      !(o.f & pt) && o !== t.fallback && J.push(o), o = Dn(o.next);
    var ue = J.length;
    if (ue > 0) {
      var le = n & Sa && l === 0 ? r : null;
      if (i) {
        for (E = 0; E < ue; E += 1)
          J[E].nodes?.a?.measure();
        for (E = 0; E < ue; E += 1)
          J[E].nodes?.a?.fix();
      }
      Kl(t, J, le);
    }
  }
  i && Fr(() => {
    if (v !== void 0)
      for (y of v)
        y.nodes?.a?.apply();
  });
}
function Ul(t, e, r, n, s, i, l, c) {
  var o = l & Uo ? l & Ho ? dn(r) : /* @__PURE__ */ Wa(r, !1, !1) : null, f = l & zo ? dn(s) : null;
  return {
    v: o,
    i: f,
    e: Ft(() => (i(e, o ?? r, f ?? s, c), () => {
      t.delete(n);
    }))
  };
}
function Kn(t, e, r) {
  if (t.nodes)
    for (var n = t.nodes.start, s = t.nodes.end, i = e && !(e.f & or) ? (
      /** @type {EffectNodes} */
      e.nodes.start
    ) : r; n !== null; ) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ is(n)
      );
      if (i.before(n), n === s)
        return;
      n = l;
    }
}
function Mr(t, e, r) {
  e === null ? t.effect.first = r : e.next = r, r === null ? t.effect.last = e : r.prev = e;
}
function Ln(t, e) {
  Ds(() => {
    var r = t.getRootNode(), n = (
      /** @type {ShadowRoot} */
      r.host ? (
        /** @type {ShadowRoot} */
        r
      ) : (
        /** @type {Document} */
        r.head ?? /** @type {Document} */
        r.ownerDocument.head
      )
    );
    if (!n.querySelector("#" + e.hash)) {
      const s = Za("style");
      s.id = e.hash, s.textContent = e.code, n.appendChild(s);
    }
  });
}
function Ss(t, e, r) {
  Ds(() => {
    var n = It(() => e(t, r?.()) || {});
    if (r && n?.update) {
      var s = !1, i = (
        /** @type {any} */
        {}
      );
      ji(() => {
        var l = r();
        Tl(l), s && Ti(i, l) && (i = l, n.update(l));
      }), s = !0;
    }
    if (n?.destroy)
      return () => (
        /** @type {Function} */
        n.destroy()
      );
  });
}
const na = [..." 	\n\r\f \v\uFEFF"];
function zl(t, e, r) {
  var n = t == null ? "" : "" + t;
  if (r) {
    for (var s of Object.keys(r))
      if (r[s])
        n = n ? n + " " + s : s;
      else if (n.length)
        for (var i = s.length, l = 0; (l = n.indexOf(s, l)) >= 0; ) {
          var c = l + i;
          (l === 0 || na.includes(n[l - 1])) && (c === n.length || na.includes(n[c])) ? n = (l === 0 ? "" : n.substring(0, l)) + n.substring(c + 1) : l = c;
        }
  }
  return n === "" ? null : n;
}
function sa(t, e = !1) {
  var r = e ? " !important;" : ";", n = "";
  for (var s of Object.keys(t)) {
    var i = t[s];
    i != null && i !== "" && (n += " " + s + ": " + i + r);
  }
  return n;
}
function Vs(t) {
  return t[0] !== "-" || t[1] !== "-" ? t.toLowerCase() : t;
}
function Wl(t, e) {
  if (e) {
    var r = "", n, s;
    if (Array.isArray(e) ? (n = e[0], s = e[1]) : n = e, t) {
      t = String(t).replaceAll(/\s*\/\*.*?\*\/\s*/g, "").trim();
      var i = !1, l = 0, c = !1, o = [];
      n && o.push(...Object.keys(n).map(Vs)), s && o.push(...Object.keys(s).map(Vs));
      var f = 0, u = -1;
      const x = t.length;
      for (var v = 0; v < x; v++) {
        var d = t[v];
        if (c ? d === "/" && t[v - 1] === "*" && (c = !1) : i ? i === d && (i = !1) : d === "/" && t[v + 1] === "*" ? c = !0 : d === '"' || d === "'" ? i = d : d === "(" ? l++ : d === ")" && l--, !c && i === !1 && l === 0) {
          if (d === ":" && u === -1)
            u = v;
          else if (d === ";" || v === x - 1) {
            if (u !== -1) {
              var h = Vs(t.substring(f, u).trim());
              if (!o.includes(h)) {
                d !== ";" && v++;
                var _ = t.substring(f, v).trim();
                r += " " + _ + ";";
              }
            }
            f = v + 1, u = -1;
          }
        }
      }
    }
    return n && (r += sa(n)), s && (r += sa(s, !0)), r = r.trim(), r === "" ? null : r;
  }
  return t == null ? null : String(t);
}
function Vt(t, e, r, n, s, i) {
  var l = t.__className;
  if (l !== r || l === void 0) {
    var c = zl(r, n, i);
    c == null ? t.removeAttribute("class") : e ? t.className = c : t.setAttribute("class", c), t.__className = r;
  } else if (i && s !== i)
    for (var o in i) {
      var f = !!i[o];
      (s == null || f !== !!s[o]) && t.classList.toggle(o, f);
    }
  return i;
}
function Qs(t, e = {}, r, n) {
  for (var s in r) {
    var i = r[s];
    e[s] !== i && (r[s] == null ? t.style.removeProperty(s) : t.style.setProperty(s, i, n));
  }
}
function ln(t, e, r, n) {
  var s = t.__style;
  if (s !== e) {
    var i = Wl(e, n);
    i == null ? t.removeAttribute("style") : t.style.cssText = i, t.__style = e;
  } else n && (Array.isArray(n) ? (Qs(t, r?.[0], n[0]), Qs(t, r?.[1], n[1], "important")) : Qs(t, r, n));
  return n;
}
const Hl = Symbol("is custom element"), Gl = Symbol("is html"), Vl = No ? "progress" : "PROGRESS";
function Ql(t, e) {
  var r = vo(t);
  r.value === (r.value = // treat null and undefined the same for the initial value
  e ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  t.value === e && (e !== 0 || t.nodeName !== Vl) || (t.value = e ?? "");
}
function F(t, e, r, n) {
  var s = vo(t);
  s[e] !== (s[e] = r) && (e === "loading" && (t[To] = r), r == null ? t.removeAttribute(e) : typeof r != "string" && Yl(t).includes(e) ? t[e] = r : t.setAttribute(e, r));
}
function vo(t) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    // @ts-expect-error
    t.__attributes ?? (t.__attributes = {
      [Hl]: t.nodeName.includes("-"),
      [Gl]: t.namespaceURI === Ca
    })
  );
}
var ia = /* @__PURE__ */ new Map();
function Yl(t) {
  var e = t.getAttribute("is") || t.nodeName, r = ia.get(e);
  if (r) return r;
  ia.set(e, r = []);
  for (var n, s = t, i = Element.prototype; i !== s; ) {
    n = ya(s);
    for (var l in n)
      n[l].set && r.push(l);
    s = Ii(s);
  }
  return r;
}
var Rr, Sn, ns, qs, po;
const Ls = class Ls {
  /** @param {ResizeObserverOptions} options */
  constructor(e) {
    Z(this, qs);
    /** */
    Z(this, Rr, /* @__PURE__ */ new WeakMap());
    /** @type {ResizeObserver | undefined} */
    Z(this, Sn);
    /** @type {ResizeObserverOptions} */
    Z(this, ns);
    re(this, ns, e);
  }
  /**
   * @param {Element} element
   * @param {(entry: ResizeObserverEntry) => any} listener
   */
  observe(e, r) {
    var n = p(this, Rr).get(e) || /* @__PURE__ */ new Set();
    return n.add(r), p(this, Rr).set(e, n), be(this, qs, po).call(this).observe(e, p(this, ns)), () => {
      var s = p(this, Rr).get(e);
      s.delete(r), s.size === 0 && (p(this, Rr).delete(e), p(this, Sn).unobserve(e));
    };
  }
};
Rr = new WeakMap(), Sn = new WeakMap(), ns = new WeakMap(), qs = new WeakSet(), po = function() {
  return p(this, Sn) ?? re(this, Sn, new ResizeObserver(
    /** @param {any} entries */
    (e) => {
      for (var r of e) {
        Ls.entries.set(r.target, r);
        for (var n of p(this, Rr).get(r.target) || [])
          n(r);
      }
    }
  ));
}, /** @static */
Y(Ls, "entries", /* @__PURE__ */ new WeakMap());
let ki = Ls;
var Zl = /* @__PURE__ */ new ki({
  box: "border-box"
});
function aa(t, e, r) {
  var n = Zl.observe(t, () => r(t[e]));
  Ds(() => (It(() => r(t[e])), n));
}
function oa(t, e) {
  return t === e || t?.[nn] === e;
}
function Xl(t = {}, e, r, n) {
  var s = (
    /** @type {ComponentContext} */
    Nt.r
  ), i = (
    /** @type {Effect} */
    ie
  );
  return Ds(() => {
    var l, c;
    return ji(() => {
      l = c, c = [], It(() => {
        t !== r(...c) && (e(t, ...c), l && oa(r(...l), t) && e(null, ...l));
      });
    }), () => {
      let o = i;
      for (; o !== s && o.parent !== null && o.parent.f & li; )
        o = o.parent;
      const f = () => {
        c && oa(r(...c), t) && e(null, ...c);
      }, u = o.teardown;
      o.teardown = () => {
        f(), u?.();
      };
    };
  }), t;
}
function We(t, e, r, n) {
  var s = (r & Qo) !== 0, i = (r & Yo) !== 0, l = (
    /** @type {V} */
    n
  ), c = !0, o = () => (c && (c = !1, l = i ? It(
    /** @type {() => V} */
    n
  ) : (
    /** @type {V} */
    n
  )), l);
  let f;
  if (s) {
    var u = nn in t || Io in t;
    f = bn(t, e)?.set ?? (u && e in t ? (A) => t[e] = A : void 0);
  }
  var v, d = !1;
  s ? [v, d] = nl(() => (
    /** @type {V} */
    t[e]
  )) : v = /** @type {V} */
  t[e], v === void 0 && n !== void 0 && (v = o(), f && (jo(), f(v)));
  var h;
  if (h = () => {
    var A = (
      /** @type {V} */
      t[e]
    );
    return A === void 0 ? o() : (c = !0, A);
  }, !(r & Vo))
    return h;
  if (f) {
    var _ = t.$$legacy;
    return (
      /** @type {() => V} */
      function(A, j) {
        return arguments.length > 0 ? ((!j || _ || d) && f(j ? h() : A), A) : h();
      }
    );
  }
  var x = !1, y = (r & Go ? js : Ka)(() => (x = !1, h()));
  s && a(y);
  var E = (
    /** @type {Effect} */
    ie
  );
  return (
    /** @type {() => V} */
    function(A, j) {
      if (arguments.length > 0) {
        const z = j ? a(y) : s ? kr(A) : A;
        return L(y, z), x = !0, l !== void 0 && (l = z), A;
      }
      return Er && x || E.f & Tt ? y.v : a(y);
    }
  );
}
function Jl(t) {
  return t !== null ? { comment: t, variations: [] } : { variations: [] };
}
function ec(t, e, r, n, s) {
  const i = { move: t, variations: s };
  return e && (i.suffix = e), r && (i.nag = r), n !== null && (i.comment = n), i;
}
function tc(...t) {
  const [e, ...r] = t;
  let n = e;
  for (const s of r)
    s !== null && (n.variations = [s, ...s.variations], s.variations = [], n = s);
  return e;
}
function rc(t, e) {
  if (e.marker && e.marker.comment) {
    let r = e.root;
    for (; ; ) {
      const n = r.variations[0];
      if (!n) {
        r.comment = e.marker.comment;
        break;
      }
      r = n;
    }
  }
  return {
    headers: t,
    root: e.root,
    result: (e.marker && e.marker.result) ?? void 0
  };
}
function nc(t, e) {
  function r() {
    this.constructor = t;
  }
  r.prototype = e.prototype, t.prototype = new r();
}
function Pn(t, e, r, n) {
  var s = Error.call(this, t);
  return Object.setPrototypeOf && Object.setPrototypeOf(s, Pn.prototype), s.expected = e, s.found = r, s.location = n, s.name = "SyntaxError", s;
}
nc(Pn, Error);
function Ys(t, e, r) {
  return r = r || " ", t.length > e ? t : (e -= t.length, r += r.repeat(e), t + r.slice(0, e));
}
Pn.prototype.format = function(t) {
  var e = "Error: " + this.message;
  if (this.location) {
    var r = null, n;
    for (n = 0; n < t.length; n++)
      if (t[n].source === this.location.source) {
        r = t[n].text.split(/\r\n|\n|\r/g);
        break;
      }
    var s = this.location.start, i = this.location.source && typeof this.location.source.offset == "function" ? this.location.source.offset(s) : s, l = this.location.source + ":" + i.line + ":" + i.column;
    if (r) {
      var c = this.location.end, o = Ys("", i.line.toString().length, " "), f = r[s.line - 1], u = s.line === c.line ? c.column : f.length + 1, v = u - s.column || 1;
      e += "\n --> " + l + "\n" + o + " |\n" + i.line + " | " + f + "\n" + o + " | " + Ys("", s.column - 1, " ") + Ys("", v, "^");
    } else
      e += "\n at " + l;
  }
  return e;
};
Pn.buildMessage = function(t, e) {
  var r = {
    literal: function(f) {
      return '"' + s(f.text) + '"';
    },
    class: function(f) {
      var u = f.parts.map(function(v) {
        return Array.isArray(v) ? i(v[0]) + "-" + i(v[1]) : i(v);
      });
      return "[" + (f.inverted ? "^" : "") + u.join("") + "]";
    },
    any: function() {
      return "any character";
    },
    end: function() {
      return "end of input";
    },
    other: function(f) {
      return f.description;
    }
  };
  function n(f) {
    return f.charCodeAt(0).toString(16).toUpperCase();
  }
  function s(f) {
    return f.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(u) {
      return "\\x0" + n(u);
    }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(u) {
      return "\\x" + n(u);
    });
  }
  function i(f) {
    return f.replace(/\\/g, "\\\\").replace(/\]/g, "\\]").replace(/\^/g, "\\^").replace(/-/g, "\\-").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(u) {
      return "\\x0" + n(u);
    }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(u) {
      return "\\x" + n(u);
    });
  }
  function l(f) {
    return r[f.type](f);
  }
  function c(f) {
    var u = f.map(l), v, d;
    if (u.sort(), u.length > 0) {
      for (v = 1, d = 1; v < u.length; v++)
        u[v - 1] !== u[v] && (u[d] = u[v], d++);
      u.length = d;
    }
    switch (u.length) {
      case 1:
        return u[0];
      case 2:
        return u[0] + " or " + u[1];
      default:
        return u.slice(0, -1).join(", ") + ", or " + u[u.length - 1];
    }
  }
  function o(f) {
    return f ? '"' + s(f) + '"' : "end of input";
  }
  return "Expected " + c(t) + " but " + o(e) + " found.";
};
function sc(t, e) {
  e = e !== void 0 ? e : {};
  var r = {}, n = e.grammarSource, s = { pgn: rt }, i = rt, l = "[", c = '"', o = "]", f = ".", u = "O-O-O", v = "O-O", d = "0-0-0", h = "0-0", _ = "$", x = "{", y = "}", E = ";", A = "(", j = ")", z = "1-0", I = "0-1", D = "1/2-1/2", J = "*", ue = /^[a-zA-Z]/, le = /^[^"]/, C = /^[0-9]/, te = /^[.]/, we = /^[a-zA-Z1-8\-=]/, Pe = /^[+#]/, Ie = /^[!?]/, Te = /^[^}]/, he = /^[^\r\n]/, Je = /^[ \t\r\n]/, Le = ht("tag pair"), gt = Re("[", !1), Oe = Re('"', !1), Qe = Re("]", !1), xe = ht("tag name"), de = Pt([["a", "z"], ["A", "Z"]], !1, !1), ke = ht("tag value"), Ee = Pt(['"'], !0, !1), et = ht("move number"), Fe = Pt([["0", "9"]], !1, !1), lt = Re(".", !1), je = Pt(["."], !1, !1), Be = ht("standard algebraic notation"), Ye = Re("O-O-O", !1), Kt = Re("O-O", !1), yt = Re("0-0-0", !1), T = Re("0-0", !1), O = Pt([["a", "z"], ["A", "Z"], ["1", "8"], "-", "="], !1, !1), R = Pt(["+", "#"], !1, !1), $ = ht("suffix annotation"), X = Pt(["!", "?"], !1, !1), ee = ht("NAG"), _e = Re("$", !1), ct = ht("brace comment"), ft = Re("{", !1), ut = Pt(["}"], !0, !1), tt = Re("}", !1), k = ht("rest of line comment"), N = Re(";", !1), P = Pt(["\r", "\n"], !0, !1), G = ht("variation"), ge = Re("(", !1), ne = Re(")", !1), oe = ht("game termination marker"), Se = Re("1-0", !1), Ae = Re("0-1", !1), Ue = Re("1/2-1/2", !1), Bt = Re("*", !1), hr = ht("whitespace"), Zt = Pt([" ", "	", "\r", "\n"], !1, !1), $r = function(g, b) {
    return rc(g, b);
  }, dr = function(g) {
    return Object.fromEntries(g);
  }, Sr = function(g, b) {
    return [g, b];
  }, Ze = function(g, b) {
    return { root: g, marker: b };
  }, Xt = function(g, b) {
    return tc(Jl(g), ...b.flat());
  }, Jt = function(g, b, w, B, U) {
    return ec(g, b, w, B, U);
  }, xt = function(g) {
    return g;
  }, er = function(g) {
    return g.replace(/[\r\n]+/g, " ");
  }, Kr = function(g) {
    return g.trim();
  }, Ar = function(g) {
    return g;
  }, pn = function(g, b) {
    return { result: g, comment: b };
  }, m = e.peg$currPos | 0, Ce = [{ line: 1, column: 1 }], De = m, tr = e.peg$maxFailExpected || [], S = e.peg$silentFails | 0, Ut;
  if (e.startRule) {
    if (!(e.startRule in s))
      throw new Error("Can't start parsing from rule \"" + e.startRule + '".');
    i = s[e.startRule];
  }
  function Re(g, b) {
    return { type: "literal", text: g, ignoreCase: b };
  }
  function Pt(g, b, w) {
    return { type: "class", parts: g, inverted: b, ignoreCase: w };
  }
  function Us() {
    return { type: "end" };
  }
  function ht(g) {
    return { type: "other", description: g };
  }
  function os(g) {
    var b = Ce[g], w;
    if (b)
      return b;
    if (g >= Ce.length)
      w = Ce.length - 1;
    else
      for (w = g; !Ce[--w]; )
        ;
    for (b = Ce[w], b = {
      line: b.line,
      column: b.column
    }; w < g; )
      t.charCodeAt(w) === 10 ? (b.line++, b.column = 1) : b.column++, w++;
    return Ce[g] = b, b;
  }
  function Fn(g, b, w) {
    var B = os(g), U = os(b), ve = {
      source: n,
      start: {
        offset: g,
        line: B.line,
        column: B.column
      },
      end: {
        offset: b,
        line: U.line,
        column: U.column
      }
    };
    return ve;
  }
  function q(g) {
    m < De || (m > De && (De = m, tr = []), tr.push(g));
  }
  function me(g, b, w) {
    return new Pn(
      Pn.buildMessage(g, b),
      g,
      b,
      w
    );
  }
  function rt() {
    var g, b, w;
    return g = m, b = rr(), w = zs(), g = $r(b, w), g;
  }
  function rr() {
    var g, b, w;
    for (g = m, b = [], w = Cr(); w !== r; )
      b.push(w), w = Cr();
    return w = dt(), g = dr(b), g;
  }
  function Cr() {
    var g, b, w, B, U, ve, zr;
    return S++, g = m, dt(), t.charCodeAt(m) === 91 ? (b = l, m++) : (b = r, S === 0 && q(gt)), b !== r ? (dt(), w = gn(), w !== r ? (dt(), t.charCodeAt(m) === 34 ? (B = c, m++) : (B = r, S === 0 && q(Oe)), B !== r ? (U = jn(), t.charCodeAt(m) === 34 ? (ve = c, m++) : (ve = r, S === 0 && q(Oe)), ve !== r ? (dt(), t.charCodeAt(m) === 93 ? (zr = o, m++) : (zr = r, S === 0 && q(Qe)), zr !== r ? g = Sr(w, U) : (m = g, g = r)) : (m = g, g = r)) : (m = g, g = r)) : (m = g, g = r)) : (m = g, g = r), S--, g === r && S === 0 && q(Le), g;
  }
  function gn() {
    var g, b, w;
    if (S++, g = m, b = [], w = t.charAt(m), ue.test(w) ? m++ : (w = r, S === 0 && q(de)), w !== r)
      for (; w !== r; )
        b.push(w), w = t.charAt(m), ue.test(w) ? m++ : (w = r, S === 0 && q(de));
    else
      b = r;
    return b !== r ? g = t.substring(g, m) : g = b, S--, g === r && (b = r, S === 0 && q(xe)), g;
  }
  function jn() {
    var g, b, w;
    for (S++, g = m, b = [], w = t.charAt(m), le.test(w) ? m++ : (w = r, S === 0 && q(Ee)); w !== r; )
      b.push(w), w = t.charAt(m), le.test(w) ? m++ : (w = r, S === 0 && q(Ee));
    return g = t.substring(g, m), S--, b = r, S === 0 && q(ke), g;
  }
  function zs() {
    var g, b, w;
    return g = m, b = ls(), dt(), w = yo(), w === r && (w = null), dt(), g = Ze(b, w), g;
  }
  function ls() {
    var g, b, w, B;
    for (g = m, b = Ws(), b === r && (b = null), w = [], B = mt(); B !== r; )
      w.push(B), B = mt();
    return g = Xt(b, w), g;
  }
  function mt() {
    var g, b, w, B, U, ve, zr, cs;
    if (g = m, dt(), nr(), dt(), b = Br(), b !== r) {
      for (w = Ur(), w === r && (w = null), B = [], U = zi(); U !== r; )
        B.push(U), U = zi();
      for (U = dt(), ve = Ws(), ve === r && (ve = null), zr = [], cs = Wi(); cs !== r; )
        zr.push(cs), cs = Wi();
      g = Jt(b, w, B, ve, zr);
    } else
      m = g, g = r;
    return g;
  }
  function nr() {
    var g, b, w, B, U, ve;
    for (S++, g = m, b = [], w = t.charAt(m), C.test(w) ? m++ : (w = r, S === 0 && q(Fe)); w !== r; )
      b.push(w), w = t.charAt(m), C.test(w) ? m++ : (w = r, S === 0 && q(Fe));
    if (t.charCodeAt(m) === 46 ? (w = f, m++) : (w = r, S === 0 && q(lt)), w !== r) {
      for (B = dt(), U = [], ve = t.charAt(m), te.test(ve) ? m++ : (ve = r, S === 0 && q(je)); ve !== r; )
        U.push(ve), ve = t.charAt(m), te.test(ve) ? m++ : (ve = r, S === 0 && q(je));
      b = [b, w, B, U], g = b;
    } else
      m = g, g = r;
    return S--, g === r && (b = r, S === 0 && q(et)), g;
  }
  function Br() {
    var g, b, w, B, U, ve;
    if (S++, g = m, b = m, t.substr(m, 5) === u ? (w = u, m += 5) : (w = r, S === 0 && q(Ye)), w === r && (t.substr(m, 3) === v ? (w = v, m += 3) : (w = r, S === 0 && q(Kt)), w === r && (t.substr(m, 5) === d ? (w = d, m += 5) : (w = r, S === 0 && q(yt)), w === r && (t.substr(m, 3) === h ? (w = h, m += 3) : (w = r, S === 0 && q(T)), w === r))))
      if (w = m, B = t.charAt(m), ue.test(B) ? m++ : (B = r, S === 0 && q(de)), B !== r) {
        if (U = [], ve = t.charAt(m), we.test(ve) ? m++ : (ve = r, S === 0 && q(O)), ve !== r)
          for (; ve !== r; )
            U.push(ve), ve = t.charAt(m), we.test(ve) ? m++ : (ve = r, S === 0 && q(O));
        else
          U = r;
        U !== r ? (B = [B, U], w = B) : (m = w, w = r);
      } else
        m = w, w = r;
    return w !== r ? (B = t.charAt(m), Pe.test(B) ? m++ : (B = r, S === 0 && q(R)), B === r && (B = null), w = [w, B], b = w) : (m = b, b = r), b !== r ? g = t.substring(g, m) : g = b, S--, g === r && (b = r, S === 0 && q(Be)), g;
  }
  function Ur() {
    var g, b, w;
    for (S++, g = m, b = [], w = t.charAt(m), Ie.test(w) ? m++ : (w = r, S === 0 && q(X)); w !== r; )
      b.push(w), b.length >= 2 ? w = r : (w = t.charAt(m), Ie.test(w) ? m++ : (w = r, S === 0 && q(X)));
    return b.length < 1 ? (m = g, g = r) : g = b, S--, g === r && (b = r, S === 0 && q($)), g;
  }
  function zi() {
    var g, b, w, B, U;
    if (S++, g = m, dt(), t.charCodeAt(m) === 36 ? (b = _, m++) : (b = r, S === 0 && q(_e)), b !== r) {
      if (w = m, B = [], U = t.charAt(m), C.test(U) ? m++ : (U = r, S === 0 && q(Fe)), U !== r)
        for (; U !== r; )
          B.push(U), U = t.charAt(m), C.test(U) ? m++ : (U = r, S === 0 && q(Fe));
      else
        B = r;
      B !== r ? w = t.substring(w, m) : w = B, w !== r ? g = xt(w) : (m = g, g = r);
    } else
      m = g, g = r;
    return S--, g === r && S === 0 && q(ee), g;
  }
  function Ws() {
    var g;
    return g = bo(), g === r && (g = wo()), g;
  }
  function bo() {
    var g, b, w, B, U;
    if (S++, g = m, t.charCodeAt(m) === 123 ? (b = x, m++) : (b = r, S === 0 && q(ft)), b !== r) {
      for (w = m, B = [], U = t.charAt(m), Te.test(U) ? m++ : (U = r, S === 0 && q(ut)); U !== r; )
        B.push(U), U = t.charAt(m), Te.test(U) ? m++ : (U = r, S === 0 && q(ut));
      w = t.substring(w, m), t.charCodeAt(m) === 125 ? (B = y, m++) : (B = r, S === 0 && q(tt)), B !== r ? g = er(w) : (m = g, g = r);
    } else
      m = g, g = r;
    return S--, g === r && (b = r, S === 0 && q(ct)), g;
  }
  function wo() {
    var g, b, w, B, U;
    if (S++, g = m, t.charCodeAt(m) === 59 ? (b = E, m++) : (b = r, S === 0 && q(N)), b !== r) {
      for (w = m, B = [], U = t.charAt(m), he.test(U) ? m++ : (U = r, S === 0 && q(P)); U !== r; )
        B.push(U), U = t.charAt(m), he.test(U) ? m++ : (U = r, S === 0 && q(P));
      w = t.substring(w, m), g = Kr(w);
    } else
      m = g, g = r;
    return S--, g === r && (b = r, S === 0 && q(k)), g;
  }
  function Wi() {
    var g, b, w, B;
    return S++, g = m, dt(), t.charCodeAt(m) === 40 ? (b = A, m++) : (b = r, S === 0 && q(ge)), b !== r ? (w = ls(), w !== r ? (dt(), t.charCodeAt(m) === 41 ? (B = j, m++) : (B = r, S === 0 && q(ne)), B !== r ? g = Ar(w) : (m = g, g = r)) : (m = g, g = r)) : (m = g, g = r), S--, g === r && S === 0 && q(G), g;
  }
  function yo() {
    var g, b, w;
    return S++, g = m, t.substr(m, 3) === z ? (b = z, m += 3) : (b = r, S === 0 && q(Se)), b === r && (t.substr(m, 3) === I ? (b = I, m += 3) : (b = r, S === 0 && q(Ae)), b === r && (t.substr(m, 7) === D ? (b = D, m += 7) : (b = r, S === 0 && q(Ue)), b === r && (t.charCodeAt(m) === 42 ? (b = J, m++) : (b = r, S === 0 && q(Bt))))), b !== r ? (dt(), w = Ws(), w === r && (w = null), g = pn(b, w)) : (m = g, g = r), S--, g === r && (b = r, S === 0 && q(oe)), g;
  }
  function dt() {
    var g, b;
    for (S++, g = [], b = t.charAt(m), Je.test(b) ? m++ : (b = r, S === 0 && q(Zt)); b !== r; )
      g.push(b), b = t.charAt(m), Je.test(b) ? m++ : (b = r, S === 0 && q(Zt));
    return S--, b = r, S === 0 && q(hr), g;
  }
  if (Ut = i(), e.peg$library)
    return (
      /** @type {any} */
      {
        peg$result: Ut,
        peg$currPos: m,
        peg$FAILED: r,
        peg$maxFailExpected: tr,
        peg$maxFailPos: De
      }
    );
  if (Ut !== r && m === t.length)
    return Ut;
  throw Ut !== r && m < t.length && q(Us()), me(
    tr,
    De < t.length ? t.charAt(De) : null,
    De < t.length ? Fn(De, De + 1) : Fn(De, De)
  );
}
/**
 * @license
 * Copyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice,
 *    this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 */
const As = 0xffffffffffffffffn;
function Zs(t, e) {
  return (t << e | t >> 64n - e) & 0xffffffffffffffffn;
}
function la(t, e) {
  return t * e & As;
}
function ic(t) {
  return function() {
    let e = BigInt(t & As), r = BigInt(t >> 64n & As);
    const n = la(Zs(la(e, 5n), 7n), 9n);
    return r ^= e, e = (Zs(e, 24n) ^ r ^ r << 16n) & As, r = Zs(r, 37n), t = r << 64n | e, n;
  };
}
const Ks = ic(0xa187eb39cdcaed8f31c4b365b102e01en), ac = Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => Array.from({ length: 128 }, () => Ks()))), oc = Array.from({ length: 8 }, () => Ks()), lc = Array.from({ length: 16 }, () => Ks()), Xs = Ks(), nt = "w", kt = "b", $e = "p", Ei = "n", Cs = "b", Bn = "r", Nr = "q", ze = "k", Js = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
class ps {
  constructor(e, r) {
    Y(this, "color");
    Y(this, "from");
    Y(this, "to");
    Y(this, "piece");
    Y(this, "captured");
    Y(this, "promotion");
    /**
     * @deprecated This field is deprecated and will be removed in version 2.0.0.
     * Please use move descriptor functions instead: `isCapture`, `isPromotion`,
     * `isEnPassant`, `isKingsideCastle`, `isQueensideCastle`, `isCastle`, and
     * `isBigPawn`
     */
    Y(this, "flags");
    Y(this, "san");
    Y(this, "lan");
    Y(this, "before");
    Y(this, "after");
    const { color: n, piece: s, from: i, to: l, flags: c, captured: o, promotion: f } = r, u = Ve(i), v = Ve(l);
    this.color = n, this.piece = s, this.from = u, this.to = v, this.san = e._moveToSan(r, e._moves({ legal: !0 })), this.lan = u + v, this.before = e.fen(), e._makeMove(r), this.after = e.fen(), e._undoMove(), this.flags = "";
    for (const d in V)
      V[d] & c && (this.flags += Hr[d]);
    o && (this.captured = o), f && (this.promotion = f, this.lan += f);
  }
  isCapture() {
    return this.flags.indexOf(Hr.CAPTURE) > -1;
  }
  isPromotion() {
    return this.flags.indexOf(Hr.PROMOTION) > -1;
  }
  isEnPassant() {
    return this.flags.indexOf(Hr.EP_CAPTURE) > -1;
  }
  isKingsideCastle() {
    return this.flags.indexOf(Hr.KSIDE_CASTLE) > -1;
  }
  isQueensideCastle() {
    return this.flags.indexOf(Hr.QSIDE_CASTLE) > -1;
  }
  isBigPawn() {
    return this.flags.indexOf(Hr.BIG_PAWN) > -1;
  }
}
const Xe = -1, Hr = {
  NORMAL: "n",
  CAPTURE: "c",
  BIG_PAWN: "b",
  EP_CAPTURE: "e",
  PROMOTION: "p",
  KSIDE_CASTLE: "k",
  QSIDE_CASTLE: "q",
  NULL_MOVE: "-"
}, V = {
  NORMAL: 1,
  CAPTURE: 2,
  BIG_PAWN: 4,
  EP_CAPTURE: 8,
  PROMOTION: 16,
  KSIDE_CASTLE: 32,
  QSIDE_CASTLE: 64,
  NULL_MOVE: 128
}, Si = {
  Event: "?",
  Site: "?",
  Date: "????.??.??",
  Round: "?",
  White: "?",
  Black: "?",
  Result: "*"
}, cc = {
  WhiteTitle: null,
  BlackTitle: null,
  WhiteElo: null,
  BlackElo: null,
  WhiteUSCF: null,
  BlackUSCF: null,
  WhiteNA: null,
  BlackNA: null,
  WhiteType: null,
  BlackType: null,
  EventDate: null,
  EventSponsor: null,
  Section: null,
  Stage: null,
  Board: null,
  Opening: null,
  Variation: null,
  SubVariation: null,
  ECO: null,
  NIC: null,
  Time: null,
  UTCTime: null,
  UTCDate: null,
  TimeControl: null,
  SetUp: null,
  FEN: null,
  Termination: null,
  Annotator: null,
  Mode: null,
  PlyCount: null
}, fc = {
  ...Si,
  ...cc
}, H = {
  a8: 0,
  b8: 1,
  c8: 2,
  d8: 3,
  e8: 4,
  f8: 5,
  g8: 6,
  h8: 7,
  a7: 16,
  b7: 17,
  c7: 18,
  d7: 19,
  e7: 20,
  f7: 21,
  g7: 22,
  h7: 23,
  a6: 32,
  b6: 33,
  c6: 34,
  d6: 35,
  e6: 36,
  f6: 37,
  g6: 38,
  h6: 39,
  a5: 48,
  b5: 49,
  c5: 50,
  d5: 51,
  e5: 52,
  f5: 53,
  g5: 54,
  h5: 55,
  a4: 64,
  b4: 65,
  c4: 66,
  d4: 67,
  e4: 68,
  f4: 69,
  g4: 70,
  h4: 71,
  a3: 80,
  b3: 81,
  c3: 82,
  d3: 83,
  e3: 84,
  f3: 85,
  g3: 86,
  h3: 87,
  a2: 96,
  b2: 97,
  c2: 98,
  d2: 99,
  e2: 100,
  f2: 101,
  g2: 102,
  h2: 103,
  a1: 112,
  b1: 113,
  c1: 114,
  d1: 115,
  e1: 116,
  f1: 117,
  g1: 118,
  h1: 119
}, ei = {
  b: [16, 32, 17, 15],
  w: [-16, -32, -17, -15]
}, ca = {
  n: [-18, -33, -31, -14, 18, 33, 31, 14],
  b: [-17, -15, 17, 15],
  r: [-16, 1, 16, -1],
  q: [-17, -16, -15, 1, 17, 16, 15, -1],
  k: [-17, -16, -15, 1, 17, 16, 15, -1]
}, uc = [
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  24,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  2,
  24,
  2,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  2,
  53,
  56,
  53,
  2,
  0,
  0,
  0,
  0,
  0,
  0,
  24,
  24,
  24,
  24,
  24,
  24,
  56,
  0,
  56,
  24,
  24,
  24,
  24,
  24,
  24,
  0,
  0,
  0,
  0,
  0,
  0,
  2,
  53,
  56,
  53,
  2,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  2,
  24,
  2,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  24,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  0,
  20,
  0,
  0,
  20,
  0,
  0,
  0,
  0,
  0,
  0,
  24,
  0,
  0,
  0,
  0,
  0,
  0,
  20
], hc = [
  17,
  0,
  0,
  0,
  0,
  0,
  0,
  16,
  0,
  0,
  0,
  0,
  0,
  0,
  15,
  0,
  0,
  17,
  0,
  0,
  0,
  0,
  0,
  16,
  0,
  0,
  0,
  0,
  0,
  15,
  0,
  0,
  0,
  0,
  17,
  0,
  0,
  0,
  0,
  16,
  0,
  0,
  0,
  0,
  15,
  0,
  0,
  0,
  0,
  0,
  0,
  17,
  0,
  0,
  0,
  16,
  0,
  0,
  0,
  15,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  17,
  0,
  0,
  16,
  0,
  0,
  15,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  17,
  0,
  16,
  0,
  15,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  17,
  16,
  15,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  0,
  -1,
  -1,
  -1,
  -1,
  -1,
  -1,
  -1,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  -15,
  -16,
  -17,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  -15,
  0,
  -16,
  0,
  -17,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  -15,
  0,
  0,
  -16,
  0,
  0,
  -17,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  -15,
  0,
  0,
  0,
  -16,
  0,
  0,
  0,
  -17,
  0,
  0,
  0,
  0,
  0,
  0,
  -15,
  0,
  0,
  0,
  0,
  -16,
  0,
  0,
  0,
  0,
  -17,
  0,
  0,
  0,
  0,
  -15,
  0,
  0,
  0,
  0,
  0,
  -16,
  0,
  0,
  0,
  0,
  0,
  -17,
  0,
  0,
  -15,
  0,
  0,
  0,
  0,
  0,
  0,
  -16,
  0,
  0,
  0,
  0,
  0,
  0,
  -17
], dc = { p: 1, n: 2, b: 4, r: 8, q: 16, k: 32 }, vc = "pnbrqkPNBRQK", fa = [Ei, Cs, Bn, Nr], pc = 7, gc = 6, mc = 1, _c = 0, gs = {
  [ze]: V.KSIDE_CASTLE,
  [Nr]: V.QSIDE_CASTLE
}, Ir = {
  w: [
    { square: H.a1, flag: V.QSIDE_CASTLE },
    { square: H.h1, flag: V.KSIDE_CASTLE }
  ],
  b: [
    { square: H.a8, flag: V.QSIDE_CASTLE },
    { square: H.h8, flag: V.KSIDE_CASTLE }
  ]
}, bc = { b: mc, w: gc }, ti = "--";
function cn(t) {
  return t >> 4;
}
function Yn(t) {
  return t & 15;
}
function go(t) {
  return "0123456789".indexOf(t) !== -1;
}
function Ve(t) {
  const e = Yn(t), r = cn(t);
  return "abcdefgh".substring(e, e + 1) + "87654321".substring(r, r + 1);
}
function $n(t) {
  return t === nt ? kt : nt;
}
function wc(t) {
  const e = t.split(/\s+/);
  if (e.length !== 6)
    return {
      ok: !1,
      error: "Invalid FEN: must contain six space-delimited fields"
    };
  const r = parseInt(e[5], 10);
  if (isNaN(r) || r <= 0)
    return {
      ok: !1,
      error: "Invalid FEN: move number must be a positive integer"
    };
  const n = parseInt(e[4], 10);
  if (isNaN(n) || n < 0)
    return {
      ok: !1,
      error: "Invalid FEN: half move counter number must be a non-negative integer"
    };
  if (!/^(-|[abcdefgh][36])$/.test(e[3]))
    return { ok: !1, error: "Invalid FEN: en-passant square is invalid" };
  if (/[^kKqQ-]/.test(e[2]))
    return { ok: !1, error: "Invalid FEN: castling availability is invalid" };
  if (!/^(w|b)$/.test(e[1]))
    return { ok: !1, error: "Invalid FEN: side-to-move is invalid" };
  const s = e[0].split("/");
  if (s.length !== 8)
    return {
      ok: !1,
      error: "Invalid FEN: piece data does not contain 8 '/'-delimited rows"
    };
  for (let l = 0; l < s.length; l++) {
    let c = 0, o = !1;
    for (let f = 0; f < s[l].length; f++)
      if (go(s[l][f])) {
        if (o)
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (consecutive number)"
          };
        c += parseInt(s[l][f], 10), o = !0;
      } else {
        if (!/^[prnbqkPRNBQK]$/.test(s[l][f]))
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (invalid piece)"
          };
        c += 1, o = !1;
      }
    if (c !== 8)
      return {
        ok: !1,
        error: "Invalid FEN: piece data is invalid (too many squares in rank)"
      };
  }
  if (e[3][1] == "3" && e[1] == "w" || e[3][1] == "6" && e[1] == "b")
    return { ok: !1, error: "Invalid FEN: illegal en-passant square" };
  const i = [
    { color: "white", regex: /K/g },
    { color: "black", regex: /k/g }
  ];
  for (const { color: l, regex: c } of i) {
    if (!c.test(e[0]))
      return { ok: !1, error: "Invalid FEN: missing ".concat(l, " king") };
    if ((e[0].match(c) || []).length > 1)
      return { ok: !1, error: "Invalid FEN: too many ".concat(l, " kings") };
  }
  return Array.from(s[0] + s[7]).some((l) => l.toUpperCase() === "P") ? {
    ok: !1,
    error: "Invalid FEN: some pawns are on the edge rows"
  } : { ok: !0 };
}
function yc(t, e) {
  const r = t.from, n = t.to, s = t.piece;
  let i = 0, l = 0, c = 0;
  for (let o = 0, f = e.length; o < f; o++) {
    const u = e[o].from, v = e[o].to, d = e[o].piece;
    s === d && r !== u && n === v && (i++, cn(r) === cn(u) && l++, Yn(r) === Yn(u) && c++);
  }
  return i > 0 ? l > 0 && c > 0 ? Ve(r) : c > 0 ? Ve(r).charAt(1) : Ve(r).charAt(0) : "";
}
function Tr(t, e, r, n, s, i = void 0, l = V.NORMAL) {
  const c = cn(n);
  if (s === $e && (c === pc || c === _c))
    for (let o = 0; o < fa.length; o++) {
      const f = fa[o];
      t.push({
        color: e,
        from: r,
        to: n,
        piece: s,
        captured: i,
        promotion: f,
        flags: l | V.PROMOTION
      });
    }
  else
    t.push({
      color: e,
      from: r,
      to: n,
      piece: s,
      captured: i,
      flags: l
    });
}
function ua(t) {
  let e = t.charAt(0);
  return e >= "a" && e <= "h" ? t.match(/[a-h]\d.*[a-h]\d/) ? void 0 : $e : (e = e.toLowerCase(), e === "o" ? ze : e);
}
function ri(t) {
  return t.replace(/=/, "").replace(/[+#]?[?!]*$/, "");
}
class Yr {
  constructor(e = Js, { skipValidation: r = !1 } = {}) {
    Y(this, "_board", new Array(128));
    Y(this, "_turn", nt);
    Y(this, "_header", {});
    Y(this, "_kings", { w: Xe, b: Xe });
    Y(this, "_epSquare", -1);
    Y(this, "_halfMoves", 0);
    Y(this, "_moveNumber", 0);
    Y(this, "_history", []);
    Y(this, "_comments", {});
    Y(this, "_castling", { w: 0, b: 0 });
    Y(this, "_hash", 0n);
    // tracks number of times a position has been seen for repetition checking
    Y(this, "_positionCount", /* @__PURE__ */ new Map());
    this.load(e, { skipValidation: r });
  }
  clear({ preserveHeaders: e = !1 } = {}) {
    this._board = new Array(128), this._kings = { w: Xe, b: Xe }, this._turn = nt, this._castling = { w: 0, b: 0 }, this._epSquare = Xe, this._halfMoves = 0, this._moveNumber = 1, this._history = [], this._comments = {}, this._header = e ? this._header : { ...fc }, this._hash = this._computeHash(), this._positionCount = /* @__PURE__ */ new Map(), this._header.SetUp = null, this._header.FEN = null;
  }
  load(e, { skipValidation: r = !1, preserveHeaders: n = !1 } = {}) {
    let s = e.split(/\s+/);
    if (s.length >= 2 && s.length < 6) {
      const c = ["-", "-", "0", "1"];
      e = s.concat(c.slice(-(6 - s.length))).join(" ");
    }
    if (s = e.split(/\s+/), !r) {
      const { ok: c, error: o } = wc(e);
      if (!c)
        throw new Error(o);
    }
    const i = s[0];
    let l = 0;
    this.clear({ preserveHeaders: n });
    for (let c = 0; c < i.length; c++) {
      const o = i.charAt(c);
      if (o === "/")
        l += 8;
      else if (go(o))
        l += parseInt(o, 10);
      else {
        const f = o < "a" ? nt : kt;
        this._put({ type: o.toLowerCase(), color: f }, Ve(l)), l++;
      }
    }
    this._turn = s[1], s[2].indexOf("K") > -1 && (this._castling.w |= V.KSIDE_CASTLE), s[2].indexOf("Q") > -1 && (this._castling.w |= V.QSIDE_CASTLE), s[2].indexOf("k") > -1 && (this._castling.b |= V.KSIDE_CASTLE), s[2].indexOf("q") > -1 && (this._castling.b |= V.QSIDE_CASTLE), this._epSquare = s[3] === "-" ? Xe : H[s[3]], this._halfMoves = parseInt(s[4], 10), this._moveNumber = parseInt(s[5], 10), this._hash = this._computeHash(), this._updateSetup(e), this._incPositionCount();
  }
  fen({ forceEnpassantSquare: e = !1 } = {}) {
    let r = 0, n = "";
    for (let l = H.a8; l <= H.h1; l++) {
      if (this._board[l]) {
        r > 0 && (n += r, r = 0);
        const { color: c, type: o } = this._board[l];
        n += c === nt ? o.toUpperCase() : o.toLowerCase();
      } else
        r++;
      l + 1 & 136 && (r > 0 && (n += r), l !== H.h1 && (n += "/"), r = 0, l += 8);
    }
    let s = "";
    this._castling[nt] & V.KSIDE_CASTLE && (s += "K"), this._castling[nt] & V.QSIDE_CASTLE && (s += "Q"), this._castling[kt] & V.KSIDE_CASTLE && (s += "k"), this._castling[kt] & V.QSIDE_CASTLE && (s += "q"), s = s || "-";
    let i = "-";
    if (this._epSquare !== Xe)
      if (e)
        i = Ve(this._epSquare);
      else {
        const l = this._epSquare + (this._turn === nt ? 16 : -16), c = [l + 1, l - 1];
        for (const o of c) {
          if (o & 136)
            continue;
          const f = this._turn;
          if (this._board[o]?.color === f && this._board[o]?.type === $e) {
            this._makeMove({
              color: f,
              from: o,
              to: this._epSquare,
              piece: $e,
              captured: $e,
              flags: V.EP_CAPTURE
            });
            const u = !this._isKingAttacked(f);
            if (this._undoMove(), u) {
              i = Ve(this._epSquare);
              break;
            }
          }
        }
      }
    return [
      n,
      this._turn,
      s,
      i,
      this._halfMoves,
      this._moveNumber
    ].join(" ");
  }
  _pieceKey(e) {
    if (!this._board[e])
      return 0n;
    const { color: r, type: n } = this._board[e], s = {
      w: 0,
      b: 1
    }[r], i = {
      p: 0,
      n: 1,
      b: 2,
      r: 3,
      q: 4,
      k: 5
    }[n];
    return ac[s][i][e];
  }
  _epKey() {
    return this._epSquare === Xe ? 0n : oc[this._epSquare & 7];
  }
  _castlingKey() {
    const e = this._castling.w >> 5 | this._castling.b >> 3;
    return lc[e];
  }
  _computeHash() {
    let e = 0n;
    for (let r = H.a8; r <= H.h1; r++) {
      if (r & 136) {
        r += 7;
        continue;
      }
      this._board[r] && (e ^= this._pieceKey(r));
    }
    return e ^= this._epKey(), e ^= this._castlingKey(), this._turn === "b" && (e ^= Xs), e;
  }
  /*
   * Called when the initial board setup is changed with put() or remove().
   * modifies the SetUp and FEN properties of the header object. If the FEN
   * is equal to the default position, the SetUp and FEN are deleted the setup
   * is only updated if history.length is zero, ie moves haven't been made.
   */
  _updateSetup(e) {
    this._history.length > 0 || (e !== Js ? (this._header.SetUp = "1", this._header.FEN = e) : (this._header.SetUp = null, this._header.FEN = null));
  }
  reset() {
    this.load(Js);
  }
  get(e) {
    return this._board[H[e]];
  }
  findPiece(e) {
    const r = [];
    for (let n = H.a8; n <= H.h1; n++) {
      if (n & 136) {
        n += 7;
        continue;
      }
      !this._board[n] || this._board[n]?.color !== e.color || this._board[n].color === e.color && this._board[n].type === e.type && r.push(Ve(n));
    }
    return r;
  }
  put({ type: e, color: r }, n) {
    return this._put({ type: e, color: r }, n) ? (this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), !0) : !1;
  }
  _set(e, r) {
    this._hash ^= this._pieceKey(e), this._board[e] = r, this._hash ^= this._pieceKey(e);
  }
  _put({ type: e, color: r }, n) {
    if (vc.indexOf(e.toLowerCase()) === -1 || !(n in H))
      return !1;
    const s = H[n];
    if (e == ze && !(this._kings[r] == Xe || this._kings[r] == s))
      return !1;
    const i = this._board[s];
    return i && i.type === ze && (this._kings[i.color] = Xe), this._set(s, { type: e, color: r }), e === ze && (this._kings[r] = s), !0;
  }
  _clear(e) {
    this._hash ^= this._pieceKey(e), delete this._board[e];
  }
  remove(e) {
    const r = this.get(e);
    return this._clear(H[e]), r && r.type === ze && (this._kings[r.color] = Xe), this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), r;
  }
  _updateCastlingRights() {
    this._hash ^= this._castlingKey();
    const e = this._board[H.e1]?.type === ze && this._board[H.e1]?.color === nt, r = this._board[H.e8]?.type === ze && this._board[H.e8]?.color === kt;
    (!e || this._board[H.a1]?.type !== Bn || this._board[H.a1]?.color !== nt) && (this._castling.w &= -65), (!e || this._board[H.h1]?.type !== Bn || this._board[H.h1]?.color !== nt) && (this._castling.w &= -33), (!r || this._board[H.a8]?.type !== Bn || this._board[H.a8]?.color !== kt) && (this._castling.b &= -65), (!r || this._board[H.h8]?.type !== Bn || this._board[H.h8]?.color !== kt) && (this._castling.b &= -33), this._hash ^= this._castlingKey();
  }
  _updateEnPassantSquare() {
    if (this._epSquare === Xe)
      return;
    const e = this._epSquare + (this._turn === nt ? -16 : 16), r = this._epSquare + (this._turn === nt ? 16 : -16), n = [r + 1, r - 1];
    if (this._board[e] !== null || this._board[this._epSquare] !== null || this._board[r]?.color !== $n(this._turn) || this._board[r]?.type !== $e) {
      this._hash ^= this._epKey(), this._epSquare = Xe;
      return;
    }
    const s = (i) => !(i & 136) && this._board[i]?.color === this._turn && this._board[i]?.type === $e;
    n.some(s) || (this._hash ^= this._epKey(), this._epSquare = Xe);
  }
  _attacked(e, r, n) {
    const s = [];
    for (let i = H.a8; i <= H.h1; i++) {
      if (i & 136) {
        i += 7;
        continue;
      }
      if (this._board[i] === void 0 || this._board[i].color !== e)
        continue;
      const l = this._board[i], c = i - r;
      if (c === 0)
        continue;
      const o = c + 119;
      if (uc[o] & dc[l.type]) {
        if (l.type === $e) {
          if (c > 0 && l.color === nt || c <= 0 && l.color === kt)
            if (n)
              s.push(Ve(i));
            else
              return !0;
          continue;
        }
        if (l.type === "n" || l.type === "k")
          if (n) {
            s.push(Ve(i));
            continue;
          } else
            return !0;
        const f = hc[o];
        let u = i + f, v = !1;
        for (; u !== r; ) {
          if (this._board[u] != null) {
            v = !0;
            break;
          }
          u += f;
        }
        if (!v)
          if (n) {
            s.push(Ve(i));
            continue;
          } else
            return !0;
      }
    }
    return n ? s : !1;
  }
  attackers(e, r) {
    return r ? this._attacked(r, H[e], !0) : this._attacked(this._turn, H[e], !0);
  }
  _isKingAttacked(e) {
    const r = this._kings[e];
    return r === -1 ? !1 : this._attacked($n(e), r);
  }
  hash() {
    return this._hash.toString(16);
  }
  isAttacked(e, r) {
    return this._attacked(r, H[e]);
  }
  isCheck() {
    return this._isKingAttacked(this._turn);
  }
  inCheck() {
    return this.isCheck();
  }
  isCheckmate() {
    return this.isCheck() && this._moves().length === 0;
  }
  isStalemate() {
    return !this.isCheck() && this._moves().length === 0;
  }
  isInsufficientMaterial() {
    const e = {
      b: 0,
      n: 0,
      r: 0,
      q: 0,
      k: 0,
      p: 0
    }, r = [];
    let n = 0, s = 0;
    for (let i = H.a8; i <= H.h1; i++) {
      if (s = (s + 1) % 2, i & 136) {
        i += 7;
        continue;
      }
      const l = this._board[i];
      l && (e[l.type] = l.type in e ? e[l.type] + 1 : 1, l.type === Cs && r.push(s), n++);
    }
    if (n === 2)
      return !0;
    if (
      // k vs. kn .... or .... k vs. kb
      n === 3 && (e[Cs] === 1 || e[Ei] === 1)
    )
      return !0;
    if (n === e[Cs] + 2) {
      let i = 0;
      const l = r.length;
      for (let c = 0; c < l; c++)
        i += r[c];
      if (i === 0 || i === l)
        return !0;
    }
    return !1;
  }
  isThreefoldRepetition() {
    return this._getPositionCount(this._hash) >= 3;
  }
  isDrawByFiftyMoves() {
    return this._halfMoves >= 100;
  }
  isDraw() {
    return this.isDrawByFiftyMoves() || this.isStalemate() || this.isInsufficientMaterial() || this.isThreefoldRepetition();
  }
  isGameOver() {
    return this.isCheckmate() || this.isDraw();
  }
  moves({ verbose: e = !1, square: r = void 0, piece: n = void 0 } = {}) {
    const s = this._moves({ square: r, piece: n });
    return e ? s.map((i) => new ps(this, i)) : s.map((i) => this._moveToSan(i, s));
  }
  _moves({ legal: e = !0, piece: r = void 0, square: n = void 0 } = {}) {
    const s = n ? n.toLowerCase() : void 0, i = r?.toLowerCase(), l = [], c = this._turn, o = $n(c);
    let f = H.a8, u = H.h1, v = !1;
    if (s)
      if (s in H)
        f = u = H[s], v = !0;
      else
        return [];
    for (let h = f; h <= u; h++) {
      if (h & 136) {
        h += 7;
        continue;
      }
      if (!this._board[h] || this._board[h].color === o)
        continue;
      const { type: _ } = this._board[h];
      let x;
      if (_ === $e) {
        if (i && i !== _)
          continue;
        x = h + ei[c][0], this._board[x] || (Tr(l, c, h, x, $e), x = h + ei[c][1], bc[c] === cn(h) && !this._board[x] && Tr(l, c, h, x, $e, void 0, V.BIG_PAWN));
        for (let y = 2; y < 4; y++)
          x = h + ei[c][y], !(x & 136) && (this._board[x]?.color === o ? Tr(l, c, h, x, $e, this._board[x].type, V.CAPTURE) : x === this._epSquare && Tr(l, c, h, x, $e, $e, V.EP_CAPTURE));
      } else {
        if (i && i !== _)
          continue;
        for (let y = 0, E = ca[_].length; y < E; y++) {
          const A = ca[_][y];
          for (x = h; x += A, !(x & 136); ) {
            if (!this._board[x])
              Tr(l, c, h, x, _);
            else {
              if (this._board[x].color === c)
                break;
              Tr(l, c, h, x, _, this._board[x].type, V.CAPTURE);
              break;
            }
            if (_ === Ei || _ === ze)
              break;
          }
        }
      }
    }
    if ((i === void 0 || i === ze) && (!v || u === this._kings[c])) {
      if (this._castling[c] & V.KSIDE_CASTLE) {
        const h = this._kings[c], _ = h + 2;
        !this._board[h + 1] && !this._board[_] && !this._attacked(o, this._kings[c]) && !this._attacked(o, h + 1) && !this._attacked(o, _) && Tr(l, c, this._kings[c], _, ze, void 0, V.KSIDE_CASTLE);
      }
      if (this._castling[c] & V.QSIDE_CASTLE) {
        const h = this._kings[c], _ = h - 2;
        !this._board[h - 1] && !this._board[h - 2] && !this._board[h - 3] && !this._attacked(o, this._kings[c]) && !this._attacked(o, h - 1) && !this._attacked(o, _) && Tr(l, c, this._kings[c], _, ze, void 0, V.QSIDE_CASTLE);
      }
    }
    if (!e || this._kings[c] === -1)
      return l;
    const d = [];
    for (let h = 0, _ = l.length; h < _; h++)
      this._makeMove(l[h]), this._isKingAttacked(c) || d.push(l[h]), this._undoMove();
    return d;
  }
  move(e, { strict: r = !1 } = {}) {
    let n = null;
    if (typeof e == "string")
      n = this._moveFromSan(e, r);
    else if (e === null)
      n = this._moveFromSan(ti, r);
    else if (typeof e == "object") {
      const i = this._moves();
      for (let l = 0, c = i.length; l < c; l++)
        if (e.from === Ve(i[l].from) && e.to === Ve(i[l].to) && (!("promotion" in i[l]) || e.promotion === i[l].promotion)) {
          n = i[l];
          break;
        }
    }
    if (!n)
      throw typeof e == "string" ? new Error("Invalid move: ".concat(e)) : new Error("Invalid move: ".concat(JSON.stringify(e)));
    if (this.isCheck() && n.flags & V.NULL_MOVE)
      throw new Error("Null move not allowed when in check");
    const s = new ps(this, n);
    return this._makeMove(n), this._incPositionCount(), s;
  }
  _push(e) {
    this._history.push({
      move: e,
      kings: { b: this._kings.b, w: this._kings.w },
      turn: this._turn,
      castling: { b: this._castling.b, w: this._castling.w },
      epSquare: this._epSquare,
      halfMoves: this._halfMoves,
      moveNumber: this._moveNumber
    });
  }
  _movePiece(e, r) {
    this._hash ^= this._pieceKey(e), this._board[r] = this._board[e], delete this._board[e], this._hash ^= this._pieceKey(r);
  }
  _makeMove(e) {
    const r = this._turn, n = $n(r);
    if (this._push(e), e.flags & V.NULL_MOVE) {
      r === kt && this._moveNumber++, this._halfMoves++, this._turn = n, this._epSquare = Xe;
      return;
    }
    if (this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), e.captured && (this._hash ^= this._pieceKey(e.to)), this._movePiece(e.from, e.to), e.flags & V.EP_CAPTURE && (this._turn === kt ? this._clear(e.to - 16) : this._clear(e.to + 16)), e.promotion && (this._clear(e.to), this._set(e.to, { type: e.promotion, color: r })), this._board[e.to].type === ze) {
      if (this._kings[r] = e.to, e.flags & V.KSIDE_CASTLE) {
        const s = e.to - 1, i = e.to + 1;
        this._movePiece(i, s);
      } else if (e.flags & V.QSIDE_CASTLE) {
        const s = e.to + 1, i = e.to - 2;
        this._movePiece(i, s);
      }
      this._castling[r] = 0;
    }
    if (this._castling[r]) {
      for (let s = 0, i = Ir[r].length; s < i; s++)
        if (e.from === Ir[r][s].square && this._castling[r] & Ir[r][s].flag) {
          this._castling[r] ^= Ir[r][s].flag;
          break;
        }
    }
    if (this._castling[n]) {
      for (let s = 0, i = Ir[n].length; s < i; s++)
        if (e.to === Ir[n][s].square && this._castling[n] & Ir[n][s].flag) {
          this._castling[n] ^= Ir[n][s].flag;
          break;
        }
    }
    if (this._hash ^= this._castlingKey(), e.flags & V.BIG_PAWN) {
      let s;
      r === kt ? s = e.to - 16 : s = e.to + 16, !(e.to - 1 & 136) && this._board[e.to - 1]?.type === $e && this._board[e.to - 1]?.color === n || !(e.to + 1 & 136) && this._board[e.to + 1]?.type === $e && this._board[e.to + 1]?.color === n ? (this._epSquare = s, this._hash ^= this._epKey()) : this._epSquare = Xe;
    } else
      this._epSquare = Xe;
    e.piece === $e ? this._halfMoves = 0 : e.flags & (V.CAPTURE | V.EP_CAPTURE) ? this._halfMoves = 0 : this._halfMoves++, r === kt && this._moveNumber++, this._turn = n, this._hash ^= Xs;
  }
  undo() {
    const e = this._hash, r = this._undoMove();
    if (r) {
      const n = new ps(this, r);
      return this._decPositionCount(e), n;
    }
    return null;
  }
  _undoMove() {
    const e = this._history.pop();
    if (e === void 0)
      return null;
    this._hash ^= this._epKey(), this._hash ^= this._castlingKey();
    const r = e.move;
    this._kings = e.kings, this._turn = e.turn, this._castling = e.castling, this._epSquare = e.epSquare, this._halfMoves = e.halfMoves, this._moveNumber = e.moveNumber, this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), this._hash ^= Xs;
    const n = this._turn, s = $n(n);
    if (r.flags & V.NULL_MOVE)
      return r;
    if (this._movePiece(r.to, r.from), r.piece && (this._clear(r.from), this._set(r.from, { type: r.piece, color: n })), r.captured)
      if (r.flags & V.EP_CAPTURE) {
        let i;
        n === kt ? i = r.to - 16 : i = r.to + 16, this._set(i, { type: $e, color: s });
      } else
        this._set(r.to, { type: r.captured, color: s });
    if (r.flags & (V.KSIDE_CASTLE | V.QSIDE_CASTLE)) {
      let i, l;
      r.flags & V.KSIDE_CASTLE ? (i = r.to + 1, l = r.to - 1) : (i = r.to - 2, l = r.to + 1), this._movePiece(l, i);
    }
    return r;
  }
  pgn({ newline: e = "\n", maxWidth: r = 0 } = {}) {
    const n = [];
    let s = !1;
    for (const d in this._header)
      this._header[d] && n.push("[".concat(d, ' "').concat(this._header[d], '"]') + e), s = !0;
    s && this._history.length && n.push(e);
    const i = (d) => {
      const h = this._comments[this.fen()];
      if (typeof h < "u") {
        const _ = d.length > 0 ? " " : "";
        d = "".concat(d).concat(_, "{").concat(h, "}");
      }
      return d;
    }, l = [];
    for (; this._history.length > 0; )
      l.push(this._undoMove());
    const c = [];
    let o = "";
    for (l.length === 0 && c.push(i("")); l.length > 0; ) {
      o = i(o);
      const d = l.pop();
      if (!d)
        break;
      if (!this._history.length && d.color === "b") {
        const h = "".concat(this._moveNumber, ". ...");
        o = o ? "".concat(o, " ").concat(h) : h;
      } else d.color === "w" && (o.length && c.push(o), o = this._moveNumber + ".");
      o = o + " " + this._moveToSan(d, this._moves({ legal: !0 })), this._makeMove(d);
    }
    if (o.length && c.push(i(o)), c.push(this._header.Result || "*"), r === 0)
      return n.join("") + c.join(" ");
    const f = function() {
      return n.length > 0 && n[n.length - 1] === " " ? (n.pop(), !0) : !1;
    }, u = function(d, h) {
      for (const _ of h.split(" "))
        if (_) {
          if (d + _.length > r) {
            for (; f(); )
              d--;
            n.push(e), d = 0;
          }
          n.push(_), d += _.length, n.push(" "), d++;
        }
      return f() && d--, d;
    };
    let v = 0;
    for (let d = 0; d < c.length; d++) {
      if (v + c[d].length > r && c[d].includes("{")) {
        v = u(v, c[d]);
        continue;
      }
      v + c[d].length > r && d !== 0 ? (n[n.length - 1] === " " && n.pop(), n.push(e), v = 0) : d !== 0 && (n.push(" "), v++), n.push(c[d]), v += c[d].length;
    }
    return n.join("");
  }
  /**
   * @deprecated Use `setHeader` and `getHeaders` instead. This method will return null header tags (which is not what you want)
   */
  header(...e) {
    for (let r = 0; r < e.length; r += 2)
      typeof e[r] == "string" && typeof e[r + 1] == "string" && (this._header[e[r]] = e[r + 1]);
    return this._header;
  }
  // TODO: value validation per spec
  setHeader(e, r) {
    return this._header[e] = r ?? Si[e] ?? null, this.getHeaders();
  }
  removeHeader(e) {
    return e in this._header ? (this._header[e] = Si[e] || null, !0) : !1;
  }
  // return only non-null headers (omit placemarker nulls)
  getHeaders() {
    const e = {};
    for (const [r, n] of Object.entries(this._header))
      n !== null && (e[r] = n);
    return e;
  }
  loadPgn(e, { strict: r = !1, newlineChar: n = "\r?\n" } = {}) {
    n !== "\r?\n" && (e = e.replace(new RegExp(n, "g"), "\n"));
    const s = sc(e);
    this.reset();
    const i = s.headers;
    let l = "";
    for (const f in i)
      f.toLowerCase() === "fen" && (l = i[f]), this.header(f, i[f]);
    if (!r)
      l && this.load(l, { preserveHeaders: !0 });
    else if (i.SetUp === "1") {
      if (!("FEN" in i))
        throw new Error("Invalid PGN: FEN tag must be supplied with SetUp tag");
      this.load(i.FEN, { preserveHeaders: !0 });
    }
    let c = s.root;
    for (; c; ) {
      if (c.move) {
        const f = this._moveFromSan(c.move, r);
        if (f == null)
          throw new Error("Invalid move in PGN: ".concat(c.move));
        this._makeMove(f), this._incPositionCount();
      }
      c.comment !== void 0 && (this._comments[this.fen()] = c.comment), c = c.variations[0];
    }
    const o = s.result;
    o && Object.keys(this._header).length && this._header.Result !== o && this.setHeader("Result", o);
  }
  /*
   * Convert a move from 0x88 coordinates to Standard Algebraic Notation
   * (SAN)
   *
   * @param {boolean} strict Use the strict SAN parser. It will throw errors
   * on overly disambiguated moves (see below):
   *
   * r1bqkbnr/ppp2ppp/2n5/1B1pP3/4P3/8/PPPP2PP/RNBQK1NR b KQkq - 2 4
   * 4. ... Nge7 is overly disambiguated because the knight on c6 is pinned
   * 4. ... Ne7 is technically the valid SAN
   */
  _moveToSan(e, r) {
    let n = "";
    if (e.flags & V.KSIDE_CASTLE)
      n = "O-O";
    else if (e.flags & V.QSIDE_CASTLE)
      n = "O-O-O";
    else {
      if (e.flags & V.NULL_MOVE)
        return ti;
      if (e.piece !== $e) {
        const s = yc(e, r);
        n += e.piece.toUpperCase() + s;
      }
      e.flags & (V.CAPTURE | V.EP_CAPTURE) && (e.piece === $e && (n += Ve(e.from)[0]), n += "x"), n += Ve(e.to), e.promotion && (n += "=" + e.promotion.toUpperCase());
    }
    return this._makeMove(e), this.isCheck() && (this.isCheckmate() ? n += "#" : n += "+"), this._undoMove(), n;
  }
  // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
  _moveFromSan(e, r = !1) {
    let n = ri(e);
    if (r || (n === "0-0" ? n = "O-O" : n === "0-0-0" && (n = "O-O-O")), n == ti)
      return {
        color: this._turn,
        from: 0,
        to: 0,
        piece: "k",
        flags: V.NULL_MOVE
      };
    let s = ua(n), i = this._moves({ legal: !0, piece: s });
    for (let d = 0, h = i.length; d < h; d++)
      if (n === ri(this._moveToSan(i[d], i)))
        return i[d];
    if (r)
      return null;
    let l, c, o, f, u, v = !1;
    if (c = n.match(/([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/), c ? (l = c[1], o = c[2], f = c[3], u = c[4], o.length == 1 && (v = !0)) : (c = n.match(/([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/), c && (l = c[1], o = c[2], f = c[3], u = c[4], o.length == 1 && (v = !0))), s = ua(n), i = this._moves({
      legal: !0,
      piece: l || s
    }), !f)
      return null;
    for (let d = 0, h = i.length; d < h; d++)
      if (o) {
        if ((!l || l.toLowerCase() == i[d].piece) && H[o] == i[d].from && H[f] == i[d].to && (!u || u.toLowerCase() == i[d].promotion))
          return i[d];
        if (v) {
          const _ = Ve(i[d].from);
          if ((!l || l.toLowerCase() == i[d].piece) && H[f] == i[d].to && (o == _[0] || o == _[1]) && (!u || u.toLowerCase() == i[d].promotion))
            return i[d];
        }
      } else if (n === ri(this._moveToSan(i[d], i)).replace("x", ""))
        return i[d];
    return null;
  }
  ascii() {
    let e = "   +------------------------+\n";
    for (let r = H.a8; r <= H.h1; r++) {
      if (Yn(r) === 0 && (e += " " + "87654321"[cn(r)] + " |"), this._board[r]) {
        const n = this._board[r].type, i = this._board[r].color === nt ? n.toUpperCase() : n.toLowerCase();
        e += " " + i + " ";
      } else
        e += " . ";
      r + 1 & 136 && (e += "|\n", r += 8);
    }
    return e += "   +------------------------+\n", e += "     a  b  c  d  e  f  g  h", e;
  }
  perft(e) {
    const r = this._moves({ legal: !1 });
    let n = 0;
    const s = this._turn;
    for (let i = 0, l = r.length; i < l; i++)
      this._makeMove(r[i]), this._isKingAttacked(s) || (e - 1 > 0 ? n += this.perft(e - 1) : n++), this._undoMove();
    return n;
  }
  setTurn(e) {
    return this._turn == e ? !1 : (this.move("--"), !0);
  }
  turn() {
    return this._turn;
  }
  board() {
    const e = [];
    let r = [];
    for (let n = H.a8; n <= H.h1; n++)
      this._board[n] == null ? r.push(null) : r.push({
        square: Ve(n),
        type: this._board[n].type,
        color: this._board[n].color
      }), n + 1 & 136 && (e.push(r), r = [], n += 8);
    return e;
  }
  squareColor(e) {
    if (e in H) {
      const r = H[e];
      return (cn(r) + Yn(r)) % 2 === 0 ? "light" : "dark";
    }
    return null;
  }
  history({ verbose: e = !1 } = {}) {
    const r = [], n = [];
    for (; this._history.length > 0; )
      r.push(this._undoMove());
    for (; ; ) {
      const s = r.pop();
      if (!s)
        break;
      e ? n.push(new ps(this, s)) : n.push(this._moveToSan(s, this._moves())), this._makeMove(s);
    }
    return n;
  }
  /*
   * Keeps track of position occurrence counts for the purpose of repetition
   * checking. Old positions are removed from the map if their counts are reduced to 0.
   */
  _getPositionCount(e) {
    return this._positionCount.get(e) ?? 0;
  }
  _incPositionCount() {
    this._positionCount.set(this._hash, (this._positionCount.get(this._hash) ?? 0) + 1);
  }
  _decPositionCount(e) {
    const r = this._positionCount.get(e) ?? 0;
    r === 1 ? this._positionCount.delete(e) : this._positionCount.set(e, r - 1);
  }
  _pruneComments() {
    const e = [], r = {}, n = (s) => {
      s in this._comments && (r[s] = this._comments[s]);
    };
    for (; this._history.length > 0; )
      e.push(this._undoMove());
    for (n(this.fen()); ; ) {
      const s = e.pop();
      if (!s)
        break;
      this._makeMove(s), n(this.fen());
    }
    this._comments = r;
  }
  getComment() {
    return this._comments[this.fen()];
  }
  setComment(e) {
    this._comments[this.fen()] = e.replace("{", "[").replace("}", "]");
  }
  /**
   * @deprecated Renamed to `removeComment` for consistency
   */
  deleteComment() {
    return this.removeComment();
  }
  removeComment() {
    const e = this._comments[this.fen()];
    return delete this._comments[this.fen()], e;
  }
  getComments() {
    return this._pruneComments(), Object.keys(this._comments).map((e) => ({ fen: e, comment: this._comments[e] }));
  }
  /**
   * @deprecated Renamed to `removeComments` for consistency
   */
  deleteComments() {
    return this.removeComments();
  }
  removeComments() {
    return this._pruneComments(), Object.keys(this._comments).map((e) => {
      const r = this._comments[e];
      return delete this._comments[e], { fen: e, comment: r };
    });
  }
  setCastlingRights(e, r) {
    for (const s of [ze, Nr])
      r[s] !== void 0 && (r[s] ? this._castling[e] |= gs[s] : this._castling[e] &= ~gs[s]);
    this._updateCastlingRights();
    const n = this.getCastlingRights(e);
    return (r[ze] === void 0 || r[ze] === n[ze]) && (r[Nr] === void 0 || r[Nr] === n[Nr]);
  }
  getCastlingRights(e) {
    return {
      [ze]: (this._castling[e] & gs[ze]) !== 0,
      [Nr]: (this._castling[e] & gs[Nr]) !== 0
    };
  }
  moveNumber() {
    return this._moveNumber;
  }
}
var xc = /* @__PURE__ */ Yt('<path class="white-advantage svelte-royrbp"></path><path class="black-advantage svelte-royrbp"></path><path class="trace svelte-royrbp"></path>', 1), kc = /* @__PURE__ */ Yt("<ellipse><title> </title></ellipse>"), Ec = /* @__PURE__ */ Yt('<ellipse class="head svelte-royrbp"></ellipse>'), Sc = /* @__PURE__ */ fe('<button class="graph-point svelte-royrbp" tabindex="-1"></button>'), Ac = /* @__PURE__ */ Yt('<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" class="svelte-royrbp"><defs><clipPath><rect width="1000" height="50"></rect></clipPath><clipPath><rect y="50" width="1000" height="50"></rect></clipPath></defs><line x1="0" x2="1000" y1="50" y2="50" class="zero svelte-royrbp"></line><!><!><line class="cursor svelte-royrbp" y1="0" y2="100"></line><!></svg><!>', 1), Cc = /* @__PURE__ */ fe('<span class="no-evals svelte-royrbp">No game evaluations</span>'), Mc = /* @__PURE__ */ fe('<div><label for="seek" class="svelte-royrbp"><span>Evaluation</span><span class="score-label svelte-royrbp" aria-label="Game evaluation"><span>Game</span><strong class="svelte-royrbp"> </strong></span></label> <div><!> <input id="seek" type="range" min="0" class="svelte-royrbp"/></div> <output class="svelte-royrbp"> </output></div>');
const Ic = {
  hash: "svelte-royrbp",
  code: '.timeline.svelte-royrbp{display:flex;align-items:center;gap:12px;height:100%;min-height:20px;border-top:1px solid var(--border);color:var(--text-muted);font:10px ui-monospace,monospace;}label.svelte-royrbp,output.svelte-royrbp{white-space:nowrap}label.svelte-royrbp{display:grid;gap:2px;min-width:78px}.score-label.svelte-royrbp{display:flex;gap:8px;align-items:baseline}.score-label.svelte-royrbp strong:where(.svelte-royrbp){color:var(--text-primary);font-size:12px;font-variant-numeric:tabular-nums}.track.svelte-royrbp{flex:1;min-width:0;height:100%;position:relative}input.svelte-royrbp{width:100%;height:100%;margin:0;accent-color:var(--signal,var(--accent));cursor:ew-resize;touch-action:none}.graph-point.svelte-royrbp{position:absolute;z-index:2;left:clamp(4px,var(--x),calc(100% - 4px));top:clamp(4px,var(--y),calc(100% - 4px));transform:translate(-50%,-50%);width:6px;height:6px;min-width:0;min-height:0;border:0;border-radius:50%;padding:0;background:var(--accent);cursor:pointer}.graph-point.svelte-royrbp:after{content:"";position:absolute;inset:-3px}.graph-point.svelte-royrbp:focus-visible{outline:2px solid var(--accent);outline-offset:3px}.graph.svelte-royrbp{color:var(--accent);background:linear-gradient(180deg,var(--surface-2),transparent);overflow:hidden}svg.svelte-royrbp{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.track.svelte-royrbp input:where(.svelte-royrbp){position:absolute;inset:0;opacity:0}.track.svelte-royrbp:focus-within{outline:2px solid var(--accent);outline-offset:-2px}.empty.svelte-royrbp{display:flex;align-items:center;justify-content:center}.no-evals.svelte-royrbp{font-size:10px;text-align:center}.white-advantage.svelte-royrbp{fill:var(--accent);opacity:.28}.black-advantage.svelte-royrbp{fill:var(--text-primary);opacity:.48}.zero.svelte-royrbp{stroke:var(--border);stroke-dasharray:3 5;vector-effect:non-scaling-stroke}.trace.svelte-royrbp{stroke:currentColor;stroke-width:2;fill:none;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}.point.svelte-royrbp{fill:currentColor;opacity:0}.point.swing.svelte-royrbp,.point.isolated.svelte-royrbp{opacity:1}.swing.svelte-royrbp{fill:var(--signal,var(--accent));stroke:var(--surface-1);stroke-width:1;vector-effect:non-scaling-stroke}.cursor.svelte-royrbp{stroke:var(--text-primary);stroke-width:1;vector-effect:non-scaling-stroke}.head.svelte-royrbp{fill:var(--surface-1);stroke:currentColor;stroke-width:2;vector-effect:non-scaling-stroke}\n  @media(max-height:400px){label.svelte-royrbp{display:flex;align-items:baseline;gap:4px;font-size:8px}.score-label.svelte-royrbp{gap:4px}.score-label.svelte-royrbp strong:where(.svelte-royrbp){font-size:10px}.timeline.svelte-royrbp{gap:6px}}'
};
function Tc(t, e) {
  const r = Fl();
  Rn(e, !0), Ln(t, Ic);
  let n = We(e, "points", 3, !1), s = We(e, "showEmptyScore", 3, !0), i = /* @__PURE__ */ M(() => e.scores.some(Boolean));
  function l(C) {
    if (C.mate !== null) return (C.mateWinner ? C.mateWinner === "b" : C.mate < 0) ? 100 : 0;
    const te = C.cp;
    return 50 - Math.tanh(te / 200) * 42;
  }
  let c = /* @__PURE__ */ pe(1e3), o = /* @__PURE__ */ pe(48), f = /* @__PURE__ */ M(() => {
    const C = [];
    let te = [];
    const we = () => {
      if (!te.length) return;
      let Pe = "M".concat(te[0].x, ",").concat(te[0].y);
      for (let Ie = 1; Ie < te.length; Ie++) {
        const Te = te[Ie - 1], he = te[Ie], Je = (Te.x + he.x) / 2;
        Pe += " C".concat(Je, ",").concat(Te.y, " ").concat(Je, ",").concat(he.y, " ").concat(he.x, ",").concat(he.y);
      }
      C.push({
        trace: Pe,
        area: Pe + " L".concat(te.at(-1).x, ",50 L").concat(te[0].x, ",50 Z")
      }), te = [];
    };
    return e.scores.forEach((Pe, Ie) => {
      Pe ? te.push({ x: Ie / Math.max(1, e.total) * 1e3, y: l(Pe) }) : we();
    }), we(), C;
  });
  function u(C) {
    return C.mate !== null ? "".concat((C.mateWinner ? C.mateWinner === "b" : C.mate < 0) ? "-" : "", "M").concat(Math.abs(C.mate)) : "".concat(C.cp >= 0 ? "+" : "").concat((C.cp / 100).toFixed(2));
  }
  function v(C) {
    const te = e.scores[C - 1], we = e.scores[C];
    return !!te && !!we && Math.abs(l(te) - l(we)) >= 15;
  }
  var d = Mc();
  let h;
  var _ = K(d), x = W(K(_)), y = W(K(x)), E = K(y), A = W(_, 2);
  let j;
  var z = K(A);
  {
    var I = (C) => {
      var te = Ac(), we = yr(te), Pe = K(we), Ie = K(Pe), Te = W(Ie), he = W(Pe, 2);
      xr(he, 17, () => a(f), Hn, (de, ke) => {
        var Ee = xc(), et = yr(Ee), Fe = W(et), lt = W(Fe);
        ce(() => {
          F(et, "d", a(ke).area), F(et, "clip-path", "url(#".concat(r, "-white)")), F(Fe, "d", a(ke).area), F(Fe, "clip-path", "url(#".concat(r, "-black)")), F(lt, "d", a(ke).trace);
        }), Q(de, Ee);
      });
      var Je = W(he);
      xr(Je, 17, () => e.scores, Hn, (de, ke, Ee) => {
        var et = Wn(), Fe = yr(et);
        {
          var lt = (je) => {
            var Be = kc();
            let Ye;
            var Kt = K(Be), yt = K(Kt);
            ce(
              (T, O, R, $, X, ee) => {
                Ye = Vt(Be, 0, "point svelte-royrbp", null, Ye, T), F(Be, "cx", O), F(Be, "cy", R), F(Be, "rx", $), F(Be, "ry", X), Me(yt, "Move ".concat(Ee).concat(ee ?? ""));
              },
              [
                () => ({
                  swing: v(Ee),
                  isolated: !e.scores[Ee - 1] && !e.scores[Ee + 1]
                }),
                () => Ee / Math.max(1, e.total) * 1e3,
                () => l(a(ke)),
                () => (v(Ee) ? 3 : 2) * 1e3 / Math.max(1, a(c)),
                () => (v(Ee) ? 3 : 2) * 100 / Math.max(1, a(o)),
                () => v(Ee) ? " · large swing" : ""
              ]
            ), Q(je, Be);
          };
          ye(Fe, (je) => {
            a(ke) && je(lt);
          });
        }
        Q(de, et);
      });
      var Le = W(Je), gt = W(Le);
      {
        var Oe = (de) => {
          var ke = Ec();
          ce(
            (Ee, et, Fe, lt) => {
              F(ke, "cx", Ee), F(ke, "cy", et), F(ke, "rx", Fe), F(ke, "ry", lt);
            },
            [
              () => e.ply / Math.max(1, e.total) * 1e3,
              () => l(e.scores[e.ply]),
              () => 4e3 / Math.max(1, a(c)),
              () => 400 / Math.max(1, a(o))
            ]
          ), Q(de, ke);
        };
        ye(gt, (de) => {
          e.scores[e.ply] && de(Oe);
        });
      }
      var Qe = W(we);
      {
        var xe = (de) => {
          var ke = Wn(), Ee = yr(ke);
          xr(Ee, 17, () => e.scores, Hn, (et, Fe, lt) => {
            var je = Wn(), Be = yr(je);
            {
              var Ye = (Kt) => {
                var yt = Sc();
                let T;
                ce(
                  (O, R) => {
                    F(yt, "aria-label", O), T = ln(yt, "", T, R);
                  },
                  [
                    () => "Move ".concat(lt, ": ").concat(u(a(Fe))),
                    () => ({
                      "--x": "".concat(lt / Math.max(1, e.total) * 100, "%"),
                      "--y": "".concat(l(a(Fe)), "%")
                    })
                  ]
                ), it("click", yt, () => e.onSeek(lt)), Q(Kt, yt);
              };
              ye(Be, (Kt) => {
                a(Fe) && Kt(Ye);
              });
            }
            Q(et, je);
          }), Q(de, ke);
        };
        ye(Qe, (de) => {
          n() && de(xe);
        });
      }
      ce(
        (de, ke) => {
          F(Ie, "id", "".concat(r, "-white")), F(Te, "id", "".concat(r, "-black")), F(Le, "x1", de), F(Le, "x2", ke);
        },
        [
          () => e.ply / Math.max(1, e.total) * 1e3,
          () => e.ply / Math.max(1, e.total) * 1e3
        ]
      ), Q(C, te);
    }, D = (C) => {
      var te = Cc();
      Q(C, te);
    };
    ye(z, (C) => {
      a(i) ? C(I) : C(D, -1);
    });
  }
  var J = W(z, 2), ue = W(A, 2), le = K(ue);
  ce(
    (C) => {
      h = Vt(d, 1, "timeline svelte-royrbp", null, h, { scored: a(i) }), F(y, "data-eval", e.scores[e.ply] || s() ? !0 : void 0), Me(E, C), j = Vt(A, 1, "track svelte-royrbp", null, j, { graph: a(i), empty: !a(i) }), F(J, "max", e.total), Ql(J, e.ply), F(J, "aria-label", a(i) ? "Scrub evaluation" : "Seek position"), F(J, "aria-valuetext", "Move ".concat(e.ply, " of ").concat(e.total)), Me(le, "".concat(e.ply ?? "", " / ").concat(e.total ?? ""));
    },
    [
      () => e.scores[e.ply] ? u(e.scores[e.ply]) : "—"
    ]
  ), it("input", J, (C) => e.onSeek(Number(C.currentTarget.value))), aa(A, "clientWidth", (C) => L(c, C)), aa(A, "clientHeight", (C) => L(o, C)), Q(t, d), qn();
}
$s(["click", "input"]);
var Nc = /* @__PURE__ */ Yt('<svg viewBox="0 0 48 48" aria-hidden="true"><path></path></svg>');
const Pc = {
  hash: "svelte-2ggap9",
  code: "svg.svelte-2ggap9 {width:100%;height:100%;overflow:visible;fill:#283038;stroke:#e4e0d5;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 1px #0004);}svg.white.svelte-2ggap9 {fill:#faf6eb;stroke:#323b40;}"
};
function ni(t, e) {
  Rn(e, !0), Ln(t, Pc);
  const r = {
    p: "M18 17a6 6 0 1 1 12 0c0 3-2 5-4 6l2 8 5 5v4H15v-4l5-5 2-8c-2-1-4-3-4-6Z",
    r: "M13 9h6v6h3V9h4v6h3V9h6v12l-5 4v9l4 3v4H14v-4l4-3v-9l-5-4Z M18 21h12 M18 34h12",
    n: "M14 39h23l-2-7-1-13-7-8-8-3 1 6-8 10 2 6 9-4-1 5-6 4Z M20 19h2 M25 13l-1 8 M17 36h16",
    b: "M24 6c-4 5-10 9-10 15 0 5 4 8 8 9l-3 5-6 3v3h22v-3l-6-3-3-5c4-1 8-4 8-9 0-6-6-10-10-15Z M27 14l-6 10 M19 35h10",
    q: "M12 16l4 17h16l4-17-8 9-4-13-4 13Z M16 33l-3 7h22l-3-7Z M9 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M21 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M33 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
    k: "M24 5v11 M20 9h8 M24 20c-9-11-19 0-10 10l4 4h12l4-4c9-10-1-21-10-10Z M18 34l-4 7h20l-4-7 M24 20v12"
  };
  var n = Nc();
  let s;
  var i = K(n);
  ce(
    (l, c) => {
      s = Vt(n, 0, "svelte-2ggap9", null, s, l), F(i, "d", c);
    },
    [
      () => ({ white: e.piece === e.piece.toUpperCase() }),
      () => r[e.piece.toLowerCase()]
    ]
  ), Q(t, n), qn();
}
const Oc = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
function ha(t) {
  const e = t.trim().split(/\s+/);
  if (e.length < 1) throw new Error("empty FEN");
  const r = e[0].split("/");
  if (r.length !== 8) throw new Error("FEN must have 8 ranks, got ".concat(r.length));
  const n = [];
  for (const s of r) {
    const i = [];
    for (const l of s)
      if (l >= "1" && l <= "8") {
        const c = l.charCodeAt(0) - 48;
        for (let o = 0; o < c; o++) i.push(null);
      } else if ("PNBRQKpnbrqk".includes(l))
        i.push(l);
      else
        throw new Error("invalid FEN piece char: ".concat(l));
    if (i.length !== 8) throw new Error("rank must have 8 files, got ".concat(i.length));
    n.push(i);
  }
  return {
    board: n,
    turn: e[1] === "b" ? "b" : "w",
    castling: e[2] ?? "-",
    enPassant: e[3] ?? "-",
    halfMove: e[4] ? parseInt(e[4], 10) : 0,
    fullMove: e[5] ? parseInt(e[5], 10) : 1
  };
}
function si(t, e) {
  return String.fromCharCode(97 + t) + (8 - e).toString();
}
var Rc = /* @__PURE__ */ fe('<div class="board-error svelte-1tu9djm"> </div>'), qc = /* @__PURE__ */ fe('<span role="img"><!></span>'), Lc = /* @__PURE__ */ fe('<span class="rank-label svelte-1tu9djm" aria-hidden="true"> </span>'), Fc = /* @__PURE__ */ fe('<span class="file-label svelte-1tu9djm" aria-hidden="true"> </span>'), jc = /* @__PURE__ */ fe('<button type="button"><!> <!> <!></button>'), Dc = /* @__PURE__ */ fe('<span class="capture piece svelte-1tu9djm" aria-hidden="true"><!></span>'), $c = /* @__PURE__ */ fe('<span class="ghost piece svelte-1tu9djm" aria-hidden="true"><!></span>'), Kc = /* @__PURE__ */ Yt('<g class="svelte-1tu9djm"><line stroke="currentColor" stroke-linecap="round" class="svelte-1tu9djm"></line><polygon fill="currentColor" class="svelte-1tu9djm"></polygon></g>'), Bc = /* @__PURE__ */ Yt('<svg class="arrows svelte-1tu9djm" aria-hidden="true"></svg>'), Uc = /* @__PURE__ */ Yt('<circle fill="none" stroke="rgba(245,158,11,.82)" class="svelte-1tu9djm"></circle>'), zc = /* @__PURE__ */ Yt('<svg class="arrows svelte-1tu9djm" aria-hidden="true"></svg>'), Wc = /* @__PURE__ */ fe('<div><div class="grid svelte-1tu9djm" role="group" aria-label="Chess board"><!> <!> <!> <!> <!></div></div>');
const Hc = {
  hash: "svelte-1tu9djm",
  code: ".board.svelte-1tu9djm {--light: var(--board-light, #e6dfcf);--dark: var(--board-dark, #77908a);--highlight: var(--board-highlight, rgba(255, 230, 100, 0.5));--piece-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);display:inline-block;}.grid.svelte-1tu9djm {position:relative;display:grid;width:calc(var(--size) * 8);grid-template-columns:repeat(8, var(--size));grid-template-rows:repeat(8, var(--size));border:1px solid var(--border-strong);border-radius:var(--radius-sm);overflow:hidden;}.arrows.svelte-1tu9djm {position:absolute;top:0;left:0;pointer-events:none;opacity:0.85;filter:drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));}.square.svelte-1tu9djm {position:relative;border:0;border-radius:0;padding:0;background:var(--sq-bg);cursor:default;width:var(--size);height:var(--size);display:flex;align-items:center;justify-content:center;}.square.svelte-1tu9djm:disabled {opacity:1;cursor:default;}.square.light.svelte-1tu9djm {--sq-bg: var(--light);}.square.dark.svelte-1tu9djm {--sq-bg: var(--dark);}.square.highlight.svelte-1tu9djm::before {content:'';position:absolute;inset:0;background:var(--highlight);pointer-events:none;}.square.check.svelte-1tu9djm::after {content:'';position:absolute;inset:0;background:radial-gradient(\n      circle at center,\n      rgba(220, 38, 38, 0.85) 0%,\n      rgba(220, 38, 38, 0.5) 35%,\n      rgba(220, 38, 38, 0) 70%\n    );pointer-events:none;}.square.selected.svelte-1tu9djm::after {content:'';position:absolute;inset:3px;border:3px solid color-mix(in srgb, var(--accent) 80%, white);border-radius:4px;pointer-events:none;}.square.legal-target.svelte-1tu9djm::after {content:'';position:absolute;width:24%;height:24%;border-radius:50%;background:rgba(18, 24, 32, 0.32);pointer-events:none;}.square.legal-target.svelte-1tu9djm:has(.piece:where(.svelte-1tu9djm))::after {width:78%;height:78%;background:transparent;border:4px solid rgba(18, 24, 32, 0.32);}.piece.svelte-1tu9djm {width:calc(var(--size) * 0.90);height:calc(var(--size) * 0.90);line-height:1;user-select:none;-webkit-user-select:none;text-shadow:var(--piece-shadow);color:#1a1a1a;pointer-events:none;}.capture.svelte-1tu9djm,.ghost.svelte-1tu9djm {position:absolute;pointer-events:none;z-index:4;}.ghost.svelte-1tu9djm {top:0;left:0;width:var(--size);height:var(--size);opacity:0;filter:drop-shadow(0 0 6px var(--accent));}.square.check.svelte-1tu9djm::after { animation:svelte-1tu9djm-check-pulse 360ms ease-out;}\n  @keyframes svelte-1tu9djm-check-pulse { from{opacity:.2;transform:scale(.5)} 60%{opacity:1} to{opacity:1;transform:scale(1)} }\n  @media(prefers-reduced-motion:reduce) {.square.check.svelte-1tu9djm::after{animation:none}.capture.svelte-1tu9djm,.ghost.svelte-1tu9djm{display:none} }.piece.draggable.svelte-1tu9djm {pointer-events:auto;cursor:grab;}.piece.white.svelte-1tu9djm {color:#f9f9f9;text-shadow:-1px -1px 0 #1a1a1a,\n      1px -1px 0 #1a1a1a,\n      -1px 1px 0 #1a1a1a,\n      1px 1px 0 #1a1a1a,\n      0 1px 2px rgba(0, 0, 0, 0.5);}.rank-label.svelte-1tu9djm,\n  .file-label.svelte-1tu9djm {position:absolute;font-size:9px;font-weight:600;pointer-events:none;color:var(--text-muted);opacity:0.85;}.square.light.svelte-1tu9djm .rank-label:where(.svelte-1tu9djm),\n  .square.light.svelte-1tu9djm .file-label:where(.svelte-1tu9djm) {color:var(--dark);}.square.dark.svelte-1tu9djm .rank-label:where(.svelte-1tu9djm),\n  .square.dark.svelte-1tu9djm .file-label:where(.svelte-1tu9djm) {color:var(--light);}.rank-label.svelte-1tu9djm {top:2px;left:3px;}.file-label.svelte-1tu9djm {bottom:1px;right:4px;}.board-error.svelte-1tu9djm {padding:var(--space-sm) var(--space-md);background:rgba(248, 113, 113, 0.1);border:1px solid var(--danger);border-radius:var(--radius-sm);color:var(--danger);font-size:0.85rem;}"
};
function Gc(t, e) {
  Rn(e, !0), Ln(t, Hc);
  let r = We(e, "fen", 3, Oc), n = We(e, "motionFrom", 3, ""), s = We(e, "animateMove", 3, !0), i = We(e, "ghost", 3, null), l = We(e, "flipped", 3, !1), c = We(e, "showCoords", 3, !0), o = We(e, "lastMove", 3, null), f = We(e, "size", 3, 56), u = We(e, "arrows", 19, () => []), v = We(e, "checkSquare", 3, null), d = We(e, "legalMoves", 19, () => []), h = We(e, "selectedSquare", 3, null), _ = /* @__PURE__ */ pe(null), x = /* @__PURE__ */ pe(null), y = /* @__PURE__ */ pe(kr([])), E = /* @__PURE__ */ pe(kr([])), A = "";
  Et(() => {
    A && A !== r() && (L(y, [], !0), L(E, [], !0)), A = r();
  });
  function j(T, O) {
    const R = d().filter(($) => $.slice(0, 2) === T && $.slice(2, 4) === O);
    return R.length === 0 ? null : R.length > 1 && R.some(($) => $.length === 5) ? "".concat(T).concat(O) : R[0];
  }
  function z(T, O) {
    T.preventDefault();
    const R = a(_) ?? T.dataTransfer?.getData("text/plain") ?? "", $ = j(R, O);
    L(_, null), $ && e.onMove?.($);
  }
  function I(T) {
    return !!h() && d().some((O) => O.slice(0, 2) === h() && O.slice(2, 4) === T);
  }
  function D(T) {
    const R = T.currentTarget.getBoundingClientRect(), $ = Math.floor((T.clientX - R.left) / f()), X = Math.floor((T.clientY - R.top) / f());
    if ($ < 0 || $ > 7 || X < 0 || X > 7) return null;
    const ee = l() ? 7 - $ : $, _e = l() ? 7 - X : X;
    return si(ee, _e);
  }
  function J(T) {
    T.button === 2 && (T.preventDefault(), L(x, D(T), !0));
  }
  function ue(T) {
    if (T.button !== 2 || !a(x)) return;
    T.preventDefault();
    const O = a(x), R = D(T);
    if (L(x, null), !!R)
      if (O === R) L(
        E,
        a(E).includes(R) ? a(E).filter(($) => $ !== R) : [...a(E), R],
        !0
      );
      else {
        const $ = a(y).some((X) => X.from === O && X.to === R);
        L(
          y,
          $ ? a(y).filter((X) => X.from !== O || X.to !== R) : [
            ...a(y),
            { from: O, to: R, color: "rgba(245,158,11,.82)", weight: 0.85 }
          ],
          !0
        );
      }
  }
  let le = /* @__PURE__ */ M(() => te(r())), C = /* @__PURE__ */ M(() => we(r()));
  function te(T) {
    try {
      return ha(T);
    } catch {
      return null;
    }
  }
  function we(T) {
    try {
      return ha(T), null;
    } catch (O) {
      return String(O);
    }
  }
  function Pe() {
    return !o() || o().length < 4 ? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set([o().slice(0, 2), o().slice(2, 4)]);
  }
  let Ie = /* @__PURE__ */ M(Pe), Te = /* @__PURE__ */ M(() => l() ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]), he = /* @__PURE__ */ M(() => l() ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]);
  function Je(T, O) {
    return (T + O) % 2 === 0;
  }
  function Le(T) {
    if (!T || T.length < 2) return null;
    const O = T.charCodeAt(0) - 97, R = parseInt(T[1], 10);
    if (O < 0 || O > 7 || isNaN(R) || R < 1 || R > 8) return null;
    const $ = 8 - R, X = l() ? 7 - $ : $;
    return {
      x: (l() ? 7 - O : O) * f() + f() / 2,
      y: X * f() + f() / 2
    };
  }
  function gt(T = u()) {
    const O = [];
    for (const R of T ?? []) {
      const $ = Le(R.from), X = Le(R.to);
      if (!$ || !X) continue;
      const ee = X.x - $.x, _e = X.y - $.y, ct = Math.hypot(ee, _e) || 1, ft = f() * 0.25, ut = X.x - ee / ct * ft, tt = X.y - _e / ct * ft;
      O.push({
        x1: $.x,
        y1: $.y,
        x2: ut,
        y2: tt,
        color: R.color ?? "var(--accent)",
        weight: R.weight ?? 1
      });
    }
    return O;
  }
  let Oe = /* @__PURE__ */ M(() => gt([...u(), ...a(y)])), Qe = /* @__PURE__ */ M(() => a(E).map((T) => Le(T)).filter((T) => !!T)), xe = /* @__PURE__ */ M(() => f() * 8), de = /* @__PURE__ */ M(() => Math.max(3, f() * 0.12)), ke = /* @__PURE__ */ M(() => a(de) * 2.6), Ee = /* @__PURE__ */ M(() => {
    const T = /* @__PURE__ */ new Map(), O = [];
    if (!n() || !a(le) || !s()) return { offsets: T, captures: O };
    const R = te(n());
    if (!R) return { offsets: T, captures: O };
    const $ = [], X = [];
    for (let ee = 0; ee < 8; ee++) for (let _e = 0; _e < 8; _e++) {
      const ct = R.board[ee][_e], ft = a(le).board[ee][_e], ut = si(_e, ee);
      ct !== ft && (ct && $.push({ square: ut, piece: ct }), ft && X.push({ square: ut, piece: ft }));
    }
    for (const ee of X) {
      let _e = $.findIndex((tt) => tt.piece === ee.piece);
      if (_e < 0 && (_e = $.findIndex((tt) => {
        if (tt.piece === tt.piece.toUpperCase() != (ee.piece === ee.piece.toUpperCase())) return !1;
        const k = tt.piece.toUpperCase() === "P" ? tt : ee.piece.toUpperCase() === "P" ? ee : null;
        if (!k) return !1;
        const N = k === tt ? ee : tt, P = k.piece === "P";
        return "QRBN".includes(N.piece.toUpperCase()) && k.square[1] === (P ? "7" : "2") && N.square[1] === (P ? "8" : "1") && Math.abs(k.square.charCodeAt(0) - N.square.charCodeAt(0)) <= 1;
      })), _e < 0) continue;
      const ct = $.splice(_e, 1)[0], ft = Le(ct.square), ut = Le(ee.square);
      T.set(ee.square, { dx: ft.x - ut.x, dy: ft.y - ut.y, key: r() });
    }
    return O.push(...$), { offsets: T, captures: O };
  });
  function et(T) {
    if (!s()) return null;
    if (n()) return a(Ee).offsets.get(T) ?? null;
    if (!o() || T !== o().slice(2, 4)) return null;
    const O = Le(o().slice(0, 2)), R = Le(T);
    return O && R ? { dx: O.x - R.x, dy: O.y - R.y, key: r() } : null;
  }
  function Fe(T, O) {
    let R, $ = "";
    const X = (ee) => {
      if (R?.cancel(), T.style.zIndex = ee ? "3" : "", !ee) {
        $ = "";
        return;
      }
      ee.key === $ || window.matchMedia("(prefers-reduced-motion: reduce)").matches || ($ = ee.key, R = T.animate(
        [
          { transform: "translate(".concat(ee.dx, "px,").concat(ee.dy, "px)") },
          { transform: "translate(0,0)" }
        ],
        { duration: 240, easing: "cubic-bezier(.2,.7,.2,1)" }
      ));
    };
    return X(O), { update: X, destroy: () => R?.cancel() };
  }
  function lt(T) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const O = T.animate(
      [
        { opacity: 0.8, transform: "scale(1)" },
        { opacity: 0, transform: "scale(.55)" }
      ],
      { duration: 190, fill: "forwards", easing: "ease-out" }
    );
    return { destroy: () => O.cancel() };
  }
  function je(T, O) {
    let R;
    const $ = (X) => {
      if (R?.cancel(), !X || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const ee = Le(X.from), _e = Le(X.to);
      R = T.animate(
        [
          {
            transform: "translate(".concat(ee.x - f() / 2, "px,").concat(ee.y - f() / 2, "px)"),
            opacity: 0
          },
          { opacity: 0.6, offset: 0.18 },
          {
            transform: "translate(".concat(_e.x - f() / 2, "px,").concat(_e.y - f() / 2, "px)"),
            opacity: 0.55,
            offset: 0.75
          },
          {
            transform: "translate(".concat(_e.x - f() / 2, "px,").concat(_e.y - f() / 2, "px)"),
            opacity: 0
          }
        ],
        { duration: 800, fill: "forwards", easing: "ease-in-out" }
      );
    };
    return $(O), { update: $, destroy: () => R?.cancel() };
  }
  var Be = Wn(), Ye = yr(Be);
  {
    var Kt = (T) => {
      var O = Rc(), R = K(O);
      ce(() => Me(R, "Invalid FEN: ".concat(a(C) ?? ""))), Q(T, O);
    }, yt = (T) => {
      var O = Wc();
      let R, $;
      var X = K(O), ee = K(X);
      xr(ee, 16, () => a(Te), (P) => P, (P, G) => {
        var ge = Wn(), ne = yr(ge);
        xr(ne, 16, () => a(he), (oe) => oe, (oe, Se) => {
          const Ae = /* @__PURE__ */ M(() => si(Se, G)), Ue = /* @__PURE__ */ M(() => a(le).board[G][Se]), Bt = /* @__PURE__ */ M(() => Je(Se, G)), hr = /* @__PURE__ */ M(() => a(Ie).has(a(Ae))), Zt = /* @__PURE__ */ M(() => v() === a(Ae)), $r = /* @__PURE__ */ M(() => h() === a(Ae)), dr = /* @__PURE__ */ M(() => I(a(Ae))), Sr = /* @__PURE__ */ M(() => et(a(Ae)));
          var Ze = jc();
          let Xt;
          var Jt = K(Ze);
          {
            var xt = (m) => {
              var Ce = qc();
              let De;
              var tr = K(Ce);
              ni(tr, {
                get piece() {
                  return a(Ue);
                }
              }), Ss(Ce, (S, Ut) => Fe?.(S, Ut), () => a(Sr)), ce(
                (S) => {
                  F(Ce, "aria-label", a(Ue)), De = Vt(Ce, 1, "piece svelte-1tu9djm", null, De, S), F(Ce, "draggable", !!e.onMove);
                },
                [
                  () => ({
                    white: a(Ue) === a(Ue).toUpperCase(),
                    draggable: !!e.onMove
                  })
                ]
              ), ds("dragstart", Ce, (S) => {
                L(_, a(Ae), !0), S.dataTransfer?.setData("text/plain", a(Ae)), S.dataTransfer && (S.dataTransfer.effectAllowed = "move");
              }), ds("dragend", Ce, () => {
                L(_, null);
              }), Q(m, Ce);
            };
            ye(Jt, (m) => {
              a(Ue) && m(xt);
            });
          }
          var er = W(Jt, 2);
          {
            var Kr = (m) => {
              var Ce = Lc(), De = K(Ce);
              ce(() => Me(De, 8 - G)), Q(m, Ce);
            };
            ye(er, (m) => {
              c() && Se === a(he)[0] && m(Kr);
            });
          }
          var Ar = W(er, 2);
          {
            var pn = (m) => {
              var Ce = Fc(), De = K(Ce);
              ce((tr) => Me(De, tr), [() => String.fromCharCode(97 + Se)]), Q(m, Ce);
            };
            ye(Ar, (m) => {
              c() && G === a(Te)[7] && m(pn);
            });
          }
          ce(
            (m) => {
              Xt = Vt(Ze, 1, "square svelte-1tu9djm", null, Xt, {
                light: a(Bt),
                dark: !a(Bt),
                highlight: a(hr),
                check: a(Zt),
                selected: a($r),
                "legal-target": a(dr)
              }), F(Ze, "data-square", a(Ae)), F(Ze, "aria-label", m), F(Ze, "tabindex", e.onSquareClick || e.onMove ? 0 : -1), Ze.disabled = !e.onSquareClick && !e.onMove;
            },
            [
              () => "".concat(c() && Se === a(he)[0] ? "".concat(8 - G, " ") : "").concat(c() && G === a(Te)[7] ? "".concat(String.fromCharCode(97 + Se), " ") : "").concat(a(Ae), ": ").concat(a(Ue) ?? "empty")
            ]
          ), it("click", Ze, () => e.onSquareClick?.(a(Ae))), ds("dragover", Ze, (m) => {
            a(_) && j(a(_), a(Ae)) && m.preventDefault();
          }), ds("drop", Ze, (m) => z(m, a(Ae))), Q(oe, Ze);
        }), Q(P, ge);
      });
      var _e = W(ee, 2);
      xr(_e, 17, () => a(Ee).captures, (P) => r() + P.square, (P, G) => {
        const ge = /* @__PURE__ */ M(() => Le(a(G).square));
        var ne = Dc();
        let oe;
        var Se = K(ne);
        ni(Se, {
          get piece() {
            return a(G).piece;
          }
        }), Ss(ne, (Ae) => lt?.(Ae)), ce(() => oe = ln(ne, "", oe, {
          left: "".concat(a(ge).x - f() * 0.45, "px"),
          top: "".concat(a(ge).y - f() * 0.45, "px")
        })), Q(P, ne);
      });
      var ct = W(_e, 2);
      {
        var ft = (P) => {
          var G = $c(), ge = K(G);
          ni(ge, {
            get piece() {
              return i().piece;
            }
          }), Ss(G, (ne, oe) => je?.(ne, oe), i), ce(() => F(G, "data-ghost", i().key)), Q(P, G);
        };
        ye(ct, (P) => {
          i() && P(ft);
        });
      }
      var ut = W(ct, 2);
      {
        var tt = (P) => {
          var G = Bc();
          xr(G, 21, () => a(Oe), Hn, (ge, ne) => {
            const oe = /* @__PURE__ */ M(() => a(ke) * a(ne).weight), Se = /* @__PURE__ */ M(() => a(ne).x2 - a(ne).x1), Ae = /* @__PURE__ */ M(() => a(ne).y2 - a(ne).y1), Ue = /* @__PURE__ */ M(() => Math.hypot(a(Se), a(Ae)) || 1), Bt = /* @__PURE__ */ M(() => a(Se) / a(Ue)), hr = /* @__PURE__ */ M(() => a(Ae) / a(Ue)), Zt = /* @__PURE__ */ M(() => a(ne).x2 - a(Bt) * a(oe) * 0.6), $r = /* @__PURE__ */ M(() => a(ne).y2 - a(hr) * a(oe) * 0.6), dr = /* @__PURE__ */ M(() => a(ne).x2 - a(Bt) * a(oe)), Sr = /* @__PURE__ */ M(() => a(ne).y2 - a(hr) * a(oe)), Ze = /* @__PURE__ */ M(() => -a(hr) * a(oe) * 0.45), Xt = /* @__PURE__ */ M(() => a(Bt) * a(oe) * 0.45);
            var Jt = Kc(), xt = K(Jt), er = W(xt);
            ce(() => {
              ln(Jt, "color: ".concat(a(ne).color ?? "")), F(xt, "x1", a(ne).x1), F(xt, "y1", a(ne).y1), F(xt, "x2", a(Zt)), F(xt, "y2", a($r)), F(xt, "stroke-width", a(de) * a(ne).weight), F(er, "points", "".concat(a(ne).x2 ?? "", ",").concat(a(ne).y2 ?? "", " ").concat(a(dr) + a(Ze), ",").concat(a(Sr) + a(Xt), " ").concat(a(dr) - a(Ze), ",").concat(a(Sr) - a(Xt)));
            }), Q(ge, Jt);
          }), ce(() => {
            F(G, "viewBox", "0 0 ".concat(a(xe) ?? "", " ").concat(a(xe) ?? "")), F(G, "width", a(xe)), F(G, "height", a(xe));
          }), Q(P, G);
        };
        ye(ut, (P) => {
          a(Oe).length > 0 && P(tt);
        });
      }
      var k = W(ut, 2);
      {
        var N = (P) => {
          var G = zc();
          xr(G, 21, () => a(Qe), Hn, (ge, ne) => {
            var oe = Uc();
            ce(
              (Se) => {
                F(oe, "cx", a(ne).x), F(oe, "cy", a(ne).y), F(oe, "r", f() * 0.38), F(oe, "stroke-width", Se);
              },
              [() => Math.max(3, f() * 0.075)]
            ), Q(ge, oe);
          }), ce(() => {
            F(G, "viewBox", "0 0 ".concat(a(xe) ?? "", " ").concat(a(xe) ?? "")), F(G, "width", a(xe)), F(G, "height", a(xe));
          }), Q(P, G);
        };
        ye(k, (P) => {
          a(Qe).length > 0 && P(N);
        });
      }
      ce(() => {
        R = Vt(O, 1, "board svelte-1tu9djm", null, R, { "with-coords": c() }), $ = ln(O, "", $, {
          "--size": "".concat(f() ?? "", "px"),
          width: "".concat(f() * 8 + (c() ? 18 : 0), "px")
        });
      }), it("pointerdown", X, J), it("pointerup", X, ue), it("contextmenu", X, (P) => P.preventDefault()), Q(T, O);
    };
    ye(Ye, (T) => {
      a(C) ? T(Kt) : a(le) && T(yt, 1);
    });
  }
  Q(t, Be), qn();
}
$s(["pointerdown", "pointerup", "contextmenu", "click"]);
var Vc = /* @__PURE__ */ fe('<span class="annotation root-comment svelte-mvuqa8"> </span>'), Qc = /* @__PURE__ */ fe('<button class="root current svelte-mvuqa8">Root</button>'), Yc = /* @__PURE__ */ fe('<button class="more svelte-mvuqa8"> </button>'), Zc = /* @__PURE__ */ fe('<span class="annotation svelte-mvuqa8"> </span>'), Xc = /* @__PURE__ */ fe('<span class="annotation svelte-mvuqa8"> </span>'), Jc = /* @__PURE__ */ fe('<button><span class="number svelte-mvuqa8"> </span> </button><!><!>', 1), ef = /* @__PURE__ */ fe('<div class="moves svelte-mvuqa8" aria-label="Moves"><!> <!> <!> <!></div>');
const tf = {
  hash: "svelte-mvuqa8",
  code: ".moves.svelte-mvuqa8 {display:flex;align-content:flex-start;flex-wrap:wrap;gap:3px;min-height:76px;max-height:210px;overflow:auto;padding:10px;}button.svelte-mvuqa8 {padding:3px 7px;border:0;background:transparent;margin-left:calc(var(--depth) * 10px);font-weight:600;}button.svelte-mvuqa8:hover {background:var(--surface-2);}button.current.svelte-mvuqa8 {color:var(--accent);background:color-mix(in srgb,var(--accent) 15%,transparent);}button.branch.svelte-mvuqa8 {border-left:2px solid var(--border-strong);border-radius:0 4px 4px 0;}.annotation.svelte-mvuqa8 {color:var(--text-muted);padding:3px;overflow-wrap:anywhere;}.current.svelte-mvuqa8 .number:where(.svelte-mvuqa8) {color:inherit;}.number.svelte-mvuqa8 {color:var(--text-muted);font-size:.78rem;margin-right:3px;font-weight:500;}"
};
function rf(t, e) {
  Rn(e, !0), Ln(t, tf);
  let r = We(e, "annotations", 19, () => ({})), n = /* @__PURE__ */ M(() => e.tab.rootFen.split(/\s+/)[1] === "b"), s = /* @__PURE__ */ M(() => Number(e.tab.rootFen.split(/\s+/)[5] || 1));
  function i() {
    const I = [], D = (J, ue, le) => {
      const C = e.tab.nodes[J];
      if (!C) return;
      const te = e.tab.mainline[J] ?? C.children[0], we = te ? [te, ...C.children.filter((Te) => Te !== te)] : C.children;
      if (!we.length) return;
      const Pe = we[0], Ie = e.tab.nodes[Pe];
      Ie && (I.push({ node: Ie, depth: le, ply: ue }), we.slice(1).forEach((Te) => {
        const he = e.tab.nodes[Te];
        he && (I.push({ node: he, depth: le + 1, ply: ue }), D(Te, ue + 1, le + 1));
      }), D(Pe, ue + 1, le));
    };
    return D("root", 0, 0), I;
  }
  let l = /* @__PURE__ */ M(i), c = /* @__PURE__ */ pe(0);
  Et(() => {
    const I = a(l).findIndex((D) => D.node.id === e.tab.currentId);
    L(c, e.limit && I >= 0 ? Math.floor(I / e.limit) : 0, !0);
  });
  let o = /* @__PURE__ */ M(() => e.limit ? a(l).slice(a(c) * e.limit, (a(c) + 1) * e.limit) : a(l)), f = /* @__PURE__ */ M(() => a(l).length - a(o).length);
  function u(I) {
    return (r()[I]?.comment ?? "").replace(/\[%(?:eval|clk|emt)\s+[^\]]*\]/g, "").trim();
  }
  function v(I) {
    const D = [];
    for (; I !== "root"; ) {
      const J = e.tab.nodes[I];
      D.unshift(J.san), I = J.parentId ?? "root";
    }
    return JSON.stringify(D);
  }
  var d = ef(), h = K(d);
  {
    var _ = (I) => {
      var D = Vc(), J = K(D);
      ce((ue) => Me(J, ue), [() => u("root")]), Q(I, D);
    }, x = /* @__PURE__ */ M(() => u("root"));
    ye(h, (I) => {
      a(x) && I(_);
    });
  }
  var y = W(h, 2);
  {
    var E = (I) => {
      var D = Qc();
      it("click", D, () => e.onSelect("root")), Q(I, D);
    };
    ye(y, (I) => {
      a(l).length === 0 && I(E);
    });
  }
  var A = W(y, 2);
  {
    var j = (I) => {
      var D = Yc(), J = K(D);
      ce(() => Me(J, "+".concat(a(f) ?? "", " more"))), it("click", D, () => L(c, (a(c) + 1) % Math.ceil(a(l).length / e.limit))), Q(I, D);
    };
    ye(A, (I) => {
      e.limit && a(f) > 0 && I(j);
    });
  }
  var z = W(A, 2);
  xr(z, 17, () => a(o), (I) => I.node.id, (I, D) => {
    const J = /* @__PURE__ */ M(() => a(n) ? a(D).ply % 2 === 0 : a(D).ply % 2 === 1);
    var ue = Jc(), le = yr(ue);
    let C, te;
    var we = K(le), Pe = K(we), Ie = W(we, 1, !0), Te = W(le);
    {
      var he = (Oe) => {
        var Qe = Zc(), xe = K(Qe);
        ce((de) => Me(xe, de), [
          () => r()[a(D).node.id].nags.map((de) => ({
            $1: "!",
            $2: "?",
            $3: "!!",
            $4: "??",
            $5: "!?",
            $6: "?!",
            $10: "=",
            $11: "=",
            $12: "=",
            $13: "∞",
            $14: "⩲",
            $15: "⩱",
            $16: "±",
            $17: "∓",
            $18: "+−",
            $19: "−+"
          })[de] ?? de).join(" ")
        ]), Q(Oe, Qe);
      };
      ye(Te, (Oe) => {
        r()[a(D).node.id]?.nags.length && Oe(he);
      });
    }
    var Je = W(Te);
    {
      var Le = (Oe) => {
        var Qe = Xc(), xe = K(Qe);
        ce((de) => Me(xe, de), [() => u(a(D).node.id)]), Q(Oe, Qe);
      }, gt = /* @__PURE__ */ M(() => u(a(D).node.id));
      ye(Je, (Oe) => {
        a(gt) && Oe(Le);
      });
    }
    ce(
      (Oe, Qe) => {
        F(le, "data-node-fen", a(D).node.fen), F(le, "data-path", Oe), F(le, "title", a(D).node.uci), C = Vt(le, 1, "svelte-mvuqa8", null, C, {
          current: a(D).node.id === e.tab.currentId,
          branch: a(D).depth > 0
        }), te = ln(le, "", te, { "--depth": a(D).depth }), Me(Pe, "".concat(Qe ?? "").concat(a(J) ? "…" : ".")), Me(Ie, a(D).node.san);
      },
      [
        () => v(a(D).node.id),
        () => a(s) + Math.floor((a(D).ply + (a(n) ? 1 : 0)) / 2)
      ]
    ), it("click", le, () => e.onSelect(a(D).node.id)), Q(I, ue);
  }), Q(t, d), qn();
}
$s(["click"]);
var nf = /* @__PURE__ */ fe("<span> </span>"), sf = /* @__PURE__ */ fe('<div><div class="white svelte-1vvecsr"></div> <div class="black svelte-1vvecsr"></div> <!></div>');
const af = {
  hash: "svelte-1vvecsr",
  code: ".evalbar.svelte-1vvecsr {position:relative;width:var(--eval-bar-width, 20px);align-self:stretch;flex-shrink:0;min-height:100px;display:flex;flex-direction:column-reverse; /* white at the bottom */border-radius:var(--radius-sm);overflow:hidden;border:1px solid var(--border);background:#3a3a3a;}.evalbar.flipped.svelte-1vvecsr {flex-direction:column; /* white at the top when the board is flipped */}.white.svelte-1vvecsr {background:#ededed;transition:flex-basis 200ms ease;}.black.svelte-1vvecsr {background:#2b2b2b;transition:flex-basis 200ms ease;}.label.svelte-1vvecsr {position:absolute;left:0;right:0;text-align:center;font-family:ui-monospace, SFMono-Regular, monospace;font-size:var(--eval-label-size, 0.6rem);font-weight:600;line-height:1;padding:2px 0;pointer-events:none;}\n\n  /* Label sits at white's end, in contrasting ink. */.label.on-white.svelte-1vvecsr {bottom:2px;color:#1a1a1a;}.label.on-black.svelte-1vvecsr {top:2px;color:#ededed;}.evalbar.flipped.svelte-1vvecsr .label.on-white:where(.svelte-1vvecsr) {bottom:auto;top:2px;}.evalbar.flipped.svelte-1vvecsr .label.on-black:where(.svelte-1vvecsr) {top:auto;bottom:2px;}"
};
function of(t, e) {
  Ln(t, af);
  let r = We(e, "cp", 3, null), n = We(e, "mate", 3, null), s = We(e, "mateWinner", 3, null), i = We(e, "flipped", 3, !1), l = /* @__PURE__ */ M(() => s() ? s() === "w" : (n() ?? 0) > 0), c = /* @__PURE__ */ M(() => {
    if (n() !== null && n() !== void 0) return a(l) ? 1 : 0;
    if (r() === null || r() === void 0) return 0.5;
    const A = 1 / (1 + Math.pow(10, -r() / 400));
    return Math.max(0.02, Math.min(0.98, A));
  }), o = /* @__PURE__ */ M(() => {
    if (n() !== null && n() !== void 0) return a(l) ? "M".concat(Math.abs(n())) : "-M".concat(Math.abs(n()));
    if (r() === null || r() === void 0) return "";
    const A = r() / 100;
    return A >= 0 ? "+".concat(A.toFixed(1)) : A.toFixed(1);
  }), f = /* @__PURE__ */ M(() => a(c) >= 0.5);
  var u = sf();
  let v;
  var d = K(u);
  let h;
  var _ = W(d, 2);
  let x;
  var y = W(_, 2);
  {
    var E = (A) => {
      var j = nf();
      let z;
      var I = K(j);
      ce(() => {
        z = Vt(j, 1, "label svelte-1vvecsr", null, z, {
          "on-white": a(f),
          "on-black": !a(f)
        }), Me(I, a(o));
      }), Q(A, j);
    };
    ye(y, (A) => {
      a(o) && A(E);
    });
  }
  ce(() => {
    v = Vt(u, 1, "evalbar svelte-1vvecsr", null, v, { flipped: i() }), F(u, "title", a(o)), h = ln(d, "", h, { "flex-basis": "".concat(a(c) * 100, "%") }), x = ln(_, "", x, { "flex-basis": "".concat((1 - a(c)) * 100, "%") });
  }), Q(t, u);
}
function* lf(t) {
  const e = /\[\s*(\w+)\s*"((?:\\.|[^"\\\r\n])*)"\s*\]/y;
  let r = !1;
  for (let n = 0; n < t.length; )
    if (t[n] === "{") {
      const s = t.indexOf("}", n + 1);
      n = s < 0 ? t.length : s + 1;
    } else if (t[n] === ";")
      for (; n < t.length && t[n] !== "\r" && t[n] !== "\n"; ) n++;
    else {
      e.lastIndex = n;
      const s = t[n] === "[" ? e.exec(t) : null;
      s ? (yield { start: n, end: e.lastIndex, key: s[1], value: s[2], afterMoves: r }, n = e.lastIndex, r = !1) : (/\s/.test(t[n]) || (r = !0), n++);
    }
}
function cf(t, e) {
  const r = [];
  let n = "", s = 0;
  for (const i of lf(e))
    r.push([i.key, i.value.replace(/\\(["\\])/g, "$1")]), n += e.slice(s, i.start), /^(FEN|SetUp|Result)$/.test(i.key) && (n += e.slice(i.start, i.end)), s = i.end;
  t.loadPgn(n + e.slice(s));
  for (const [i, l] of r) t.setHeader(i, l);
}
function Ai(t) {
  const e = new Yr();
  cf(e, t);
  const r = e.getHeaders(), n = e.history({ verbose: !0 }), s = n[0]?.before ?? e.fen(), i = new Map(e.getComments().map(({ fen: E, comment: A }) => [E, A])), l = [s, ...n.map((E) => E.after)].map((E) => {
    const A = i.get(E)?.match(/\[%eval\s+(#[+-]?\d+|[+-]?\d+(?:\.\d+)?)(?:,\d+)?\]/);
    if (!A) return null;
    if (!A[1].startsWith("#")) return { cp: Math.round(Number(A[1]) * 100), mate: null, mateWinner: null };
    const j = Number(A[1].slice(1));
    if (j !== 0) return { cp: null, mate: j, mateWinner: null };
    const z = new Yr(E);
    if (!z.isCheckmate()) return null;
    const I = z.turn() === "b" ? "w" : "b";
    return { cp: null, mate: j, mateWinner: I };
  }), c = [{ w: null, b: null }], o = [null];
  n.forEach((E, A) => {
    const j = i.get(E.after) ?? "", z = j.match(/\[%clk\s+(\d+:\d{2}:\d{2}(?:\.\d+)?)\]/)?.[1] ?? null, I = j.match(/\[%emt\s+(\d+:\d{2}:\d{2}(?:\.\d+)?|\d+(?:\.\d+)?)\]/)?.[1] ?? null;
    c.push({ ...c[A], [E.color]: z }), o.push(I);
  });
  const f = {
    id: "game",
    title: "",
    rootFen: s,
    result: r.Result ?? "*",
    currentId: "root",
    flipped: !1,
    nodes: { root: { id: "root", parentId: null, uci: "", san: "", fen: s, children: [] } },
    mainline: {}
  }, u = { root: { comment: "", nags: [] } }, v = { root: 0 }, d = t.match(/\{[^}]*\}|;[^\r\n]*|\[\s*\w+\s+"(?:\\.|[^"\\])*"\s*\]|\(|\)|\$\d+|[^\s(){};$]+/g) ?? [];
  let h = "root", _ = 0;
  const x = [];
  for (let E of d) {
    if (E.startsWith("[")) continue;
    if (E === "(") {
      x.push(h), h = f.nodes[h].parentId ?? "root";
      continue;
    }
    if (E === ")") {
      h = x.pop() ?? "root";
      continue;
    }
    if (E.startsWith("{") || E.startsWith(";")) {
      u[h].comment += (u[h].comment ? " " : "") + E.slice(1, E.startsWith("{") ? -1 : void 0);
      continue;
    }
    if (/^\$\d+$/.test(E)) {
      h !== "root" && u[h].nags.push(E);
      continue;
    }
    if (E = E.replace(/^\d+\.(?:\.\.)?/, ""), !E || E === "..." || /^(?:1-0|0-1|1\/2-1\/2|\*)$/.test(E)) continue;
    const A = E.match(/[!?]+$/)?.[0];
    A && (E = E.slice(0, -A.length));
    const j = new Yr(f.nodes[h].fen), z = j.move(E), I = "n".concat(++_);
    f.nodes[I] = { id: I, parentId: h, uci: z.from + z.to + (z.promotion ?? ""), san: z.san, fen: j.fen(), children: [] }, f.nodes[h].children.push(I), f.mainline[h] || (f.mainline[h] = I), v[I] = v[h] + 1, u[I] = { comment: "", nags: A ? [A] : [] }, h = I;
  }
  const y = ["root"];
  for (; f.mainline[y[y.length - 1]]; ) y.push(f.mainline[y[y.length - 1]]);
  return y.forEach((E, A) => {
    f.nodes[E].fen = A ? n[A - 1].after : s;
  }), { headers: r, history: n, start: s, scores: l, clocks: c, times: o, tab: f, annotations: u, depths: v, mainIds: y };
}
var ff = /* @__PURE__ */ fe('<p role="status">Loading game…</p>'), uf = /* @__PURE__ */ fe('<p role="alert"> </p>'), hf = /* @__PURE__ */ fe('<div class="evaluation svelte-1fb4h7" aria-label="Evaluation" title="White\'s advantage"><!></div>'), df = /* @__PURE__ */ fe('<span>White <strong data-clock="w" class="svelte-1fb4h7"> </strong></span>'), vf = /* @__PURE__ */ fe('<span>Black <strong data-clock="b" class="svelte-1fb4h7"> </strong></span>'), pf = /* @__PURE__ */ fe('<span>Move time <strong data-emt="" class="svelte-1fb4h7"> </strong></span>'), gf = /* @__PURE__ */ fe('<div class="annotations svelte-1fb4h7" aria-label="Move annotations"><!> <!> <!></div>'), mf = /* @__PURE__ */ Yt('<path d="M7 4v12M13 4v12"></path>'), _f = /* @__PURE__ */ Yt('<path d="M6 3l10 7-10 7Z"></path>'), bf = /* @__PURE__ */ fe('<header class="svelte-1fb4h7"><div class="svelte-1fb4h7"><strong> </strong><span class="versus svelte-1fb4h7">vs</span><strong> </strong></div><span class="result svelte-1fb4h7" aria-label="Result"> </span></header> <div class="meta svelte-1fb4h7"> </div> <div class="board-area svelte-1fb4h7"><div class="board-row svelte-1fb4h7"><!> <!></div></div> <!> <nav aria-label="Playback" class="svelte-1fb4h7"><button aria-label="First move" class="svelte-1fb4h7"><svg viewBox="0 0 20 20" aria-hidden="true" class="svelte-1fb4h7"><path d="M5 4v12M15 4l-7 6 7 6"></path></svg></button> <button aria-label="Previous move" class="svelte-1fb4h7"><svg viewBox="0 0 20 20" aria-hidden="true" class="svelte-1fb4h7"><path d="M12 4l-6 6 6 6"></path></svg></button> <button class="play svelte-1fb4h7"><svg viewBox="0 0 20 20" aria-hidden="true" class="svelte-1fb4h7"><!></svg> </button> <button aria-label="Next move" class="svelte-1fb4h7"><svg viewBox="0 0 20 20" aria-hidden="true" class="svelte-1fb4h7"><path d="M8 4l6 6-6 6"></path></svg></button> <button aria-label="Last move" class="svelte-1fb4h7"><svg viewBox="0 0 20 20" aria-hidden="true" class="svelte-1fb4h7"><path d="M5 4l7 6-7 6M15 4v12"></path></svg></button> <button aria-label="Flip board" class="svelte-1fb4h7">↕</button> <span class="count svelte-1fb4h7" aria-live="off"> </span></nav> <div class="river svelte-1fb4h7"><!></div> <div class="move-list svelte-1fb4h7"><!></div>', 1), wf = /* @__PURE__ */ fe('<p role="status">No game loaded.</p>'), yf = /* @__PURE__ */ fe('<div tabindex="-1" role="group" aria-label="Chess game viewer"><!></div>');
const xf = {
  hash: "svelte-1fb4h7",
  code: ":host {display:block;min-width:0;contain:inline-size;color-scheme:light dark;}.viewer.svelte-1fb4h7 {--viewer-surface-1:#fffdf8;--surface-1:var(--viewer-surface-1);--viewer-surface-2:#eeeae1;--surface-2:var(--viewer-surface-2);--viewer-text-primary:#202e2c;--text-primary:var(--viewer-text-primary);--viewer-text-muted:#62726c;--text-muted:var(--viewer-text-muted);--viewer-border:#d6dcd2;--border:var(--viewer-border);--viewer-border-strong:#a6b5a9;--border-strong:var(--viewer-border-strong);--viewer-accent:#176b51;--accent:var(--viewer-accent);--radius-sm:4px;color:var(--text-primary);background:var(--surface-1);border:1px solid var(--border);border-radius:12px;padding:16px;font:14px/1.5 system-ui,sans-serif;box-sizing:border-box;}.viewer.svelte-1fb4h7:focus-visible {outline:2px solid var(--accent);outline-offset:3px;}header.svelte-1fb4h7 {display:flex;gap:12px;align-items:start;justify-content:space-between;font-size:16px;line-height:1.4;}header.svelte-1fb4h7 div:where(.svelte-1fb4h7) {min-width:0;overflow-wrap:anywhere;}.versus.svelte-1fb4h7 {margin:0 .35em;}.versus.svelte-1fb4h7,.meta.svelte-1fb4h7,.count.svelte-1fb4h7 {color:var(--text-muted);}.result.svelte-1fb4h7 {white-space:nowrap;font:600 13px/1.5 ui-monospace,monospace;background:var(--surface-2);border-radius:5px;padding:3px 8px;}.meta.svelte-1fb4h7 {font-size:12px;margin:6px 0 14px;min-height:18px;}.board-row.svelte-1fb4h7 {display:flex;gap:10px;align-items:stretch;justify-content:center;}.evaluation.svelte-1fb4h7 {display:flex;}.annotations.svelte-1fb4h7 {display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:10px;color:var(--text-muted);font-size:12px;}.annotations.svelte-1fb4h7 strong:where(.svelte-1fb4h7) {color:var(--text-primary);font-variant-numeric:tabular-nums;}nav.svelte-1fb4h7 {display:flex;gap:4px;align-items:center;margin:12px 0;}nav.svelte-1fb4h7 button:where(.svelte-1fb4h7) {display:inline-flex;align-items:center;justify-content:center;gap:6px;}nav.svelte-1fb4h7 svg:where(.svelte-1fb4h7) {width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;}button.svelte-1fb4h7 {font:inherit;color:var(--text-primary);background:var(--surface-2);border:1px solid var(--border);border-radius:5px;min-height:36px;min-width:36px;cursor:pointer;}button.svelte-1fb4h7:hover {border-color:var(--accent);}button.svelte-1fb4h7:disabled {opacity:.35;cursor:default;}button.svelte-1fb4h7:focus-visible {outline:2px solid var(--accent);}.play.svelte-1fb4h7 {padding:0 12px;min-width:64px;}.count.svelte-1fb4h7 {margin-left:auto;font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap;}.move-list.svelte-1fb4h7 {position:relative;border-top:1px solid var(--border);}.move-list.svelte-1fb4h7 button {color:var(--text-primary);font:inherit;cursor:pointer;border-radius:4px;min-height:30px;}:host([compact]) .viewer.svelte-1fb4h7 {display:grid;grid-template-columns:minmax(80px, min(48vw, 640px)) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:4px 10px;height:100%;padding:6px;overflow:hidden;}:host([compact]) header.svelte-1fb4h7 {grid-column:1 / -1;font-size:13px;line-height:20px;}:host([compact]) header.svelte-1fb4h7 div:where(.svelte-1fb4h7) {white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}:host([compact]) .meta.svelte-1fb4h7, :host([compact]) .annotations.svelte-1fb4h7 {display:none;}:host([compact]) .board-area.svelte-1fb4h7 {grid-column:1;min-width:0;min-height:0;height:100%;display:grid;align-items:center;}:host([compact]) .board-row.svelte-1fb4h7 {gap:4px;--eval-bar-width:6px;--eval-label-size:0;}:host([compact]) .move-list.svelte-1fb4h7 {grid-column:2;grid-row:2;min-height:0;overflow:hidden;border:0;}:host([compact]) .move-list.svelte-1fb4h7 .moves {box-sizing:border-box;height:100%;max-height:none;min-height:0;padding:2px;}:host([compact]) .move-list.svelte-1fb4h7 button {min-height:24px;padding:1px 4px;font-size:12px;}:host([compact]) nav.svelte-1fb4h7 {grid-column:1 / -1;grid-row:3;margin:0;}:host([compact]) nav.svelte-1fb4h7 button:where(.svelte-1fb4h7) {min-width:30px;min-height:28px;}:host([compact]) nav.svelte-1fb4h7 .play:where(.svelte-1fb4h7) {min-width:52px;}\n  @media(max-height:350px) {:host([compact]) header.svelte-1fb4h7 {grid-column:2;grid-row:1;font-size:11px;gap:4px;}:host([compact]) .board-area.svelte-1fb4h7 {grid-row:1 / 3;}:host([compact]) .result.svelte-1fb4h7 {padding:1px 4px;font-size:11px;}\n  }\n  @media(prefers-color-scheme:dark) {.viewer.svelte-1fb4h7 {--viewer-surface-1:#182521;--viewer-surface-2:#24372f;--viewer-text-primary:#e8eee3;--viewer-text-muted:#a4b5aa;--viewer-border:#374c41;--viewer-border-strong:#577361;--viewer-accent:#9bd4ae;} }\n  @media(max-width:420px) {.viewer.svelte-1fb4h7 {padding:12px;}header.svelte-1fb4h7 {font-size:14px;} }\n  /* Home colors are optional; standalone compact embeds keep the system palette. */:host([compact]) .viewer.svelte-1fb4h7 {--surface-1:var(--page,var(--viewer-surface-1));--surface-2:var(--panel,var(--viewer-surface-2));--text-primary:var(--ink,var(--viewer-text-primary));--text-muted:var(--muted,var(--viewer-text-muted));--border:var(--line,var(--viewer-border));--border-strong:var(--line,var(--viewer-border-strong));--accent:var(--blue,var(--viewer-accent));--radius-sm:0px;--board-light:var(--board-light-home,#e6dfcf);--board-dark:var(--board-dark-home,#77908a);--board-highlight:rgba(76,106,255,.32);background:var(--surface-1);border:0;border-radius:0;padding:0;grid-template-columns:minmax(0,1.5fr) minmax(200px,1fr);grid-template-rows:34px minmax(0,1fr) 40px 32px;gap:0 24px;}:host([compact]) .board-area.svelte-1fb4h7 {grid-column:1;grid-row:1 / 3;justify-items:center;background:var(--surface-2);border-block:1px solid var(--border);}:host([compact]) header.svelte-1fb4h7 {grid-column:2;grid-row:1;align-items:center;border-top:2px solid var(--accent);}:host([compact]) .result.svelte-1fb4h7 {background:var(--signal,var(--accent));color:var(--surface-1);border-radius:0;}:host([compact]) .move-list.svelte-1fb4h7 {grid-column:2;grid-row:2;}:host([compact]) .move-list.svelte-1fb4h7 .moves {display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:36px;align-content:start;gap:0;padding:0;}:host([compact]) .move-list.svelte-1fb4h7 button {text-align:left;border-radius:0;border-bottom:1px solid var(--border);margin:0;padding:0 10px;font:13px ui-monospace,monospace;}:host([compact]) .move-list.svelte-1fb4h7 button.more {grid-column:1 / -1;}:host([compact]) .move-list.svelte-1fb4h7 button.current {background:var(--blue-bg,var(--surface-2));color:var(--accent);box-shadow:inset 2px 0 var(--accent);}:host([compact]) nav.svelte-1fb4h7 {grid-column:1 / -1;grid-row:3;justify-content:center;position:relative;}:host([compact]) nav.svelte-1fb4h7 .count:where(.svelte-1fb4h7) {position:absolute;right:0;}:host([compact]) nav.svelte-1fb4h7 button:where(.svelte-1fb4h7) {border:0;border-radius:0;background:var(--surface-2);}:host([compact]) nav.svelte-1fb4h7 .play:where(.svelte-1fb4h7) {background:var(--text-primary);color:var(--surface-1);}\n  @media(max-width:700px) and (min-height:401px) {:host([compact]) .viewer.svelte-1fb4h7 {grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) 26px 106px 44px 44px;gap:4px;}:host([compact]) .board-area.svelte-1fb4h7 {grid-column:1;grid-row:1;}:host([compact]) .river.svelte-1fb4h7 {grid-row:5;}:host([compact]) header.svelte-1fb4h7 {grid-column:1;grid-row:2;}:host([compact]) .move-list.svelte-1fb4h7 {grid-column:1;grid-row:3;}:host([compact]) .move-list.svelte-1fb4h7 .moves {grid-auto-rows:32px;}:host([compact]) nav.svelte-1fb4h7 {grid-row:4;}:host([compact]) nav.svelte-1fb4h7 button:where(.svelte-1fb4h7) {min-height:44px;min-width:44px;}\n  }\n  @media(max-height:400px) {:host([compact]) .viewer.svelte-1fb4h7 {grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);grid-template-rows:20px minmax(0,1fr) 27px 20px;gap:0 10px;}:host([compact]) .board-area.svelte-1fb4h7 {grid-column:1;grid-row:1 / 3;}:host([compact]) header.svelte-1fb4h7 {grid-column:2;grid-row:1;font-size:10px;}:host([compact]) .move-list.svelte-1fb4h7 {grid-column:2;grid-row:2;}:host([compact]) .move-list.svelte-1fb4h7 .moves {grid-auto-rows:25px;}:host([compact]) .move-list.svelte-1fb4h7 button {min-height:24px;padding:0 4px;font-size:11px;}:host([compact]) nav.svelte-1fb4h7 {grid-row:3;}:host([compact]) nav.svelte-1fb4h7 button:where(.svelte-1fb4h7) {min-height:24px;}\n  }\n  @media(prefers-reduced-motion:reduce) {* { animation:none!important;transition:none!important;} }\n\n  @media(max-width:700px) and (min-height:401px) {:host([compact]) nav.svelte-1fb4h7 .play:where(.svelte-1fb4h7) {min-width:44px;padding:0;font-size:0;} }.river.svelte-1fb4h7 {height:60px;min-width:0;}:host([compact]) .river.svelte-1fb4h7 {grid-column:1 / -1;grid-row:4;height:100%;}\n  @media(min-width:701px) and (min-height:401px) {:host([compact]) .viewer.annotated.svelte-1fb4h7 {grid-template-rows:34px minmax(0,1fr) 40px 48px;}:host([compact]) .annotated.svelte-1fb4h7 .board-area:where(.svelte-1fb4h7) {grid-row:1 / 3;}:host([compact]) .annotated.svelte-1fb4h7 nav:where(.svelte-1fb4h7) {grid-row:3;}\n  }\n  @media(max-width:700px) and (min-height:401px) {:host([compact]) .river.svelte-1fb4h7 {grid-row:5;} }"
};
function kf(t, e) {
  Rn(e, !0), Ln(t, xf);
  const r = () => hs(e.line, "$line", l), n = () => hs(e.preview, "$preview", l), s = () => hs(e.source, "$source", l), i = () => hs(e.seekRequest, "$seekRequest", l), [l, c] = rl();
  let o = /* @__PURE__ */ pe(null), f = /* @__PURE__ */ pe(""), u = /* @__PURE__ */ pe(!1), v = /* @__PURE__ */ pe("root"), d = /* @__PURE__ */ pe(!1), h = /* @__PURE__ */ M(() => a(o)?.depths[a(v)] ?? 0), _ = /* @__PURE__ */ M(() => a(o)?.mainIds.indexOf(a(v)) ?? -1), x = /* @__PURE__ */ pe(!1), y = /* @__PURE__ */ pe(400), E = /* @__PURE__ */ pe(400), A = /* @__PURE__ */ pe(!1);
  Et(() => {
    L(A, e.host.hasAttribute("compact"), !0);
    const k = new MutationObserver(() => {
      L(A, e.host.hasAttribute("compact"), !0);
    });
    return k.observe(e.host, { attributes: !0, attributeFilter: ["compact"] }), () => k.disconnect();
  });
  let j = /* @__PURE__ */ pe(void 0), z = /* @__PURE__ */ M(() => a(o)?.tab.nodes[a(v)]?.fen ?? ""), I = /* @__PURE__ */ M(() => r()?.fen === a(z) ? r() : null), D = /* @__PURE__ */ pe(kr({})), J = /* @__PURE__ */ M(() => a(o)?.scores ?? []), ue = /* @__PURE__ */ M(() => a(I) ? { ...a(I), mateWinner: null } : a(D)[a(v)] ?? (a(_) >= 0 ? a(J)[a(_)] : null)), le = /* @__PURE__ */ M(() => !!a(I) || Object.values(a(D)).some(Boolean) || a(J).some(Boolean)), C = /* @__PURE__ */ pe(""), te = "", we = -10, Pe = null;
  kl(() => {
    const k = a(z), N = a(h), P = a(o);
    It(() => {
      L(C, P === Pe && Math.abs(N - we) === 1 ? te : "", !0), te = k, we = N, Pe = P;
    });
  }), Et(() => {
    a(o), It(() => {
      L(D, {}, !0);
    });
  }), Et(() => {
    if (a(I)) {
      const k = a(I).mate !== null ? { cp: null, mate: a(I).mate, mateWinner: null } : { cp: a(I).cp ?? 0, mate: null, mateWinner: null };
      It(() => {
        a(D)[a(v)] = k;
      });
    }
  });
  let Ie = /* @__PURE__ */ pe(!1);
  Et(() => {
    const k = window.matchMedia("(prefers-reduced-motion: reduce)"), N = () => {
      L(Ie, k.matches, !0);
    };
    return N(), k.addEventListener("change", N), () => k.removeEventListener("change", N);
  });
  let Te = /* @__PURE__ */ M(() => !!a(I) && n() && !a(Ie)), he = /* @__PURE__ */ pe(null), Je = /* @__PURE__ */ M(() => a(Te) && a(he)?.root === a(z) ? a(he).before : a(z)), Le = /* @__PURE__ */ M(() => {
    if (!a(Je)) return null;
    const k = new Yr(a(Je));
    return k.isCheck() ? k.board().flat().find((N) => N?.type === "k" && N.color === k.turn())?.square ?? null : null;
  });
  Et(() => {
    const k = a(z), N = a(Te);
    if (L(he, null), !N || !k) return;
    let P = 0, G = new Yr(k), ge = [];
    const ne = () => {
      if (P >= Math.min(6, ge.length) && (P = 0, G = new Yr(k), ge = It(() => [...a(I)?.pv ?? []])), !ge.length) {
        L(he, null);
        return;
      }
      try {
        const Se = ge[P], Ae = G.fen(), Ue = G.move({
          from: Se.slice(0, 2),
          to: Se.slice(2, 4),
          promotion: Se[4]
        });
        L(
          he,
          {
            piece: Ue.color === "w" ? Ue.piece.toUpperCase() : Ue.piece,
            from: Ue.from,
            to: Ue.to,
            key: k + P + Se,
            root: k,
            before: Ae
          },
          !0
        ), P++;
      } catch {
        P = 0, G = new Yr(k), L(he, null);
      }
    };
    ne();
    const oe = setInterval(ne, 850);
    return () => clearInterval(oe);
  });
  let gt = /* @__PURE__ */ M(() => a(_) >= 0 ? a(o)?.clocks[a(_)] : null), Oe = /* @__PURE__ */ M(() => a(_) >= 0 ? a(o)?.times[a(_)] : null), Qe, xe = /* @__PURE__ */ M(() => a(o) ? { ...a(o).tab, currentId: a(v) } : null);
  function de(k) {
    let N = 0;
    const P = new ResizeObserver(() => {
      cancelAnimationFrame(N), N = requestAnimationFrame(() => {
        L(y, k.clientWidth, !0), L(E, k.clientHeight, !0);
      });
    });
    return P.observe(k), {
      destroy() {
        P.disconnect(), cancelAnimationFrame(N);
      }
    };
  }
  Et(() => {
    const { pgn: k, src: N, admitted: P, controlled: G } = s(), ge = new AbortController();
    It(() => {
      L(x, !1), L(o, null), L(f, ""), L(v, "root"), L(u, !!N);
    });
    const ne = (oe) => {
      if (!ge.signal.aborted) {
        try {
          oe.trim() && L(o, Ai(oe));
        } catch {
          L(f, "Unable to read this PGN. Check the moves and try again.");
        }
        L(u, !1);
      }
    };
    return G ? (L(o, G.game), L(u, !1)) : P ? (L(o, P.game), L(u, !1)) : N ? fetch(N, { signal: ge.signal }).then((oe) => {
      if (!oe.ok) throw new Error(String(oe.status));
      return oe.text();
    }).then(ne).catch(() => {
      ge.signal.aborted || (L(f, "Unable to load this game."), L(u, !1));
    }) : ne(k), () => ge.abort();
  }), Et(() => {
    const k = i(), N = s();
    a(o) && k !== Qe && It(() => {
      k.source === N && Ye(k.ply), Qe = k;
    });
  }), Et(() => {
    a(h), a(z), a(x), s(), It(e.changed);
  });
  function ke() {
    return { ply: a(h), fen: a(z), playing: a(x) };
  }
  function Ee(k, N) {
    const P = Ai(k.pgn);
    e.source.set({
      pgn: k.pgn,
      src: "",
      controlled: { envelope: k, loadId: N, game: P }
    });
  }
  function et(k) {
    if (!a(o)) throw new TypeError("No game loaded");
    if (!Number.isSafeInteger(k) || k < 0 || k > a(o).history.length) throw new RangeError("Ply is outside the main line");
    Ye(k);
  }
  function Fe() {
    if (!a(o)) throw new TypeError("No game loaded");
    a(o).tab.mainline[a(v)] || Be("root"), L(x, a(o).history.length > 0);
  }
  function lt() {
    L(x, !1);
  }
  Et(() => {
    if (!a(x) || !a(o)) return;
    const k = setInterval(
      () => {
        a(o)?.tab.mainline[a(v)] ? Be(a(o).tab.mainline[a(v)]) : L(x, !1);
      },
      700
    );
    return () => clearInterval(k);
  }), Et(() => {
    if (!a(o)) return;
    a(
      y
      // Recenter the selection when responsive move rows reflow.
    ), e.host.dispatchEvent(new CustomEvent("rungine-position", {
      detail: { ply: a(h), fen: a(z) },
      bubbles: !0,
      composed: !0
    }));
    let k = !1;
    return Ji().then(() => {
      if (k || !a(j)) return;
      const N = a(j).querySelector(".moves"), P = N?.querySelector(".current");
      if (!N) return;
      if (!P) {
        a(h) === 0 && (N.scrollTop = 0);
        return;
      }
      const G = P.getBoundingClientRect(), ge = N.getBoundingClientRect();
      N.scrollTop += G.top - ge.top - N.clientTop - (N.clientHeight - G.height) / 2;
    }), () => {
      k = !0;
    };
  });
  function je(k) {
    L(x, !1), Be(k);
  }
  function Be(k) {
    const N = e.host.shadowRoot?.activeElement;
    a(o)?.tab.nodes[k] && L(v, k, !0), Ji().then(() => {
      N instanceof HTMLButtonElement && N.disabled && N.closest(".viewer")?.focus({ preventScroll: !0 });
    });
  }
  function Ye(k) {
    const N = Math.max(0, Math.min(a(o)?.history.length ?? 0, Math.floor(k)));
    je(a(o)?.mainIds[N] ?? "root");
  }
  let Kt = /* @__PURE__ */ M(() => a(o)?.mainIds.at(-1) ?? "root");
  const yt = (k) => Ye(k.detail), T = () => {
    L(d, e.host.getAttribute("orientation") === "black");
  };
  Et(() => (T(), e.host.addEventListener("rungine-goto", yt), e.host.addEventListener("rungine-orientation", T), () => {
    e.host.removeEventListener("rungine-goto", yt), e.host.removeEventListener("rungine-orientation", T);
  }));
  function O(k) {
    if (k.defaultPrevented || k.target instanceof Element && k.target.closest('input, select, textarea, [contenteditable]:not([contenteditable="false"])') || !a(o)) return;
    const N = a(o).tab.nodes[a(v)], P = N.parentId ? a(o).tab.nodes[N.parentId].children : [], G = P.indexOf(a(v));
    if (k.key === "ArrowLeft") je(N.parentId ?? "root");
    else if (k.key === "ArrowRight") je(a(o).tab.mainline[a(v)] ?? a(v));
    else if (k.key === "Home") Ye(0);
    else if (k.key === "End") Ye(a(o).history.length);
    else if (k.key === "ArrowUp") je(P[Math.max(0, G - 1)] ?? a(v));
    else if (k.key === "ArrowDown") je(P[Math.min(P.length - 1, G + 1)] ?? a(v));
    else return;
    k.preventDefault();
  }
  var R = { position: ke, loadEnvelope: Ee, seek: et, play: Fe, pause: lt }, $ = yf();
  let X;
  var ee = K($);
  {
    var _e = (k) => {
      var N = ff();
      Q(k, N);
    }, ct = (k) => {
      var N = uf(), P = K(N);
      ce(() => Me(P, a(f))), Q(k, N);
    }, ft = (k) => {
      var N = bf(), P = yr(N), G = K(P), ge = K(G), ne = K(ge), oe = W(ge, 2), Se = K(oe), Ae = W(G), Ue = K(Ae), Bt = W(P, 2), hr = K(Bt), Zt = W(Bt, 2), $r = K(Zt), dr = K($r);
      {
        var Sr = (me) => {
          var rt = hf(), rr = K(rt);
          {
            let Cr = /* @__PURE__ */ M(() => a(ue)?.cp ?? null), gn = /* @__PURE__ */ M(() => a(ue)?.mate ?? null), jn = /* @__PURE__ */ M(() => a(ue)?.mateWinner ?? null);
            of(rr, {
              get flipped() {
                return a(d);
              },
              get cp() {
                return a(Cr);
              },
              get mate() {
                return a(gn);
              },
              get mateWinner() {
                return a(jn);
              }
            });
          }
          Q(me, rt);
        };
        ye(dr, (me) => {
          a(le) && me(Sr);
        });
      }
      var Ze = W(dr, 2);
      {
        let me = /* @__PURE__ */ M(() => a(he) ? "" : a(C)), rt = /* @__PURE__ */ M(() => !a(he) && !!a(C)), rr = /* @__PURE__ */ M(() => a(xe).nodes[a(v)].uci || null), Cr = /* @__PURE__ */ M(() => Math.max(a(A) ? 4 : 12, Math.min(a(A) ? 80 : 44, (a(y) - (a(le) ? a(A) ? 12 : 32 : 0) - 20) / 8, a(A) ? (a(E) - 2) / 8 : 80)));
        Gc(Ze, {
          get flipped() {
            return a(d);
          },
          get fen() {
            return a(Je);
          },
          get motionFrom() {
            return a(me);
          },
          get animateMove() {
            return a(rt);
          },
          get checkSquare() {
            return a(Le);
          },
          get ghost() {
            return a(he);
          },
          get lastMove() {
            return a(rr);
          },
          get size() {
            return a(Cr);
          }
        });
      }
      Ss(Zt, (me) => de?.(me));
      var Xt = W(Zt, 2);
      {
        var Jt = (me) => {
          var rt = gf(), rr = K(rt);
          {
            var Cr = (mt) => {
              var nr = df(), Br = W(K(nr)), Ur = K(Br);
              ce(() => Me(Ur, a(gt).w)), Q(mt, nr);
            };
            ye(rr, (mt) => {
              a(gt)?.w && mt(Cr);
            });
          }
          var gn = W(rr, 2);
          {
            var jn = (mt) => {
              var nr = vf(), Br = W(K(nr)), Ur = K(Br);
              ce(() => Me(Ur, a(gt).b)), Q(mt, nr);
            };
            ye(gn, (mt) => {
              a(gt)?.b && mt(jn);
            });
          }
          var zs = W(gn, 2);
          {
            var ls = (mt) => {
              var nr = pf(), Br = W(K(nr)), Ur = K(Br);
              ce(() => Me(Ur, a(Oe))), Q(mt, nr);
            };
            ye(zs, (mt) => {
              a(Oe) && mt(ls);
            });
          }
          Q(me, rt);
        };
        ye(Xt, (me) => {
          (a(gt)?.w || a(gt)?.b || a(Oe)) && me(Jt);
        });
      }
      var xt = W(Xt, 2), er = K(xt), Kr = W(er, 2), Ar = W(Kr, 2), pn = K(Ar), m = K(pn);
      {
        var Ce = (me) => {
          var rt = mf();
          Q(me, rt);
        }, De = (me) => {
          var rt = _f();
          Q(me, rt);
        };
        ye(m, (me) => {
          a(x) ? me(Ce) : me(De, -1);
        });
      }
      var tr = W(pn, 1, !0), S = W(Ar, 2), Ut = W(S, 2), Re = W(Ut, 2), Pt = W(Re, 2), Us = K(Pt), ht = W(xt, 2), os = K(ht);
      {
        let me = /* @__PURE__ */ M(() => !a(A)), rt = /* @__PURE__ */ M(() => a(A) || Object.values(a(D)).some(Boolean)), rr = /* @__PURE__ */ M(() => a(_) >= 0 ? a(_) : 0);
        Tc(os, {
          get scores() {
            return a(J);
          },
          get points() {
            return a(me);
          },
          get showEmptyScore() {
            return a(rt);
          },
          get ply() {
            return a(rr);
          },
          get total() {
            return a(o).history.length;
          },
          onSeek: Ye
        });
      }
      var Fn = W(ht, 2), q = K(Fn);
      {
        let me = /* @__PURE__ */ M(() => a(A) ? 24 : void 0);
        rf(q, {
          get tab() {
            return a(xe);
          },
          get limit() {
            return a(me);
          },
          get annotations() {
            return a(o).annotations;
          },
          onSelect: je
        });
      }
      Xl(Fn, (me) => L(j, me), () => a(j)), ce(
        (me) => {
          F(G, "title", "".concat(a(o).headers.White ?? "White", " vs ").concat(a(o).headers.Black ?? "Black")), Me(ne, a(o).headers.White ?? "White"), Me(Se, a(o).headers.Black ?? "Black"), Me(Ue, a(o).headers.Result ?? "*"), Me(hr, me), er.disabled = a(h) === 0, Kr.disabled = a(h) === 0, F(Ar, "aria-label", a(x) ? "Pause" : "Play"), Me(tr, a(x) ? "Pause" : "Play"), S.disabled = !a(xe).mainline[a(v)], Ut.disabled = a(v) === a(Kt), Me(Us, "".concat(a(h) ?? "", " / ").concat(a(o).history.length ?? ""));
        },
        [
          () => [
            a(o).headers.Event,
            a(o).headers.Date?.includes("?") ? "" : a(o).headers.Date?.replaceAll(".", "·")
          ].filter(Boolean).join(" · ")
        ]
      ), it("click", er, () => Ye(0)), it("click", Kr, () => je(a(xe).nodes[a(v)].parentId ?? "root")), it("click", Ar, () => {
        a(o).tab.mainline[a(v)] || Be("root"), L(x, !a(x));
      }), it("click", S, () => je(a(xe).mainline[a(v)])), it("click", Ut, () => Ye(a(o).history.length)), it("click", Re, () => {
        L(d, !a(d));
      }), Q(k, N);
    }, ut = (k) => {
      var N = wf();
      Q(k, N);
    };
    ye(ee, (k) => {
      a(u) ? k(_e) : a(f) ? k(ct, 1) : a(o) && a(xe) ? k(ft, 2) : k(ut, -1);
    });
  }
  ce(
    (k) => {
      X = Vt($, 1, "viewer svelte-1fb4h7", null, X, k), F($, "data-fen", a(z)), F($, "data-ply", a(h)), F($, "data-analysis-fen", a(I) ? a(z) : void 0), F($, "data-game-id", (s().controlled?.envelope ?? s().admitted?.selected)?.gameId), F($, "data-run-id", (s().controlled?.envelope ?? s().admitted?.selected)?.runId);
    },
    [
      () => ({
        annotated: !!a(o)?.scores.some(Boolean) || !!a(o)?.clocks.some((k) => k.w || k.b)
      })
    ]
  ), it("keydown", $, O), Q(t, $);
  var tt = qn(R);
  return c(), tt;
}
$s(["keydown", "click"]);
const Ef = 256 * 1024, Ms = 192 * 1024, Sf = 128, Af = new TextEncoder();
function Gt(t) {
  throw new TypeError("Invalid GameEnvelope: ".concat(t));
}
function Bs(t, e) {
  return (t === null || typeof t != "object" || Array.isArray(t)) && Gt(e), t;
}
function da(t, e) {
  return (typeof t != "number" || !Number.isSafeInteger(t) || t < 0) && Gt(e), t;
}
function Ns(t, e) {
  return (typeof t != "string" || !t.length || t.length > 256 || [...t].length > Sf || /[\u0000-\u001f\u007f]/u.test(t)) && Gt(e), t;
}
function Ui(t, e, r) {
  return (typeof t != "string" || t.length > r || Af.encode(t).length > r) && Gt(e), t;
}
function mo(t, e) {
  return (typeof t != "string" || !/^[a-f0-9]{64}$/.test(t)) && Gt(e), t;
}
function va(t, e) {
  const r = Bs(t, e);
  return {
    name: r.name === null ? null : Ui(r.name, "".concat(e, ".name"), 256),
    version: r.version === null ? null : Ns(r.version, "".concat(e, ".version")),
    binarySha256: r.binarySha256 === null ? null : mo(r.binarySha256, "".concat(e, ".binarySha256"))
  };
}
function Cf(t) {
  const e = Bs(t, "provenance");
  return e.kind !== "inline" && e.kind !== "runner-live-feed" && Gt("provenance.kind"), {
    kind: e.kind,
    sourceId: e.sourceId === null ? null : Ns(e.sourceId, "provenance.sourceId"),
    white: va(e.white, "provenance.white"),
    black: va(e.black, "provenance.black")
  };
}
function Mf(t) {
  if (t == null) return null;
  const e = Bs(t, "score");
  return (e.unit !== "cp" && e.unit !== "mate" || e.pov !== "white" || e.bound !== "exact" && e.bound !== "lower" && e.bound !== "upper" || typeof e.value != "number" || !Number.isSafeInteger(e.value) || e.unit === "mate" && e.value === 0) && Gt("score"), { unit: e.unit, value: e.value, pov: "white", bound: e.bound };
}
function If(t, e) {
  return Ui(t, "serialized bytes", e), Bs(JSON.parse(t), "object");
}
function Tf(t) {
  return t === "1-0" || t === "0-1" || t === "1/2-1/2";
}
function Ci(t) {
  const e = If(t, Ef);
  e.version !== 1 && Gt("version");
  const r = {
    version: 1,
    runId: Ns(e.runId, "runId"),
    gameId: Ns(e.gameId, "gameId"),
    epoch: da(e.epoch, "epoch"),
    revision: da(e.revision, "revision"),
    pgn: Ui(e.pgn, "pgn", Ms),
    contentSha256: mo(e.contentSha256, "contentSha256"),
    provenance: Cf(e.provenance),
    score: Mf(e.score)
  };
  return e.state === "finished" ? (Tf(e.result) || Gt("finished result"), { ...r, state: e.state, result: e.result }) : (e.state !== "scheduled" && e.state !== "running" && e.state !== "interrupted" && Gt("state"), e.result !== void 0 && e.result !== null && Gt("non-final result"), { ...r, state: e.state, result: null });
}
const pa = 512, ii = 4 * 1024 * 1024, Nf = 1024 * 1024;
class fn extends Error {
  constructor(e, r, n) {
    const s = n instanceof Error ? n.message : String(n);
    super(s, { cause: n }), this.name = "PackAdmissionError", this.code = e, this.runId = r?.runId ?? null, this.gameId = r?.gameId ?? null;
  }
  toJSON() {
    return { code: this.code, runId: this.runId, gameId: this.gameId, cause: this.message };
  }
}
function st(t, e, r) {
  throw new fn(t, e, r);
}
function ga(t) {
  if (!t || typeof t != "object" || Array.isArray(t)) throw new TypeError("Expected an object");
  return t;
}
function Pf(t) {
  if (typeof t != "string" || t.length > 512 || !t.endsWith(".pgn") || t.split("/").some((e) => e.length > 128 || !/^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(e) || e.endsWith(".") || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(e)))
    throw new TypeError("Expected a safe relative PGN filename");
  return t;
}
async function ma(t, e, r) {
  if (t instanceof Uint8Array)
    return t.byteLength > e && st("size", r, "Decoded bytes exceed ".concat(e)), new Uint8Array(t);
  (!t.ok || !t.body) && st("load", r, "Unreadable response (".concat(t.status, ")"));
  const n = t.body.getReader(), s = new Uint8Array(e);
  let i = 0;
  try {
    for (; ; ) {
      const { value: l, done: c } = await n.read();
      if (c) break;
      i + l.byteLength > e && st("size", r, "Decoded bytes exceed ".concat(e)), s.set(l, i), i += l.byteLength;
    }
  } catch (l) {
    throw await n.cancel().catch(() => {
    }), l;
  } finally {
    n.releaseLock();
  }
  return s.slice(0, i);
}
function _a(t, e) {
  try {
    return new TextDecoder("utf-8", { fatal: !0, ignoreBOM: !0 }).decode(t);
  } catch (r) {
    return st("utf8", e, r);
  }
}
async function Of(t, e, r) {
  let n;
  try {
    const v = ga(JSON.parse(_a(await ma(t, Nf, null), null)));
    (v.version !== 1 || !Array.isArray(v.games) || !v.games.length || v.games.length > pa) && st("manifest", null, "Expected version 1 and 1–".concat(pa, " games")), n = v.games;
  } catch (v) {
    if (v instanceof fn) throw v;
    return st("manifest", null, v);
  }
  const s = /* @__PURE__ */ new Set();
  let i = 0;
  const l = n.map((v) => {
    let d = null;
    try {
      const h = ga(v);
      d = { runId: typeof h.runId == "string" ? h.runId : "", gameId: typeof h.sourceGameId == "string" ? h.sourceGameId : "" };
      const _ = Ci(JSON.stringify({
        version: 1,
        ...d,
        epoch: 0,
        revision: 0,
        state: "interrupted",
        result: null,
        pgn: "",
        contentSha256: h.contentSha256,
        provenance: h.provenance
      })), x = JSON.stringify([_.runId, _.gameId]);
      s.has(x) && st("duplicate", d, "Repeated (runId, gameId)"), s.add(x);
      let y;
      try {
        y = Pf(h.pgn);
      } catch (E) {
        return st("filename", d, E);
      }
      return (typeof h.bytes != "number" || !Number.isSafeInteger(h.bytes) || h.bytes < 0 || h.bytes > Ms) && st("size", d, "Expected PGN byte count at most ".concat(Ms)), i += h.bytes, i > ii && st("size", d, "Decoded PGN total exceeds ".concat(ii)), { envelope: _, path: y, bytes: h.bytes };
    } catch (h) {
      if (h instanceof fn) throw h;
      return st("envelope", d, h);
    }
  }), c = r ?? l[0].envelope;
  l.some(({ envelope: v }) => v.runId === c.runId && v.gameId === c.gameId) || st("selection", c, "Selected game is absent");
  const o = [];
  let f = 0;
  for (const v of l) {
    const d = v.envelope;
    try {
      const h = await ma(await e(v.path), Math.min(Ms, ii - f), d);
      f += h.byteLength, h.byteLength !== v.bytes && st("bytes", d, "Expected ".concat(v.bytes, " PGN bytes, got ").concat(h.byteLength));
      const _ = new Uint8Array(await crypto.subtle.digest("SHA-256", h));
      Array.from(_, (E) => E.toString(16).padStart(2, "0")).join("") !== d.contentSha256 && st("hash", d, "PGN SHA-256 mismatch");
      const y = _a(h, d);
      o.push(Ci(JSON.stringify({ ...d, pgn: y })));
    } catch (h) {
      if (h instanceof fn) throw h;
      return st("content", d, h);
    }
  }
  const u = o.find((v) => v.runId === c.runId && v.gameId === c.gameId);
  try {
    return { games: o, selected: u, game: Ai(u.pgn), integrity: "sha256-verified", independentlyAudited: !1 };
  } catch (v) {
    return st("pgn", u, v);
  }
}
let Rf = 0;
class _o extends HTMLElement {
  constructor() {
    super();
    Y(this, "source", fs({ pgn: "", src: "" }));
    Y(this, "seek", fs({ ply: 0, source: ms(this.source) }));
    Y(this, "line", fs(null));
    Y(this, "preview", fs(!0));
    Y(this, "app");
    Y(this, "inline", "");
    Y(this, "value");
    Y(this, "loadRevision", 0);
    Y(this, "instanceId", globalThis.crypto?.randomUUID?.() ?? "viewer-".concat(++Rf));
    this.attachShadow({ mode: "open" });
  }
  /** Seek the loaded game's mainline without reloading its PGN. */
  set ply(r) {
    this.seek.set({ ply: r, source: ms(this.source) });
  }
  /** A line is visible only while its FEN equals the shown position. */
  set analysis(r) {
    this.line.set(r);
  }
  set previewing(r) {
    this.preview.set(r);
  }
  get pgn() {
    return this.value ?? this.getAttribute("pgn") ?? this.inline;
  }
  set pgn(r) {
    this.value = String(r ?? ""), this.update();
  }
  connectedCallback() {
    const r = this.querySelector('script[type="application/x-chess-pgn"], template');
    this.inline = (r instanceof HTMLTemplateElement ? r.content.textContent : r?.textContent) ?? this.textContent ?? "", this.update(), this.mountViewer();
  }
  disconnectedCallback() {
    this.loadRevision++, this.app && (ta(this.app), this.app = void 0);
  }
  attributeChangedCallback(r) {
    r === "orientation" ? this.dispatchEvent(new Event("rungine-orientation")) : this.update();
  }
  goto(r) {
    this.ply = Math.max(0, Math.floor(r));
  }
  update() {
    this.loadRevision++, this.source.set({ pgn: this.pgn, src: this.getAttribute("src") ?? "" });
  }
  mountViewer() {
    this.app || di(() => {
      this.app = jl(kf, { target: this.shadowRoot, props: {
        source: this.source,
        host: this,
        seekRequest: this.seek,
        line: this.line,
        preview: this.preview,
        changed: () => this.publish({ type: "position", ...this.position() })
      } });
    });
  }
  position() {
    const r = ms(this.source), n = r.controlled?.envelope ?? r.admitted?.selected;
    return {
      instanceId: this.instanceId,
      loadId: r.controlled?.loadId ?? 0,
      runId: n?.runId ?? null,
      gameId: n?.gameId ?? null,
      ...this.app?.position() ?? { ply: 0, fen: "", playing: !1 }
    };
  }
  publish(r) {
    this.dispatchEvent(new CustomEvent("rungine-controller", { detail: r, bubbles: !0, composed: !0 }));
  }
  /** Each handle closes over its lifecycle, so a destroyed handle stays inert
   * even if a new controller later attaches to the same custom element.
   */
  get viewerController() {
    let r, n = 0;
    const s = () => r ? { ...r } : this.position(), i = (o, f = "command") => ({
      status: "error",
      code: f,
      message: o instanceof Error ? o.message : String(o),
      snapshot: s()
    }), l = (o, f = "command") => {
      if (r || !this.isConnected || !this.app) return i("Viewer is disconnected or destroyed", "destroyed");
      try {
        return di(o), { status: "ok", snapshot: s() };
      } catch (u) {
        return i(u, f);
      }
    }, c = (o) => {
      if (r) return i("Viewer is destroyed", "destroyed");
      if (o !== "white" && o !== "black") return i("Expected white or black", "orientation");
      const f = this.setOrientation;
      return typeof f == "function" ? l(() => f.call(this, o)) : { status: "unsupported", snapshot: s() };
    };
    return {
      configure: (o) => {
        if (o.instanceId !== void 0 && (typeof o.instanceId != "string" || !o.instanceId.trim())) throw new TypeError("Expected an instanceId");
        if (o.orientation !== void 0 && o.orientation !== "white" && o.orientation !== "black") throw new TypeError("Expected white or black");
        this.instanceId = o.instanceId ?? this.instanceId, this.mountViewer(), o.orientation && c(o.orientation);
        const f = [
          "load",
          "seek",
          "play",
          "pause",
          "snapshot",
          "destroy",
          ...typeof this.setOrientation == "function" ? ["orientation"] : []
        ];
        return { ...s(), protocolVersion: 1, capabilities: f };
      },
      snapshot: s,
      load: async (o) => {
        if (r || !this.isConnected) return i("Viewer is disconnected or destroyed", "destroyed");
        const f = ++this.loadRevision;
        ++n;
        let u;
        try {
          const v = Ci(JSON.stringify(o)), d = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v.pgn)));
          if (r || f !== this.loadRevision || !this.isConnected) u = { status: "superseded", snapshot: s() };
          else {
            if (Array.from(d, (h) => h.toString(16).padStart(2, "0")).join("") !== v.contentSha256) throw new TypeError("PGN SHA-256 mismatch");
            u = l(() => {
              this.app.loadEnvelope(v, f), this.value = v.pgn;
            }, "load");
          }
        } catch (v) {
          u = i(v, "load");
        }
        return r || this.publish({
          type: "load",
          ...u.snapshot,
          status: u.status,
          ...u.status === "error" ? { code: u.code, message: u.message } : {}
        }), u;
      },
      seek: async (o) => {
        const f = ++n, u = this.loadRevision;
        return await Promise.resolve(), r || f !== n || u !== this.loadRevision ? { status: "superseded", snapshot: s() } : l(() => this.app.seek(o?.ply), "seek");
      },
      play: () => l(() => this.app.play()),
      pause: () => l(() => this.app.pause()),
      setOrientation: c,
      destroy: () => {
        r || (l(() => this.app.pause()), r = s(), ++this.loadRevision, ++n, this.app && (ta(this.app), this.app = void 0), this.publish({ type: "destroy", ...r }));
      }
    };
  }
  /** Verify the entire archive and parse its selection before committing once.
   * A rejection leaves the current game, cursor and playback untouched.
   */
  async loadPack(r, n, s) {
    const i = ++this.loadRevision;
    try {
      const l = await Of(r, n, s);
      if (i !== this.loadRevision) throw new fn("superseded", s ?? l.selected, "A newer load replaced this request");
      this.value = l.selected.pgn;
      const c = { pgn: this.value, src: "", admitted: l };
      return this.seek.set({ ply: 0, source: c }), this.source.set(c), l;
    } catch (l) {
      const c = l instanceof fn ? l : new fn("load", s ?? null, l);
      throw this.dispatchEvent(new CustomEvent("rungine-pack-error", { detail: c.toJSON(), bubbles: !0, composed: !0 })), c;
    }
  }
}
Y(_o, "observedAttributes", ["pgn", "src", "orientation"]);
customElements.get("rungine-viewer") || customElements.define("rungine-viewer", _o);
const Ff = 1, ai = /* @__PURE__ */ new WeakMap();
function jf(t, e = {}) {
  const r = t.viewerController;
  if (t.localName !== "rungine-viewer" || !t.isConnected || !r)
    throw new TypeError("createViewer requires a connected rungine-viewer element");
  if (ai.has(t)) throw new TypeError("This element already has a controller");
  const n = r.configure(e), s = /* @__PURE__ */ new Set();
  let i = !1;
  const l = {
    ready: Promise.resolve(n),
    load: (c) => r.load(c),
    seek: (c) => r.seek(c),
    play: () => r.play(),
    pause: () => r.pause(),
    setOrientation: (c) => r.setOrientation(c),
    snapshot: () => r.snapshot(),
    on(c, o) {
      if (i) return () => {
      };
      const f = (v) => {
        const d = v.detail;
        d.type === c && o(d);
      }, u = () => {
        t.removeEventListener("rungine-controller", f), s.delete(u);
      };
      return t.addEventListener("rungine-controller", f), s.add(u), u;
    },
    destroy() {
      if (!i) {
        i = !0, r.destroy();
        for (const c of s) c();
        ai.delete(t);
      }
    }
  };
  return ai.set(t, l), queueMicrotask(() => {
    i || t.dispatchEvent(new CustomEvent("rungine-controller", {
      detail: { type: "ready", ...n },
      bubbles: !0,
      composed: !0
    }));
  }), l;
}
export {
  Ff as VIEWER_PROTOCOL_VERSION,
  jf as createViewer
};

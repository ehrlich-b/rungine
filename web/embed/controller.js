var ha = Object.defineProperty;
var Ss = (r) => {
  throw TypeError(r);
};
var da = (r, e, t) => e in r ? ha(r, e, { enumerable: !0, configurable: !0, writable: !0, value: t }) : r[e] = t;
var D = (r, e, t) => da(r, typeof e != "symbol" ? e + "" : e, t), mi = (r, e, t) => e.has(r) || Ss("Cannot " + t);
var v = (r, e, t) => (mi(r, e, "read from private field"), t ? t.call(r) : e.get(r)), $ = (r, e, t) => e.has(r) ? Ss("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(r) : e.set(r, t), B = (r, e, t, n) => (mi(r, e, "write to private field"), n ? n.call(r, t) : e.set(r, t), t), J = (r, e, t) => (mi(r, e, "access private method"), t);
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
var eo = Array.isArray, pa = Array.prototype.indexOf, Yr = Array.prototype.includes, fi = Array.from, to = Object.defineProperty, jr = Object.getOwnPropertyDescriptor, ro = Object.getOwnPropertyDescriptors, va = Object.prototype, ga = Array.prototype, ts = Object.getPrototypeOf, As = Object.isExtensible;
const kr = () => {
};
function _a(r) {
  for (var e = 0; e < r.length; e++)
    r[e]();
}
function no() {
  var r, e, t = new Promise((n, i) => {
    r = n, e = i;
  });
  return { promise: t, resolve: r, reject: e };
}
const Oe = 2, Zr = 4, ui = 8, io = 1 << 24, Mt = 16, gt = 32, sr = 64, Pi = 128, lt = 512, _e = 1024, Pe = 2048, Nt = 4096, qe = 8192, Xe = 16384, Or = 32768, Oi = 1 << 25, Xr = 65536, Ri = 1 << 17, ba = 1 << 18, sn = 1 << 19, ma = 1 << 20, It = 1 << 25, Mr = 65536, ei = 1 << 21, mn = 1 << 22, rr = 1 << 23, Er = Symbol("$state"), ya = Symbol("legacy props"), wa = Symbol(""), qt = new class extends Error {
  constructor() {
    super(...arguments);
    D(this, "name", "StaleReactionError");
    D(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
function ka() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Ea(r, e, t) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function xa(r) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Sa() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Aa(r) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Ca() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Ta(r) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function Ia() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Ma() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Na() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Pa() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
const Oa = 1, Ra = 2, so = 4, $a = 8, qa = 16, La = 1, Fa = 4, Da = 8, Ka = 16, Ua = 1, Ba = 2, we = Symbol(), oo = "http://www.w3.org/1999/xhtml";
function ja() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function za() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
function ao(r) {
  return r === this.v;
}
function rs(r, e) {
  return r != r ? e == e : r !== e || r !== null && typeof r == "object" || typeof r == "function";
}
function lo(r) {
  return !rs(r, this.v);
}
let Je = null;
function Jr(r) {
  Je = r;
}
function Mn(r, e = !1, t) {
  Je = {
    p: Je,
    i: !1,
    c: null,
    e: null,
    s: r,
    x: null,
    r: (
      /** @type {Effect} */
      z
    ),
    l: null
  };
}
function Nn(r) {
  var e = (
    /** @type {ComponentContext} */
    Je
  ), t = e.e;
  if (t !== null) {
    e.e = null;
    for (var n of t)
      Oo(n);
  }
  return r !== void 0 && (e.x = r), e.i = !0, Je = e.p, r ?? /** @type {T} */
  {};
}
function fo() {
  return !0;
}
let pr = [];
function uo() {
  var r = pr;
  pr = [], _a(r);
}
function nr(r) {
  if (pr.length === 0 && !_n) {
    var e = pr;
    queueMicrotask(() => {
      e === pr && uo();
    });
  }
  pr.push(r);
}
function Ha() {
  for (; pr.length > 0; )
    uo();
}
function co(r) {
  var e = z;
  if (e === null)
    return H.f |= rr, r;
  if (!(e.f & Or) && !(e.f & Zr))
    throw r;
  er(r, e);
}
function er(r, e) {
  for (; e !== null; ) {
    if (e.f & Pi) {
      if (!(e.f & Or))
        throw r;
      try {
        e.b.error(r);
        return;
      } catch (t) {
        r = t;
      }
    }
    e = e.parent;
  }
  throw r;
}
const Ga = -7169;
function le(r, e) {
  r.f = r.f & Ga | e;
}
function ns(r) {
  r.f & lt || r.deps === null ? le(r, _e) : le(r, Nt);
}
function ho(r) {
  if (r !== null)
    for (const e of r)
      !(e.f & Oe) || !(e.f & Mr) || (e.f ^= Mr, ho(
        /** @type {Derived} */
        e.deps
      ));
}
function po(r, e, t) {
  r.f & Pe ? e.add(r) : r.f & Nt && t.add(r), ho(r.deps), le(r, _e);
}
function vo(r, e, t) {
  if (r == null)
    return e(void 0), kr;
  const n = or(
    () => r.subscribe(
      e,
      // @ts-expect-error
      t
    )
  );
  return n.unsubscribe ? () => n.unsubscribe() : n;
}
const Ur = [];
function Va(r, e = kr) {
  let t = null;
  const n = /* @__PURE__ */ new Set();
  function i(l) {
    if (rs(r, l) && (r = l, t)) {
      const o = !Ur.length;
      for (const f of n)
        f[1](), Ur.push(f, r);
      if (o) {
        for (let f = 0; f < Ur.length; f += 2)
          Ur[f][0](Ur[f + 1]);
        Ur.length = 0;
      }
    }
  }
  function s(l) {
    i(l(
      /** @type {T} */
      r
    ));
  }
  function a(l, o = kr) {
    const f = [l, o];
    return n.add(f), n.size === 1 && (t = e(i, s) || kr), l(
      /** @type {T} */
      r
    ), () => {
      n.delete(f), n.size === 0 && t && (t(), t = null);
    };
  }
  return { set: i, update: s, subscribe: a };
}
function go(r) {
  let e;
  return vo(r, (t) => e = t)(), e;
}
let Dn = !1, $i = Symbol();
function Wa(r, e, t) {
  const n = t[e] ?? (t[e] = {
    store: null,
    source: /* @__PURE__ */ Ao(void 0),
    unsubscribe: kr
  });
  if (n.store !== r && !($i in t))
    if (n.unsubscribe(), n.store = r ?? null, r == null)
      n.source.v = void 0, n.unsubscribe = kr;
    else {
      var i = !0;
      n.unsubscribe = vo(r, (s) => {
        i ? n.source.v = s : L(n.source, s);
      }), i = !1;
    }
  return r && $i in t ? go(r) : u(n.source);
}
function Qa() {
  const r = {};
  function e() {
    fs(() => {
      for (var t in r)
        r[t].unsubscribe();
      to(r, $i, {
        enumerable: !1,
        value: !0
      });
    });
  }
  return [r, e];
}
function Ya(r) {
  var e = Dn;
  try {
    return Dn = !1, [r(), Dn];
  } finally {
    Dn = e;
  }
}
const hr = /* @__PURE__ */ new Set();
let j = null, dt = null, qi = null, _n = !1, yi = !1, Br = null, zn = null;
var Cs = 0;
let Za = 1;
var zr, Hr, _r, Lt, St, En, Ve, xn, Zt, Ft, At, Gr, Vr, br, pe, Hn, _o, Gn, Li, Vn, Xa;
const ii = class ii {
  constructor() {
    $(this, pe);
    D(this, "id", Za++);
    /**
     * The current values of any signals that are updated in this batch.
     * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
     * They keys of this map are identical to `this.#previous`
     * @type {Map<Value, [any, boolean]>}
     */
    D(this, "current", /* @__PURE__ */ new Map());
    /**
     * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
     * They keys of this map are identical to `this.#current`
     * @type {Map<Value, any>}
     */
    D(this, "previous", /* @__PURE__ */ new Map());
    /**
     * When the batch is committed (and the DOM is updated), we need to remove old branches
     * and append new ones by calling the functions added inside (if/each/key/etc) blocks
     * @type {Set<(batch: Batch) => void>}
     */
    $(this, zr, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    $(this, Hr, /* @__PURE__ */ new Set());
    /**
     * Callbacks that should run only when a fork is committed.
     * @type {Set<(batch: Batch) => void>}
     */
    $(this, _r, /* @__PURE__ */ new Set());
    /**
     * Async effects that are currently in flight
     * @type {Map<Effect, number>}
     */
    $(this, Lt, /* @__PURE__ */ new Map());
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    $(this, St, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    $(this, En, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    $(this, Ve, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    $(this, xn, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    $(this, Zt, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    $(this, Ft, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    $(this, At, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    $(this, Gr, /* @__PURE__ */ new Set());
    D(this, "is_fork", !1);
    $(this, Vr, !1);
    /** @type {Set<Batch>} */
    $(this, br, /* @__PURE__ */ new Set());
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(e) {
    v(this, At).has(e) || v(this, At).set(e, { d: [], m: [] }), v(this, Gr).delete(e);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(e, t = (n) => this.schedule(n)) {
    var n = v(this, At).get(e);
    if (n) {
      v(this, At).delete(e);
      for (var i of n.d)
        le(i, Pe), t(i);
      for (i of n.m)
        le(i, Nt), t(i);
    }
    v(this, Gr).add(e);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(e, t, n = !1) {
    e.v !== we && !this.previous.has(e) && this.previous.set(e, e.v), e.f & rr || (this.current.set(e, [t, n]), dt?.set(e, t)), this.is_fork || (e.v = t);
  }
  activate() {
    j = this;
  }
  deactivate() {
    j = null, dt = null;
  }
  flush() {
    try {
      yi = !0, j = this, J(this, pe, Gn).call(this);
    } finally {
      Cs = 0, qi = null, Br = null, zn = null, yi = !1, j = null, dt = null, xr.clear();
    }
  }
  discard() {
    for (const e of v(this, Hr)) e(this);
    v(this, Hr).clear(), v(this, _r).clear(), hr.delete(this);
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(e) {
    v(this, xn).push(e);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(e, t) {
    let n = v(this, Lt).get(t) ?? 0;
    if (v(this, Lt).set(t, n + 1), e) {
      let i = v(this, St).get(t) ?? 0;
      v(this, St).set(t, i + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   * @param {boolean} skip - whether to skip updates (because this is triggered by a stale reaction)
   */
  decrement(e, t, n) {
    let i = v(this, Lt).get(t) ?? 0;
    if (i === 1 ? v(this, Lt).delete(t) : v(this, Lt).set(t, i - 1), e) {
      let s = v(this, St).get(t) ?? 0;
      s === 1 ? v(this, St).delete(t) : v(this, St).set(t, s - 1);
    }
    v(this, Vr) || n || (B(this, Vr, !0), nr(() => {
      B(this, Vr, !1), this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(e, t) {
    for (const n of e)
      v(this, Zt).add(n);
    for (const n of t)
      v(this, Ft).add(n);
    e.clear(), t.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(e) {
    v(this, zr).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(e) {
    v(this, Hr).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  on_fork_commit(e) {
    v(this, _r).add(e);
  }
  run_fork_commit_callbacks() {
    for (const e of v(this, _r)) e(this);
    v(this, _r).clear();
  }
  settled() {
    return (v(this, En) ?? B(this, En, no())).promise;
  }
  static ensure() {
    if (j === null) {
      const e = j = new ii();
      yi || (hr.add(j), _n || nr(() => {
        j === e && e.flush();
      }));
    }
    return j;
  }
  apply() {
    {
      dt = null;
      return;
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(e) {
    if (qi = e, e.b?.is_pending && e.f & (Zr | ui | io) && !(e.f & Or)) {
      e.b.defer_effect(e);
      return;
    }
    for (var t = e; t.parent !== null; ) {
      t = t.parent;
      var n = t.f;
      if (Br !== null && t === z && (H === null || !(H.f & Oe)))
        return;
      if (n & (sr | gt)) {
        if (!(n & _e))
          return;
        t.f ^= _e;
      }
    }
    v(this, Ve).push(t);
  }
};
zr = new WeakMap(), Hr = new WeakMap(), _r = new WeakMap(), Lt = new WeakMap(), St = new WeakMap(), En = new WeakMap(), Ve = new WeakMap(), xn = new WeakMap(), Zt = new WeakMap(), Ft = new WeakMap(), At = new WeakMap(), Gr = new WeakMap(), Vr = new WeakMap(), br = new WeakMap(), pe = new WeakSet(), Hn = function() {
  return this.is_fork || v(this, St).size > 0;
}, _o = function() {
  for (const n of v(this, br))
    for (const i of v(n, St).keys()) {
      for (var e = !1, t = i; t.parent !== null; ) {
        if (v(this, At).has(t)) {
          e = !0;
          break;
        }
        t = t.parent;
      }
      if (!e)
        return !0;
    }
  return !1;
}, Gn = function() {
  var l;
  if (Cs++ > 1e3 && (hr.delete(this), Ja()), !J(this, pe, Hn).call(this)) {
    for (const o of v(this, Zt))
      v(this, Ft).delete(o), le(o, Pe), this.schedule(o);
    for (const o of v(this, Ft))
      le(o, Nt), this.schedule(o);
  }
  const e = v(this, Ve);
  B(this, Ve, []), this.apply();
  var t = Br = [], n = [], i = zn = [];
  for (const o of e)
    try {
      J(this, pe, Li).call(this, o, t, n);
    } catch (f) {
      throw yo(o), f;
    }
  if (j = null, i.length > 0) {
    var s = ii.ensure();
    for (const o of i)
      s.schedule(o);
  }
  if (Br = null, zn = null, J(this, pe, Hn).call(this) || J(this, pe, _o).call(this)) {
    J(this, pe, Vn).call(this, n), J(this, pe, Vn).call(this, t);
    for (const [o, f] of v(this, At))
      mo(o, f);
  } else {
    v(this, Lt).size === 0 && hr.delete(this), v(this, Zt).clear(), v(this, Ft).clear();
    for (const o of v(this, zr)) o(this);
    v(this, zr).clear(), Ts(n), Ts(t), v(this, En)?.resolve();
  }
  var a = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    j
  );
  if (v(this, Ve).length > 0) {
    const o = a ?? (a = this);
    v(o, Ve).push(...v(this, Ve).filter((f) => !v(o, Ve).includes(f)));
  }
  a !== null && (hr.add(a), J(l = a, pe, Gn).call(l));
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
Li = function(e, t, n) {
  e.f ^= _e;
  for (var i = e.first; i !== null; ) {
    var s = i.f, a = (s & (gt | sr)) !== 0, l = a && (s & _e) !== 0, o = l || (s & qe) !== 0 || v(this, At).has(i);
    if (!o && i.fn !== null) {
      a ? i.f ^= _e : s & Zr ? t.push(i) : On(i) && (s & Mt && v(this, Ft).add(i), rn(i));
      var f = i.first;
      if (f !== null) {
        i = f;
        continue;
      }
    }
    for (; i !== null; ) {
      var c = i.next;
      if (c !== null) {
        i = c;
        break;
      }
      i = i.parent;
    }
  }
}, /**
 * @param {Effect[]} effects
 */
Vn = function(e) {
  for (var t = 0; t < e.length; t += 1)
    po(e[t], v(this, Zt), v(this, Ft));
}, Xa = function() {
  var c, p, h;
  for (const d of hr) {
    var e = d.id < this.id, t = [];
    for (const [y, [k, w]] of this.current) {
      if (d.current.has(y)) {
        var n = (
          /** @type {[any, boolean]} */
          d.current.get(y)[0]
        );
        if (e && k !== n)
          d.current.set(y, [k, w]);
        else
          continue;
      }
      t.push(y);
    }
    var i = [...d.current.keys()].filter((y) => !this.current.has(y));
    if (i.length === 0)
      e && d.discard();
    else if (t.length > 0) {
      if (e)
        for (const y of v(this, Gr))
          d.unskip_effect(y, (k) => {
            var w;
            k.f & (Mt | mn) ? d.schedule(k) : J(w = d, pe, Vn).call(w, [k]);
          });
      d.activate();
      var s = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map();
      for (var l of t)
        bo(l, i, s, a);
      a = /* @__PURE__ */ new Map();
      var o = [...d.current.keys()].filter(
        (y) => this.current.has(y) ? (
          /** @type {[any, boolean]} */
          this.current.get(y)[0] !== y
        ) : !0
      );
      for (const y of v(this, xn))
        !(y.f & (Xe | qe | Ri)) && is(y, o, a) && (y.f & (mn | Mt) ? (le(y, Pe), d.schedule(y)) : v(d, Zt).add(y));
      if (v(d, Ve).length > 0) {
        d.apply();
        for (var f of v(d, Ve))
          J(c = d, pe, Li).call(c, f, [], []);
        B(d, Ve, []);
      }
      d.deactivate();
    }
  }
  for (const d of hr)
    v(d, br).has(this) && (v(d, br).delete(this), v(d, br).size === 0 && !J(p = d, pe, Hn).call(p) && (d.activate(), J(h = d, pe, Gn).call(h)));
};
let Nr = ii;
function Fi(r) {
  var e = _n;
  _n = !0;
  try {
    var t;
    for (r && (j !== null && !j.is_fork && j.flush(), t = r()); ; ) {
      if (Ha(), j === null)
        return (
          /** @type {T} */
          t
        );
      j.flush();
    }
  } finally {
    _n = e;
  }
}
function Ja() {
  try {
    Ca();
  } catch (r) {
    er(r, qi);
  }
}
let $t = null;
function Ts(r) {
  var e = r.length;
  if (e !== 0) {
    for (var t = 0; t < e; ) {
      var n = r[t++];
      if (!(n.f & (Xe | qe)) && On(n) && ($t = /* @__PURE__ */ new Set(), rn(n), n.deps === null && n.first === null && n.nodes === null && n.teardown === null && n.ac === null && $o(n), $t?.size > 0)) {
        xr.clear();
        for (const i of $t) {
          if (i.f & (Xe | qe)) continue;
          const s = [i];
          let a = i.parent;
          for (; a !== null; )
            $t.has(a) && ($t.delete(a), s.push(a)), a = a.parent;
          for (let l = s.length - 1; l >= 0; l--) {
            const o = s[l];
            o.f & (Xe | qe) || rn(o);
          }
        }
        $t.clear();
      }
    }
    $t = null;
  }
}
function bo(r, e, t, n) {
  if (!t.has(r) && (t.add(r), r.reactions !== null))
    for (const i of r.reactions) {
      const s = i.f;
      s & Oe ? bo(
        /** @type {Derived} */
        i,
        e,
        t,
        n
      ) : s & (mn | Mt) && !(s & Pe) && is(i, e, n) && (le(i, Pe), ss(
        /** @type {Effect} */
        i
      ));
    }
}
function is(r, e, t) {
  const n = t.get(r);
  if (n !== void 0) return n;
  if (r.deps !== null)
    for (const i of r.deps) {
      if (Yr.call(e, i))
        return !0;
      if (i.f & Oe && is(
        /** @type {Derived} */
        i,
        e,
        t
      ))
        return t.set(
          /** @type {Derived} */
          i,
          !0
        ), !0;
    }
  return t.set(r, !1), !1;
}
function ss(r) {
  j.schedule(r);
}
function mo(r, e) {
  if (!(r.f & gt && r.f & _e)) {
    r.f & Pe ? e.d.push(r) : r.f & Nt && e.m.push(r), le(r, _e);
    for (var t = r.first; t !== null; )
      mo(t, e), t = t.next;
  }
}
function yo(r) {
  le(r, _e);
  for (var e = r.first; e !== null; )
    yo(e), e = e.next;
}
function el(r) {
  let e = 0, t = Pr(0), n;
  return () => {
    ls() && (u(t), us(() => (e === 0 && (n = or(() => r(() => bn(t)))), e += 1, () => {
      nr(() => {
        e -= 1, e === 0 && (n?.(), n = void 0, bn(t));
      });
    })));
  };
}
var tl = Xr | sn;
function rl(r, e, t, n) {
  new nl(r, e, t, n);
}
var it, es, st, mr, De, ot, $e, We, Dt, yr, Xt, Wr, Sn, An, Kt, si, ie, il, sl, ol, Di, Wn, Qn, Ki, Ui;
class nl {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(e, t, n, i) {
    $(this, ie);
    /** @type {Boundary | null} */
    D(this, "parent");
    D(this, "is_pending", !1);
    /**
     * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
     * Inherited from parent boundary, or defaults to identity.
     * @type {(error: unknown) => unknown}
     */
    D(this, "transform_error");
    /** @type {TemplateNode} */
    $(this, it);
    /** @type {TemplateNode | null} */
    $(this, es, null);
    /** @type {BoundaryProps} */
    $(this, st);
    /** @type {((anchor: Node) => void)} */
    $(this, mr);
    /** @type {Effect} */
    $(this, De);
    /** @type {Effect | null} */
    $(this, ot, null);
    /** @type {Effect | null} */
    $(this, $e, null);
    /** @type {Effect | null} */
    $(this, We, null);
    /** @type {DocumentFragment | null} */
    $(this, Dt, null);
    $(this, yr, 0);
    $(this, Xt, 0);
    $(this, Wr, !1);
    /** @type {Set<Effect>} */
    $(this, Sn, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    $(this, An, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    $(this, Kt, null);
    $(this, si, el(() => (B(this, Kt, Pr(v(this, yr))), () => {
      B(this, Kt, null);
    })));
    B(this, it, e), B(this, st, t), B(this, mr, (s) => {
      var a = (
        /** @type {Effect} */
        z
      );
      a.b = this, a.f |= Pi, n(s);
    }), this.parent = /** @type {Effect} */
    z.b, this.transform_error = i ?? this.parent?.transform_error ?? ((s) => s), B(this, De, cs(() => {
      J(this, ie, Di).call(this);
    }, tl));
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(e) {
    po(e, v(this, Sn), v(this, An));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!v(this, st).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(e, t) {
    J(this, ie, Ki).call(this, e, t), B(this, yr, v(this, yr) + e), !(!v(this, Kt) || v(this, Wr)) && (B(this, Wr, !0), nr(() => {
      B(this, Wr, !1), v(this, Kt) && en(v(this, Kt), v(this, yr));
    }));
  }
  get_effect_pending() {
    return v(this, si).call(this), u(
      /** @type {Source<number>} */
      v(this, Kt)
    );
  }
  /** @param {unknown} error */
  error(e) {
    if (!v(this, st).onerror && !v(this, st).failed)
      throw e;
    j?.is_fork ? (v(this, ot) && j.skip_effect(v(this, ot)), v(this, $e) && j.skip_effect(v(this, $e)), v(this, We) && j.skip_effect(v(this, We)), j.on_fork_commit(() => {
      J(this, ie, Ui).call(this, e);
    })) : J(this, ie, Ui).call(this, e);
  }
}
it = new WeakMap(), es = new WeakMap(), st = new WeakMap(), mr = new WeakMap(), De = new WeakMap(), ot = new WeakMap(), $e = new WeakMap(), We = new WeakMap(), Dt = new WeakMap(), yr = new WeakMap(), Xt = new WeakMap(), Wr = new WeakMap(), Sn = new WeakMap(), An = new WeakMap(), Kt = new WeakMap(), si = new WeakMap(), ie = new WeakSet(), il = function() {
  try {
    B(this, ot, at(() => v(this, mr).call(this, v(this, it))));
  } catch (e) {
    this.error(e);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
sl = function(e) {
  const t = v(this, st).failed;
  t && B(this, We, at(() => {
    t(
      v(this, it),
      () => e,
      () => () => {
      }
    );
  }));
}, ol = function() {
  const e = v(this, st).pending;
  e && (this.is_pending = !0, B(this, $e, at(() => e(v(this, it)))), nr(() => {
    var t = B(this, Dt, document.createDocumentFragment()), n = ir();
    t.append(n), B(this, ot, J(this, ie, Qn).call(this, () => at(() => v(this, mr).call(this, n)))), v(this, Xt) === 0 && (v(this, it).before(t), B(this, Dt, null), Sr(
      /** @type {Effect} */
      v(this, $e),
      () => {
        B(this, $e, null);
      }
    ), J(this, ie, Wn).call(
      this,
      /** @type {Batch} */
      j
    ));
  }));
}, Di = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), B(this, Xt, 0), B(this, yr, 0), B(this, ot, at(() => {
      v(this, mr).call(this, v(this, it));
    })), v(this, Xt) > 0) {
      var e = B(this, Dt, document.createDocumentFragment());
      ps(v(this, ot), e);
      const t = (
        /** @type {(anchor: Node) => void} */
        v(this, st).pending
      );
      B(this, $e, at(() => t(v(this, it))));
    } else
      J(this, ie, Wn).call(
        this,
        /** @type {Batch} */
        j
      );
  } catch (t) {
    this.error(t);
  }
}, /**
 * @param {Batch} batch
 */
Wn = function(e) {
  this.is_pending = !1, e.transfer_effects(v(this, Sn), v(this, An));
}, /**
 * @template T
 * @param {() => T} fn
 */
Qn = function(e) {
  var t = z, n = H, i = Je;
  Pt(v(this, De)), ut(v(this, De)), Jr(v(this, De).ctx);
  try {
    return Nr.ensure(), e();
  } catch (s) {
    return co(s), null;
  } finally {
    Pt(t), ut(n), Jr(i);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
Ki = function(e, t) {
  var n;
  if (!this.has_pending_snippet()) {
    this.parent && J(n = this.parent, ie, Ki).call(n, e, t);
    return;
  }
  B(this, Xt, v(this, Xt) + e), v(this, Xt) === 0 && (J(this, ie, Wn).call(this, t), v(this, $e) && Sr(v(this, $e), () => {
    B(this, $e, null);
  }), v(this, Dt) && (v(this, it).before(v(this, Dt)), B(this, Dt, null)));
}, /**
 * @param {unknown} error
 */
Ui = function(e) {
  v(this, ot) && (Ue(v(this, ot)), B(this, ot, null)), v(this, $e) && (Ue(v(this, $e)), B(this, $e, null)), v(this, We) && (Ue(v(this, We)), B(this, We, null));
  var t = v(this, st).onerror;
  let n = v(this, st).failed;
  var i = !1, s = !1;
  const a = () => {
    if (i) {
      za();
      return;
    }
    i = !0, s && Pa(), v(this, We) !== null && Sr(v(this, We), () => {
      B(this, We, null);
    }), J(this, ie, Qn).call(this, () => {
      J(this, ie, Di).call(this);
    });
  }, l = (o) => {
    try {
      s = !0, t?.(o, a), s = !1;
    } catch (f) {
      er(f, v(this, De) && v(this, De).parent);
    }
    n && B(this, We, J(this, ie, Qn).call(this, () => {
      try {
        return at(() => {
          var f = (
            /** @type {Effect} */
            z
          );
          f.b = this, f.f |= Pi, n(
            v(this, it),
            () => o,
            () => a
          );
        });
      } catch (f) {
        return er(
          f,
          /** @type {Effect} */
          v(this, De).parent
        ), null;
      }
    }));
  };
  nr(() => {
    var o;
    try {
      o = this.transform_error(e);
    } catch (f) {
      er(f, v(this, De) && v(this, De).parent);
      return;
    }
    o !== null && typeof o == "object" && typeof /** @type {any} */
    o.then == "function" ? o.then(
      l,
      /** @param {unknown} e */
      (f) => er(f, v(this, De) && v(this, De).parent)
    ) : l(o);
  });
};
function al(r, e, t, n) {
  const i = ci;
  var s = r.filter((h) => !h.settled);
  if (t.length === 0 && s.length === 0) {
    n(e.map(i));
    return;
  }
  var a = (
    /** @type {Effect} */
    z
  ), l = ll(), o = s.length === 1 ? s[0].promise : s.length > 1 ? Promise.all(s.map((h) => h.promise)) : null;
  function f(h) {
    l();
    try {
      n(h);
    } catch (d) {
      a.f & Xe || er(d, a);
    }
    ti();
  }
  if (t.length === 0) {
    o.then(() => f(e.map(i)));
    return;
  }
  var c = wo();
  function p() {
    Promise.all(t.map((h) => /* @__PURE__ */ fl(h))).then((h) => f([...e.map(i), ...h])).catch((h) => er(h, a)).finally(() => c());
  }
  o ? o.then(() => {
    l(), p(), ti();
  }) : p();
}
function ll() {
  var r = (
    /** @type {Effect} */
    z
  ), e = H, t = Je, n = (
    /** @type {Batch} */
    j
  );
  return function(s = !0) {
    Pt(r), ut(e), Jr(t), s && !(r.f & Xe) && (n?.activate(), n?.apply());
  };
}
function ti(r = !0) {
  Pt(null), ut(null), Jr(null), r && j?.deactivate();
}
function wo() {
  var r = (
    /** @type {Effect} */
    z
  ), e = (
    /** @type {Boundary} */
    r.b
  ), t = (
    /** @type {Batch} */
    j
  ), n = e.is_rendered();
  return e.update_pending_count(1, t), t.increment(n, r), (i = !1) => {
    e.update_pending_count(-1, t), t.decrement(n, r, i);
  };
}
// @__NO_SIDE_EFFECTS__
function ci(r) {
  var e = Oe | Pe;
  return z !== null && (z.f |= sn), {
    ctx: Je,
    deps: null,
    effects: null,
    equals: ao,
    f: e,
    fn: r,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      we
    ),
    wv: 0,
    parent: z,
    ac: null
  };
}
// @__NO_SIDE_EFFECTS__
function fl(r, e, t) {
  let n = (
    /** @type {Effect | null} */
    z
  );
  n === null && ka();
  var i = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), s = Pr(
    /** @type {V} */
    we
  ), a = !H, l = /* @__PURE__ */ new Map();
  return ml(() => {
    var o = (
      /** @type {Effect} */
      z
    ), f = no();
    i = f.promise;
    try {
      Promise.resolve(r()).then(f.resolve, f.reject).finally(ti);
    } catch (d) {
      f.reject(d), ti();
    }
    var c = (
      /** @type {Batch} */
      j
    );
    if (a) {
      if (o.f & Or)
        var p = wo();
      if (
        /** @type {Boundary} */
        n.b.is_rendered()
      )
        l.get(c)?.reject(qt), l.delete(c);
      else {
        for (const d of l.values())
          d.reject(qt);
        l.clear();
      }
      l.set(c, f);
    }
    const h = (d, y = void 0) => {
      if (p) {
        var k = y === qt;
        p(k);
      }
      if (!(y === qt || o.f & Xe)) {
        if (c.activate(), y)
          s.f |= rr, en(s, y);
        else {
          s.f & rr && (s.f ^= rr), en(s, d);
          for (const [w, A] of l) {
            if (l.delete(w), w === c) break;
            A.reject(qt);
          }
        }
        c.deactivate();
      }
    };
    f.promise.then(h, (d) => h(null, d || "unknown"));
  }), fs(() => {
    for (const o of l.values())
      o.reject(qt);
  }), new Promise((o) => {
    function f(c) {
      function p() {
        c === i ? o(s) : f(i);
      }
      c.then(p, p);
    }
    f(i);
  });
}
// @__NO_SIDE_EFFECTS__
function N(r) {
  const e = /* @__PURE__ */ ci(r);
  return Fo(e), e;
}
// @__NO_SIDE_EFFECTS__
function ko(r) {
  const e = /* @__PURE__ */ ci(r);
  return e.equals = lo, e;
}
function ul(r) {
  var e = r.effects;
  if (e !== null) {
    r.effects = null;
    for (var t = 0; t < e.length; t += 1)
      Ue(
        /** @type {Effect} */
        e[t]
      );
  }
}
function os(r) {
  var e, t = z, n = r.parent;
  if (!Ut && n !== null && n.f & (Xe | qe))
    return ja(), r.v;
  Pt(n);
  try {
    r.f &= ~Mr, ul(r), e = Bo(r);
  } finally {
    Pt(t);
  }
  return e;
}
function Eo(r) {
  var e = os(r);
  if (!r.equals(e) && (r.wv = Ko(), (!j?.is_fork || r.deps === null) && (j !== null ? j.capture(r, e, !0) : r.v = e, r.deps === null))) {
    le(r, _e);
    return;
  }
  Ut || (dt !== null ? (ls() || j?.is_fork) && dt.set(r, e) : ns(r));
}
function cl(r) {
  if (r.effects !== null)
    for (const e of r.effects)
      (e.teardown || e.ac) && (e.teardown?.(), e.ac?.abort(qt), e.teardown = kr, e.ac = null, yn(e, 0), hs(e));
}
function xo(r) {
  if (r.effects !== null)
    for (const e of r.effects)
      e.teardown && rn(e);
}
let Bi = /* @__PURE__ */ new Set();
const xr = /* @__PURE__ */ new Map();
let So = !1;
function Pr(r, e) {
  var t = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: r,
    reactions: null,
    equals: ao,
    rv: 0,
    wv: 0
  };
  return t;
}
// @__NO_SIDE_EFFECTS__
function ge(r, e) {
  const t = Pr(r);
  return Fo(t), t;
}
// @__NO_SIDE_EFFECTS__
function Ao(r, e = !1, t = !0) {
  const n = Pr(r);
  return e || (n.equals = lo), n;
}
function L(r, e, t = !1) {
  H !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!pt || H.f & Ri) && fo() && H.f & (Oe | Mt | mn | Ri) && (ft === null || !Yr.call(ft, r)) && Na();
  let n = t ? tr(e) : e;
  return en(r, n, zn);
}
function en(r, e, t = null) {
  if (!r.equals(e)) {
    xr.set(r, Ut ? e : r.v);
    var n = Nr.ensure();
    if (n.capture(r, e), r.f & Oe) {
      const i = (
        /** @type {Derived} */
        r
      );
      r.f & Pe && os(i), dt === null && ns(i);
    }
    r.wv = Ko(), Co(r, Pe, t), z !== null && z.f & _e && !(z.f & (gt | sr)) && (nt === null ? kl([r]) : nt.push(r)), !n.is_fork && Bi.size > 0 && !So && hl();
  }
  return e;
}
function hl() {
  So = !1;
  for (const r of Bi)
    r.f & _e && le(r, Nt), On(r) && rn(r);
  Bi.clear();
}
function dl(r, e = 1) {
  var t = u(r), n = e === 1 ? t++ : t--;
  return L(r, t), n;
}
function bn(r) {
  L(r, r.v + 1);
}
function Co(r, e, t) {
  var n = r.reactions;
  if (n !== null)
    for (var i = n.length, s = 0; s < i; s++) {
      var a = n[s], l = a.f, o = (l & Pe) === 0;
      if (o && le(a, e), l & Oe) {
        var f = (
          /** @type {Derived} */
          a
        );
        dt?.delete(f), l & Mr || (l & lt && (z === null || !(z.f & ei)) && (a.f |= Mr), Co(f, Nt, t));
      } else if (o) {
        var c = (
          /** @type {Effect} */
          a
        );
        l & Mt && $t !== null && $t.add(c), t !== null ? t.push(c) : ss(c);
      }
    }
}
function tr(r) {
  if (typeof r != "object" || r === null || Er in r)
    return r;
  const e = ts(r);
  if (e !== va && e !== ga)
    return r;
  var t = /* @__PURE__ */ new Map(), n = eo(r), i = /* @__PURE__ */ ge(0), s = Ar, a = (l) => {
    if (Ar === s)
      return l();
    var o = H, f = Ar;
    ut(null), Ns(s);
    var c = l();
    return ut(o), Ns(f), c;
  };
  return n && t.set("length", /* @__PURE__ */ ge(
    /** @type {any[]} */
    r.length
  )), new Proxy(
    /** @type {any} */
    r,
    {
      defineProperty(l, o, f) {
        (!("value" in f) || f.configurable === !1 || f.enumerable === !1 || f.writable === !1) && Ia();
        var c = t.get(o);
        return c === void 0 ? a(() => {
          var p = /* @__PURE__ */ ge(f.value);
          return t.set(o, p), p;
        }) : L(c, f.value, !0), !0;
      },
      deleteProperty(l, o) {
        var f = t.get(o);
        if (f === void 0) {
          if (o in l) {
            const c = a(() => /* @__PURE__ */ ge(we));
            t.set(o, c), bn(i);
          }
        } else
          L(f, we), bn(i);
        return !0;
      },
      get(l, o, f) {
        if (o === Er)
          return r;
        var c = t.get(o), p = o in l;
        if (c === void 0 && (!p || jr(l, o)?.writable) && (c = a(() => {
          var d = tr(p ? l[o] : we), y = /* @__PURE__ */ ge(d);
          return y;
        }), t.set(o, c)), c !== void 0) {
          var h = u(c);
          return h === we ? void 0 : h;
        }
        return Reflect.get(l, o, f);
      },
      getOwnPropertyDescriptor(l, o) {
        var f = Reflect.getOwnPropertyDescriptor(l, o);
        if (f && "value" in f) {
          var c = t.get(o);
          c && (f.value = u(c));
        } else if (f === void 0) {
          var p = t.get(o), h = p?.v;
          if (p !== void 0 && h !== we)
            return {
              enumerable: !0,
              configurable: !0,
              value: h,
              writable: !0
            };
        }
        return f;
      },
      has(l, o) {
        if (o === Er)
          return !0;
        var f = t.get(o), c = f !== void 0 && f.v !== we || Reflect.has(l, o);
        if (f !== void 0 || z !== null && (!c || jr(l, o)?.writable)) {
          f === void 0 && (f = a(() => {
            var h = c ? tr(l[o]) : we, d = /* @__PURE__ */ ge(h);
            return d;
          }), t.set(o, f));
          var p = u(f);
          if (p === we)
            return !1;
        }
        return c;
      },
      set(l, o, f, c) {
        var p = t.get(o), h = o in l;
        if (n && o === "length")
          for (var d = f; d < /** @type {Source<number>} */
          p.v; d += 1) {
            var y = t.get(d + "");
            y !== void 0 ? L(y, we) : d in l && (y = a(() => /* @__PURE__ */ ge(we)), t.set(d + "", y));
          }
        if (p === void 0)
          (!h || jr(l, o)?.writable) && (p = a(() => /* @__PURE__ */ ge(void 0)), L(p, tr(f)), t.set(o, p));
        else {
          h = p.v !== we;
          var k = a(() => tr(f));
          L(p, k);
        }
        var w = Reflect.getOwnPropertyDescriptor(l, o);
        if (w?.set && w.set.call(c, f), !h) {
          if (n && typeof o == "string") {
            var A = (
              /** @type {Source<number>} */
              t.get("length")
            ), C = Number(o);
            Number.isInteger(C) && C >= A.v && L(A, C + 1);
          }
          bn(i);
        }
        return !0;
      },
      ownKeys(l) {
        u(i);
        var o = Reflect.ownKeys(l).filter((p) => {
          var h = t.get(p);
          return h === void 0 || h.v !== we;
        });
        for (var [f, c] of t)
          c.v !== we && !(f in l) && o.push(f);
        return o;
      },
      setPrototypeOf() {
        Ma();
      }
    }
  );
}
var Is, To, Io, Mo;
function pl() {
  if (Is === void 0) {
    Is = window, To = /Firefox/.test(navigator.userAgent);
    var r = Element.prototype, e = Node.prototype, t = Text.prototype;
    Io = jr(e, "firstChild").get, Mo = jr(e, "nextSibling").get, As(r) && (r.__click = void 0, r.__className = void 0, r.__attributes = null, r.__style = void 0, r.__e = void 0), As(t) && (t.__t = void 0);
  }
}
function ir(r = "") {
  return document.createTextNode(r);
}
// @__NO_SIDE_EFFECTS__
function tn(r) {
  return (
    /** @type {TemplateNode | null} */
    Io.call(r)
  );
}
// @__NO_SIDE_EFFECTS__
function Pn(r) {
  return (
    /** @type {TemplateNode | null} */
    Mo.call(r)
  );
}
function Q(r, e) {
  return /* @__PURE__ */ tn(r);
}
function ji(r, e = !1) {
  {
    var t = /* @__PURE__ */ tn(r);
    return t instanceof Comment && t.data === "" ? /* @__PURE__ */ Pn(t) : t;
  }
}
function ae(r, e = 1, t = !1) {
  let n = r;
  for (; e--; )
    n = /** @type {TemplateNode} */
    /* @__PURE__ */ Pn(n);
  return n;
}
function vl(r) {
  r.textContent = "";
}
function No() {
  return !1;
}
function Po(r, e, t) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElementNS(oo, r, void 0)
  );
}
function as(r) {
  var e = H, t = z;
  ut(null), Pt(null);
  try {
    return r();
  } finally {
    ut(e), Pt(t);
  }
}
function gl(r) {
  z === null && (H === null && Aa(), Sa()), Ut && xa();
}
function _l(r, e) {
  var t = e.last;
  t === null ? e.last = e.first = r : (t.next = r, r.prev = t, e.last = r);
}
function Bt(r, e) {
  var t = z;
  t !== null && t.f & qe && (r |= qe);
  var n = {
    ctx: Je,
    deps: null,
    nodes: null,
    f: r | Pe | lt,
    first: null,
    fn: e,
    last: null,
    next: null,
    parent: t,
    b: t && t.b,
    prev: null,
    teardown: null,
    wv: 0,
    ac: null
  };
  j?.register_created_effect(n);
  var i = n;
  if (r & Zr)
    Br !== null ? Br.push(n) : Nr.ensure().schedule(n);
  else if (e !== null) {
    try {
      rn(n);
    } catch (a) {
      throw Ue(n), a;
    }
    i.deps === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    !(i.f & sn) && (i = i.first, r & Mt && r & Xr && i !== null && (i.f |= Xr));
  }
  if (i !== null && (i.parent = t, t !== null && _l(i, t), H !== null && H.f & Oe && !(r & sr))) {
    var s = (
      /** @type {Derived} */
      H
    );
    (s.effects ?? (s.effects = [])).push(i);
  }
  return n;
}
function ls() {
  return H !== null && !pt;
}
function fs(r) {
  const e = Bt(ui, null);
  return le(e, _e), e.teardown = r, e;
}
function dn(r) {
  gl();
  var e = (
    /** @type {Effect} */
    z.f
  ), t = !H && (e & gt) !== 0 && (e & Or) === 0;
  if (t) {
    var n = (
      /** @type {ComponentContext} */
      Je
    );
    (n.e ?? (n.e = [])).push(r);
  } else
    return Oo(r);
}
function Oo(r) {
  return Bt(Zr | ma, r);
}
function bl(r) {
  Nr.ensure();
  const e = Bt(sr | sn, r);
  return (t = {}) => new Promise((n) => {
    t.outro ? Sr(e, () => {
      Ue(e), n(void 0);
    }) : (Ue(e), n(void 0));
  });
}
function hi(r) {
  return Bt(Zr, r);
}
function ml(r) {
  return Bt(mn | sn, r);
}
function us(r, e = 0) {
  return Bt(ui | e, r);
}
function Se(r, e = [], t = [], n = []) {
  al(n, e, t, (i) => {
    Bt(ui, () => r(...i.map(u)));
  });
}
function cs(r, e = 0) {
  var t = Bt(Mt | e, r);
  return t;
}
function at(r) {
  return Bt(gt | sn, r);
}
function Ro(r) {
  var e = r.teardown;
  if (e !== null) {
    const t = Ut, n = H;
    Ms(!0), ut(null);
    try {
      e.call(null);
    } finally {
      Ms(t), ut(n);
    }
  }
}
function hs(r, e = !1) {
  var t = r.first;
  for (r.first = r.last = null; t !== null; ) {
    const i = t.ac;
    i !== null && as(() => {
      i.abort(qt);
    });
    var n = t.next;
    t.f & sr ? t.parent = null : Ue(t, e), t = n;
  }
}
function yl(r) {
  for (var e = r.first; e !== null; ) {
    var t = e.next;
    e.f & gt || Ue(e), e = t;
  }
}
function Ue(r, e = !0) {
  var t = !1;
  (e || r.f & ba) && r.nodes !== null && r.nodes.end !== null && (wl(
    r.nodes.start,
    /** @type {TemplateNode} */
    r.nodes.end
  ), t = !0), le(r, Oi), hs(r, e && !t), yn(r, 0);
  var n = r.nodes && r.nodes.t;
  if (n !== null)
    for (const s of n)
      s.stop();
  Ro(r), r.f ^= Oi, r.f |= Xe;
  var i = r.parent;
  i !== null && i.first !== null && $o(r), r.next = r.prev = r.teardown = r.ctx = r.deps = r.fn = r.nodes = r.ac = r.b = null;
}
function wl(r, e) {
  for (; r !== null; ) {
    var t = r === e ? null : /* @__PURE__ */ Pn(r);
    r.remove(), r = t;
  }
}
function $o(r) {
  var e = r.parent, t = r.prev, n = r.next;
  t !== null && (t.next = n), n !== null && (n.prev = t), e !== null && (e.first === r && (e.first = n), e.last === r && (e.last = t));
}
function Sr(r, e, t = !0) {
  var n = [];
  qo(r, n, !0);
  var i = () => {
    t && Ue(r), e && e();
  }, s = n.length;
  if (s > 0) {
    var a = () => --s || i();
    for (var l of n)
      l.out(a);
  } else
    i();
}
function qo(r, e, t) {
  if (!(r.f & qe)) {
    r.f ^= qe;
    var n = r.nodes && r.nodes.t;
    if (n !== null)
      for (const l of n)
        (l.is_global || t) && e.push(l);
    for (var i = r.first; i !== null; ) {
      var s = i.next;
      if (!(i.f & sr)) {
        var a = (i.f & Xr) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (i.f & gt) !== 0 && (r.f & Mt) !== 0;
        qo(i, e, a ? t : !1);
      }
      i = s;
    }
  }
}
function ds(r) {
  Lo(r, !0);
}
function Lo(r, e) {
  if (r.f & qe) {
    r.f ^= qe, r.f & _e || (le(r, Pe), Nr.ensure().schedule(r));
    for (var t = r.first; t !== null; ) {
      var n = t.next, i = (t.f & Xr) !== 0 || (t.f & gt) !== 0;
      Lo(t, i ? e : !1), t = n;
    }
    var s = r.nodes && r.nodes.t;
    if (s !== null)
      for (const a of s)
        (a.is_global || e) && a.in();
  }
}
function ps(r, e) {
  if (r.nodes)
    for (var t = r.nodes.start, n = r.nodes.end; t !== null; ) {
      var i = t === n ? null : /* @__PURE__ */ Pn(t);
      e.append(t), t = i;
    }
}
let Yn = !1, Ut = !1;
function Ms(r) {
  Ut = r;
}
let H = null, pt = !1;
function ut(r) {
  H = r;
}
let z = null;
function Pt(r) {
  z = r;
}
let ft = null;
function Fo(r) {
  H !== null && (ft === null ? ft = [r] : ft.push(r));
}
let Ke = null, Ge = 0, nt = null;
function kl(r) {
  nt = r;
}
let Do = 1, vr = 0, Ar = vr;
function Ns(r) {
  Ar = r;
}
function Ko() {
  return ++Do;
}
function On(r) {
  var e = r.f;
  if (e & Pe)
    return !0;
  if (e & Oe && (r.f &= ~Mr), e & Nt) {
    for (var t = (
      /** @type {Value[]} */
      r.deps
    ), n = t.length, i = 0; i < n; i++) {
      var s = t[i];
      if (On(
        /** @type {Derived} */
        s
      ) && Eo(
        /** @type {Derived} */
        s
      ), s.wv > r.wv)
        return !0;
    }
    e & lt && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    dt === null && le(r, _e);
  }
  return !1;
}
function Uo(r, e, t = !0) {
  var n = r.reactions;
  if (n !== null && !(ft !== null && Yr.call(ft, r)))
    for (var i = 0; i < n.length; i++) {
      var s = n[i];
      s.f & Oe ? Uo(
        /** @type {Derived} */
        s,
        e,
        !1
      ) : e === s && (t ? le(s, Pe) : s.f & _e && le(s, Nt), ss(
        /** @type {Effect} */
        s
      ));
    }
}
function Bo(r) {
  var k;
  var e = Ke, t = Ge, n = nt, i = H, s = ft, a = Je, l = pt, o = Ar, f = r.f;
  Ke = /** @type {null | Value[]} */
  null, Ge = 0, nt = null, H = f & (gt | sr) ? null : r, ft = null, Jr(r.ctx), pt = !1, Ar = ++vr, r.ac !== null && (as(() => {
    r.ac.abort(qt);
  }), r.ac = null);
  try {
    r.f |= ei;
    var c = (
      /** @type {Function} */
      r.fn
    ), p = c();
    r.f |= Or;
    var h = r.deps, d = j?.is_fork;
    if (Ke !== null) {
      var y;
      if (d || yn(r, Ge), h !== null && Ge > 0)
        for (h.length = Ge + Ke.length, y = 0; y < Ke.length; y++)
          h[Ge + y] = Ke[y];
      else
        r.deps = h = Ke;
      if (ls() && r.f & lt)
        for (y = Ge; y < h.length; y++)
          ((k = h[y]).reactions ?? (k.reactions = [])).push(r);
    } else !d && h !== null && Ge < h.length && (yn(r, Ge), h.length = Ge);
    if (fo() && nt !== null && !pt && h !== null && !(r.f & (Oe | Nt | Pe)))
      for (y = 0; y < /** @type {Source[]} */
      nt.length; y++)
        Uo(
          nt[y],
          /** @type {Effect} */
          r
        );
    if (i !== null && i !== r) {
      if (vr++, i.deps !== null)
        for (let w = 0; w < t; w += 1)
          i.deps[w].rv = vr;
      if (e !== null)
        for (const w of e)
          w.rv = vr;
      nt !== null && (n === null ? n = nt : n.push(.../** @type {Source[]} */
      nt));
    }
    return r.f & rr && (r.f ^= rr), p;
  } catch (w) {
    return co(w);
  } finally {
    r.f ^= ei, Ke = e, Ge = t, nt = n, H = i, ft = s, Jr(a), pt = l, Ar = o;
  }
}
function El(r, e) {
  let t = e.reactions;
  if (t !== null) {
    var n = pa.call(t, r);
    if (n !== -1) {
      var i = t.length - 1;
      i === 0 ? t = e.reactions = null : (t[n] = t[i], t.pop());
    }
  }
  if (t === null && e.f & Oe && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (Ke === null || !Yr.call(Ke, e))) {
    var s = (
      /** @type {Derived} */
      e
    );
    s.f & lt && (s.f ^= lt, s.f &= ~Mr), s.v !== we && ns(s), cl(s), yn(s, 0);
  }
}
function yn(r, e) {
  var t = r.deps;
  if (t !== null)
    for (var n = e; n < t.length; n++)
      El(r, t[n]);
}
function rn(r) {
  var e = r.f;
  if (!(e & Xe)) {
    le(r, _e);
    var t = z, n = Yn;
    z = r, Yn = !0;
    try {
      e & (Mt | io) ? yl(r) : hs(r), Ro(r);
      var i = Bo(r);
      r.teardown = typeof i == "function" ? i : null, r.wv = Do;
      var s;
    } finally {
      Yn = n, z = t;
    }
  }
}
async function xl() {
  await Promise.resolve(), Fi();
}
function u(r) {
  var e = r.f, t = (e & Oe) !== 0;
  if (H !== null && !pt) {
    var n = z !== null && (z.f & Xe) !== 0;
    if (!n && (ft === null || !Yr.call(ft, r))) {
      var i = H.deps;
      if (H.f & ei)
        r.rv < vr && (r.rv = vr, Ke === null && i !== null && i[Ge] === r ? Ge++ : Ke === null ? Ke = [r] : Ke.push(r));
      else {
        (H.deps ?? (H.deps = [])).push(r);
        var s = r.reactions;
        s === null ? r.reactions = [H] : Yr.call(s, H) || s.push(H);
      }
    }
  }
  if (Ut && xr.has(r))
    return xr.get(r);
  if (t) {
    var a = (
      /** @type {Derived} */
      r
    );
    if (Ut) {
      var l = a.v;
      return (!(a.f & _e) && a.reactions !== null || zo(a)) && (l = os(a)), xr.set(a, l), l;
    }
    var o = (a.f & lt) === 0 && !pt && H !== null && (Yn || (H.f & lt) !== 0), f = (a.f & Or) === 0;
    On(a) && (o && (a.f |= lt), Eo(a)), o && !f && (xo(a), jo(a));
  }
  if (dt?.has(r))
    return dt.get(r);
  if (r.f & rr)
    throw r.v;
  return r.v;
}
function jo(r) {
  if (r.f |= lt, r.deps !== null)
    for (const e of r.deps)
      (e.reactions ?? (e.reactions = [])).push(r), e.f & Oe && !(e.f & lt) && (xo(
        /** @type {Derived} */
        e
      ), jo(
        /** @type {Derived} */
        e
      ));
}
function zo(r) {
  if (r.v === we) return !0;
  if (r.deps === null) return !1;
  for (const e of r.deps)
    if (xr.has(e) || e.f & Oe && zo(
      /** @type {Derived} */
      e
    ))
      return !0;
  return !1;
}
function or(r) {
  var e = pt;
  try {
    return pt = !0, r();
  } finally {
    pt = e;
  }
}
function Sl(r) {
  if (!(typeof r != "object" || !r || r instanceof EventTarget)) {
    if (Er in r)
      zi(r);
    else if (!Array.isArray(r))
      for (let e in r) {
        const t = r[e];
        typeof t == "object" && t && Er in t && zi(t);
      }
  }
}
function zi(r, e = /* @__PURE__ */ new Set()) {
  if (typeof r == "object" && r !== null && // We don't want to traverse DOM elements
  !(r instanceof EventTarget) && !e.has(r)) {
    e.add(r), r instanceof Date && r.getTime();
    for (let n in r)
      try {
        zi(r[n], e);
      } catch {
      }
    const t = ts(r);
    if (t !== Object.prototype && t !== Array.prototype && t !== Map.prototype && t !== Set.prototype && t !== Date.prototype) {
      const n = ro(t);
      for (let i in n) {
        const s = n[i].get;
        if (s)
          try {
            s.call(r);
          } catch {
          }
      }
    }
  }
}
const Al = ["touchstart", "touchmove"];
function Cl(r) {
  return Al.includes(r);
}
const gr = Symbol("events"), Ho = /* @__PURE__ */ new Set(), Hi = /* @__PURE__ */ new Set();
function Tl(r, e, t, n = {}) {
  function i(s) {
    if (n.capture || Gi.call(e, s), !s.cancelBubble)
      return as(() => t?.call(this, s));
  }
  return r.startsWith("pointer") || r.startsWith("touch") || r === "wheel" ? nr(() => {
    e.addEventListener(r, i, n);
  }) : e.addEventListener(r, i, n), i;
}
function Kn(r, e, t, n, i) {
  var s = { capture: n, passive: i }, a = Tl(r, e, t, s);
  (e === document.body || // @ts-ignore
  e === window || // @ts-ignore
  e === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  e instanceof HTMLMediaElement) && fs(() => {
    e.removeEventListener(r, a, s);
  });
}
function Ne(r, e, t) {
  (e[gr] ?? (e[gr] = {}))[r] = t;
}
function vs(r) {
  for (var e = 0; e < r.length; e++)
    Ho.add(r[e]);
  for (var t of Hi)
    t(r);
}
let Ps = null;
function Gi(r) {
  var e = this, t = (
    /** @type {Node} */
    e.ownerDocument
  ), n = r.type, i = r.composedPath?.() || [], s = (
    /** @type {null | Element} */
    i[0] || r.target
  );
  Ps = r;
  var a = 0, l = Ps === r && r[gr];
  if (l) {
    var o = i.indexOf(l);
    if (o !== -1 && (e === document || e === /** @type {any} */
    window)) {
      r[gr] = e;
      return;
    }
    var f = i.indexOf(e);
    if (f === -1)
      return;
    o <= f && (a = o);
  }
  if (s = /** @type {Element} */
  i[a] || r.target, s !== e) {
    to(r, "currentTarget", {
      configurable: !0,
      get() {
        return s || t;
      }
    });
    var c = H, p = z;
    ut(null), Pt(null);
    try {
      for (var h, d = []; s !== null; ) {
        var y = s.assignedSlot || s.parentNode || /** @type {any} */
        s.host || null;
        try {
          var k = s[gr]?.[n];
          k != null && (!/** @type {any} */
          s.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          r.target === s) && k.call(s, r);
        } catch (w) {
          h ? d.push(w) : h = w;
        }
        if (r.cancelBubble || y === e || y === null)
          break;
        s = y;
      }
      if (h) {
        for (let w of d)
          queueMicrotask(() => {
            throw w;
          });
        throw h;
      }
    } finally {
      r[gr] = e, delete r.currentTarget, ut(c), Pt(p);
    }
  }
}
const Il = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (r) => r
  })
);
function Ml(r) {
  return (
    /** @type {string} */
    Il?.createHTML(r) ?? r
  );
}
function Go(r) {
  var e = Po("template");
  return e.innerHTML = Ml(r.replaceAll("<!>", "<!---->")), e.content;
}
function ri(r, e) {
  var t = (
    /** @type {Effect} */
    z
  );
  t.nodes === null && (t.nodes = { start: r, end: e, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function Ae(r, e) {
  var t = (e & Ua) !== 0, n = (e & Ba) !== 0, i, s = !r.startsWith("<!>");
  return () => {
    i === void 0 && (i = Go(s ? r : "<!>" + r), t || (i = /** @type {TemplateNode} */
    /* @__PURE__ */ tn(i)));
    var a = (
      /** @type {TemplateNode} */
      n || To ? document.importNode(i, !0) : i.cloneNode(!0)
    );
    if (t) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ tn(a)
      ), o = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      ri(l, o);
    } else
      ri(a, a);
    return a;
  };
}
// @__NO_SIDE_EFFECTS__
function Nl(r, e, t = "svg") {
  var n = !r.startsWith("<!>"), i = "<".concat(t, ">").concat(n ? r : "<!>" + r, "</").concat(t, ">"), s;
  return () => {
    if (!s) {
      var a = (
        /** @type {DocumentFragment} */
        Go(i)
      ), l = (
        /** @type {Element} */
        /* @__PURE__ */ tn(a)
      );
      s = /** @type {Element} */
      /* @__PURE__ */ tn(l);
    }
    var o = (
      /** @type {TemplateNode} */
      s.cloneNode(!0)
    );
    return ri(o, o), o;
  };
}
// @__NO_SIDE_EFFECTS__
function Rn(r, e) {
  return /* @__PURE__ */ Nl(r, e, "svg");
}
function Os() {
  var r = document.createDocumentFragment(), e = document.createComment(""), t = ir();
  return r.append(e, t), ri(e, t), r;
}
function re(r, e) {
  r !== null && r.before(
    /** @type {Node} */
    e
  );
}
function Ze(r, e) {
  var t = e == null ? "" : typeof e == "object" ? "".concat(e) : e;
  t !== (r.__t ?? (r.__t = r.nodeValue)) && (r.__t = t, r.nodeValue = "".concat(t));
}
function Pl(r, e) {
  return Ol(r, e);
}
const Un = /* @__PURE__ */ new Map();
function Ol(r, { target: e, anchor: t, props: n = {}, events: i, context: s, intro: a = !0, transformError: l }) {
  pl();
  var o = void 0, f = bl(() => {
    var c = t ?? e.appendChild(ir());
    rl(
      /** @type {TemplateNode} */
      c,
      {
        pending: () => {
        }
      },
      (d) => {
        Mn({});
        var y = (
          /** @type {ComponentContext} */
          Je
        );
        s && (y.c = s), i && (n.$$events = i), o = r(d, n) || {}, Nn();
      },
      l
    );
    var p = /* @__PURE__ */ new Set(), h = (d) => {
      for (var y = 0; y < d.length; y++) {
        var k = d[y];
        if (!p.has(k)) {
          p.add(k);
          var w = Cl(k);
          for (const K of [e, document]) {
            var A = Un.get(K);
            A === void 0 && (A = /* @__PURE__ */ new Map(), Un.set(K, A));
            var C = A.get(k);
            C === void 0 ? (K.addEventListener(k, Gi, { passive: w }), A.set(k, 1)) : A.set(k, C + 1);
          }
        }
      }
    };
    return h(fi(Ho)), Hi.add(h), () => {
      for (var d of p)
        for (const w of [e, document]) {
          var y = (
            /** @type {Map<string, number>} */
            Un.get(w)
          ), k = (
            /** @type {number} */
            y.get(d)
          );
          --k == 0 ? (w.removeEventListener(d, Gi), y.delete(d), y.size === 0 && Un.delete(w)) : y.set(d, k);
        }
      Hi.delete(h), c !== t && c.parentNode?.removeChild(c);
    };
  });
  return Vi.set(o, f), o;
}
let Vi = /* @__PURE__ */ new WeakMap();
function Rs(r, e) {
  const t = Vi.get(r);
  return t ? (Vi.delete(r), t(e)) : Promise.resolve();
}
var ht, Ct, Qe, wr, Cn, Tn, oi;
class Rl {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(e, t = !0) {
    /** @type {TemplateNode} */
    D(this, "anchor");
    /** @type {Map<Batch, Key>} */
    $(this, ht, /* @__PURE__ */ new Map());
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
    $(this, Ct, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    $(this, Qe, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    $(this, wr, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    $(this, Cn, !0);
    /**
     * @param {Batch} batch
     */
    $(this, Tn, (e) => {
      if (v(this, ht).has(e)) {
        var t = (
          /** @type {Key} */
          v(this, ht).get(e)
        ), n = v(this, Ct).get(t);
        if (n)
          ds(n), v(this, wr).delete(t);
        else {
          var i = v(this, Qe).get(t);
          i && (v(this, Ct).set(t, i.effect), v(this, Qe).delete(t), i.fragment.lastChild.remove(), this.anchor.before(i.fragment), n = i.effect);
        }
        for (const [s, a] of v(this, ht)) {
          if (v(this, ht).delete(s), s === e)
            break;
          const l = v(this, Qe).get(a);
          l && (Ue(l.effect), v(this, Qe).delete(a));
        }
        for (const [s, a] of v(this, Ct)) {
          if (s === t || v(this, wr).has(s)) continue;
          const l = () => {
            if (Array.from(v(this, ht).values()).includes(s)) {
              var f = document.createDocumentFragment();
              ps(a, f), f.append(ir()), v(this, Qe).set(s, { effect: a, fragment: f });
            } else
              Ue(a);
            v(this, wr).delete(s), v(this, Ct).delete(s);
          };
          v(this, Cn) || !n ? (v(this, wr).add(s), Sr(a, l, !1)) : l();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    $(this, oi, (e) => {
      v(this, ht).delete(e);
      const t = Array.from(v(this, ht).values());
      for (const [n, i] of v(this, Qe))
        t.includes(n) || (Ue(i.effect), v(this, Qe).delete(n));
    });
    this.anchor = e, B(this, Cn, t);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(e, t) {
    var n = (
      /** @type {Batch} */
      j
    ), i = No();
    if (t && !v(this, Ct).has(e) && !v(this, Qe).has(e))
      if (i) {
        var s = document.createDocumentFragment(), a = ir();
        s.append(a), v(this, Qe).set(e, {
          effect: at(() => t(a)),
          fragment: s
        });
      } else
        v(this, Ct).set(
          e,
          at(() => t(this.anchor))
        );
    if (v(this, ht).set(n, e), i) {
      for (const [l, o] of v(this, Ct))
        l === e ? n.unskip_effect(o) : n.skip_effect(o);
      for (const [l, o] of v(this, Qe))
        l === e ? n.unskip_effect(o.effect) : n.skip_effect(o.effect);
      n.oncommit(v(this, Tn)), n.ondiscard(v(this, oi));
    } else
      v(this, Tn).call(this, n);
  }
}
ht = new WeakMap(), Ct = new WeakMap(), Qe = new WeakMap(), wr = new WeakMap(), Cn = new WeakMap(), Tn = new WeakMap(), oi = new WeakMap();
function Tt(r, e, t = !1) {
  var n = new Rl(r), i = t ? Xr : 0;
  function s(a, l) {
    n.ensure(a, l);
  }
  cs(() => {
    var a = !1;
    e((l, o = 0) => {
      a = !0, s(o, l);
    }), a || s(-1, null);
  }, i);
}
function $s(r, e) {
  return e;
}
function $l(r, e, t) {
  for (var n = [], i = e.length, s, a = e.length, l = 0; l < i; l++) {
    let p = e[l];
    Sr(
      p,
      () => {
        if (s) {
          if (s.pending.delete(p), s.done.add(p), s.pending.size === 0) {
            var h = (
              /** @type {Set<EachOutroGroup>} */
              r.outrogroups
            );
            Wi(r, fi(s.done)), h.delete(s), h.size === 0 && (r.outrogroups = null);
          }
        } else
          a -= 1;
      },
      !1
    );
  }
  if (a === 0) {
    var o = n.length === 0 && t !== null;
    if (o) {
      var f = (
        /** @type {Element} */
        t
      ), c = (
        /** @type {Element} */
        f.parentNode
      );
      vl(c), c.append(f), r.items.clear();
    }
    Wi(r, e, !o);
  } else
    s = {
      pending: new Set(e),
      done: /* @__PURE__ */ new Set()
    }, (r.outrogroups ?? (r.outrogroups = /* @__PURE__ */ new Set())).add(s);
}
function Wi(r, e, t = !0) {
  var n;
  if (r.pending.size > 0) {
    n = /* @__PURE__ */ new Set();
    for (const a of r.pending.values())
      for (const l of a)
        n.add(
          /** @type {EachItem} */
          r.items.get(l).e
        );
  }
  for (var i = 0; i < e.length; i++) {
    var s = e[i];
    if (n?.has(s)) {
      s.f |= It;
      const a = document.createDocumentFragment();
      ps(s, a);
    } else
      Ue(e[i], t);
  }
}
var qs;
function pn(r, e, t, n, i, s = null) {
  var a = r, l = /* @__PURE__ */ new Map(), o = (e & so) !== 0;
  if (o) {
    var f = (
      /** @type {Element} */
      r
    );
    a = f.appendChild(ir());
  }
  var c = null, p = /* @__PURE__ */ ko(() => {
    var K = t();
    return eo(K) ? K : K == null ? [] : fi(K);
  }), h, d = /* @__PURE__ */ new Map(), y = !0;
  function k(K) {
    C.effect.f & Xe || (C.pending.delete(K), C.fallback = c, ql(C, h, a, e, n), c !== null && (h.length === 0 ? c.f & It ? (c.f ^= It, vn(c, null, a)) : ds(c) : Sr(c, () => {
      c = null;
    })));
  }
  function w(K) {
    C.pending.delete(K);
  }
  var A = cs(() => {
    h = /** @type {V[]} */
    u(p);
    for (var K = h.length, V = /* @__PURE__ */ new Set(), X = (
      /** @type {Batch} */
      j
    ), be = No(), fe = 0; fe < K; fe += 1) {
      var ue = h[fe], Be = n(ue, fe), ee = y ? null : l.get(Be);
      ee ? (ee.v && en(ee.v, ue), ee.i && en(ee.i, fe), be && X.unskip_effect(ee.e)) : (ee = Ll(
        l,
        y ? a : qs ?? (qs = ir()),
        ue,
        Be,
        fe,
        i,
        e,
        t
      ), y || (ee.e.f |= It), l.set(Be, ee)), V.add(Be);
    }
    if (K === 0 && s && !c && (y ? c = at(() => s(a)) : (c = at(() => s(qs ?? (qs = ir()))), c.f |= It)), K > V.size && Ea(), !y)
      if (d.set(X, V), be) {
        for (const [jt, Ot] of l)
          V.has(jt) || X.skip_effect(Ot.e);
        X.oncommit(k), X.ondiscard(w);
      } else
        k(X);
    u(p);
  }), C = { effect: A, items: l, pending: d, outrogroups: null, fallback: c };
  y = !1;
}
function cn(r) {
  for (; r !== null && !(r.f & gt); )
    r = r.next;
  return r;
}
function ql(r, e, t, n, i) {
  var s = (n & $a) !== 0, a = e.length, l = r.items, o = cn(r.effect.first), f, c = null, p, h = [], d = [], y, k, w, A;
  if (s)
    for (A = 0; A < a; A += 1)
      y = e[A], k = i(y, A), w = /** @type {EachItem} */
      l.get(k).e, w.f & It || (w.nodes?.a?.measure(), (p ?? (p = /* @__PURE__ */ new Set())).add(w));
  for (A = 0; A < a; A += 1) {
    if (y = e[A], k = i(y, A), w = /** @type {EachItem} */
    l.get(k).e, r.outrogroups !== null)
      for (const ee of r.outrogroups)
        ee.pending.delete(w), ee.done.delete(w);
    if (w.f & qe && (ds(w), s && (w.nodes?.a?.unfix(), (p ?? (p = /* @__PURE__ */ new Set())).delete(w))), w.f & It)
      if (w.f ^= It, w === o)
        vn(w, null, t);
      else {
        var C = c ? c.next : o;
        w === r.effect.last && (r.effect.last = w.prev), w.prev && (w.prev.next = w.next), w.next && (w.next.prev = w.prev), Vt(r, c, w), Vt(r, w, C), vn(w, C, t), c = w, h = [], d = [], o = cn(c.next);
        continue;
      }
    if (w !== o) {
      if (f !== void 0 && f.has(w)) {
        if (h.length < d.length) {
          var K = d[0], V;
          c = K.prev;
          var X = h[0], be = h[h.length - 1];
          for (V = 0; V < h.length; V += 1)
            vn(h[V], K, t);
          for (V = 0; V < d.length; V += 1)
            f.delete(d[V]);
          Vt(r, X.prev, be.next), Vt(r, c, X), Vt(r, be, K), o = K, c = be, A -= 1, h = [], d = [];
        } else
          f.delete(w), vn(w, o, t), Vt(r, w.prev, w.next), Vt(r, w, c === null ? r.effect.first : c.next), Vt(r, c, w), c = w;
        continue;
      }
      for (h = [], d = []; o !== null && o !== w; )
        (f ?? (f = /* @__PURE__ */ new Set())).add(o), d.push(o), o = cn(o.next);
      if (o === null)
        continue;
    }
    w.f & It || h.push(w), c = w, o = cn(w.next);
  }
  if (r.outrogroups !== null) {
    for (const ee of r.outrogroups)
      ee.pending.size === 0 && (Wi(r, fi(ee.done)), r.outrogroups?.delete(ee));
    r.outrogroups.size === 0 && (r.outrogroups = null);
  }
  if (o !== null || f !== void 0) {
    var fe = [];
    if (f !== void 0)
      for (w of f)
        w.f & qe || fe.push(w);
    for (; o !== null; )
      !(o.f & qe) && o !== r.fallback && fe.push(o), o = cn(o.next);
    var ue = fe.length;
    if (ue > 0) {
      var Be = n & so && a === 0 ? t : null;
      if (s) {
        for (A = 0; A < ue; A += 1)
          fe[A].nodes?.a?.measure();
        for (A = 0; A < ue; A += 1)
          fe[A].nodes?.a?.fix();
      }
      $l(r, fe, Be);
    }
  }
  s && nr(() => {
    if (p !== void 0)
      for (w of p)
        w.nodes?.a?.apply();
  });
}
function Ll(r, e, t, n, i, s, a, l) {
  var o = a & Oa ? a & qa ? Pr(t) : /* @__PURE__ */ Ao(t, !1, !1) : null, f = a & Ra ? Pr(i) : null;
  return {
    v: o,
    i: f,
    e: at(() => (s(e, o ?? t, f ?? i, l), () => {
      r.delete(n);
    }))
  };
}
function vn(r, e, t) {
  if (r.nodes)
    for (var n = r.nodes.start, i = r.nodes.end, s = e && !(e.f & It) ? (
      /** @type {EffectNodes} */
      e.nodes.start
    ) : t; n !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Pn(n)
      );
      if (s.before(n), n === i)
        return;
      n = a;
    }
}
function Vt(r, e, t) {
  e === null ? r.effect.first = t : e.next = t, t === null ? r.effect.last = e : t.prev = e;
}
function $n(r, e) {
  hi(() => {
    var t = r.getRootNode(), n = (
      /** @type {ShadowRoot} */
      t.host ? (
        /** @type {ShadowRoot} */
        t
      ) : (
        /** @type {Document} */
        t.head ?? /** @type {Document} */
        t.ownerDocument.head
      )
    );
    if (!n.querySelector("#" + e.hash)) {
      const i = Po("style");
      i.id = e.hash, i.textContent = e.code, n.appendChild(i);
    }
  });
}
function Fl(r, e, t) {
  hi(() => {
    var n = or(() => e(r, t?.()) || {});
    if (t && n?.update) {
      var i = !1, s = (
        /** @type {any} */
        {}
      );
      us(() => {
        var a = t();
        Sl(a), i && rs(s, a) && (s = a, n.update(a));
      }), i = !0;
    }
    if (n?.destroy)
      return () => (
        /** @type {Function} */
        n.destroy()
      );
  });
}
const Ls = [..." 	\n\r\f \v\uFEFF"];
function Dl(r, e, t) {
  var n = r == null ? "" : "" + r;
  if (t) {
    for (var i of Object.keys(t))
      if (t[i])
        n = n ? n + " " + i : i;
      else if (n.length)
        for (var s = i.length, a = 0; (a = n.indexOf(i, a)) >= 0; ) {
          var l = a + s;
          (a === 0 || Ls.includes(n[a - 1])) && (l === n.length || Ls.includes(n[l])) ? n = (a === 0 ? "" : n.substring(0, a)) + n.substring(l + 1) : a = l;
        }
  }
  return n === "" ? null : n;
}
function Fs(r, e = !1) {
  var t = e ? " !important;" : ";", n = "";
  for (var i of Object.keys(r)) {
    var s = r[i];
    s != null && s !== "" && (n += " " + i + ": " + s + t);
  }
  return n;
}
function wi(r) {
  return r[0] !== "-" || r[1] !== "-" ? r.toLowerCase() : r;
}
function Kl(r, e) {
  if (e) {
    var t = "", n, i;
    if (Array.isArray(e) ? (n = e[0], i = e[1]) : n = e, r) {
      r = String(r).replaceAll(/\s*\/\*.*?\*\/\s*/g, "").trim();
      var s = !1, a = 0, l = !1, o = [];
      n && o.push(...Object.keys(n).map(wi)), i && o.push(...Object.keys(i).map(wi));
      var f = 0, c = -1;
      const k = r.length;
      for (var p = 0; p < k; p++) {
        var h = r[p];
        if (l ? h === "/" && r[p - 1] === "*" && (l = !1) : s ? s === h && (s = !1) : h === "/" && r[p + 1] === "*" ? l = !0 : h === '"' || h === "'" ? s = h : h === "(" ? a++ : h === ")" && a--, !l && s === !1 && a === 0) {
          if (h === ":" && c === -1)
            c = p;
          else if (h === ";" || p === k - 1) {
            if (c !== -1) {
              var d = wi(r.substring(f, c).trim());
              if (!o.includes(d)) {
                h !== ";" && p++;
                var y = r.substring(f, p).trim();
                t += " " + y + ";";
              }
            }
            f = p + 1, c = -1;
          }
        }
      }
    }
    return n && (t += Fs(n)), i && (t += Fs(i, !0)), t = t.trim(), t === "" ? null : t;
  }
  return r == null ? null : String(r);
}
function Cr(r, e, t, n, i, s) {
  var a = r.__className;
  if (a !== t || a === void 0) {
    var l = Dl(t, n, s);
    l == null ? r.removeAttribute("class") : e ? r.className = l : r.setAttribute("class", l), r.__className = t;
  } else if (s && i !== s)
    for (var o in s) {
      var f = !!s[o];
      (i == null || f !== !!i[o]) && r.classList.toggle(o, f);
    }
  return s;
}
function ki(r, e = {}, t, n) {
  for (var i in t) {
    var s = t[i];
    e[i] !== s && (t[i] == null ? r.style.removeProperty(i) : r.style.setProperty(i, s, n));
  }
}
function wn(r, e, t, n) {
  var i = r.__style;
  if (i !== e) {
    var s = Kl(e, n);
    s == null ? r.removeAttribute("style") : r.style.cssText = s, r.__style = e;
  } else n && (Array.isArray(n) ? (ki(r, t?.[0], n[0]), ki(r, t?.[1], n[1], "important")) : ki(r, t, n));
  return n;
}
const Ul = Symbol("is custom element"), Bl = Symbol("is html");
function Z(r, e, t, n) {
  var i = jl(r);
  i[e] !== (i[e] = t) && (e === "loading" && (r[wa] = t), t == null ? r.removeAttribute(e) : typeof t != "string" && zl(r).includes(e) ? r[e] = t : r.setAttribute(e, t));
}
function jl(r) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    // @ts-expect-error
    r.__attributes ?? (r.__attributes = {
      [Ul]: r.nodeName.includes("-"),
      [Bl]: r.namespaceURI === oo
    })
  );
}
var Ds = /* @__PURE__ */ new Map();
function zl(r) {
  var e = r.getAttribute("is") || r.nodeName, t = Ds.get(e);
  if (t) return t;
  Ds.set(e, t = []);
  for (var n, i = r, s = Element.prototype; s !== i; ) {
    n = ro(i);
    for (var a in n)
      n[a].set && t.push(a);
    i = ts(i);
  }
  return t;
}
var Jt, Qr, In, ai, Vo;
const li = class li {
  /** @param {ResizeObserverOptions} options */
  constructor(e) {
    $(this, ai);
    /** */
    $(this, Jt, /* @__PURE__ */ new WeakMap());
    /** @type {ResizeObserver | undefined} */
    $(this, Qr);
    /** @type {ResizeObserverOptions} */
    $(this, In);
    B(this, In, e);
  }
  /**
   * @param {Element} element
   * @param {(entry: ResizeObserverEntry) => any} listener
   */
  observe(e, t) {
    var n = v(this, Jt).get(e) || /* @__PURE__ */ new Set();
    return n.add(t), v(this, Jt).set(e, n), J(this, ai, Vo).call(this).observe(e, v(this, In)), () => {
      var i = v(this, Jt).get(e);
      i.delete(t), i.size === 0 && (v(this, Jt).delete(e), v(this, Qr).unobserve(e));
    };
  }
};
Jt = new WeakMap(), Qr = new WeakMap(), In = new WeakMap(), ai = new WeakSet(), Vo = function() {
  return v(this, Qr) ?? B(this, Qr, new ResizeObserver(
    /** @param {any} entries */
    (e) => {
      for (var t of e) {
        li.entries.set(t.target, t);
        for (var n of v(this, Jt).get(t.target) || [])
          n(t);
      }
    }
  ));
}, /** @static */
D(li, "entries", /* @__PURE__ */ new WeakMap());
let Qi = li;
var Hl = /* @__PURE__ */ new Qi({
  box: "border-box"
});
function Gl(r, e, t) {
  var n = Hl.observe(r, () => t(r[e]));
  hi(() => (or(() => t(r[e])), n));
}
function Ks(r, e) {
  return r === e || r?.[Er] === e;
}
function Vl(r = {}, e, t, n) {
  var i = (
    /** @type {ComponentContext} */
    Je.r
  ), s = (
    /** @type {Effect} */
    z
  );
  return hi(() => {
    var a, l;
    return us(() => {
      a = l, l = [], or(() => {
        r !== t(...l) && (e(r, ...l), a && Ks(t(...a), r) && e(null, ...a));
      });
    }), () => {
      let o = s;
      for (; o !== i && o.parent !== null && o.parent.f & Oi; )
        o = o.parent;
      const f = () => {
        l && Ks(t(...l), r) && e(null, ...l);
      }, c = o.teardown;
      o.teardown = () => {
        f(), c?.();
      };
    };
  }), r;
}
function Ye(r, e, t, n) {
  var i = (t & Da) !== 0, s = (t & Ka) !== 0, a = (
    /** @type {V} */
    n
  ), l = !0, o = () => (l && (l = !1, a = s ? or(
    /** @type {() => V} */
    n
  ) : (
    /** @type {V} */
    n
  )), a);
  let f;
  if (i) {
    var c = Er in r || ya in r;
    f = jr(r, e)?.set ?? (c && e in r ? (C) => r[e] = C : void 0);
  }
  var p, h = !1;
  i ? [p, h] = Ya(() => (
    /** @type {V} */
    r[e]
  )) : p = /** @type {V} */
  r[e], p === void 0 && n !== void 0 && (p = o(), f && (Ta(), f(p)));
  var d;
  if (d = () => {
    var C = (
      /** @type {V} */
      r[e]
    );
    return C === void 0 ? o() : (l = !0, C);
  }, !(t & Fa))
    return d;
  if (f) {
    var y = r.$$legacy;
    return (
      /** @type {() => V} */
      function(C, K) {
        return arguments.length > 0 ? ((!K || y || h) && f(K ? d() : C), C) : d();
      }
    );
  }
  var k = !1, w = (t & La ? ci : ko)(() => (k = !1, d()));
  i && u(w);
  var A = (
    /** @type {Effect} */
    z
  );
  return (
    /** @type {() => V} */
    function(C, K) {
      if (arguments.length > 0) {
        const V = K ? u(w) : i ? tr(C) : C;
        return L(w, V), k = !0, a !== void 0 && (a = V), C;
      }
      return Ut && k || A.f & Xe ? w.v : u(w);
    }
  );
}
var Wl = /* @__PURE__ */ Rn('<svg viewBox="0 0 48 48" aria-hidden="true"><path></path></svg>');
const Ql = {
  hash: "svelte-2ggap9",
  code: "svg.svelte-2ggap9 {width:100%;height:100%;overflow:visible;fill:#283038;stroke:#e4e0d5;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 1px #0004);}svg.white.svelte-2ggap9 {fill:#faf6eb;stroke:#323b40;}"
};
function Yl(r, e) {
  Mn(e, !0), $n(r, Ql);
  const t = {
    p: "M18 17a6 6 0 1 1 12 0c0 3-2 5-4 6l2 8 5 5v4H15v-4l5-5 2-8c-2-1-4-3-4-6Z",
    r: "M13 9h6v6h3V9h4v6h3V9h6v12l-5 4v9l4 3v4H14v-4l4-3v-9l-5-4Z M18 21h12 M18 34h12",
    n: "M14 39h23l-2-7-1-13-7-8-8-3 1 6-8 10 2 6 9-4-1 5-6 4Z M20 19h2 M25 13l-1 8 M17 36h16",
    b: "M24 6c-4 5-10 9-10 15 0 5 4 8 8 9l-3 5-6 3v3h22v-3l-6-3-3-5c4-1 8-4 8-9 0-6-6-10-10-15Z M27 14l-6 10 M19 35h10",
    q: "M12 16l4 17h16l4-17-8 9-4-13-4 13Z M16 33l-3 7h22l-3-7Z M9 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M21 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M33 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
    k: "M24 5v11 M20 9h8 M24 20c-9-11-19 0-10 10l4 4h12l4-4c9-10-1-21-10-10Z M18 34l-4 7h20l-4-7 M24 20v12"
  };
  var n = Wl();
  let i;
  var s = Q(n);
  Se(
    (a, l) => {
      i = Cr(n, 0, "svelte-2ggap9", null, i, a), Z(s, "d", l);
    },
    [
      () => ({ white: e.piece === e.piece.toUpperCase() }),
      () => t[e.piece.toLowerCase()]
    ]
  ), re(r, n), Nn();
}
const Zl = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
function Us(r) {
  const e = r.trim().split(/\s+/);
  if (e.length < 1) throw new Error("empty FEN");
  const t = e[0].split("/");
  if (t.length !== 8) throw new Error("FEN must have 8 ranks, got ".concat(t.length));
  const n = [];
  for (const i of t) {
    const s = [];
    for (const a of i)
      if (a >= "1" && a <= "8") {
        const l = a.charCodeAt(0) - 48;
        for (let o = 0; o < l; o++) s.push(null);
      } else if ("PNBRQKpnbrqk".includes(a))
        s.push(a);
      else
        throw new Error("invalid FEN piece char: ".concat(a));
    if (s.length !== 8) throw new Error("rank must have 8 files, got ".concat(s.length));
    n.push(s);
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
function Bs(r, e) {
  return String.fromCharCode(97 + r) + (8 - e).toString();
}
var Xl = /* @__PURE__ */ Ae('<div class="board-error svelte-2cvk2t"> </div>'), Jl = /* @__PURE__ */ Ae('<span role="img"><!></span>'), ef = /* @__PURE__ */ Ae('<span class="rank-label svelte-2cvk2t"> </span>'), tf = /* @__PURE__ */ Ae('<span class="file-label svelte-2cvk2t"> </span>'), rf = /* @__PURE__ */ Ae('<button type="button"><!> <!> <!></button>'), nf = /* @__PURE__ */ Rn('<g><line stroke="currentColor" stroke-linecap="round"></line><polygon fill="currentColor"></polygon></g>'), sf = /* @__PURE__ */ Rn('<svg class="arrows svelte-2cvk2t" aria-hidden="true"></svg>'), of = /* @__PURE__ */ Rn('<circle fill="none" stroke="rgba(245,158,11,.82)"></circle>'), af = /* @__PURE__ */ Rn('<svg class="arrows svelte-2cvk2t" aria-hidden="true"></svg>'), lf = /* @__PURE__ */ Ae('<div><div class="grid svelte-2cvk2t" role="group" aria-label="Chess board"><!> <!> <!></div></div>');
const ff = {
  hash: "svelte-2cvk2t",
  code: ".board.svelte-2cvk2t {--light: #e6dfcf;--dark: #77908a;--highlight: rgba(255, 230, 100, 0.5);--piece-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);display:inline-block;}.grid.svelte-2cvk2t {position:relative;display:grid;grid-template-columns:repeat(8, var(--size));grid-template-rows:repeat(8, var(--size));border:1px solid var(--border-strong);border-radius:var(--radius-sm);overflow:hidden;}.arrows.svelte-2cvk2t {position:absolute;top:0;left:0;pointer-events:none;opacity:0.85;filter:drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));}.square.svelte-2cvk2t {position:relative;border:0;border-radius:0;padding:0;background:var(--sq-bg);cursor:default;width:var(--size);height:var(--size);display:flex;align-items:center;justify-content:center;}.square.svelte-2cvk2t:disabled {opacity:1;cursor:default;}.square.light.svelte-2cvk2t {--sq-bg: var(--light);}.square.dark.svelte-2cvk2t {--sq-bg: var(--dark);}.square.highlight.svelte-2cvk2t::before {content:'';position:absolute;inset:0;background:var(--highlight);pointer-events:none;}.square.check.svelte-2cvk2t::after {content:'';position:absolute;inset:0;background:radial-gradient(\n      circle at center,\n      rgba(220, 38, 38, 0.85) 0%,\n      rgba(220, 38, 38, 0.5) 35%,\n      rgba(220, 38, 38, 0) 70%\n    );pointer-events:none;}.square.selected.svelte-2cvk2t::after {content:'';position:absolute;inset:3px;border:3px solid color-mix(in srgb, var(--accent) 80%, white);border-radius:4px;pointer-events:none;}.square.legal-target.svelte-2cvk2t::after {content:'';position:absolute;width:24%;height:24%;border-radius:50%;background:rgba(18, 24, 32, 0.32);pointer-events:none;}.square.legal-target.svelte-2cvk2t:has(.piece:where(.svelte-2cvk2t))::after {width:78%;height:78%;background:transparent;border:4px solid rgba(18, 24, 32, 0.32);}.piece.svelte-2cvk2t {width:calc(var(--size) * 0.90);height:calc(var(--size) * 0.90);line-height:1;user-select:none;-webkit-user-select:none;text-shadow:var(--piece-shadow);color:#1a1a1a;pointer-events:none;}.piece.draggable.svelte-2cvk2t {pointer-events:auto;cursor:grab;}.piece.white.svelte-2cvk2t {color:#f9f9f9;text-shadow:-1px -1px 0 #1a1a1a,\n      1px -1px 0 #1a1a1a,\n      -1px 1px 0 #1a1a1a,\n      1px 1px 0 #1a1a1a,\n      0 1px 2px rgba(0, 0, 0, 0.5);}.rank-label.svelte-2cvk2t,\n  .file-label.svelte-2cvk2t {position:absolute;font-size:9px;font-weight:600;pointer-events:none;color:var(--text-muted);opacity:0.85;}.square.light.svelte-2cvk2t .rank-label:where(.svelte-2cvk2t),\n  .square.light.svelte-2cvk2t .file-label:where(.svelte-2cvk2t) {color:var(--dark);}.square.dark.svelte-2cvk2t .rank-label:where(.svelte-2cvk2t),\n  .square.dark.svelte-2cvk2t .file-label:where(.svelte-2cvk2t) {color:var(--light);}.rank-label.svelte-2cvk2t {top:2px;left:3px;}.file-label.svelte-2cvk2t {bottom:1px;right:4px;}.board-error.svelte-2cvk2t {padding:var(--space-sm) var(--space-md);background:rgba(248, 113, 113, 0.1);border:1px solid var(--danger);border-radius:var(--radius-sm);color:var(--danger);font-size:0.85rem;}"
};
function uf(r, e) {
  Mn(e, !0), $n(r, ff);
  let t = Ye(e, "fen", 3, Zl), n = Ye(e, "flipped", 3, !1), i = Ye(e, "showCoords", 3, !0), s = Ye(e, "lastMove", 3, null), a = Ye(e, "size", 3, 56), l = Ye(e, "arrows", 19, () => []), o = Ye(e, "checkSquare", 3, null), f = Ye(e, "legalMoves", 19, () => []), c = Ye(e, "selectedSquare", 3, null), p = /* @__PURE__ */ ge(null), h = /* @__PURE__ */ ge(null), d = /* @__PURE__ */ ge(tr([])), y = /* @__PURE__ */ ge(tr([])), k = "";
  dn(() => {
    k && k !== t() && (L(d, [], !0), L(y, [], !0)), k = t();
  });
  function w(T, R) {
    const O = f().filter((U) => U.slice(0, 2) === T && U.slice(2, 4) === R);
    return O.length === 0 ? null : O.length > 1 && O.some((U) => U.length === 5) ? "".concat(T).concat(R) : O[0];
  }
  function A(T, R) {
    T.preventDefault();
    const O = u(p) ?? T.dataTransfer?.getData("text/plain") ?? "", U = w(O, R);
    L(p, null), U && e.onMove?.(U);
  }
  function C(T) {
    return !!c() && f().some((R) => R.slice(0, 2) === c() && R.slice(2, 4) === T);
  }
  function K(T) {
    const O = T.currentTarget.getBoundingClientRect(), U = Math.floor((T.clientX - O.left) / a()), F = Math.floor((T.clientY - O.top) / a());
    if (U < 0 || U > 7 || F < 0 || F > 7) return null;
    const Ce = n() ? 7 - U : U, Le = n() ? 7 - F : F;
    return Bs(Ce, Le);
  }
  function V(T) {
    T.button === 2 && (T.preventDefault(), L(h, K(T), !0));
  }
  function X(T) {
    if (T.button !== 2 || !u(h)) return;
    T.preventDefault();
    const R = u(h), O = K(T);
    if (L(h, null), !!O)
      if (R === O) L(
        y,
        u(y).includes(O) ? u(y).filter((U) => U !== O) : [...u(y), O],
        !0
      );
      else {
        const U = u(d).some((F) => F.from === R && F.to === O);
        L(
          d,
          U ? u(d).filter((F) => F.from !== R || F.to !== O) : [
            ...u(d),
            { from: R, to: O, color: "rgba(245,158,11,.82)", weight: 0.85 }
          ],
          !0
        );
      }
  }
  let be = /* @__PURE__ */ N(() => ue(t())), fe = /* @__PURE__ */ N(() => Be(t()));
  function ue(T) {
    try {
      return Us(T);
    } catch {
      return null;
    }
  }
  function Be(T) {
    try {
      return Us(T), null;
    } catch (R) {
      return String(R);
    }
  }
  function ee() {
    return !s() || s().length < 4 ? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set([s().slice(0, 2), s().slice(2, 4)]);
  }
  let jt = /* @__PURE__ */ N(ee), Ot = /* @__PURE__ */ N(() => n() ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]), Rr = /* @__PURE__ */ N(() => n() ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]);
  function $r(T, R) {
    return (T + R) % 2 === 0;
  }
  function q(T) {
    if (!T || T.length < 2) return null;
    const R = T.charCodeAt(0) - 97, O = parseInt(T[1], 10);
    if (R < 0 || R > 7 || isNaN(O) || O < 1 || O > 8) return null;
    const U = 8 - O, F = n() ? 7 - U : U;
    return {
      x: (n() ? 7 - R : R) * a() + a() / 2,
      y: F * a() + a() / 2
    };
  }
  function G(T = l()) {
    const R = [];
    for (const O of T ?? []) {
      const U = q(O.from), F = q(O.to);
      if (!U || !F) continue;
      const Ce = F.x - U.x, Le = F.y - U.y, ze = Math.hypot(Ce, Le) || 1, zt = a() * 0.25, mt = F.x - Ce / ze * zt, ne = F.y - Le / ze * zt;
      R.push({
        x1: U.x,
        y1: U.y,
        x2: mt,
        y2: ne,
        color: O.color ?? "var(--accent)",
        weight: O.weight ?? 1
      });
    }
    return R;
  }
  let me = /* @__PURE__ */ N(() => G([...l(), ...u(d)])), je = /* @__PURE__ */ N(() => u(y).map((T) => q(T)).filter((T) => !!T)), ce = /* @__PURE__ */ N(() => a() * 8), _t = /* @__PURE__ */ N(() => Math.max(3, a() * 0.12)), et = /* @__PURE__ */ N(() => u(_t) * 2.6);
  function on(T) {
    if (!s() || s().length < 4) return null;
    const R = s().slice(2, 4);
    if (T !== R) return null;
    const O = s().slice(0, 2), U = q(O), F = q(R);
    return !U || !F ? null : { dx: U.x - F.x, dy: U.y - F.y };
  }
  function ar(T, R) {
    let O = R;
    const U = (F) => {
      F && T.animate(
        [
          { transform: "translate(".concat(F.dx, "px, ").concat(F.dy, "px)") },
          { transform: "translate(0, 0)" }
        ],
        { duration: 150, easing: "ease-out" }
      );
    };
    return U(O), {
      update(F) {
        F && (!O || O.dx !== F.dx || O.dy !== F.dy) && U(F), O = F;
      }
    };
  }
  var qr = Os(), lr = ji(qr);
  {
    var an = (T) => {
      var R = Xl(), O = Q(R);
      Se(() => Ze(O, "Invalid FEN: ".concat(u(fe) ?? ""))), re(T, R);
    }, bt = (T) => {
      var R = lf();
      let O, U;
      var F = Q(R), Ce = Q(F);
      pn(Ce, 16, () => u(Ot), (ne) => ne, (ne, se) => {
        var yt = Os(), te = ji(yt);
        pn(te, 16, () => u(Rr), (he) => he, (he, Y) => {
          const oe = /* @__PURE__ */ N(() => Bs(Y, se)), tt = /* @__PURE__ */ N(() => u(be).board[se][Y]), wt = /* @__PURE__ */ N(() => $r(Y, se)), kt = /* @__PURE__ */ N(() => u(jt).has(u(oe))), fr = /* @__PURE__ */ N(() => o() === u(oe)), ln = /* @__PURE__ */ N(() => c() === u(oe)), Lr = /* @__PURE__ */ N(() => C(u(oe))), Fr = /* @__PURE__ */ N(() => on(u(oe)));
          var Fe = rf();
          let ur;
          var Ht = Q(Fe);
          {
            var Et = (Ee) => {
              var Te = Jl();
              let Gt;
              var fn = Q(Te);
              Yl(fn, {
                get piece() {
                  return u(tt);
                }
              }), Fl(Te, (Rt, _i) => ar?.(Rt, _i), () => u(Fr)), Se(
                (Rt) => {
                  Z(Te, "aria-label", u(tt)), Gt = Cr(Te, 1, "piece svelte-2cvk2t", null, Gt, Rt), Z(Te, "draggable", !!e.onMove);
                },
                [
                  () => ({
                    white: u(tt) === u(tt).toUpperCase(),
                    draggable: !!e.onMove
                  })
                ]
              ), Kn("dragstart", Te, (Rt) => {
                L(p, u(oe), !0), Rt.dataTransfer?.setData("text/plain", u(oe)), Rt.dataTransfer && (Rt.dataTransfer.effectAllowed = "move");
              }), Kn("dragend", Te, () => {
                L(p, null);
              }), re(Ee, Te);
            };
            Tt(Ht, (Ee) => {
              u(tt) && Ee(Et);
            });
          }
          var Dr = ae(Ht, 2);
          {
            var qn = (Ee) => {
              var Te = ef(), Gt = Q(Te);
              Se(() => Ze(Gt, 8 - se)), re(Ee, Te);
            };
            Tt(Dr, (Ee) => {
              i() && Y === u(Rr)[0] && Ee(qn);
            });
          }
          var vi = ae(Dr, 2);
          {
            var gi = (Ee) => {
              var Te = tf(), Gt = Q(Te);
              Se((fn) => Ze(Gt, fn), [() => String.fromCharCode(97 + Y)]), re(Ee, Te);
            };
            Tt(vi, (Ee) => {
              i() && se === u(Ot)[7] && Ee(gi);
            });
          }
          Se(() => {
            ur = Cr(Fe, 1, "square svelte-2cvk2t", null, ur, {
              light: u(wt),
              dark: !u(wt),
              highlight: u(kt),
              check: u(fr),
              selected: u(ln),
              "legal-target": u(Lr)
            }), Z(Fe, "data-square", u(oe)), Z(Fe, "tabindex", e.onSquareClick || e.onMove ? 0 : -1), Fe.disabled = !e.onSquareClick && !e.onMove;
          }), Ne("click", Fe, () => e.onSquareClick?.(u(oe))), Kn("dragover", Fe, (Ee) => {
            u(p) && w(u(p), u(oe)) && Ee.preventDefault();
          }), Kn("drop", Fe, (Ee) => A(Ee, u(oe))), re(he, Fe);
        }), re(ne, yt);
      });
      var Le = ae(Ce, 2);
      {
        var ze = (ne) => {
          var se = sf();
          pn(se, 21, () => u(me), $s, (yt, te) => {
            const he = /* @__PURE__ */ N(() => u(et) * u(te).weight), Y = /* @__PURE__ */ N(() => u(te).x2 - u(te).x1), oe = /* @__PURE__ */ N(() => u(te).y2 - u(te).y1), tt = /* @__PURE__ */ N(() => Math.hypot(u(Y), u(oe)) || 1), wt = /* @__PURE__ */ N(() => u(Y) / u(tt)), kt = /* @__PURE__ */ N(() => u(oe) / u(tt)), fr = /* @__PURE__ */ N(() => u(te).x2 - u(wt) * u(he) * 0.6), ln = /* @__PURE__ */ N(() => u(te).y2 - u(kt) * u(he) * 0.6), Lr = /* @__PURE__ */ N(() => u(te).x2 - u(wt) * u(he)), Fr = /* @__PURE__ */ N(() => u(te).y2 - u(kt) * u(he)), Fe = /* @__PURE__ */ N(() => -u(kt) * u(he) * 0.45), ur = /* @__PURE__ */ N(() => u(wt) * u(he) * 0.45);
            var Ht = nf(), Et = Q(Ht), Dr = ae(Et);
            Se(() => {
              wn(Ht, "color: ".concat(u(te).color ?? "")), Z(Et, "x1", u(te).x1), Z(Et, "y1", u(te).y1), Z(Et, "x2", u(fr)), Z(Et, "y2", u(ln)), Z(Et, "stroke-width", u(_t) * u(te).weight), Z(Dr, "points", "".concat(u(te).x2 ?? "", ",").concat(u(te).y2 ?? "", " ").concat(u(Lr) + u(Fe), ",").concat(u(Fr) + u(ur), " ").concat(u(Lr) - u(Fe), ",").concat(u(Fr) - u(ur)));
            }), re(yt, Ht);
          }), Se(() => {
            Z(se, "viewBox", "0 0 ".concat(u(ce) ?? "", " ").concat(u(ce) ?? "")), Z(se, "width", u(ce)), Z(se, "height", u(ce));
          }), re(ne, se);
        };
        Tt(Le, (ne) => {
          u(me).length > 0 && ne(ze);
        });
      }
      var zt = ae(Le, 2);
      {
        var mt = (ne) => {
          var se = af();
          pn(se, 21, () => u(je), $s, (yt, te) => {
            var he = of();
            Se(
              (Y) => {
                Z(he, "cx", u(te).x), Z(he, "cy", u(te).y), Z(he, "r", a() * 0.38), Z(he, "stroke-width", Y);
              },
              [() => Math.max(3, a() * 0.075)]
            ), re(yt, he);
          }), Se(() => {
            Z(se, "viewBox", "0 0 ".concat(u(ce) ?? "", " ").concat(u(ce) ?? "")), Z(se, "width", u(ce)), Z(se, "height", u(ce));
          }), re(ne, se);
        };
        Tt(zt, (ne) => {
          u(je).length > 0 && ne(mt);
        });
      }
      Se(() => {
        O = Cr(R, 1, "board svelte-2cvk2t", null, O, { "with-coords": i() }), U = wn(R, "", U, {
          "--size": "".concat(a() ?? "", "px"),
          width: "".concat(a() * 8 + (i() ? 18 : 0), "px")
        });
      }), Ne("pointerdown", F, V), Ne("pointerup", F, X), Ne("contextmenu", F, (ne) => ne.preventDefault()), re(T, R);
    };
    Tt(lr, (T) => {
      u(fe) ? T(an) : u(be) && T(bt, 1);
    });
  }
  re(r, qr), Nn();
}
vs(["pointerdown", "pointerup", "contextmenu", "click"]);
var cf = /* @__PURE__ */ Ae('<button class="root current svelte-ro7fqx">Root</button>'), hf = /* @__PURE__ */ Ae('<button><span class="number svelte-ro7fqx"> </span> </button>'), df = /* @__PURE__ */ Ae('<div class="moves svelte-ro7fqx" aria-label="Moves"><!> <!></div>');
const pf = {
  hash: "svelte-ro7fqx",
  code: ".moves.svelte-ro7fqx {display:flex;align-content:flex-start;flex-wrap:wrap;gap:3px;min-height:76px;max-height:210px;overflow:auto;padding:10px;}button.svelte-ro7fqx {padding:3px 7px;border:0;background:transparent;margin-left:calc(var(--depth) * 10px);font-weight:600;}button.svelte-ro7fqx:hover {background:var(--surface-2);}button.current.svelte-ro7fqx {color:var(--accent);background:color-mix(in srgb,var(--accent) 15%,transparent);}button.branch.svelte-ro7fqx {border-left:2px solid var(--border-strong);border-radius:0 4px 4px 0;}.number.svelte-ro7fqx {color:var(--text-muted);font-size:.78rem;margin-right:3px;font-weight:500;}"
};
function vf(r, e) {
  Mn(e, !0), $n(r, pf);
  let t = /* @__PURE__ */ N(() => e.tab.rootFen.split(/\s+/)[1] === "b"), n = /* @__PURE__ */ N(() => Number(e.tab.rootFen.split(/\s+/)[5] || 1));
  function i() {
    const c = [], p = (h, d, y) => {
      const k = e.tab.nodes[h];
      if (!k) return;
      const w = e.tab.mainline[h] ?? k.children[0];
      (w ? [w, ...k.children.filter((C) => C !== w)] : k.children).forEach((C, K) => {
        const V = e.tab.nodes[C];
        if (!V) return;
        const X = y + (K > 0 ? 1 : 0);
        c.push({ node: V, depth: X, ply: d }), p(C, d + 1, X);
      });
    };
    return p("root", 0, 0), c;
  }
  let s = /* @__PURE__ */ N(i);
  var a = df(), l = Q(a);
  {
    var o = (c) => {
      var p = cf();
      Ne("click", p, () => e.onSelect("root")), re(c, p);
    };
    Tt(l, (c) => {
      u(s).length === 0 && c(o);
    });
  }
  var f = ae(l, 2);
  pn(f, 17, () => u(s), (c) => c.node.id, (c, p) => {
    const h = /* @__PURE__ */ N(() => u(t) ? u(p).ply % 2 === 0 : u(p).ply % 2 === 1);
    var d = hf();
    let y, k;
    var w = Q(d), A = Q(w), C = ae(w, 1, !0);
    Se(
      (K) => {
        Z(d, "title", u(p).node.uci), y = Cr(d, 1, "svelte-ro7fqx", null, y, {
          current: u(p).node.id === e.tab.currentId,
          branch: u(p).depth > 0
        }), k = wn(d, "", k, { "--depth": u(p).depth }), Ze(A, "".concat(K ?? "").concat(u(h) ? "…" : ".")), Ze(C, u(p).node.san);
      },
      [
        () => u(n) + Math.floor((u(p).ply + (u(t) ? 1 : 0)) / 2)
      ]
    ), Ne("click", d, () => e.onSelect(u(p).node.id)), re(c, d);
  }), re(r, a), Nn();
}
vs(["click"]);
var gf = /* @__PURE__ */ Ae("<span> </span>"), _f = /* @__PURE__ */ Ae('<div><div class="white svelte-1y0uder"></div> <div class="black svelte-1y0uder"></div> <!></div>');
const bf = {
  hash: "svelte-1y0uder",
  code: ".evalbar.svelte-1y0uder {position:relative;width:20px;align-self:stretch;flex-shrink:0;min-height:100px;display:flex;flex-direction:column-reverse; /* white at the bottom */border-radius:var(--radius-sm);overflow:hidden;border:1px solid var(--border);background:#3a3a3a;}.evalbar.flipped.svelte-1y0uder {flex-direction:column; /* white at the top when the board is flipped */}.white.svelte-1y0uder {background:#ededed;transition:flex-basis 200ms ease;}.black.svelte-1y0uder {background:#2b2b2b;transition:flex-basis 200ms ease;}.label.svelte-1y0uder {position:absolute;left:0;right:0;text-align:center;font-family:ui-monospace, SFMono-Regular, monospace;font-size:0.6rem;font-weight:600;line-height:1;padding:2px 0;pointer-events:none;}\n\n  /* Label sits at white's end, in contrasting ink. */.label.on-white.svelte-1y0uder {bottom:2px;color:#1a1a1a;}.label.on-black.svelte-1y0uder {top:2px;color:#ededed;}.evalbar.flipped.svelte-1y0uder .label.on-white:where(.svelte-1y0uder) {bottom:auto;top:2px;}.evalbar.flipped.svelte-1y0uder .label.on-black:where(.svelte-1y0uder) {top:auto;bottom:2px;}"
};
function mf(r, e) {
  $n(r, bf);
  let t = Ye(e, "cp", 3, null), n = Ye(e, "mate", 3, null), i = Ye(e, "mateWinner", 3, null), s = Ye(e, "flipped", 3, !1), a = /* @__PURE__ */ N(() => i() ? i() === "w" : (n() ?? 0) > 0), l = /* @__PURE__ */ N(() => {
    if (n() !== null && n() !== void 0) return u(a) ? 1 : 0;
    if (t() === null || t() === void 0) return 0.5;
    const C = 1 / (1 + Math.pow(10, -t() / 400));
    return Math.max(0.02, Math.min(0.98, C));
  }), o = /* @__PURE__ */ N(() => {
    if (n() !== null && n() !== void 0) return u(a) ? "M".concat(Math.abs(n())) : "-M".concat(Math.abs(n()));
    if (t() === null || t() === void 0) return "";
    const C = t() / 100;
    return C >= 0 ? "+".concat(C.toFixed(1)) : C.toFixed(1);
  }), f = /* @__PURE__ */ N(() => u(l) >= 0.5);
  var c = _f();
  let p;
  var h = Q(c);
  let d;
  var y = ae(h, 2);
  let k;
  var w = ae(y, 2);
  {
    var A = (C) => {
      var K = gf();
      let V;
      var X = Q(K);
      Se(() => {
        V = Cr(K, 1, "label svelte-1y0uder", null, V, {
          "on-white": u(f),
          "on-black": !u(f)
        }), Ze(X, u(o));
      }), re(C, K);
    };
    Tt(w, (C) => {
      u(o) && C(A);
    });
  }
  Se(() => {
    p = Cr(c, 1, "evalbar svelte-1y0uder", null, p, { flipped: s() }), Z(c, "title", u(o)), d = wn(h, "", d, { "flex-basis": "".concat(u(l) * 100, "%") }), k = wn(y, "", k, { "flex-basis": "".concat((1 - u(l)) * 100, "%") });
  }), re(r, c);
}
function yf(r) {
  return r !== null ? { comment: r, variations: [] } : { variations: [] };
}
function wf(r, e, t, n, i) {
  const s = { move: r, variations: i };
  return e && (s.suffix = e), t && (s.nag = t), n !== null && (s.comment = n), s;
}
function kf(...r) {
  const [e, ...t] = r;
  let n = e;
  for (const i of t)
    i !== null && (n.variations = [i, ...i.variations], i.variations = [], n = i);
  return e;
}
function Ef(r, e) {
  if (e.marker && e.marker.comment) {
    let t = e.root;
    for (; ; ) {
      const n = t.variations[0];
      if (!n) {
        t.comment = e.marker.comment;
        break;
      }
      t = n;
    }
  }
  return {
    headers: r,
    root: e.root,
    result: (e.marker && e.marker.result) ?? void 0
  };
}
function xf(r, e) {
  function t() {
    this.constructor = r;
  }
  t.prototype = e.prototype, r.prototype = new t();
}
function nn(r, e, t, n) {
  var i = Error.call(this, r);
  return Object.setPrototypeOf && Object.setPrototypeOf(i, nn.prototype), i.expected = e, i.found = t, i.location = n, i.name = "SyntaxError", i;
}
xf(nn, Error);
function Ei(r, e, t) {
  return t = t || " ", r.length > e ? r : (e -= r.length, t += t.repeat(e), r + t.slice(0, e));
}
nn.prototype.format = function(r) {
  var e = "Error: " + this.message;
  if (this.location) {
    var t = null, n;
    for (n = 0; n < r.length; n++)
      if (r[n].source === this.location.source) {
        t = r[n].text.split(/\r\n|\n|\r/g);
        break;
      }
    var i = this.location.start, s = this.location.source && typeof this.location.source.offset == "function" ? this.location.source.offset(i) : i, a = this.location.source + ":" + s.line + ":" + s.column;
    if (t) {
      var l = this.location.end, o = Ei("", s.line.toString().length, " "), f = t[i.line - 1], c = i.line === l.line ? l.column : f.length + 1, p = c - i.column || 1;
      e += "\n --> " + a + "\n" + o + " |\n" + s.line + " | " + f + "\n" + o + " | " + Ei("", i.column - 1, " ") + Ei("", p, "^");
    } else
      e += "\n at " + a;
  }
  return e;
};
nn.buildMessage = function(r, e) {
  var t = {
    literal: function(f) {
      return '"' + i(f.text) + '"';
    },
    class: function(f) {
      var c = f.parts.map(function(p) {
        return Array.isArray(p) ? s(p[0]) + "-" + s(p[1]) : s(p);
      });
      return "[" + (f.inverted ? "^" : "") + c.join("") + "]";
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
  function i(f) {
    return f.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(c) {
      return "\\x0" + n(c);
    }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(c) {
      return "\\x" + n(c);
    });
  }
  function s(f) {
    return f.replace(/\\/g, "\\\\").replace(/\]/g, "\\]").replace(/\^/g, "\\^").replace(/-/g, "\\-").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(c) {
      return "\\x0" + n(c);
    }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(c) {
      return "\\x" + n(c);
    });
  }
  function a(f) {
    return t[f.type](f);
  }
  function l(f) {
    var c = f.map(a), p, h;
    if (c.sort(), c.length > 0) {
      for (p = 1, h = 1; p < c.length; p++)
        c[p - 1] !== c[p] && (c[h] = c[p], h++);
      c.length = h;
    }
    switch (c.length) {
      case 1:
        return c[0];
      case 2:
        return c[0] + " or " + c[1];
      default:
        return c.slice(0, -1).join(", ") + ", or " + c[c.length - 1];
    }
  }
  function o(f) {
    return f ? '"' + i(f) + '"' : "end of input";
  }
  return "Expected " + l(r) + " but " + o(e) + " found.";
};
function Sf(r, e) {
  e = e !== void 0 ? e : {};
  var t = {}, n = e.grammarSource, i = { pgn: ms }, s = ms, a = "[", l = '"', o = "]", f = ".", c = "O-O-O", p = "O-O", h = "0-0-0", d = "0-0", y = "$", k = "{", w = "}", A = ";", C = "(", K = ")", V = "1-0", X = "0-1", be = "1/2-1/2", fe = "*", ue = /^[a-zA-Z]/, Be = /^[^"]/, ee = /^[0-9]/, jt = /^[.]/, Ot = /^[a-zA-Z1-8\-=]/, Rr = /^[+#]/, $r = /^[!?]/, q = /^[^}]/, G = /^[^\r\n]/, me = /^[ \t\r\n]/, je = rt("tag pair"), ce = ye("[", !1), _t = ye('"', !1), et = ye("]", !1), on = rt("tag name"), ar = xt([["a", "z"], ["A", "Z"]], !1, !1), qr = rt("tag value"), lr = xt(['"'], !0, !1), an = rt("move number"), bt = xt([["0", "9"]], !1, !1), T = ye(".", !1), R = xt(["."], !1, !1), O = rt("standard algebraic notation"), U = ye("O-O-O", !1), F = ye("O-O", !1), Ce = ye("0-0-0", !1), Le = ye("0-0", !1), ze = xt([["a", "z"], ["A", "Z"], ["1", "8"], "-", "="], !1, !1), zt = xt(["+", "#"], !1, !1), mt = rt("suffix annotation"), ne = xt(["!", "?"], !1, !1), se = rt("NAG"), yt = ye("$", !1), te = rt("brace comment"), he = ye("{", !1), Y = xt(["}"], !0, !1), oe = ye("}", !1), tt = rt("rest of line comment"), wt = ye(";", !1), kt = xt(["\r", "\n"], !0, !1), fr = rt("variation"), ln = ye("(", !1), Lr = ye(")", !1), Fr = rt("game termination marker"), Fe = ye("1-0", !1), ur = ye("0-1", !1), Ht = ye("1/2-1/2", !1), Et = ye("*", !1), Dr = rt("whitespace"), qn = xt([" ", "	", "\r", "\n"], !1, !1), vi = function(g, b) {
    return Ef(g, b);
  }, gi = function(g) {
    return Object.fromEntries(g);
  }, Ee = function(g, b) {
    return [g, b];
  }, Te = function(g, b) {
    return { root: g, marker: b };
  }, Gt = function(g, b) {
    return kf(yf(g), ...b.flat());
  }, fn = function(g, b, m, S, I) {
    return wf(g, b, m, S, I);
  }, Rt = function(g) {
    return g;
  }, _i = function(g) {
    return g.replace(/[\r\n]+/g, " ");
  }, Zo = function(g) {
    return g.trim();
  }, Xo = function(g) {
    return g;
  }, Jo = function(g, b) {
    return { result: g, comment: b };
  }, _ = e.peg$currPos | 0, Kr = [{ line: 1, column: 1 }], ct = _, Ln = e.peg$maxFailExpected || [], E = e.peg$silentFails | 0, un;
  if (e.startRule) {
    if (!(e.startRule in i))
      throw new Error("Can't start parsing from rule \"" + e.startRule + '".');
    s = i[e.startRule];
  }
  function ye(g, b) {
    return { type: "literal", text: g, ignoreCase: b };
  }
  function xt(g, b, m) {
    return { type: "class", parts: g, inverted: b, ignoreCase: m };
  }
  function ea() {
    return { type: "end" };
  }
  function rt(g) {
    return { type: "other", description: g };
  }
  function _s(g) {
    var b = Kr[g], m;
    if (b)
      return b;
    if (g >= Kr.length)
      m = Kr.length - 1;
    else
      for (m = g; !Kr[--m]; )
        ;
    for (b = Kr[m], b = {
      line: b.line,
      column: b.column
    }; m < g; )
      r.charCodeAt(m) === 10 ? (b.line++, b.column = 1) : b.column++, m++;
    return Kr[g] = b, b;
  }
  function bs(g, b, m) {
    var S = _s(g), I = _s(b), W = {
      source: n,
      start: {
        offset: g,
        line: S.line,
        column: S.column
      },
      end: {
        offset: b,
        line: I.line,
        column: I.column
      }
    };
    return W;
  }
  function x(g) {
    _ < ct || (_ > ct && (ct = _, Ln = []), Ln.push(g));
  }
  function ta(g, b, m) {
    return new nn(
      nn.buildMessage(g, b),
      g,
      b,
      m
    );
  }
  function ms() {
    var g, b, m;
    return g = _, b = ra(), m = sa(), g = vi(b, m), g;
  }
  function ra() {
    var g, b, m;
    for (g = _, b = [], m = ys(); m !== t; )
      b.push(m), m = ys();
    return m = Re(), g = gi(b), g;
  }
  function ys() {
    var g, b, m, S, I, W, cr;
    return E++, g = _, Re(), r.charCodeAt(_) === 91 ? (b = a, _++) : (b = t, E === 0 && x(ce)), b !== t ? (Re(), m = na(), m !== t ? (Re(), r.charCodeAt(_) === 34 ? (S = l, _++) : (S = t, E === 0 && x(_t)), S !== t ? (I = ia(), r.charCodeAt(_) === 34 ? (W = l, _++) : (W = t, E === 0 && x(_t)), W !== t ? (Re(), r.charCodeAt(_) === 93 ? (cr = o, _++) : (cr = t, E === 0 && x(et)), cr !== t ? g = Ee(m, I) : (_ = g, g = t)) : (_ = g, g = t)) : (_ = g, g = t)) : (_ = g, g = t)) : (_ = g, g = t), E--, g === t && E === 0 && x(je), g;
  }
  function na() {
    var g, b, m;
    if (E++, g = _, b = [], m = r.charAt(_), ue.test(m) ? _++ : (m = t, E === 0 && x(ar)), m !== t)
      for (; m !== t; )
        b.push(m), m = r.charAt(_), ue.test(m) ? _++ : (m = t, E === 0 && x(ar));
    else
      b = t;
    return b !== t ? g = r.substring(g, _) : g = b, E--, g === t && (b = t, E === 0 && x(on)), g;
  }
  function ia() {
    var g, b, m;
    for (E++, g = _, b = [], m = r.charAt(_), Be.test(m) ? _++ : (m = t, E === 0 && x(lr)); m !== t; )
      b.push(m), m = r.charAt(_), Be.test(m) ? _++ : (m = t, E === 0 && x(lr));
    return g = r.substring(g, _), E--, b = t, E === 0 && x(qr), g;
  }
  function sa() {
    var g, b, m;
    return g = _, b = ws(), Re(), m = ca(), m === t && (m = null), Re(), g = Te(b, m), g;
  }
  function ws() {
    var g, b, m, S;
    for (g = _, b = bi(), b === t && (b = null), m = [], S = ks(); S !== t; )
      m.push(S), S = ks();
    return g = Gt(b, m), g;
  }
  function ks() {
    var g, b, m, S, I, W, cr, Fn;
    if (g = _, Re(), oa(), Re(), b = aa(), b !== t) {
      for (m = la(), m === t && (m = null), S = [], I = Es(); I !== t; )
        S.push(I), I = Es();
      for (I = Re(), W = bi(), W === t && (W = null), cr = [], Fn = xs(); Fn !== t; )
        cr.push(Fn), Fn = xs();
      g = fn(b, m, S, W, cr);
    } else
      _ = g, g = t;
    return g;
  }
  function oa() {
    var g, b, m, S, I, W;
    for (E++, g = _, b = [], m = r.charAt(_), ee.test(m) ? _++ : (m = t, E === 0 && x(bt)); m !== t; )
      b.push(m), m = r.charAt(_), ee.test(m) ? _++ : (m = t, E === 0 && x(bt));
    if (r.charCodeAt(_) === 46 ? (m = f, _++) : (m = t, E === 0 && x(T)), m !== t) {
      for (S = Re(), I = [], W = r.charAt(_), jt.test(W) ? _++ : (W = t, E === 0 && x(R)); W !== t; )
        I.push(W), W = r.charAt(_), jt.test(W) ? _++ : (W = t, E === 0 && x(R));
      b = [b, m, S, I], g = b;
    } else
      _ = g, g = t;
    return E--, g === t && (b = t, E === 0 && x(an)), g;
  }
  function aa() {
    var g, b, m, S, I, W;
    if (E++, g = _, b = _, r.substr(_, 5) === c ? (m = c, _ += 5) : (m = t, E === 0 && x(U)), m === t && (r.substr(_, 3) === p ? (m = p, _ += 3) : (m = t, E === 0 && x(F)), m === t && (r.substr(_, 5) === h ? (m = h, _ += 5) : (m = t, E === 0 && x(Ce)), m === t && (r.substr(_, 3) === d ? (m = d, _ += 3) : (m = t, E === 0 && x(Le)), m === t))))
      if (m = _, S = r.charAt(_), ue.test(S) ? _++ : (S = t, E === 0 && x(ar)), S !== t) {
        if (I = [], W = r.charAt(_), Ot.test(W) ? _++ : (W = t, E === 0 && x(ze)), W !== t)
          for (; W !== t; )
            I.push(W), W = r.charAt(_), Ot.test(W) ? _++ : (W = t, E === 0 && x(ze));
        else
          I = t;
        I !== t ? (S = [S, I], m = S) : (_ = m, m = t);
      } else
        _ = m, m = t;
    return m !== t ? (S = r.charAt(_), Rr.test(S) ? _++ : (S = t, E === 0 && x(zt)), S === t && (S = null), m = [m, S], b = m) : (_ = b, b = t), b !== t ? g = r.substring(g, _) : g = b, E--, g === t && (b = t, E === 0 && x(O)), g;
  }
  function la() {
    var g, b, m;
    for (E++, g = _, b = [], m = r.charAt(_), $r.test(m) ? _++ : (m = t, E === 0 && x(ne)); m !== t; )
      b.push(m), b.length >= 2 ? m = t : (m = r.charAt(_), $r.test(m) ? _++ : (m = t, E === 0 && x(ne)));
    return b.length < 1 ? (_ = g, g = t) : g = b, E--, g === t && (b = t, E === 0 && x(mt)), g;
  }
  function Es() {
    var g, b, m, S, I;
    if (E++, g = _, Re(), r.charCodeAt(_) === 36 ? (b = y, _++) : (b = t, E === 0 && x(yt)), b !== t) {
      if (m = _, S = [], I = r.charAt(_), ee.test(I) ? _++ : (I = t, E === 0 && x(bt)), I !== t)
        for (; I !== t; )
          S.push(I), I = r.charAt(_), ee.test(I) ? _++ : (I = t, E === 0 && x(bt));
      else
        S = t;
      S !== t ? m = r.substring(m, _) : m = S, m !== t ? g = Rt(m) : (_ = g, g = t);
    } else
      _ = g, g = t;
    return E--, g === t && E === 0 && x(se), g;
  }
  function bi() {
    var g;
    return g = fa(), g === t && (g = ua()), g;
  }
  function fa() {
    var g, b, m, S, I;
    if (E++, g = _, r.charCodeAt(_) === 123 ? (b = k, _++) : (b = t, E === 0 && x(he)), b !== t) {
      for (m = _, S = [], I = r.charAt(_), q.test(I) ? _++ : (I = t, E === 0 && x(Y)); I !== t; )
        S.push(I), I = r.charAt(_), q.test(I) ? _++ : (I = t, E === 0 && x(Y));
      m = r.substring(m, _), r.charCodeAt(_) === 125 ? (S = w, _++) : (S = t, E === 0 && x(oe)), S !== t ? g = _i(m) : (_ = g, g = t);
    } else
      _ = g, g = t;
    return E--, g === t && (b = t, E === 0 && x(te)), g;
  }
  function ua() {
    var g, b, m, S, I;
    if (E++, g = _, r.charCodeAt(_) === 59 ? (b = A, _++) : (b = t, E === 0 && x(wt)), b !== t) {
      for (m = _, S = [], I = r.charAt(_), G.test(I) ? _++ : (I = t, E === 0 && x(kt)); I !== t; )
        S.push(I), I = r.charAt(_), G.test(I) ? _++ : (I = t, E === 0 && x(kt));
      m = r.substring(m, _), g = Zo(m);
    } else
      _ = g, g = t;
    return E--, g === t && (b = t, E === 0 && x(tt)), g;
  }
  function xs() {
    var g, b, m, S;
    return E++, g = _, Re(), r.charCodeAt(_) === 40 ? (b = C, _++) : (b = t, E === 0 && x(ln)), b !== t ? (m = ws(), m !== t ? (Re(), r.charCodeAt(_) === 41 ? (S = K, _++) : (S = t, E === 0 && x(Lr)), S !== t ? g = Xo(m) : (_ = g, g = t)) : (_ = g, g = t)) : (_ = g, g = t), E--, g === t && E === 0 && x(fr), g;
  }
  function ca() {
    var g, b, m;
    return E++, g = _, r.substr(_, 3) === V ? (b = V, _ += 3) : (b = t, E === 0 && x(Fe)), b === t && (r.substr(_, 3) === X ? (b = X, _ += 3) : (b = t, E === 0 && x(ur)), b === t && (r.substr(_, 7) === be ? (b = be, _ += 7) : (b = t, E === 0 && x(Ht)), b === t && (r.charCodeAt(_) === 42 ? (b = fe, _++) : (b = t, E === 0 && x(Et))))), b !== t ? (Re(), m = bi(), m === t && (m = null), g = Jo(b, m)) : (_ = g, g = t), E--, g === t && (b = t, E === 0 && x(Fr)), g;
  }
  function Re() {
    var g, b;
    for (E++, g = [], b = r.charAt(_), me.test(b) ? _++ : (b = t, E === 0 && x(qn)); b !== t; )
      g.push(b), b = r.charAt(_), me.test(b) ? _++ : (b = t, E === 0 && x(qn));
    return E--, b = t, E === 0 && x(Dr), g;
  }
  if (un = s(), e.peg$library)
    return (
      /** @type {any} */
      {
        peg$result: un,
        peg$currPos: _,
        peg$FAILED: t,
        peg$maxFailExpected: Ln,
        peg$maxFailPos: ct
      }
    );
  if (un !== t && _ === r.length)
    return un;
  throw un !== t && _ < r.length && x(ea()), ta(
    Ln,
    ct < r.length ? r.charAt(ct) : null,
    ct < r.length ? bs(ct, ct + 1) : bs(ct, ct)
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
const Zn = 0xffffffffffffffffn;
function xi(r, e) {
  return (r << e | r >> 64n - e) & 0xffffffffffffffffn;
}
function js(r, e) {
  return r * e & Zn;
}
function Af(r) {
  return function() {
    let e = BigInt(r & Zn), t = BigInt(r >> 64n & Zn);
    const n = js(xi(js(e, 5n), 7n), 9n);
    return t ^= e, e = (xi(e, 24n) ^ t ^ t << 16n) & Zn, t = xi(t, 37n), r = t << 64n | e, n;
  };
}
const di = Af(0xa187eb39cdcaed8f31c4b365b102e01en), Cf = Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => Array.from({ length: 128 }, () => di()))), Tf = Array.from({ length: 8 }, () => di()), If = Array.from({ length: 16 }, () => di()), Si = di(), Ie = "w", He = "b", de = "p", Yi = "n", Xn = "b", gn = "r", Yt = "q", ve = "k", Ai = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
class Bn {
  constructor(e, t) {
    D(this, "color");
    D(this, "from");
    D(this, "to");
    D(this, "piece");
    D(this, "captured");
    D(this, "promotion");
    /**
     * @deprecated This field is deprecated and will be removed in version 2.0.0.
     * Please use move descriptor functions instead: `isCapture`, `isPromotion`,
     * `isEnPassant`, `isKingsideCastle`, `isQueensideCastle`, `isCastle`, and
     * `isBigPawn`
     */
    D(this, "flags");
    D(this, "san");
    D(this, "lan");
    D(this, "before");
    D(this, "after");
    const { color: n, piece: i, from: s, to: a, flags: l, captured: o, promotion: f } = t, c = ke(s), p = ke(a);
    this.color = n, this.piece = i, this.from = c, this.to = p, this.san = e._moveToSan(t, e._moves({ legal: !0 })), this.lan = c + p, this.before = e.fen(), e._makeMove(t), this.after = e.fen(), e._undoMove(), this.flags = "";
    for (const h in P)
      P[h] & l && (this.flags += dr[h]);
    o && (this.captured = o), f && (this.promotion = f, this.lan += f);
  }
  isCapture() {
    return this.flags.indexOf(dr.CAPTURE) > -1;
  }
  isPromotion() {
    return this.flags.indexOf(dr.PROMOTION) > -1;
  }
  isEnPassant() {
    return this.flags.indexOf(dr.EP_CAPTURE) > -1;
  }
  isKingsideCastle() {
    return this.flags.indexOf(dr.KSIDE_CASTLE) > -1;
  }
  isQueensideCastle() {
    return this.flags.indexOf(dr.QSIDE_CASTLE) > -1;
  }
  isBigPawn() {
    return this.flags.indexOf(dr.BIG_PAWN) > -1;
  }
}
const xe = -1, dr = {
  NORMAL: "n",
  CAPTURE: "c",
  BIG_PAWN: "b",
  EP_CAPTURE: "e",
  PROMOTION: "p",
  KSIDE_CASTLE: "k",
  QSIDE_CASTLE: "q",
  NULL_MOVE: "-"
}, P = {
  NORMAL: 1,
  CAPTURE: 2,
  BIG_PAWN: 4,
  EP_CAPTURE: 8,
  PROMOTION: 16,
  KSIDE_CASTLE: 32,
  QSIDE_CASTLE: 64,
  NULL_MOVE: 128
}, Zi = {
  Event: "?",
  Site: "?",
  Date: "????.??.??",
  Round: "?",
  White: "?",
  Black: "?",
  Result: "*"
}, Mf = {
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
}, Nf = {
  ...Zi,
  ...Mf
}, M = {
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
}, Ci = {
  b: [16, 32, 17, 15],
  w: [-16, -32, -17, -15]
}, zs = {
  n: [-18, -33, -31, -14, 18, 33, 31, 14],
  b: [-17, -15, 17, 15],
  r: [-16, 1, 16, -1],
  q: [-17, -16, -15, 1, 17, 16, 15, -1],
  k: [-17, -16, -15, 1, 17, 16, 15, -1]
}, Pf = [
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
], Of = [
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
], Rf = { p: 1, n: 2, b: 4, r: 8, q: 16, k: 32 }, $f = "pnbrqkPNBRQK", Hs = [Yi, Xn, gn, Yt], qf = 7, Lf = 6, Ff = 1, Df = 0, jn = {
  [ve]: P.KSIDE_CASTLE,
  [Yt]: P.QSIDE_CASTLE
}, Wt = {
  w: [
    { square: M.a1, flag: P.QSIDE_CASTLE },
    { square: M.h1, flag: P.KSIDE_CASTLE }
  ],
  b: [
    { square: M.a8, flag: P.QSIDE_CASTLE },
    { square: M.h8, flag: P.KSIDE_CASTLE }
  ]
}, Kf = { b: Ff, w: Lf }, Ti = "--";
function Tr(r) {
  return r >> 4;
}
function kn(r) {
  return r & 15;
}
function Wo(r) {
  return "0123456789".indexOf(r) !== -1;
}
function ke(r) {
  const e = kn(r), t = Tr(r);
  return "abcdefgh".substring(e, e + 1) + "87654321".substring(t, t + 1);
}
function hn(r) {
  return r === Ie ? He : Ie;
}
function Uf(r) {
  const e = r.split(/\s+/);
  if (e.length !== 6)
    return {
      ok: !1,
      error: "Invalid FEN: must contain six space-delimited fields"
    };
  const t = parseInt(e[5], 10);
  if (isNaN(t) || t <= 0)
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
  const i = e[0].split("/");
  if (i.length !== 8)
    return {
      ok: !1,
      error: "Invalid FEN: piece data does not contain 8 '/'-delimited rows"
    };
  for (let a = 0; a < i.length; a++) {
    let l = 0, o = !1;
    for (let f = 0; f < i[a].length; f++)
      if (Wo(i[a][f])) {
        if (o)
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (consecutive number)"
          };
        l += parseInt(i[a][f], 10), o = !0;
      } else {
        if (!/^[prnbqkPRNBQK]$/.test(i[a][f]))
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (invalid piece)"
          };
        l += 1, o = !1;
      }
    if (l !== 8)
      return {
        ok: !1,
        error: "Invalid FEN: piece data is invalid (too many squares in rank)"
      };
  }
  if (e[3][1] == "3" && e[1] == "w" || e[3][1] == "6" && e[1] == "b")
    return { ok: !1, error: "Invalid FEN: illegal en-passant square" };
  const s = [
    { color: "white", regex: /K/g },
    { color: "black", regex: /k/g }
  ];
  for (const { color: a, regex: l } of s) {
    if (!l.test(e[0]))
      return { ok: !1, error: "Invalid FEN: missing ".concat(a, " king") };
    if ((e[0].match(l) || []).length > 1)
      return { ok: !1, error: "Invalid FEN: too many ".concat(a, " kings") };
  }
  return Array.from(i[0] + i[7]).some((a) => a.toUpperCase() === "P") ? {
    ok: !1,
    error: "Invalid FEN: some pawns are on the edge rows"
  } : { ok: !0 };
}
function Bf(r, e) {
  const t = r.from, n = r.to, i = r.piece;
  let s = 0, a = 0, l = 0;
  for (let o = 0, f = e.length; o < f; o++) {
    const c = e[o].from, p = e[o].to, h = e[o].piece;
    i === h && t !== c && n === p && (s++, Tr(t) === Tr(c) && a++, kn(t) === kn(c) && l++);
  }
  return s > 0 ? a > 0 && l > 0 ? ke(t) : l > 0 ? ke(t).charAt(1) : ke(t).charAt(0) : "";
}
function Qt(r, e, t, n, i, s = void 0, a = P.NORMAL) {
  const l = Tr(n);
  if (i === de && (l === qf || l === Df))
    for (let o = 0; o < Hs.length; o++) {
      const f = Hs[o];
      r.push({
        color: e,
        from: t,
        to: n,
        piece: i,
        captured: s,
        promotion: f,
        flags: a | P.PROMOTION
      });
    }
  else
    r.push({
      color: e,
      from: t,
      to: n,
      piece: i,
      captured: s,
      flags: a
    });
}
function Gs(r) {
  let e = r.charAt(0);
  return e >= "a" && e <= "h" ? r.match(/[a-h]\d.*[a-h]\d/) ? void 0 : de : (e = e.toLowerCase(), e === "o" ? ve : e);
}
function Ii(r) {
  return r.replace(/=/, "").replace(/[+#]?[?!]*$/, "");
}
class Vs {
  constructor(e = Ai, { skipValidation: t = !1 } = {}) {
    D(this, "_board", new Array(128));
    D(this, "_turn", Ie);
    D(this, "_header", {});
    D(this, "_kings", { w: xe, b: xe });
    D(this, "_epSquare", -1);
    D(this, "_halfMoves", 0);
    D(this, "_moveNumber", 0);
    D(this, "_history", []);
    D(this, "_comments", {});
    D(this, "_castling", { w: 0, b: 0 });
    D(this, "_hash", 0n);
    // tracks number of times a position has been seen for repetition checking
    D(this, "_positionCount", /* @__PURE__ */ new Map());
    this.load(e, { skipValidation: t });
  }
  clear({ preserveHeaders: e = !1 } = {}) {
    this._board = new Array(128), this._kings = { w: xe, b: xe }, this._turn = Ie, this._castling = { w: 0, b: 0 }, this._epSquare = xe, this._halfMoves = 0, this._moveNumber = 1, this._history = [], this._comments = {}, this._header = e ? this._header : { ...Nf }, this._hash = this._computeHash(), this._positionCount = /* @__PURE__ */ new Map(), this._header.SetUp = null, this._header.FEN = null;
  }
  load(e, { skipValidation: t = !1, preserveHeaders: n = !1 } = {}) {
    let i = e.split(/\s+/);
    if (i.length >= 2 && i.length < 6) {
      const l = ["-", "-", "0", "1"];
      e = i.concat(l.slice(-(6 - i.length))).join(" ");
    }
    if (i = e.split(/\s+/), !t) {
      const { ok: l, error: o } = Uf(e);
      if (!l)
        throw new Error(o);
    }
    const s = i[0];
    let a = 0;
    this.clear({ preserveHeaders: n });
    for (let l = 0; l < s.length; l++) {
      const o = s.charAt(l);
      if (o === "/")
        a += 8;
      else if (Wo(o))
        a += parseInt(o, 10);
      else {
        const f = o < "a" ? Ie : He;
        this._put({ type: o.toLowerCase(), color: f }, ke(a)), a++;
      }
    }
    this._turn = i[1], i[2].indexOf("K") > -1 && (this._castling.w |= P.KSIDE_CASTLE), i[2].indexOf("Q") > -1 && (this._castling.w |= P.QSIDE_CASTLE), i[2].indexOf("k") > -1 && (this._castling.b |= P.KSIDE_CASTLE), i[2].indexOf("q") > -1 && (this._castling.b |= P.QSIDE_CASTLE), this._epSquare = i[3] === "-" ? xe : M[i[3]], this._halfMoves = parseInt(i[4], 10), this._moveNumber = parseInt(i[5], 10), this._hash = this._computeHash(), this._updateSetup(e), this._incPositionCount();
  }
  fen({ forceEnpassantSquare: e = !1 } = {}) {
    let t = 0, n = "";
    for (let a = M.a8; a <= M.h1; a++) {
      if (this._board[a]) {
        t > 0 && (n += t, t = 0);
        const { color: l, type: o } = this._board[a];
        n += l === Ie ? o.toUpperCase() : o.toLowerCase();
      } else
        t++;
      a + 1 & 136 && (t > 0 && (n += t), a !== M.h1 && (n += "/"), t = 0, a += 8);
    }
    let i = "";
    this._castling[Ie] & P.KSIDE_CASTLE && (i += "K"), this._castling[Ie] & P.QSIDE_CASTLE && (i += "Q"), this._castling[He] & P.KSIDE_CASTLE && (i += "k"), this._castling[He] & P.QSIDE_CASTLE && (i += "q"), i = i || "-";
    let s = "-";
    if (this._epSquare !== xe)
      if (e)
        s = ke(this._epSquare);
      else {
        const a = this._epSquare + (this._turn === Ie ? 16 : -16), l = [a + 1, a - 1];
        for (const o of l) {
          if (o & 136)
            continue;
          const f = this._turn;
          if (this._board[o]?.color === f && this._board[o]?.type === de) {
            this._makeMove({
              color: f,
              from: o,
              to: this._epSquare,
              piece: de,
              captured: de,
              flags: P.EP_CAPTURE
            });
            const c = !this._isKingAttacked(f);
            if (this._undoMove(), c) {
              s = ke(this._epSquare);
              break;
            }
          }
        }
      }
    return [
      n,
      this._turn,
      i,
      s,
      this._halfMoves,
      this._moveNumber
    ].join(" ");
  }
  _pieceKey(e) {
    if (!this._board[e])
      return 0n;
    const { color: t, type: n } = this._board[e], i = {
      w: 0,
      b: 1
    }[t], s = {
      p: 0,
      n: 1,
      b: 2,
      r: 3,
      q: 4,
      k: 5
    }[n];
    return Cf[i][s][e];
  }
  _epKey() {
    return this._epSquare === xe ? 0n : Tf[this._epSquare & 7];
  }
  _castlingKey() {
    const e = this._castling.w >> 5 | this._castling.b >> 3;
    return If[e];
  }
  _computeHash() {
    let e = 0n;
    for (let t = M.a8; t <= M.h1; t++) {
      if (t & 136) {
        t += 7;
        continue;
      }
      this._board[t] && (e ^= this._pieceKey(t));
    }
    return e ^= this._epKey(), e ^= this._castlingKey(), this._turn === "b" && (e ^= Si), e;
  }
  /*
   * Called when the initial board setup is changed with put() or remove().
   * modifies the SetUp and FEN properties of the header object. If the FEN
   * is equal to the default position, the SetUp and FEN are deleted the setup
   * is only updated if history.length is zero, ie moves haven't been made.
   */
  _updateSetup(e) {
    this._history.length > 0 || (e !== Ai ? (this._header.SetUp = "1", this._header.FEN = e) : (this._header.SetUp = null, this._header.FEN = null));
  }
  reset() {
    this.load(Ai);
  }
  get(e) {
    return this._board[M[e]];
  }
  findPiece(e) {
    const t = [];
    for (let n = M.a8; n <= M.h1; n++) {
      if (n & 136) {
        n += 7;
        continue;
      }
      !this._board[n] || this._board[n]?.color !== e.color || this._board[n].color === e.color && this._board[n].type === e.type && t.push(ke(n));
    }
    return t;
  }
  put({ type: e, color: t }, n) {
    return this._put({ type: e, color: t }, n) ? (this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), !0) : !1;
  }
  _set(e, t) {
    this._hash ^= this._pieceKey(e), this._board[e] = t, this._hash ^= this._pieceKey(e);
  }
  _put({ type: e, color: t }, n) {
    if ($f.indexOf(e.toLowerCase()) === -1 || !(n in M))
      return !1;
    const i = M[n];
    if (e == ve && !(this._kings[t] == xe || this._kings[t] == i))
      return !1;
    const s = this._board[i];
    return s && s.type === ve && (this._kings[s.color] = xe), this._set(i, { type: e, color: t }), e === ve && (this._kings[t] = i), !0;
  }
  _clear(e) {
    this._hash ^= this._pieceKey(e), delete this._board[e];
  }
  remove(e) {
    const t = this.get(e);
    return this._clear(M[e]), t && t.type === ve && (this._kings[t.color] = xe), this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), t;
  }
  _updateCastlingRights() {
    this._hash ^= this._castlingKey();
    const e = this._board[M.e1]?.type === ve && this._board[M.e1]?.color === Ie, t = this._board[M.e8]?.type === ve && this._board[M.e8]?.color === He;
    (!e || this._board[M.a1]?.type !== gn || this._board[M.a1]?.color !== Ie) && (this._castling.w &= -65), (!e || this._board[M.h1]?.type !== gn || this._board[M.h1]?.color !== Ie) && (this._castling.w &= -33), (!t || this._board[M.a8]?.type !== gn || this._board[M.a8]?.color !== He) && (this._castling.b &= -65), (!t || this._board[M.h8]?.type !== gn || this._board[M.h8]?.color !== He) && (this._castling.b &= -33), this._hash ^= this._castlingKey();
  }
  _updateEnPassantSquare() {
    if (this._epSquare === xe)
      return;
    const e = this._epSquare + (this._turn === Ie ? -16 : 16), t = this._epSquare + (this._turn === Ie ? 16 : -16), n = [t + 1, t - 1];
    if (this._board[e] !== null || this._board[this._epSquare] !== null || this._board[t]?.color !== hn(this._turn) || this._board[t]?.type !== de) {
      this._hash ^= this._epKey(), this._epSquare = xe;
      return;
    }
    const i = (s) => !(s & 136) && this._board[s]?.color === this._turn && this._board[s]?.type === de;
    n.some(i) || (this._hash ^= this._epKey(), this._epSquare = xe);
  }
  _attacked(e, t, n) {
    const i = [];
    for (let s = M.a8; s <= M.h1; s++) {
      if (s & 136) {
        s += 7;
        continue;
      }
      if (this._board[s] === void 0 || this._board[s].color !== e)
        continue;
      const a = this._board[s], l = s - t;
      if (l === 0)
        continue;
      const o = l + 119;
      if (Pf[o] & Rf[a.type]) {
        if (a.type === de) {
          if (l > 0 && a.color === Ie || l <= 0 && a.color === He)
            if (n)
              i.push(ke(s));
            else
              return !0;
          continue;
        }
        if (a.type === "n" || a.type === "k")
          if (n) {
            i.push(ke(s));
            continue;
          } else
            return !0;
        const f = Of[o];
        let c = s + f, p = !1;
        for (; c !== t; ) {
          if (this._board[c] != null) {
            p = !0;
            break;
          }
          c += f;
        }
        if (!p)
          if (n) {
            i.push(ke(s));
            continue;
          } else
            return !0;
      }
    }
    return n ? i : !1;
  }
  attackers(e, t) {
    return t ? this._attacked(t, M[e], !0) : this._attacked(this._turn, M[e], !0);
  }
  _isKingAttacked(e) {
    const t = this._kings[e];
    return t === -1 ? !1 : this._attacked(hn(e), t);
  }
  hash() {
    return this._hash.toString(16);
  }
  isAttacked(e, t) {
    return this._attacked(t, M[e]);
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
    }, t = [];
    let n = 0, i = 0;
    for (let s = M.a8; s <= M.h1; s++) {
      if (i = (i + 1) % 2, s & 136) {
        s += 7;
        continue;
      }
      const a = this._board[s];
      a && (e[a.type] = a.type in e ? e[a.type] + 1 : 1, a.type === Xn && t.push(i), n++);
    }
    if (n === 2)
      return !0;
    if (
      // k vs. kn .... or .... k vs. kb
      n === 3 && (e[Xn] === 1 || e[Yi] === 1)
    )
      return !0;
    if (n === e[Xn] + 2) {
      let s = 0;
      const a = t.length;
      for (let l = 0; l < a; l++)
        s += t[l];
      if (s === 0 || s === a)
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
  moves({ verbose: e = !1, square: t = void 0, piece: n = void 0 } = {}) {
    const i = this._moves({ square: t, piece: n });
    return e ? i.map((s) => new Bn(this, s)) : i.map((s) => this._moveToSan(s, i));
  }
  _moves({ legal: e = !0, piece: t = void 0, square: n = void 0 } = {}) {
    const i = n ? n.toLowerCase() : void 0, s = t?.toLowerCase(), a = [], l = this._turn, o = hn(l);
    let f = M.a8, c = M.h1, p = !1;
    if (i)
      if (i in M)
        f = c = M[i], p = !0;
      else
        return [];
    for (let d = f; d <= c; d++) {
      if (d & 136) {
        d += 7;
        continue;
      }
      if (!this._board[d] || this._board[d].color === o)
        continue;
      const { type: y } = this._board[d];
      let k;
      if (y === de) {
        if (s && s !== y)
          continue;
        k = d + Ci[l][0], this._board[k] || (Qt(a, l, d, k, de), k = d + Ci[l][1], Kf[l] === Tr(d) && !this._board[k] && Qt(a, l, d, k, de, void 0, P.BIG_PAWN));
        for (let w = 2; w < 4; w++)
          k = d + Ci[l][w], !(k & 136) && (this._board[k]?.color === o ? Qt(a, l, d, k, de, this._board[k].type, P.CAPTURE) : k === this._epSquare && Qt(a, l, d, k, de, de, P.EP_CAPTURE));
      } else {
        if (s && s !== y)
          continue;
        for (let w = 0, A = zs[y].length; w < A; w++) {
          const C = zs[y][w];
          for (k = d; k += C, !(k & 136); ) {
            if (!this._board[k])
              Qt(a, l, d, k, y);
            else {
              if (this._board[k].color === l)
                break;
              Qt(a, l, d, k, y, this._board[k].type, P.CAPTURE);
              break;
            }
            if (y === Yi || y === ve)
              break;
          }
        }
      }
    }
    if ((s === void 0 || s === ve) && (!p || c === this._kings[l])) {
      if (this._castling[l] & P.KSIDE_CASTLE) {
        const d = this._kings[l], y = d + 2;
        !this._board[d + 1] && !this._board[y] && !this._attacked(o, this._kings[l]) && !this._attacked(o, d + 1) && !this._attacked(o, y) && Qt(a, l, this._kings[l], y, ve, void 0, P.KSIDE_CASTLE);
      }
      if (this._castling[l] & P.QSIDE_CASTLE) {
        const d = this._kings[l], y = d - 2;
        !this._board[d - 1] && !this._board[d - 2] && !this._board[d - 3] && !this._attacked(o, this._kings[l]) && !this._attacked(o, d - 1) && !this._attacked(o, y) && Qt(a, l, this._kings[l], y, ve, void 0, P.QSIDE_CASTLE);
      }
    }
    if (!e || this._kings[l] === -1)
      return a;
    const h = [];
    for (let d = 0, y = a.length; d < y; d++)
      this._makeMove(a[d]), this._isKingAttacked(l) || h.push(a[d]), this._undoMove();
    return h;
  }
  move(e, { strict: t = !1 } = {}) {
    let n = null;
    if (typeof e == "string")
      n = this._moveFromSan(e, t);
    else if (e === null)
      n = this._moveFromSan(Ti, t);
    else if (typeof e == "object") {
      const s = this._moves();
      for (let a = 0, l = s.length; a < l; a++)
        if (e.from === ke(s[a].from) && e.to === ke(s[a].to) && (!("promotion" in s[a]) || e.promotion === s[a].promotion)) {
          n = s[a];
          break;
        }
    }
    if (!n)
      throw typeof e == "string" ? new Error("Invalid move: ".concat(e)) : new Error("Invalid move: ".concat(JSON.stringify(e)));
    if (this.isCheck() && n.flags & P.NULL_MOVE)
      throw new Error("Null move not allowed when in check");
    const i = new Bn(this, n);
    return this._makeMove(n), this._incPositionCount(), i;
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
  _movePiece(e, t) {
    this._hash ^= this._pieceKey(e), this._board[t] = this._board[e], delete this._board[e], this._hash ^= this._pieceKey(t);
  }
  _makeMove(e) {
    const t = this._turn, n = hn(t);
    if (this._push(e), e.flags & P.NULL_MOVE) {
      t === He && this._moveNumber++, this._halfMoves++, this._turn = n, this._epSquare = xe;
      return;
    }
    if (this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), e.captured && (this._hash ^= this._pieceKey(e.to)), this._movePiece(e.from, e.to), e.flags & P.EP_CAPTURE && (this._turn === He ? this._clear(e.to - 16) : this._clear(e.to + 16)), e.promotion && (this._clear(e.to), this._set(e.to, { type: e.promotion, color: t })), this._board[e.to].type === ve) {
      if (this._kings[t] = e.to, e.flags & P.KSIDE_CASTLE) {
        const i = e.to - 1, s = e.to + 1;
        this._movePiece(s, i);
      } else if (e.flags & P.QSIDE_CASTLE) {
        const i = e.to + 1, s = e.to - 2;
        this._movePiece(s, i);
      }
      this._castling[t] = 0;
    }
    if (this._castling[t]) {
      for (let i = 0, s = Wt[t].length; i < s; i++)
        if (e.from === Wt[t][i].square && this._castling[t] & Wt[t][i].flag) {
          this._castling[t] ^= Wt[t][i].flag;
          break;
        }
    }
    if (this._castling[n]) {
      for (let i = 0, s = Wt[n].length; i < s; i++)
        if (e.to === Wt[n][i].square && this._castling[n] & Wt[n][i].flag) {
          this._castling[n] ^= Wt[n][i].flag;
          break;
        }
    }
    if (this._hash ^= this._castlingKey(), e.flags & P.BIG_PAWN) {
      let i;
      t === He ? i = e.to - 16 : i = e.to + 16, !(e.to - 1 & 136) && this._board[e.to - 1]?.type === de && this._board[e.to - 1]?.color === n || !(e.to + 1 & 136) && this._board[e.to + 1]?.type === de && this._board[e.to + 1]?.color === n ? (this._epSquare = i, this._hash ^= this._epKey()) : this._epSquare = xe;
    } else
      this._epSquare = xe;
    e.piece === de ? this._halfMoves = 0 : e.flags & (P.CAPTURE | P.EP_CAPTURE) ? this._halfMoves = 0 : this._halfMoves++, t === He && this._moveNumber++, this._turn = n, this._hash ^= Si;
  }
  undo() {
    const e = this._hash, t = this._undoMove();
    if (t) {
      const n = new Bn(this, t);
      return this._decPositionCount(e), n;
    }
    return null;
  }
  _undoMove() {
    const e = this._history.pop();
    if (e === void 0)
      return null;
    this._hash ^= this._epKey(), this._hash ^= this._castlingKey();
    const t = e.move;
    this._kings = e.kings, this._turn = e.turn, this._castling = e.castling, this._epSquare = e.epSquare, this._halfMoves = e.halfMoves, this._moveNumber = e.moveNumber, this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), this._hash ^= Si;
    const n = this._turn, i = hn(n);
    if (t.flags & P.NULL_MOVE)
      return t;
    if (this._movePiece(t.to, t.from), t.piece && (this._clear(t.from), this._set(t.from, { type: t.piece, color: n })), t.captured)
      if (t.flags & P.EP_CAPTURE) {
        let s;
        n === He ? s = t.to - 16 : s = t.to + 16, this._set(s, { type: de, color: i });
      } else
        this._set(t.to, { type: t.captured, color: i });
    if (t.flags & (P.KSIDE_CASTLE | P.QSIDE_CASTLE)) {
      let s, a;
      t.flags & P.KSIDE_CASTLE ? (s = t.to + 1, a = t.to - 1) : (s = t.to - 2, a = t.to + 1), this._movePiece(a, s);
    }
    return t;
  }
  pgn({ newline: e = "\n", maxWidth: t = 0 } = {}) {
    const n = [];
    let i = !1;
    for (const h in this._header)
      this._header[h] && n.push("[".concat(h, ' "').concat(this._header[h], '"]') + e), i = !0;
    i && this._history.length && n.push(e);
    const s = (h) => {
      const d = this._comments[this.fen()];
      if (typeof d < "u") {
        const y = h.length > 0 ? " " : "";
        h = "".concat(h).concat(y, "{").concat(d, "}");
      }
      return h;
    }, a = [];
    for (; this._history.length > 0; )
      a.push(this._undoMove());
    const l = [];
    let o = "";
    for (a.length === 0 && l.push(s("")); a.length > 0; ) {
      o = s(o);
      const h = a.pop();
      if (!h)
        break;
      if (!this._history.length && h.color === "b") {
        const d = "".concat(this._moveNumber, ". ...");
        o = o ? "".concat(o, " ").concat(d) : d;
      } else h.color === "w" && (o.length && l.push(o), o = this._moveNumber + ".");
      o = o + " " + this._moveToSan(h, this._moves({ legal: !0 })), this._makeMove(h);
    }
    if (o.length && l.push(s(o)), l.push(this._header.Result || "*"), t === 0)
      return n.join("") + l.join(" ");
    const f = function() {
      return n.length > 0 && n[n.length - 1] === " " ? (n.pop(), !0) : !1;
    }, c = function(h, d) {
      for (const y of d.split(" "))
        if (y) {
          if (h + y.length > t) {
            for (; f(); )
              h--;
            n.push(e), h = 0;
          }
          n.push(y), h += y.length, n.push(" "), h++;
        }
      return f() && h--, h;
    };
    let p = 0;
    for (let h = 0; h < l.length; h++) {
      if (p + l[h].length > t && l[h].includes("{")) {
        p = c(p, l[h]);
        continue;
      }
      p + l[h].length > t && h !== 0 ? (n[n.length - 1] === " " && n.pop(), n.push(e), p = 0) : h !== 0 && (n.push(" "), p++), n.push(l[h]), p += l[h].length;
    }
    return n.join("");
  }
  /**
   * @deprecated Use `setHeader` and `getHeaders` instead. This method will return null header tags (which is not what you want)
   */
  header(...e) {
    for (let t = 0; t < e.length; t += 2)
      typeof e[t] == "string" && typeof e[t + 1] == "string" && (this._header[e[t]] = e[t + 1]);
    return this._header;
  }
  // TODO: value validation per spec
  setHeader(e, t) {
    return this._header[e] = t ?? Zi[e] ?? null, this.getHeaders();
  }
  removeHeader(e) {
    return e in this._header ? (this._header[e] = Zi[e] || null, !0) : !1;
  }
  // return only non-null headers (omit placemarker nulls)
  getHeaders() {
    const e = {};
    for (const [t, n] of Object.entries(this._header))
      n !== null && (e[t] = n);
    return e;
  }
  loadPgn(e, { strict: t = !1, newlineChar: n = "\r?\n" } = {}) {
    n !== "\r?\n" && (e = e.replace(new RegExp(n, "g"), "\n"));
    const i = Sf(e);
    this.reset();
    const s = i.headers;
    let a = "";
    for (const f in s)
      f.toLowerCase() === "fen" && (a = s[f]), this.header(f, s[f]);
    if (!t)
      a && this.load(a, { preserveHeaders: !0 });
    else if (s.SetUp === "1") {
      if (!("FEN" in s))
        throw new Error("Invalid PGN: FEN tag must be supplied with SetUp tag");
      this.load(s.FEN, { preserveHeaders: !0 });
    }
    let l = i.root;
    for (; l; ) {
      if (l.move) {
        const f = this._moveFromSan(l.move, t);
        if (f == null)
          throw new Error("Invalid move in PGN: ".concat(l.move));
        this._makeMove(f), this._incPositionCount();
      }
      l.comment !== void 0 && (this._comments[this.fen()] = l.comment), l = l.variations[0];
    }
    const o = i.result;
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
  _moveToSan(e, t) {
    let n = "";
    if (e.flags & P.KSIDE_CASTLE)
      n = "O-O";
    else if (e.flags & P.QSIDE_CASTLE)
      n = "O-O-O";
    else {
      if (e.flags & P.NULL_MOVE)
        return Ti;
      if (e.piece !== de) {
        const i = Bf(e, t);
        n += e.piece.toUpperCase() + i;
      }
      e.flags & (P.CAPTURE | P.EP_CAPTURE) && (e.piece === de && (n += ke(e.from)[0]), n += "x"), n += ke(e.to), e.promotion && (n += "=" + e.promotion.toUpperCase());
    }
    return this._makeMove(e), this.isCheck() && (this.isCheckmate() ? n += "#" : n += "+"), this._undoMove(), n;
  }
  // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
  _moveFromSan(e, t = !1) {
    let n = Ii(e);
    if (t || (n === "0-0" ? n = "O-O" : n === "0-0-0" && (n = "O-O-O")), n == Ti)
      return {
        color: this._turn,
        from: 0,
        to: 0,
        piece: "k",
        flags: P.NULL_MOVE
      };
    let i = Gs(n), s = this._moves({ legal: !0, piece: i });
    for (let h = 0, d = s.length; h < d; h++)
      if (n === Ii(this._moveToSan(s[h], s)))
        return s[h];
    if (t)
      return null;
    let a, l, o, f, c, p = !1;
    if (l = n.match(/([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/), l ? (a = l[1], o = l[2], f = l[3], c = l[4], o.length == 1 && (p = !0)) : (l = n.match(/([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/), l && (a = l[1], o = l[2], f = l[3], c = l[4], o.length == 1 && (p = !0))), i = Gs(n), s = this._moves({
      legal: !0,
      piece: a || i
    }), !f)
      return null;
    for (let h = 0, d = s.length; h < d; h++)
      if (o) {
        if ((!a || a.toLowerCase() == s[h].piece) && M[o] == s[h].from && M[f] == s[h].to && (!c || c.toLowerCase() == s[h].promotion))
          return s[h];
        if (p) {
          const y = ke(s[h].from);
          if ((!a || a.toLowerCase() == s[h].piece) && M[f] == s[h].to && (o == y[0] || o == y[1]) && (!c || c.toLowerCase() == s[h].promotion))
            return s[h];
        }
      } else if (n === Ii(this._moveToSan(s[h], s)).replace("x", ""))
        return s[h];
    return null;
  }
  ascii() {
    let e = "   +------------------------+\n";
    for (let t = M.a8; t <= M.h1; t++) {
      if (kn(t) === 0 && (e += " " + "87654321"[Tr(t)] + " |"), this._board[t]) {
        const n = this._board[t].type, s = this._board[t].color === Ie ? n.toUpperCase() : n.toLowerCase();
        e += " " + s + " ";
      } else
        e += " . ";
      t + 1 & 136 && (e += "|\n", t += 8);
    }
    return e += "   +------------------------+\n", e += "     a  b  c  d  e  f  g  h", e;
  }
  perft(e) {
    const t = this._moves({ legal: !1 });
    let n = 0;
    const i = this._turn;
    for (let s = 0, a = t.length; s < a; s++)
      this._makeMove(t[s]), this._isKingAttacked(i) || (e - 1 > 0 ? n += this.perft(e - 1) : n++), this._undoMove();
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
    let t = [];
    for (let n = M.a8; n <= M.h1; n++)
      this._board[n] == null ? t.push(null) : t.push({
        square: ke(n),
        type: this._board[n].type,
        color: this._board[n].color
      }), n + 1 & 136 && (e.push(t), t = [], n += 8);
    return e;
  }
  squareColor(e) {
    if (e in M) {
      const t = M[e];
      return (Tr(t) + kn(t)) % 2 === 0 ? "light" : "dark";
    }
    return null;
  }
  history({ verbose: e = !1 } = {}) {
    const t = [], n = [];
    for (; this._history.length > 0; )
      t.push(this._undoMove());
    for (; ; ) {
      const i = t.pop();
      if (!i)
        break;
      e ? n.push(new Bn(this, i)) : n.push(this._moveToSan(i, this._moves())), this._makeMove(i);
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
    const t = this._positionCount.get(e) ?? 0;
    t === 1 ? this._positionCount.delete(e) : this._positionCount.set(e, t - 1);
  }
  _pruneComments() {
    const e = [], t = {}, n = (i) => {
      i in this._comments && (t[i] = this._comments[i]);
    };
    for (; this._history.length > 0; )
      e.push(this._undoMove());
    for (n(this.fen()); ; ) {
      const i = e.pop();
      if (!i)
        break;
      this._makeMove(i), n(this.fen());
    }
    this._comments = t;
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
      const t = this._comments[e];
      return delete this._comments[e], { fen: e, comment: t };
    });
  }
  setCastlingRights(e, t) {
    for (const i of [ve, Yt])
      t[i] !== void 0 && (t[i] ? this._castling[e] |= jn[i] : this._castling[e] &= ~jn[i]);
    this._updateCastlingRights();
    const n = this.getCastlingRights(e);
    return (t[ve] === void 0 || t[ve] === n[ve]) && (t[Yt] === void 0 || t[Yt] === n[Yt]);
  }
  getCastlingRights(e) {
    return {
      [ve]: (this._castling[e] & jn[ve]) !== 0,
      [Yt]: (this._castling[e] & jn[Yt]) !== 0
    };
  }
  moveNumber() {
    return this._moveNumber;
  }
}
function Xi(r) {
  const e = new Vs();
  e.loadPgn(r);
  const t = e.getHeaders(), n = e.history({ verbose: !0 }), i = n[0]?.before ?? e.fen(), s = new Map(e.getComments().map(({ fen: o, comment: f }) => [o, f])), a = [i, ...n.map((o) => o.after)].map((o) => {
    const f = s.get(o)?.match(/\[%eval\s+(#[+-]?\d+|[+-]?\d+(?:\.\d+)?)(?:,\d+)?\]/);
    if (!f) return null;
    if (!f[1].startsWith("#")) return { cp: Math.round(Number(f[1]) * 100), mate: null, mateWinner: null };
    const c = Number(f[1].slice(1));
    if (c !== 0) return { cp: null, mate: c, mateWinner: null };
    const p = new Vs(o);
    if (!p.isCheckmate()) return null;
    const h = p.turn() === "b" ? "w" : "b";
    return { cp: null, mate: c, mateWinner: h };
  }), l = {
    id: "game",
    title: "",
    rootFen: i,
    result: t.Result ?? "*",
    currentId: "root",
    flipped: !1,
    nodes: { root: { id: "root", parentId: null, uci: "", san: "", fen: i, children: [] } },
    mainline: {}
  };
  return n.forEach((o, f) => {
    const c = String(f + 1), p = f ? String(f) : "root";
    l.nodes[c] = { id: c, parentId: p, uci: o.from + o.to + (o.promotion ?? ""), san: o.san, fen: o.after, children: [] }, l.nodes[p].children.push(c), l.mainline[p] = c;
  }), { headers: t, history: n, start: i, scores: a, tab: l };
}
var jf = /* @__PURE__ */ Ae('<p role="status">Loading game…</p>'), zf = /* @__PURE__ */ Ae('<p role="alert"> </p>'), Hf = /* @__PURE__ */ Ae('<div class="evaluation svelte-f30h3k" aria-label="Evaluation" title="White\'s advantage"><!></div>'), Gf = /* @__PURE__ */ Ae('<header class="svelte-f30h3k"><div class="svelte-f30h3k"><strong> </strong><span class="versus svelte-f30h3k">vs</span><strong> </strong></div><span class="result svelte-f30h3k" aria-label="Result"> </span></header> <div class="meta svelte-f30h3k"> </div> <div class="board-area"><div class="board-row svelte-f30h3k"><!> <!></div></div> <nav aria-label="Playback" class="svelte-f30h3k"><button aria-label="First move" class="svelte-f30h3k">⏮</button> <button aria-label="Previous move" class="svelte-f30h3k">◀</button> <button class="play svelte-f30h3k"> </button> <button aria-label="Next move" class="svelte-f30h3k">▶</button> <button aria-label="Last move" class="svelte-f30h3k">⏭</button> <span class="count svelte-f30h3k" aria-live="off"> </span></nav> <div class="move-list svelte-f30h3k"><!></div>', 1), Vf = /* @__PURE__ */ Ae('<p role="status">No game loaded.</p>'), Wf = /* @__PURE__ */ Ae('<div class="viewer svelte-f30h3k" role="group" aria-label="Chess game viewer"><!></div>');
const Qf = {
  hash: "svelte-f30h3k",
  code: ":host {display:block;min-width:0;color-scheme:light dark;}.viewer.svelte-f30h3k {--surface-1:#fffdf8;--surface-2:#eeeae1;--text-primary:#202e2c;--text-muted:#62726c;--border:#d6dcd2;--border-strong:#a6b5a9;--accent:#176b51;--radius-sm:4px;color:var(--text-primary);background:var(--surface-1);border:1px solid var(--border);border-radius:12px;padding:16px;font:14px/1.5 system-ui,sans-serif;box-sizing:border-box;}.viewer.svelte-f30h3k:focus-visible {outline:2px solid var(--accent);outline-offset:3px;}header.svelte-f30h3k {display:flex;gap:12px;align-items:start;justify-content:space-between;font-size:16px;line-height:1.4;}header.svelte-f30h3k div:where(.svelte-f30h3k) {min-width:0;overflow-wrap:anywhere;}.versus.svelte-f30h3k {margin:0 .35em;}.versus.svelte-f30h3k,.meta.svelte-f30h3k,.count.svelte-f30h3k {color:var(--text-muted);}.result.svelte-f30h3k {white-space:nowrap;font:600 13px/1.5 ui-monospace,monospace;background:var(--surface-2);border-radius:5px;padding:3px 8px;}.meta.svelte-f30h3k {font-size:12px;margin:6px 0 14px;min-height:18px;}.board-row.svelte-f30h3k {display:flex;gap:10px;align-items:stretch;justify-content:center;}.evaluation.svelte-f30h3k {display:flex;}nav.svelte-f30h3k {display:flex;gap:4px;align-items:center;margin:12px 0;}button.svelte-f30h3k {font:inherit;color:var(--text-primary);background:var(--surface-2);border:1px solid var(--border);border-radius:5px;min-height:36px;min-width:36px;cursor:pointer;}button.svelte-f30h3k:hover {border-color:var(--accent);}button.svelte-f30h3k:disabled {opacity:.35;cursor:default;}button.svelte-f30h3k:focus-visible {outline:2px solid var(--accent);}.play.svelte-f30h3k {padding:0 12px;min-width:64px;}.count.svelte-f30h3k {margin-left:auto;font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap;}.move-list.svelte-f30h3k {position:relative;border-top:1px solid var(--border);}.move-list.svelte-f30h3k button {color:var(--text-primary);font:inherit;cursor:pointer;border-radius:4px;min-height:30px;}\n  @media(prefers-color-scheme:dark) {.viewer.svelte-f30h3k {--surface-1:#182521;--surface-2:#24372f;--text-primary:#e8eee3;--text-muted:#a4b5aa;--border:#374c41;--border-strong:#577361;--accent:#9bd4ae;} }\n  @media(max-width:420px) {.viewer.svelte-f30h3k {padding:12px;}header.svelte-f30h3k {font-size:14px;} }\n  @media(prefers-reduced-motion:reduce) {* { animation:none!important;transition:none!important;} }"
};
function Yf(r, e) {
  Mn(e, !0), $n(r, Qf);
  const t = () => Wa(e.source, "$source", n), [n, i] = Qa();
  let s = /* @__PURE__ */ ge(null), a = /* @__PURE__ */ ge(""), l = /* @__PURE__ */ ge(!1), o = /* @__PURE__ */ ge(0), f = /* @__PURE__ */ ge(!1), c = /* @__PURE__ */ ge(400), p = /* @__PURE__ */ ge(void 0), h = /* @__PURE__ */ N(() => u(s) ? u(o) ? u(s).history[u(o) - 1].after : u(s).start : ""), d = /* @__PURE__ */ N(() => u(s)?.scores[u(o)]), y = /* @__PURE__ */ N(() => u(s)?.scores.some(Boolean)), k = /* @__PURE__ */ N(() => u(s) ? {
    ...u(s).tab,
    currentId: u(o) ? String(u(o)) : "root"
  } : null);
  dn(() => {
    const { pgn: q, src: G, admitted: me, controlled: je } = t(), ce = new AbortController();
    or(() => {
      L(f, !1), L(s, null), L(a, ""), L(o, 0), L(l, !!G);
    });
    const _t = (et) => {
      if (!ce.signal.aborted) {
        try {
          et.trim() && L(s, Xi(et), !0);
        } catch {
          L(a, "Unable to read this PGN. Check the moves and try again.");
        }
        L(l, !1);
      }
    };
    return je ? (L(s, je.game, !0), L(l, !1)) : me ? (L(s, me.game, !0), L(l, !1)) : G ? fetch(G, { signal: ce.signal }).then((et) => {
      if (!et.ok) throw new Error(String(et.status));
      return et.text();
    }).then(_t).catch(() => {
      ce.signal.aborted || (L(a, "Unable to load this game."), L(l, !1));
    }) : _t(q), () => ce.abort();
  }), dn(() => {
    u(o), u(h), u(f), t(), or(e.changed);
  });
  function w() {
    return { ply: u(o), fen: u(h), playing: u(f) };
  }
  function A(q, G) {
    const me = Xi(q.pgn);
    e.source.set({
      pgn: q.pgn,
      src: "",
      controlled: { envelope: q, loadId: G, game: me }
    });
  }
  function C(q) {
    if (!u(s)) throw new TypeError("No game loaded");
    if (!Number.isSafeInteger(q) || q < 0 || q > u(s).history.length) throw new RangeError("Ply is outside the main line");
    X(q);
  }
  function K() {
    if (!u(s)) throw new TypeError("No game loaded");
    u(o) === u(s).history.length && L(o, 0), L(f, u(s).history.length > 0);
  }
  function V() {
    L(f, !1);
  }
  dn(() => {
    if (!u(f) || !u(s)) return;
    const q = setInterval(
      () => {
        u(s) && u(o) < u(s).history.length && dl(o), (!u(s) || u(o) >= u(s).history.length) && L(f, !1);
      },
      700
    );
    return () => clearInterval(q);
  }), dn(() => {
    if (!u(s)) return;
    u(
      c
      // Recenter the selection when responsive move rows reflow.
    ), e.host.dispatchEvent(new CustomEvent("rungine-position", {
      detail: { ply: u(o), fen: u(h) },
      bubbles: !0,
      composed: !0
    }));
    let q = !1;
    return xl().then(() => {
      if (q || !u(p)) return;
      const G = u(p).querySelector(".moves"), me = G?.querySelector(".current");
      if (!G || !me) return;
      const je = me.getBoundingClientRect(), ce = G.getBoundingClientRect();
      G.scrollTop += je.top - ce.top - G.clientTop - (G.clientHeight - je.height) / 2;
    }), () => {
      q = !0;
    };
  });
  function X(q) {
    L(f, !1), L(o, Math.max(0, Math.min(u(s)?.history.length ?? 0, q)), !0);
  }
  function be(q) {
    const G = {
      ArrowLeft: u(o) - 1,
      ArrowRight: u(o) + 1,
      Home: 0,
      End: u(s)?.history.length ?? 0
    };
    q.key in G && (q.preventDefault(), X(G[q.key]));
  }
  var fe = { position: w, loadEnvelope: A, seek: C, play: K, pause: V }, ue = Wf(), Be = Q(ue);
  {
    var ee = (q) => {
      var G = jf();
      re(q, G);
    }, jt = (q) => {
      var G = zf(), me = Q(G);
      Se(() => Ze(me, u(a))), re(q, G);
    }, Ot = (q) => {
      var G = Gf(), me = ji(G), je = Q(me), ce = Q(je), _t = Q(ce), et = ae(ce, 2), on = Q(et), ar = ae(je), qr = Q(ar), lr = ae(me, 2), an = Q(lr), bt = ae(lr, 2), T = Q(bt), R = Q(T);
      {
        var O = (Y) => {
          var oe = Hf(), tt = Q(oe);
          {
            let wt = /* @__PURE__ */ N(() => u(d)?.cp ?? null), kt = /* @__PURE__ */ N(() => u(d)?.mate ?? null), fr = /* @__PURE__ */ N(() => u(d)?.mateWinner ?? null);
            mf(tt, {
              get cp() {
                return u(wt);
              },
              get mate() {
                return u(kt);
              },
              get mateWinner() {
                return u(fr);
              }
            });
          }
          re(Y, oe);
        };
        Tt(R, (Y) => {
          u(y) && Y(O);
        });
      }
      var U = ae(R, 2);
      {
        let Y = /* @__PURE__ */ N(() => u(o) ? u(k).nodes[String(u(o))].uci : null), oe = /* @__PURE__ */ N(() => Math.max(12, Math.min(44, (u(c) - (u(y) ? 32 : 0) - 20) / 8)));
        uf(U, {
          get fen() {
            return u(h);
          },
          get lastMove() {
            return u(Y);
          },
          get size() {
            return u(oe);
          }
        });
      }
      var F = ae(bt, 2), Ce = Q(F), Le = ae(Ce, 2), ze = ae(Le, 2), zt = Q(ze), mt = ae(ze, 2), ne = ae(mt, 2), se = ae(ne, 2), yt = Q(se), te = ae(F, 2), he = Q(te);
      vf(he, {
        get tab() {
          return u(k);
        },
        onSelect: (Y) => X(Y === "root" ? 0 : Number(Y))
      }), Vl(te, (Y) => L(p, Y), () => u(p)), Se(
        (Y) => {
          Ze(_t, u(s).headers.White ?? "White"), Ze(on, u(s).headers.Black ?? "Black"), Ze(qr, u(s).headers.Result ?? "*"), Ze(an, Y), Ce.disabled = u(o) === 0, Le.disabled = u(o) === 0, Z(ze, "aria-label", u(f) ? "Pause" : "Play"), Ze(zt, u(f) ? "Pause" : "Play"), mt.disabled = u(o) === u(s).history.length, ne.disabled = u(o) === u(s).history.length, Ze(yt, "".concat(u(o) ?? "", " / ").concat(u(s).history.length ?? ""));
        },
        [
          () => [
            u(s).headers.Event,
            u(s).headers.Date?.includes("?") ? "" : u(s).headers.Date?.replaceAll(".", "·")
          ].filter(Boolean).join(" · ")
        ]
      ), Gl(bt, "clientWidth", (Y) => L(c, Y)), Ne("keydown", Ce, be), Ne("click", Ce, () => X(0)), Ne("keydown", Le, be), Ne("click", Le, () => X(u(o) - 1)), Ne("keydown", ze, be), Ne("click", ze, () => {
        u(o) === u(s).history.length && L(o, 0), L(f, !u(f));
      }), Ne("keydown", mt, be), Ne("click", mt, () => X(u(o) + 1)), Ne("keydown", ne, be), Ne("click", ne, () => X(u(s).history.length)), re(q, G);
    }, Rr = (q) => {
      var G = Vf();
      re(q, G);
    };
    Tt(Be, (q) => {
      u(l) ? q(ee) : u(a) ? q(jt, 1) : u(s) && u(k) ? q(Ot, 2) : q(Rr, -1);
    });
  }
  Se(() => {
    Z(ue, "data-fen", u(h)), Z(ue, "data-ply", u(o)), Z(ue, "data-game-id", (t().controlled?.envelope ?? t().admitted?.selected)?.gameId), Z(ue, "data-run-id", (t().controlled?.envelope ?? t().admitted?.selected)?.runId);
  }), re(r, ue);
  var $r = Nn(fe);
  return i(), $r;
}
vs(["keydown", "click"]);
const Zf = 256 * 1024, Jn = 192 * 1024, Xf = 128, Jf = new TextEncoder();
function vt(r) {
  throw new TypeError("Invalid GameEnvelope: ".concat(r));
}
function pi(r, e) {
  return (r === null || typeof r != "object" || Array.isArray(r)) && vt(e), r;
}
function Ws(r, e) {
  return (typeof r != "number" || !Number.isSafeInteger(r) || r < 0) && vt(e), r;
}
function ni(r, e) {
  return (typeof r != "string" || !r.length || r.length > 256 || [...r].length > Xf || /[\u0000-\u001f\u007f]/u.test(r)) && vt(e), r;
}
function gs(r, e, t) {
  return (typeof r != "string" || r.length > t || Jf.encode(r).length > t) && vt(e), r;
}
function Qo(r, e) {
  return (typeof r != "string" || !/^[a-f0-9]{64}$/.test(r)) && vt(e), r;
}
function Qs(r, e) {
  const t = pi(r, e);
  return {
    name: t.name === null ? null : gs(t.name, "".concat(e, ".name"), 256),
    version: t.version === null ? null : ni(t.version, "".concat(e, ".version")),
    binarySha256: t.binarySha256 === null ? null : Qo(t.binarySha256, "".concat(e, ".binarySha256"))
  };
}
function eu(r) {
  const e = pi(r, "provenance");
  return e.kind !== "inline" && e.kind !== "runner-live-feed" && vt("provenance.kind"), {
    kind: e.kind,
    sourceId: e.sourceId === null ? null : ni(e.sourceId, "provenance.sourceId"),
    white: Qs(e.white, "provenance.white"),
    black: Qs(e.black, "provenance.black")
  };
}
function tu(r) {
  if (r == null) return null;
  const e = pi(r, "score");
  return (e.unit !== "cp" && e.unit !== "mate" || e.pov !== "white" || e.bound !== "exact" && e.bound !== "lower" && e.bound !== "upper" || typeof e.value != "number" || !Number.isSafeInteger(e.value) || e.unit === "mate" && e.value === 0) && vt("score"), { unit: e.unit, value: e.value, pov: "white", bound: e.bound };
}
function ru(r, e) {
  return gs(r, "serialized bytes", e), pi(JSON.parse(r), "object");
}
function nu(r) {
  return r === "1-0" || r === "0-1" || r === "1/2-1/2";
}
function Ji(r) {
  const e = ru(r, Zf);
  e.version !== 1 && vt("version");
  const t = {
    version: 1,
    runId: ni(e.runId, "runId"),
    gameId: ni(e.gameId, "gameId"),
    epoch: Ws(e.epoch, "epoch"),
    revision: Ws(e.revision, "revision"),
    pgn: gs(e.pgn, "pgn", Jn),
    contentSha256: Qo(e.contentSha256, "contentSha256"),
    provenance: eu(e.provenance),
    score: tu(e.score)
  };
  return e.state === "finished" ? (nu(e.result) || vt("finished result"), { ...t, state: e.state, result: e.result }) : (e.state !== "scheduled" && e.state !== "running" && e.state !== "interrupted" && vt("state"), e.result !== void 0 && e.result !== null && vt("non-final result"), { ...t, state: e.state, result: null });
}
const Ys = 512, Mi = 4 * 1024 * 1024, iu = 1024 * 1024;
class Ir extends Error {
  constructor(e, t, n) {
    const i = n instanceof Error ? n.message : String(n);
    super(i, { cause: n }), this.name = "PackAdmissionError", this.code = e, this.runId = t?.runId ?? null, this.gameId = t?.gameId ?? null;
  }
  toJSON() {
    return { code: this.code, runId: this.runId, gameId: this.gameId, cause: this.message };
  }
}
function Me(r, e, t) {
  throw new Ir(r, e, t);
}
function Zs(r) {
  if (!r || typeof r != "object" || Array.isArray(r)) throw new TypeError("Expected an object");
  return r;
}
function su(r) {
  if (typeof r != "string" || r.length > 512 || !r.endsWith(".pgn") || r.split("/").some((e) => e.length > 128 || !/^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(e) || e.endsWith(".") || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(e)))
    throw new TypeError("Expected a safe relative PGN filename");
  return r;
}
async function Xs(r, e, t) {
  if (r instanceof Uint8Array)
    return r.byteLength > e && Me("size", t, "Decoded bytes exceed ".concat(e)), new Uint8Array(r);
  (!r.ok || !r.body) && Me("load", t, "Unreadable response (".concat(r.status, ")"));
  const n = r.body.getReader(), i = new Uint8Array(e);
  let s = 0;
  try {
    for (; ; ) {
      const { value: a, done: l } = await n.read();
      if (l) break;
      s + a.byteLength > e && Me("size", t, "Decoded bytes exceed ".concat(e)), i.set(a, s), s += a.byteLength;
    }
  } catch (a) {
    throw await n.cancel().catch(() => {
    }), a;
  } finally {
    n.releaseLock();
  }
  return i.slice(0, s);
}
function Js(r, e) {
  try {
    return new TextDecoder("utf-8", { fatal: !0, ignoreBOM: !0 }).decode(r);
  } catch (t) {
    return Me("utf8", e, t);
  }
}
async function ou(r, e, t) {
  let n;
  try {
    const p = Zs(JSON.parse(Js(await Xs(r, iu, null), null)));
    (p.version !== 1 || !Array.isArray(p.games) || !p.games.length || p.games.length > Ys) && Me("manifest", null, "Expected version 1 and 1–".concat(Ys, " games")), n = p.games;
  } catch (p) {
    if (p instanceof Ir) throw p;
    return Me("manifest", null, p);
  }
  const i = /* @__PURE__ */ new Set();
  let s = 0;
  const a = n.map((p) => {
    let h = null;
    try {
      const d = Zs(p);
      h = { runId: typeof d.runId == "string" ? d.runId : "", gameId: typeof d.sourceGameId == "string" ? d.sourceGameId : "" };
      const y = Ji(JSON.stringify({
        version: 1,
        ...h,
        epoch: 0,
        revision: 0,
        state: "interrupted",
        result: null,
        pgn: "",
        contentSha256: d.contentSha256,
        provenance: d.provenance
      })), k = JSON.stringify([y.runId, y.gameId]);
      i.has(k) && Me("duplicate", h, "Repeated (runId, gameId)"), i.add(k);
      let w;
      try {
        w = su(d.pgn);
      } catch (A) {
        return Me("filename", h, A);
      }
      return (typeof d.bytes != "number" || !Number.isSafeInteger(d.bytes) || d.bytes < 0 || d.bytes > Jn) && Me("size", h, "Expected PGN byte count at most ".concat(Jn)), s += d.bytes, s > Mi && Me("size", h, "Decoded PGN total exceeds ".concat(Mi)), { envelope: y, path: w, bytes: d.bytes };
    } catch (d) {
      if (d instanceof Ir) throw d;
      return Me("envelope", h, d);
    }
  }), l = t ?? a[0].envelope;
  a.some(({ envelope: p }) => p.runId === l.runId && p.gameId === l.gameId) || Me("selection", l, "Selected game is absent");
  const o = [];
  let f = 0;
  for (const p of a) {
    const h = p.envelope;
    try {
      const d = await Xs(await e(p.path), Math.min(Jn, Mi - f), h);
      f += d.byteLength, d.byteLength !== p.bytes && Me("bytes", h, "Expected ".concat(p.bytes, " PGN bytes, got ").concat(d.byteLength));
      const y = new Uint8Array(await crypto.subtle.digest("SHA-256", d));
      Array.from(y, (A) => A.toString(16).padStart(2, "0")).join("") !== h.contentSha256 && Me("hash", h, "PGN SHA-256 mismatch");
      const w = Js(d, h);
      o.push(Ji(JSON.stringify({ ...h, pgn: w })));
    } catch (d) {
      if (d instanceof Ir) throw d;
      return Me("content", h, d);
    }
  }
  const c = o.find((p) => p.runId === l.runId && p.gameId === l.gameId);
  try {
    return { games: o, selected: c, game: Xi(c.pgn), integrity: "sha256-verified", independentlyAudited: !1 };
  } catch (p) {
    return Me("pgn", c, p);
  }
}
let au = 0;
class Yo extends HTMLElement {
  constructor() {
    super();
    D(this, "source", Va({ pgn: "", src: "" }));
    D(this, "app");
    D(this, "inline", "");
    D(this, "value");
    D(this, "loadRevision", 0);
    D(this, "instanceId", globalThis.crypto?.randomUUID?.() ?? "viewer-".concat(++au));
    this.attachShadow({ mode: "open" });
  }
  get pgn() {
    return this.value ?? this.getAttribute("pgn") ?? this.inline;
  }
  set pgn(t) {
    this.value = String(t ?? ""), this.update();
  }
  connectedCallback() {
    const t = this.querySelector('script[type="application/x-chess-pgn"], template');
    this.inline = (t instanceof HTMLTemplateElement ? t.content.textContent : t?.textContent) ?? this.textContent ?? "", this.update(), this.mountViewer();
  }
  disconnectedCallback() {
    this.loadRevision++, this.app && (Rs(this.app), this.app = void 0);
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    this.loadRevision++, this.source.set({ pgn: this.pgn, src: this.getAttribute("src") ?? "" });
  }
  mountViewer() {
    this.app || Fi(() => {
      this.app = Pl(Yf, { target: this.shadowRoot, props: {
        source: this.source,
        host: this,
        changed: () => this.publish({ type: "position", ...this.position() })
      } });
    });
  }
  position() {
    const t = go(this.source), n = t.controlled?.envelope ?? t.admitted?.selected;
    return {
      instanceId: this.instanceId,
      loadId: t.controlled?.loadId ?? 0,
      runId: n?.runId ?? null,
      gameId: n?.gameId ?? null,
      ...this.app?.position() ?? { ply: 0, fen: "", playing: !1 }
    };
  }
  publish(t) {
    this.dispatchEvent(new CustomEvent("rungine-controller", { detail: t, bubbles: !0, composed: !0 }));
  }
  /** Each handle closes over its lifecycle, so a destroyed handle stays inert
   * even if a new controller later attaches to the same custom element.
   */
  get viewerController() {
    let t, n = 0;
    const i = () => t ? { ...t } : this.position(), s = (o, f = "command") => ({
      status: "error",
      code: f,
      message: o instanceof Error ? o.message : String(o),
      snapshot: i()
    }), a = (o, f = "command") => {
      if (t || !this.isConnected || !this.app) return s("Viewer is disconnected or destroyed", "destroyed");
      try {
        return Fi(o), { status: "ok", snapshot: i() };
      } catch (c) {
        return s(c, f);
      }
    }, l = (o) => {
      if (t) return s("Viewer is destroyed", "destroyed");
      if (o !== "white" && o !== "black") return s("Expected white or black", "orientation");
      const f = this.setOrientation;
      return typeof f == "function" ? a(() => f.call(this, o)) : { status: "unsupported", snapshot: i() };
    };
    return {
      configure: (o) => {
        if (o.instanceId !== void 0 && (typeof o.instanceId != "string" || !o.instanceId.trim())) throw new TypeError("Expected an instanceId");
        if (o.orientation !== void 0 && o.orientation !== "white" && o.orientation !== "black") throw new TypeError("Expected white or black");
        this.instanceId = o.instanceId ?? this.instanceId, this.mountViewer(), o.orientation && l(o.orientation);
        const f = [
          "load",
          "seek",
          "play",
          "pause",
          "snapshot",
          "destroy",
          ...typeof this.setOrientation == "function" ? ["orientation"] : []
        ];
        return { ...i(), protocolVersion: 1, capabilities: f };
      },
      snapshot: i,
      load: async (o) => {
        if (t || !this.isConnected) return s("Viewer is disconnected or destroyed", "destroyed");
        const f = ++this.loadRevision;
        ++n;
        let c;
        try {
          const p = Ji(JSON.stringify(o)), h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(p.pgn)));
          if (t || f !== this.loadRevision || !this.isConnected) c = { status: "superseded", snapshot: i() };
          else {
            if (Array.from(h, (d) => d.toString(16).padStart(2, "0")).join("") !== p.contentSha256) throw new TypeError("PGN SHA-256 mismatch");
            c = a(() => {
              this.app.loadEnvelope(p, f), this.value = p.pgn;
            }, "load");
          }
        } catch (p) {
          c = s(p, "load");
        }
        return t || this.publish({
          type: "load",
          ...c.snapshot,
          status: c.status,
          ...c.status === "error" ? { code: c.code, message: c.message } : {}
        }), c;
      },
      seek: async (o) => {
        const f = ++n, c = this.loadRevision;
        return await Promise.resolve(), t || f !== n || c !== this.loadRevision ? { status: "superseded", snapshot: i() } : a(() => this.app.seek(o?.ply), "seek");
      },
      play: () => a(() => this.app.play()),
      pause: () => a(() => this.app.pause()),
      setOrientation: l,
      destroy: () => {
        t || (a(() => this.app.pause()), t = i(), ++this.loadRevision, ++n, this.app && (Rs(this.app), this.app = void 0), this.publish({ type: "destroy", ...t }));
      }
    };
  }
  /** Verify the entire archive and parse its selection before committing once.
   * A rejection leaves the current game, cursor and playback untouched.
   */
  async loadPack(t, n, i) {
    const s = ++this.loadRevision;
    try {
      const a = await ou(t, n, i);
      if (s !== this.loadRevision) throw new Ir("superseded", i ?? a.selected, "A newer load replaced this request");
      return this.value = a.selected.pgn, this.source.set({ pgn: this.value, src: "", admitted: a }), a;
    } catch (a) {
      const l = a instanceof Ir ? a : new Ir("load", i ?? null, a);
      throw this.dispatchEvent(new CustomEvent("rungine-pack-error", { detail: l.toJSON(), bubbles: !0, composed: !0 })), l;
    }
  }
}
D(Yo, "observedAttributes", ["pgn", "src"]);
customElements.get("rungine-viewer") || customElements.define("rungine-viewer", Yo);
const uu = 1, Ni = /* @__PURE__ */ new WeakMap();
function cu(r, e = {}) {
  const t = r.viewerController;
  if (r.localName !== "rungine-viewer" || !r.isConnected || !t)
    throw new TypeError("createViewer requires a connected rungine-viewer element");
  if (Ni.has(r)) throw new TypeError("This element already has a controller");
  const n = t.configure(e), i = /* @__PURE__ */ new Set();
  let s = !1;
  const a = {
    ready: Promise.resolve(n),
    load: (l) => t.load(l),
    seek: (l) => t.seek(l),
    play: () => t.play(),
    pause: () => t.pause(),
    setOrientation: (l) => t.setOrientation(l),
    snapshot: () => t.snapshot(),
    on(l, o) {
      if (s) return () => {
      };
      const f = (p) => {
        const h = p.detail;
        h.type === l && o(h);
      }, c = () => {
        r.removeEventListener("rungine-controller", f), i.delete(c);
      };
      return r.addEventListener("rungine-controller", f), i.add(c), c;
    },
    destroy() {
      if (!s) {
        s = !0, t.destroy();
        for (const l of i) l();
        Ni.delete(r);
      }
    }
  };
  return Ni.set(r, a), queueMicrotask(() => {
    s || r.dispatchEvent(new CustomEvent("rungine-controller", {
      detail: { type: "ready", ...n },
      bubbles: !0,
      composed: !0
    }));
  }), a;
}
export {
  uu as VIEWER_PROTOCOL_VERSION,
  cu as createViewer
};

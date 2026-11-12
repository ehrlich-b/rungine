var yo = Object.defineProperty;
var $i = (t) => {
  throw TypeError(t);
};
var xo = (t, e, r) => e in t ? yo(t, e, { enumerable: !0, configurable: !0, writable: !0, value: r }) : t[e] = r;
var U = (t, e, r) => xo(t, typeof e != "symbol" ? e + "" : e, r), Fs = (t, e, r) => e.has(t) || $i("Cannot " + r);
var p = (t, e, r) => (Fs(t, e, "read from private field"), r ? r.call(t) : e.get(t)), z = (t, e, r) => e.has(t) ? $i("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, r), Z = (t, e, r, n) => (Fs(t, e, "write to private field"), n ? n.call(t, r) : e.set(t, r), r), fe = (t, e, r) => (Fs(t, e, "access private method"), r);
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
var ha = Array.isArray, ko = Array.prototype.indexOf, mn = Array.prototype.includes, Ts = Array.from, da = Object.defineProperty, cn = Object.getOwnPropertyDescriptor, va = Object.getOwnPropertyDescriptors, Eo = Object.prototype, So = Array.prototype, wi = Object.getPrototypeOf, Ki = Object.isExtensible;
const Vr = () => {
};
function Ao(t) {
  for (var e = 0; e < t.length; e++)
    t[e]();
}
function pa() {
  var t, e, r = new Promise((n, s) => {
    t = n, e = s;
  });
  return { promise: r, resolve: t, reject: e };
}
const Xe = 2, bn = 4, Qn = 8, ga = 1 << 24, er = 16, Kt = 32, Nr = 64, Zs = 128, Nt = 512, Oe = 1024, Ze = 2048, tr = 4096, it = 8192, yt = 16384, sn = 32768, Xs = 1 << 25, wn = 65536, Js = 1 << 17, Co = 1 << 18, Sn = 1 << 19, _a = 1 << 20, Jt = 1 << 25, tn = 65536, ws = 1 << 21, Ln = 1 << 22, Mr = 1 << 23, Qr = Symbol("$state"), Mo = Symbol("legacy props"), To = Symbol(""), ur = new class extends Error {
  constructor() {
    super(...arguments);
    U(this, "name", "StaleReactionError");
    U(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}(), Io = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
);
function No() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Po(t, e, r) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function qo(t) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Ro() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Oo(t) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Fo() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Lo(t) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function jo() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Do() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function $o() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Ko() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
const Bo = 1, Uo = 2, ma = 4, zo = 8, Ho = 16, Go = 1, Wo = 4, Vo = 8, Qo = 16, ba = 1, Yo = 2, Le = Symbol(), wa = "http://www.w3.org/1999/xhtml";
function Zo() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Xo() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
function ya(t) {
  return t === this.v;
}
function yi(t, e) {
  return t != t ? e == e : t !== e || t !== null && typeof t == "object" || typeof t == "function";
}
function xa(t) {
  return !yi(t, this.v);
}
let xt = null;
function yn(t) {
  xt = t;
}
function An(t, e = !1, r) {
  xt = {
    p: xt,
    i: !1,
    c: null,
    e: null,
    s: t,
    x: null,
    r: (
      /** @type {Effect} */
      J
    ),
    l: null
  };
}
function Cn(t) {
  var e = (
    /** @type {ComponentContext} */
    xt
  ), r = e.e;
  if (r !== null) {
    e.e = null;
    for (var n of r)
      Ga(n);
  }
  return t !== void 0 && (e.x = t), e.i = !0, xt = e.p, t ?? /** @type {T} */
  {};
}
function ka() {
  return !0;
}
let $r = [];
function Ea() {
  var t = $r;
  $r = [], Ao(t);
}
function Tr(t) {
  if ($r.length === 0 && !On) {
    var e = $r;
    queueMicrotask(() => {
      e === $r && Ea();
    });
  }
  $r.push(t);
}
function Jo() {
  for (; $r.length > 0; )
    Ea();
}
function Sa(t) {
  var e = J;
  if (e === null)
    return ee.f |= Mr, t;
  if (!(e.f & sn) && !(e.f & bn))
    throw t;
  Cr(t, e);
}
function Cr(t, e) {
  for (; e !== null; ) {
    if (e.f & Zs) {
      if (!(e.f & sn))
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
const el = -7169;
function Ee(t, e) {
  t.f = t.f & el | e;
}
function xi(t) {
  t.f & Nt || t.deps === null ? Ee(t, Oe) : Ee(t, tr);
}
function Aa(t) {
  if (t !== null)
    for (const e of t)
      !(e.f & Xe) || !(e.f & tn) || (e.f ^= tn, Aa(
        /** @type {Derived} */
        e.deps
      ));
}
function Ca(t, e, r) {
  t.f & Ze ? e.add(t) : t.f & tr && r.add(t), Aa(t.deps), Ee(t, Oe);
}
function Ma(t, e, r) {
  if (t == null)
    return e(void 0), Vr;
  const n = wt(
    () => t.subscribe(
      e,
      // @ts-expect-error
      r
    )
  );
  return n.unsubscribe ? () => n.unsubscribe() : n;
}
const on = [];
function ts(t, e = Vr) {
  let r = null;
  const n = /* @__PURE__ */ new Set();
  function s(u) {
    if (yi(t, u) && (t = u, r)) {
      const a = !on.length;
      for (const c of n)
        c[1](), on.push(c, t);
      if (a) {
        for (let c = 0; c < on.length; c += 2)
          on[c][0](on[c + 1]);
        on.length = 0;
      }
    }
  }
  function i(u) {
    s(u(
      /** @type {T} */
      t
    ));
  }
  function l(u, a = Vr) {
    const c = [u, a];
    return n.add(c), n.size === 1 && (r = e(s, i) || Vr), u(
      /** @type {T} */
      t
    ), () => {
      n.delete(c), n.size === 0 && r && (r(), r = null);
    };
  }
  return { set: s, update: i, subscribe: l };
}
function ls(t) {
  let e;
  return Ma(t, (r) => e = r)(), e;
}
let rs = !1, ei = Symbol();
function ns(t, e, r) {
  const n = r[e] ?? (r[e] = {
    store: null,
    source: /* @__PURE__ */ ja(void 0),
    unsubscribe: Vr
  });
  if (n.store !== t && !(ei in r))
    if (n.unsubscribe(), n.store = t ?? null, t == null)
      n.source.v = void 0, n.unsubscribe = Vr;
    else {
      var s = !0;
      n.unsubscribe = Ma(t, (i) => {
        s ? n.source.v = i : P(n.source, i);
      }), s = !1;
    }
  return t && ei in r ? ls(t) : o(n.source);
}
function tl() {
  const t = {};
  function e() {
    Mi(() => {
      for (var r in t)
        t[r].unsubscribe();
      da(t, ei, {
        enumerable: !1,
        value: !0
      });
    });
  }
  return [t, e];
}
function rl(t) {
  var e = rs;
  try {
    return rs = !1, [t(), rs];
  } finally {
    rs = e;
  }
}
const jr = /* @__PURE__ */ new Set();
let X = null, Lt = null, ti = null, On = !1, Ls = !1, ln = null, us = null;
var Bi = 0;
let nl = 1;
var hn, dn, Ur, cr, Yt, Bn, _t, Un, Er, fr, Zt, vn, pn, zr, Pe, cs, Ta, fs, ri, hs, sl;
const Es = class Es {
  constructor() {
    z(this, Pe);
    U(this, "id", nl++);
    /**
     * The current values of any signals that are updated in this batch.
     * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
     * They keys of this map are identical to `this.#previous`
     * @type {Map<Value, [any, boolean]>}
     */
    U(this, "current", /* @__PURE__ */ new Map());
    /**
     * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
     * They keys of this map are identical to `this.#current`
     * @type {Map<Value, any>}
     */
    U(this, "previous", /* @__PURE__ */ new Map());
    /**
     * When the batch is committed (and the DOM is updated), we need to remove old branches
     * and append new ones by calling the functions added inside (if/each/key/etc) blocks
     * @type {Set<(batch: Batch) => void>}
     */
    z(this, hn, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    z(this, dn, /* @__PURE__ */ new Set());
    /**
     * Callbacks that should run only when a fork is committed.
     * @type {Set<(batch: Batch) => void>}
     */
    z(this, Ur, /* @__PURE__ */ new Set());
    /**
     * Async effects that are currently in flight
     * @type {Map<Effect, number>}
     */
    z(this, cr, /* @__PURE__ */ new Map());
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    z(this, Yt, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    z(this, Bn, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    z(this, _t, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    z(this, Un, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    z(this, Er, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    z(this, fr, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    z(this, Zt, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    z(this, vn, /* @__PURE__ */ new Set());
    U(this, "is_fork", !1);
    z(this, pn, !1);
    /** @type {Set<Batch>} */
    z(this, zr, /* @__PURE__ */ new Set());
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(e) {
    p(this, Zt).has(e) || p(this, Zt).set(e, { d: [], m: [] }), p(this, vn).delete(e);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(e, r = (n) => this.schedule(n)) {
    var n = p(this, Zt).get(e);
    if (n) {
      p(this, Zt).delete(e);
      for (var s of n.d)
        Ee(s, Ze), r(s);
      for (s of n.m)
        Ee(s, tr), r(s);
    }
    p(this, vn).add(e);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(e, r, n = !1) {
    e.v !== Le && !this.previous.has(e) && this.previous.set(e, e.v), e.f & Mr || (this.current.set(e, [r, n]), Lt?.set(e, r)), this.is_fork || (e.v = r);
  }
  activate() {
    X = this;
  }
  deactivate() {
    X = null, Lt = null;
  }
  flush() {
    try {
      Ls = !0, X = this, fe(this, Pe, fs).call(this);
    } finally {
      Bi = 0, ti = null, ln = null, us = null, Ls = !1, X = null, Lt = null, Yr.clear();
    }
  }
  discard() {
    for (const e of p(this, dn)) e(this);
    p(this, dn).clear(), p(this, Ur).clear(), jr.delete(this);
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(e) {
    p(this, Un).push(e);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(e, r) {
    let n = p(this, cr).get(r) ?? 0;
    if (p(this, cr).set(r, n + 1), e) {
      let s = p(this, Yt).get(r) ?? 0;
      p(this, Yt).set(r, s + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   * @param {boolean} skip - whether to skip updates (because this is triggered by a stale reaction)
   */
  decrement(e, r, n) {
    let s = p(this, cr).get(r) ?? 0;
    if (s === 1 ? p(this, cr).delete(r) : p(this, cr).set(r, s - 1), e) {
      let i = p(this, Yt).get(r) ?? 0;
      i === 1 ? p(this, Yt).delete(r) : p(this, Yt).set(r, i - 1);
    }
    p(this, pn) || n || (Z(this, pn, !0), Tr(() => {
      Z(this, pn, !1), this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(e, r) {
    for (const n of e)
      p(this, Er).add(n);
    for (const n of r)
      p(this, fr).add(n);
    e.clear(), r.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(e) {
    p(this, hn).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(e) {
    p(this, dn).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  on_fork_commit(e) {
    p(this, Ur).add(e);
  }
  run_fork_commit_callbacks() {
    for (const e of p(this, Ur)) e(this);
    p(this, Ur).clear();
  }
  settled() {
    return (p(this, Bn) ?? Z(this, Bn, pa())).promise;
  }
  static ensure() {
    if (X === null) {
      const e = X = new Es();
      Ls || (jr.add(X), On || Tr(() => {
        X === e && e.flush();
      }));
    }
    return X;
  }
  apply() {
    {
      Lt = null;
      return;
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(e) {
    if (ti = e, e.b?.is_pending && e.f & (bn | Qn | ga) && !(e.f & sn)) {
      e.b.defer_effect(e);
      return;
    }
    for (var r = e; r.parent !== null; ) {
      r = r.parent;
      var n = r.f;
      if (ln !== null && r === J && (ee === null || !(ee.f & Xe)))
        return;
      if (n & (Nr | Kt)) {
        if (!(n & Oe))
          return;
        r.f ^= Oe;
      }
    }
    p(this, _t).push(r);
  }
};
hn = new WeakMap(), dn = new WeakMap(), Ur = new WeakMap(), cr = new WeakMap(), Yt = new WeakMap(), Bn = new WeakMap(), _t = new WeakMap(), Un = new WeakMap(), Er = new WeakMap(), fr = new WeakMap(), Zt = new WeakMap(), vn = new WeakMap(), pn = new WeakMap(), zr = new WeakMap(), Pe = new WeakSet(), cs = function() {
  return this.is_fork || p(this, Yt).size > 0;
}, Ta = function() {
  for (const n of p(this, zr))
    for (const s of p(n, Yt).keys()) {
      for (var e = !1, r = s; r.parent !== null; ) {
        if (p(this, Zt).has(r)) {
          e = !0;
          break;
        }
        r = r.parent;
      }
      if (!e)
        return !0;
    }
  return !1;
}, fs = function() {
  var u;
  if (Bi++ > 1e3 && (jr.delete(this), il()), !fe(this, Pe, cs).call(this)) {
    for (const a of p(this, Er))
      p(this, fr).delete(a), Ee(a, Ze), this.schedule(a);
    for (const a of p(this, fr))
      Ee(a, tr), this.schedule(a);
  }
  const e = p(this, _t);
  Z(this, _t, []), this.apply();
  var r = ln = [], n = [], s = us = [];
  for (const a of e)
    try {
      fe(this, Pe, ri).call(this, a, r, n);
    } catch (c) {
      throw Pa(a), c;
    }
  if (X = null, s.length > 0) {
    var i = Es.ensure();
    for (const a of s)
      i.schedule(a);
  }
  if (ln = null, us = null, fe(this, Pe, cs).call(this) || fe(this, Pe, Ta).call(this)) {
    fe(this, Pe, hs).call(this, n), fe(this, Pe, hs).call(this, r);
    for (const [a, c] of p(this, Zt))
      Na(a, c);
  } else {
    p(this, cr).size === 0 && jr.delete(this), p(this, Er).clear(), p(this, fr).clear();
    for (const a of p(this, hn)) a(this);
    p(this, hn).clear(), Ui(n), Ui(r), p(this, Bn)?.resolve();
  }
  var l = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    X
  );
  if (p(this, _t).length > 0) {
    const a = l ?? (l = this);
    p(a, _t).push(...p(this, _t).filter((c) => !p(a, _t).includes(c)));
  }
  l !== null && (jr.add(l), fe(u = l, Pe, fs).call(u));
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
ri = function(e, r, n) {
  e.f ^= Oe;
  for (var s = e.first; s !== null; ) {
    var i = s.f, l = (i & (Kt | Nr)) !== 0, u = l && (i & Oe) !== 0, a = u || (i & it) !== 0 || p(this, Zt).has(s);
    if (!a && s.fn !== null) {
      l ? s.f ^= Oe : i & bn ? r.push(s) : Zn(s) && (i & er && p(this, fr).add(s), kn(s));
      var c = s.first;
      if (c !== null) {
        s = c;
        continue;
      }
    }
    for (; s !== null; ) {
      var h = s.next;
      if (h !== null) {
        s = h;
        break;
      }
      s = s.parent;
    }
  }
}, /**
 * @param {Effect[]} effects
 */
hs = function(e) {
  for (var r = 0; r < e.length; r += 1)
    Ca(e[r], p(this, Er), p(this, fr));
}, sl = function() {
  var h, d, f;
  for (const v of jr) {
    var e = v.id < this.id, r = [];
    for (const [b, [E, m]] of this.current) {
      if (v.current.has(b)) {
        var n = (
          /** @type {[any, boolean]} */
          v.current.get(b)[0]
        );
        if (e && E !== n)
          v.current.set(b, [E, m]);
        else
          continue;
      }
      r.push(b);
    }
    var s = [...v.current.keys()].filter((b) => !this.current.has(b));
    if (s.length === 0)
      e && v.discard();
    else if (r.length > 0) {
      if (e)
        for (const b of p(this, vn))
          v.unskip_effect(b, (E) => {
            var m;
            E.f & (er | Ln) ? v.schedule(E) : fe(m = v, Pe, hs).call(m, [E]);
          });
      v.activate();
      var i = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map();
      for (var u of r)
        Ia(u, s, i, l);
      l = /* @__PURE__ */ new Map();
      var a = [...v.current.keys()].filter(
        (b) => this.current.has(b) ? (
          /** @type {[any, boolean]} */
          this.current.get(b)[0] !== b
        ) : !0
      );
      for (const b of p(this, Un))
        !(b.f & (yt | it | Js)) && ki(b, a, l) && (b.f & (Ln | er) ? (Ee(b, Ze), v.schedule(b)) : p(v, Er).add(b));
      if (p(v, _t).length > 0) {
        v.apply();
        for (var c of p(v, _t))
          fe(h = v, Pe, ri).call(h, c, [], []);
        Z(v, _t, []);
      }
      v.deactivate();
    }
  }
  for (const v of jr)
    p(v, zr).has(this) && (p(v, zr).delete(this), p(v, zr).size === 0 && !fe(d = v, Pe, cs).call(d) && (v.activate(), fe(f = v, Pe, fs).call(f)));
};
let rn = Es;
function ni(t) {
  var e = On;
  On = !0;
  try {
    var r;
    for (t && (X !== null && !X.is_fork && X.flush(), r = t()); ; ) {
      if (Jo(), X === null)
        return (
          /** @type {T} */
          r
        );
      X.flush();
    }
  } finally {
    On = e;
  }
}
function il() {
  try {
    Fo();
  } catch (t) {
    Cr(t, ti);
  }
}
let lr = null;
function Ui(t) {
  var e = t.length;
  if (e !== 0) {
    for (var r = 0; r < e; ) {
      var n = t[r++];
      if (!(n.f & (yt | it)) && Zn(n) && (lr = /* @__PURE__ */ new Set(), kn(n), n.deps === null && n.first === null && n.nodes === null && n.teardown === null && n.ac === null && Va(n), lr?.size > 0)) {
        Yr.clear();
        for (const s of lr) {
          if (s.f & (yt | it)) continue;
          const i = [s];
          let l = s.parent;
          for (; l !== null; )
            lr.has(l) && (lr.delete(l), i.push(l)), l = l.parent;
          for (let u = i.length - 1; u >= 0; u--) {
            const a = i[u];
            a.f & (yt | it) || kn(a);
          }
        }
        lr.clear();
      }
    }
    lr = null;
  }
}
function Ia(t, e, r, n) {
  if (!r.has(t) && (r.add(t), t.reactions !== null))
    for (const s of t.reactions) {
      const i = s.f;
      i & Xe ? Ia(
        /** @type {Derived} */
        s,
        e,
        r,
        n
      ) : i & (Ln | er) && !(i & Ze) && ki(s, e, n) && (Ee(s, Ze), Ei(
        /** @type {Effect} */
        s
      ));
    }
}
function ki(t, e, r) {
  const n = r.get(t);
  if (n !== void 0) return n;
  if (t.deps !== null)
    for (const s of t.deps) {
      if (mn.call(e, s))
        return !0;
      if (s.f & Xe && ki(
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
function Ei(t) {
  X.schedule(t);
}
function Na(t, e) {
  if (!(t.f & Kt && t.f & Oe)) {
    t.f & Ze ? e.d.push(t) : t.f & tr && e.m.push(t), Ee(t, Oe);
    for (var r = t.first; r !== null; )
      Na(r, e), r = r.next;
  }
}
function Pa(t) {
  Ee(t, Oe);
  for (var e = t.first; e !== null; )
    Pa(e), e = e.next;
}
function al(t) {
  let e = 0, r = nn(0), n;
  return () => {
    Ci() && (o(r), Ti(() => (e === 0 && (n = wt(() => t(() => Fn(r)))), e += 1, () => {
      Tr(() => {
        e -= 1, e === 0 && (n?.(), n = void 0, Fn(r));
      });
    })));
  };
}
var ol = wn | Sn;
function ll(t, e, r, n) {
  new ul(t, e, r, n);
}
var Ct, bi, Mt, Hr, ct, Tt, st, mt, hr, Gr, Sr, gn, zn, Hn, dr, Ss, be, cl, fl, hl, si, ds, vs, ii, ai;
class ul {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(e, r, n, s) {
    z(this, be);
    /** @type {Boundary | null} */
    U(this, "parent");
    U(this, "is_pending", !1);
    /**
     * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
     * Inherited from parent boundary, or defaults to identity.
     * @type {(error: unknown) => unknown}
     */
    U(this, "transform_error");
    /** @type {TemplateNode} */
    z(this, Ct);
    /** @type {TemplateNode | null} */
    z(this, bi, null);
    /** @type {BoundaryProps} */
    z(this, Mt);
    /** @type {((anchor: Node) => void)} */
    z(this, Hr);
    /** @type {Effect} */
    z(this, ct);
    /** @type {Effect | null} */
    z(this, Tt, null);
    /** @type {Effect | null} */
    z(this, st, null);
    /** @type {Effect | null} */
    z(this, mt, null);
    /** @type {DocumentFragment | null} */
    z(this, hr, null);
    z(this, Gr, 0);
    z(this, Sr, 0);
    z(this, gn, !1);
    /** @type {Set<Effect>} */
    z(this, zn, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    z(this, Hn, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    z(this, dr, null);
    z(this, Ss, al(() => (Z(this, dr, nn(p(this, Gr))), () => {
      Z(this, dr, null);
    })));
    Z(this, Ct, e), Z(this, Mt, r), Z(this, Hr, (i) => {
      var l = (
        /** @type {Effect} */
        J
      );
      l.b = this, l.f |= Zs, n(i);
    }), this.parent = /** @type {Effect} */
    J.b, this.transform_error = s ?? this.parent?.transform_error ?? ((i) => i), Z(this, ct, Ii(() => {
      fe(this, be, si).call(this);
    }, ol));
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(e) {
    Ca(e, p(this, zn), p(this, Hn));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!p(this, Mt).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(e, r) {
    fe(this, be, ii).call(this, e, r), Z(this, Gr, p(this, Gr) + e), !(!p(this, dr) || p(this, gn)) && (Z(this, gn, !0), Tr(() => {
      Z(this, gn, !1), p(this, dr) && xn(p(this, dr), p(this, Gr));
    }));
  }
  get_effect_pending() {
    return p(this, Ss).call(this), o(
      /** @type {Source<number>} */
      p(this, dr)
    );
  }
  /** @param {unknown} error */
  error(e) {
    if (!p(this, Mt).onerror && !p(this, Mt).failed)
      throw e;
    X?.is_fork ? (p(this, Tt) && X.skip_effect(p(this, Tt)), p(this, st) && X.skip_effect(p(this, st)), p(this, mt) && X.skip_effect(p(this, mt)), X.on_fork_commit(() => {
      fe(this, be, ai).call(this, e);
    })) : fe(this, be, ai).call(this, e);
  }
}
Ct = new WeakMap(), bi = new WeakMap(), Mt = new WeakMap(), Hr = new WeakMap(), ct = new WeakMap(), Tt = new WeakMap(), st = new WeakMap(), mt = new WeakMap(), hr = new WeakMap(), Gr = new WeakMap(), Sr = new WeakMap(), gn = new WeakMap(), zn = new WeakMap(), Hn = new WeakMap(), dr = new WeakMap(), Ss = new WeakMap(), be = new WeakSet(), cl = function() {
  try {
    Z(this, Tt, It(() => p(this, Hr).call(this, p(this, Ct))));
  } catch (e) {
    this.error(e);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
fl = function(e) {
  const r = p(this, Mt).failed;
  r && Z(this, mt, It(() => {
    r(
      p(this, Ct),
      () => e,
      () => () => {
      }
    );
  }));
}, hl = function() {
  const e = p(this, Mt).pending;
  e && (this.is_pending = !0, Z(this, st, It(() => e(p(this, Ct)))), Tr(() => {
    var r = Z(this, hr, document.createDocumentFragment()), n = Ir();
    r.append(n), Z(this, Tt, fe(this, be, vs).call(this, () => It(() => p(this, Hr).call(this, n)))), p(this, Sr) === 0 && (p(this, Ct).before(r), Z(this, hr, null), Zr(
      /** @type {Effect} */
      p(this, st),
      () => {
        Z(this, st, null);
      }
    ), fe(this, be, ds).call(
      this,
      /** @type {Batch} */
      X
    ));
  }));
}, si = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), Z(this, Sr, 0), Z(this, Gr, 0), Z(this, Tt, It(() => {
      p(this, Hr).call(this, p(this, Ct));
    })), p(this, Sr) > 0) {
      var e = Z(this, hr, document.createDocumentFragment());
      qi(p(this, Tt), e);
      const r = (
        /** @type {(anchor: Node) => void} */
        p(this, Mt).pending
      );
      Z(this, st, It(() => r(p(this, Ct))));
    } else
      fe(this, be, ds).call(
        this,
        /** @type {Batch} */
        X
      );
  } catch (r) {
    this.error(r);
  }
}, /**
 * @param {Batch} batch
 */
ds = function(e) {
  this.is_pending = !1, e.transfer_effects(p(this, zn), p(this, Hn));
}, /**
 * @template T
 * @param {() => T} fn
 */
vs = function(e) {
  var r = J, n = ee, s = xt;
  rr(p(this, ct)), qt(p(this, ct)), yn(p(this, ct).ctx);
  try {
    return rn.ensure(), e();
  } catch (i) {
    return Sa(i), null;
  } finally {
    rr(r), qt(n), yn(s);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
ii = function(e, r) {
  var n;
  if (!this.has_pending_snippet()) {
    this.parent && fe(n = this.parent, be, ii).call(n, e, r);
    return;
  }
  Z(this, Sr, p(this, Sr) + e), p(this, Sr) === 0 && (fe(this, be, ds).call(this, r), p(this, st) && Zr(p(this, st), () => {
    Z(this, st, null);
  }), p(this, hr) && (p(this, Ct).before(p(this, hr)), Z(this, hr, null)));
}, /**
 * @param {unknown} error
 */
ai = function(e) {
  p(this, Tt) && (ht(p(this, Tt)), Z(this, Tt, null)), p(this, st) && (ht(p(this, st)), Z(this, st, null)), p(this, mt) && (ht(p(this, mt)), Z(this, mt, null));
  var r = p(this, Mt).onerror;
  let n = p(this, Mt).failed;
  var s = !1, i = !1;
  const l = () => {
    if (s) {
      Xo();
      return;
    }
    s = !0, i && Ko(), p(this, mt) !== null && Zr(p(this, mt), () => {
      Z(this, mt, null);
    }), fe(this, be, vs).call(this, () => {
      fe(this, be, si).call(this);
    });
  }, u = (a) => {
    try {
      i = !0, r?.(a, l), i = !1;
    } catch (c) {
      Cr(c, p(this, ct) && p(this, ct).parent);
    }
    n && Z(this, mt, fe(this, be, vs).call(this, () => {
      try {
        return It(() => {
          var c = (
            /** @type {Effect} */
            J
          );
          c.b = this, c.f |= Zs, n(
            p(this, Ct),
            () => a,
            () => l
          );
        });
      } catch (c) {
        return Cr(
          c,
          /** @type {Effect} */
          p(this, ct).parent
        ), null;
      }
    }));
  };
  Tr(() => {
    var a;
    try {
      a = this.transform_error(e);
    } catch (c) {
      Cr(c, p(this, ct) && p(this, ct).parent);
      return;
    }
    a !== null && typeof a == "object" && typeof /** @type {any} */
    a.then == "function" ? a.then(
      u,
      /** @param {unknown} e */
      (c) => Cr(c, p(this, ct) && p(this, ct).parent)
    ) : u(a);
  });
};
function dl(t, e, r, n) {
  const s = Is;
  var i = t.filter((f) => !f.settled);
  if (r.length === 0 && i.length === 0) {
    n(e.map(s));
    return;
  }
  var l = (
    /** @type {Effect} */
    J
  ), u = vl(), a = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((f) => f.promise)) : null;
  function c(f) {
    u();
    try {
      n(f);
    } catch (v) {
      l.f & yt || Cr(v, l);
    }
    ys();
  }
  if (r.length === 0) {
    a.then(() => c(e.map(s)));
    return;
  }
  var h = qa();
  function d() {
    Promise.all(r.map((f) => /* @__PURE__ */ pl(f))).then((f) => c([...e.map(s), ...f])).catch((f) => Cr(f, l)).finally(() => h());
  }
  a ? a.then(() => {
    u(), d(), ys();
  }) : d();
}
function vl() {
  var t = (
    /** @type {Effect} */
    J
  ), e = ee, r = xt, n = (
    /** @type {Batch} */
    X
  );
  return function(i = !0) {
    rr(t), qt(e), yn(r), i && !(t.f & yt) && (n?.activate(), n?.apply());
  };
}
function ys(t = !0) {
  rr(null), qt(null), yn(null), t && X?.deactivate();
}
function qa() {
  var t = (
    /** @type {Effect} */
    J
  ), e = (
    /** @type {Boundary} */
    t.b
  ), r = (
    /** @type {Batch} */
    X
  ), n = e.is_rendered();
  return e.update_pending_count(1, r), r.increment(n, t), (s = !1) => {
    e.update_pending_count(-1, r), r.decrement(n, t, s);
  };
}
// @__NO_SIDE_EFFECTS__
function Is(t) {
  var e = Xe | Ze;
  return J !== null && (J.f |= Sn), {
    ctx: xt,
    deps: null,
    effects: null,
    equals: ya,
    f: e,
    fn: t,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      Le
    ),
    wv: 0,
    parent: J,
    ac: null
  };
}
// @__NO_SIDE_EFFECTS__
function pl(t, e, r) {
  let n = (
    /** @type {Effect | null} */
    J
  );
  n === null && No();
  var s = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = nn(
    /** @type {V} */
    Le
  ), l = !ee, u = /* @__PURE__ */ new Map();
  return Sl(() => {
    var a = (
      /** @type {Effect} */
      J
    ), c = pa();
    s = c.promise;
    try {
      Promise.resolve(t()).then(c.resolve, c.reject).finally(ys);
    } catch (v) {
      c.reject(v), ys();
    }
    var h = (
      /** @type {Batch} */
      X
    );
    if (l) {
      if (a.f & sn)
        var d = qa();
      if (
        /** @type {Boundary} */
        n.b.is_rendered()
      )
        u.get(h)?.reject(ur), u.delete(h);
      else {
        for (const v of u.values())
          v.reject(ur);
        u.clear();
      }
      u.set(h, c);
    }
    const f = (v, b = void 0) => {
      if (d) {
        var E = b === ur;
        d(E);
      }
      if (!(b === ur || a.f & yt)) {
        if (h.activate(), b)
          i.f |= Mr, xn(i, b);
        else {
          i.f & Mr && (i.f ^= Mr), xn(i, v);
          for (const [m, A] of u) {
            if (u.delete(m), m === h) break;
            A.reject(ur);
          }
        }
        h.deactivate();
      }
    };
    c.promise.then(f, (v) => f(null, v || "unknown"));
  }), Mi(() => {
    for (const a of u.values())
      a.reject(ur);
  }), new Promise((a) => {
    function c(h) {
      function d() {
        h === s ? a(i) : c(s);
      }
      h.then(d, d);
    }
    c(s);
  });
}
// @__NO_SIDE_EFFECTS__
function I(t) {
  const e = /* @__PURE__ */ Is(t);
  return Za(e), e;
}
// @__NO_SIDE_EFFECTS__
function Ra(t) {
  const e = /* @__PURE__ */ Is(t);
  return e.equals = xa, e;
}
function gl(t) {
  var e = t.effects;
  if (e !== null) {
    t.effects = null;
    for (var r = 0; r < e.length; r += 1)
      ht(
        /** @type {Effect} */
        e[r]
      );
  }
}
function Si(t) {
  var e, r = J, n = t.parent;
  if (!gr && n !== null && n.f & (yt | it))
    return Zo(), t.v;
  rr(n);
  try {
    t.f &= ~tn, gl(t), e = to(t);
  } finally {
    rr(r);
  }
  return e;
}
function Oa(t) {
  var e = Si(t);
  if (!t.equals(e) && (t.wv = Ja(), (!X?.is_fork || t.deps === null) && (X !== null ? X.capture(t, e, !0) : t.v = e, t.deps === null))) {
    Ee(t, Oe);
    return;
  }
  gr || (Lt !== null ? (Ci() || X?.is_fork) && Lt.set(t, e) : xi(t));
}
function _l(t) {
  if (t.effects !== null)
    for (const e of t.effects)
      (e.teardown || e.ac) && (e.teardown?.(), e.ac?.abort(ur), e.teardown = Vr, e.ac = null, Dn(e, 0), Ni(e));
}
function Fa(t) {
  if (t.effects !== null)
    for (const e of t.effects)
      e.teardown && kn(e);
}
let oi = /* @__PURE__ */ new Set();
const Yr = /* @__PURE__ */ new Map();
let La = !1;
function nn(t, e) {
  var r = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: t,
    reactions: null,
    equals: ya,
    rv: 0,
    wv: 0
  };
  return r;
}
// @__NO_SIDE_EFFECTS__
function le(t, e) {
  const r = nn(t);
  return Za(r), r;
}
// @__NO_SIDE_EFFECTS__
function ja(t, e = !1, r = !0) {
  const n = nn(t);
  return e || (n.equals = xa), n;
}
function P(t, e, r = !1) {
  ee !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!jt || ee.f & Js) && ka() && ee.f & (Xe | er | Ln | Js) && (Pt === null || !mn.call(Pt, t)) && $o();
  let n = r ? pr(e) : e;
  return xn(t, n, us);
}
function xn(t, e, r = null) {
  if (!t.equals(e)) {
    Yr.set(t, gr ? e : t.v);
    var n = rn.ensure();
    if (n.capture(t, e), t.f & Xe) {
      const s = (
        /** @type {Derived} */
        t
      );
      t.f & Ze && Si(s), Lt === null && xi(s);
    }
    t.wv = Ja(), Da(t, Ze, r), J !== null && J.f & Oe && !(J.f & (Kt | Nr)) && (At === null ? Ml([t]) : At.push(t)), !n.is_fork && oi.size > 0 && !La && ml();
  }
  return e;
}
function ml() {
  La = !1;
  for (const t of oi)
    t.f & Oe && Ee(t, tr), Zn(t) && kn(t);
  oi.clear();
}
function bl(t, e = 1) {
  var r = o(t), n = e === 1 ? r++ : r--;
  return P(t, r), n;
}
function Fn(t) {
  P(t, t.v + 1);
}
function Da(t, e, r) {
  var n = t.reactions;
  if (n !== null)
    for (var s = n.length, i = 0; i < s; i++) {
      var l = n[i], u = l.f, a = (u & Ze) === 0;
      if (a && Ee(l, e), u & Xe) {
        var c = (
          /** @type {Derived} */
          l
        );
        Lt?.delete(c), u & tn || (u & Nt && (J === null || !(J.f & ws)) && (l.f |= tn), Da(c, tr, r));
      } else if (a) {
        var h = (
          /** @type {Effect} */
          l
        );
        u & er && lr !== null && lr.add(h), r !== null ? r.push(h) : Ei(h);
      }
    }
}
function pr(t) {
  if (typeof t != "object" || t === null || Qr in t)
    return t;
  const e = wi(t);
  if (e !== Eo && e !== So)
    return t;
  var r = /* @__PURE__ */ new Map(), n = ha(t), s = /* @__PURE__ */ le(0), i = Xr, l = (u) => {
    if (Xr === i)
      return u();
    var a = ee, c = Xr;
    qt(null), Gi(i);
    var h = u();
    return qt(a), Gi(c), h;
  };
  return n && r.set("length", /* @__PURE__ */ le(
    /** @type {any[]} */
    t.length
  )), new Proxy(
    /** @type {any} */
    t,
    {
      defineProperty(u, a, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && jo();
        var h = r.get(a);
        return h === void 0 ? l(() => {
          var d = /* @__PURE__ */ le(c.value);
          return r.set(a, d), d;
        }) : P(h, c.value, !0), !0;
      },
      deleteProperty(u, a) {
        var c = r.get(a);
        if (c === void 0) {
          if (a in u) {
            const h = l(() => /* @__PURE__ */ le(Le));
            r.set(a, h), Fn(s);
          }
        } else
          P(c, Le), Fn(s);
        return !0;
      },
      get(u, a, c) {
        if (a === Qr)
          return t;
        var h = r.get(a), d = a in u;
        if (h === void 0 && (!d || cn(u, a)?.writable) && (h = l(() => {
          var v = pr(d ? u[a] : Le), b = /* @__PURE__ */ le(v);
          return b;
        }), r.set(a, h)), h !== void 0) {
          var f = o(h);
          return f === Le ? void 0 : f;
        }
        return Reflect.get(u, a, c);
      },
      getOwnPropertyDescriptor(u, a) {
        var c = Reflect.getOwnPropertyDescriptor(u, a);
        if (c && "value" in c) {
          var h = r.get(a);
          h && (c.value = o(h));
        } else if (c === void 0) {
          var d = r.get(a), f = d?.v;
          if (d !== void 0 && f !== Le)
            return {
              enumerable: !0,
              configurable: !0,
              value: f,
              writable: !0
            };
        }
        return c;
      },
      has(u, a) {
        if (a === Qr)
          return !0;
        var c = r.get(a), h = c !== void 0 && c.v !== Le || Reflect.has(u, a);
        if (c !== void 0 || J !== null && (!h || cn(u, a)?.writable)) {
          c === void 0 && (c = l(() => {
            var f = h ? pr(u[a]) : Le, v = /* @__PURE__ */ le(f);
            return v;
          }), r.set(a, c));
          var d = o(c);
          if (d === Le)
            return !1;
        }
        return h;
      },
      set(u, a, c, h) {
        var d = r.get(a), f = a in u;
        if (n && a === "length")
          for (var v = c; v < /** @type {Source<number>} */
          d.v; v += 1) {
            var b = r.get(v + "");
            b !== void 0 ? P(b, Le) : v in u && (b = l(() => /* @__PURE__ */ le(Le)), r.set(v + "", b));
          }
        if (d === void 0)
          (!f || cn(u, a)?.writable) && (d = l(() => /* @__PURE__ */ le(void 0)), P(d, pr(c)), r.set(a, d));
        else {
          f = d.v !== Le;
          var E = l(() => pr(c));
          P(d, E);
        }
        var m = Reflect.getOwnPropertyDescriptor(u, a);
        if (m?.set && m.set.call(h, c), !f) {
          if (n && typeof a == "string") {
            var A = (
              /** @type {Source<number>} */
              r.get("length")
            ), C = Number(a);
            Number.isInteger(C) && C >= A.v && P(A, C + 1);
          }
          Fn(s);
        }
        return !0;
      },
      ownKeys(u) {
        o(s);
        var a = Reflect.ownKeys(u).filter((d) => {
          var f = r.get(d);
          return f === void 0 || f.v !== Le;
        });
        for (var [c, h] of r)
          h.v !== Le && !(c in u) && a.push(c);
        return a;
      },
      setPrototypeOf() {
        Do();
      }
    }
  );
}
var zi, $a, Ka, Ba;
function wl() {
  if (zi === void 0) {
    zi = window, $a = /Firefox/.test(navigator.userAgent);
    var t = Element.prototype, e = Node.prototype, r = Text.prototype;
    Ka = cn(e, "firstChild").get, Ba = cn(e, "nextSibling").get, Ki(t) && (t.__click = void 0, t.__className = void 0, t.__attributes = null, t.__style = void 0, t.__e = void 0), Ki(r) && (r.__t = void 0);
  }
}
function Ir(t = "") {
  return document.createTextNode(t);
}
// @__NO_SIDE_EFFECTS__
function vr(t) {
  return (
    /** @type {TemplateNode | null} */
    Ka.call(t)
  );
}
// @__NO_SIDE_EFFECTS__
function Yn(t) {
  return (
    /** @type {TemplateNode | null} */
    Ba.call(t)
  );
}
function j(t, e) {
  return /* @__PURE__ */ vr(t);
}
function jn(t, e = !1) {
  {
    var r = /* @__PURE__ */ vr(t);
    return r instanceof Comment && r.data === "" ? /* @__PURE__ */ Yn(r) : r;
  }
}
function H(t, e = 1, r = !1) {
  let n = t;
  for (; e--; )
    n = /** @type {TemplateNode} */
    /* @__PURE__ */ Yn(n);
  return n;
}
function yl(t) {
  t.textContent = "";
}
function Ua() {
  return !1;
}
function za(t, e, r) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElementNS(wa, t, void 0)
  );
}
function Ai(t) {
  var e = ee, r = J;
  qt(null), rr(null);
  try {
    return t();
  } finally {
    qt(e), rr(r);
  }
}
function Ha(t) {
  J === null && (ee === null && Oo(), Ro()), gr && qo();
}
function xl(t, e) {
  var r = e.last;
  r === null ? e.last = e.first = t : (r.next = t, t.prev = r, e.last = t);
}
function nr(t, e) {
  var r = J;
  r !== null && r.f & it && (t |= it);
  var n = {
    ctx: xt,
    deps: null,
    nodes: null,
    f: t | Ze | Nt,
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
  X?.register_created_effect(n);
  var s = n;
  if (t & bn)
    ln !== null ? ln.push(n) : rn.ensure().schedule(n);
  else if (e !== null) {
    try {
      kn(n);
    } catch (l) {
      throw ht(n), l;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    !(s.f & Sn) && (s = s.first, t & er && t & wn && s !== null && (s.f |= wn));
  }
  if (s !== null && (s.parent = r, r !== null && xl(s, r), ee !== null && ee.f & Xe && !(t & Nr))) {
    var i = (
      /** @type {Derived} */
      ee
    );
    (i.effects ?? (i.effects = [])).push(s);
  }
  return n;
}
function Ci() {
  return ee !== null && !jt;
}
function Mi(t) {
  const e = nr(Qn, null);
  return Ee(e, Oe), e.teardown = t, e;
}
function St(t) {
  Ha();
  var e = (
    /** @type {Effect} */
    J.f
  ), r = !ee && (e & Kt) !== 0 && (e & sn) === 0;
  if (r) {
    var n = (
      /** @type {ComponentContext} */
      xt
    );
    (n.e ?? (n.e = [])).push(t);
  } else
    return Ga(t);
}
function Ga(t) {
  return nr(bn | _a, t);
}
function kl(t) {
  return Ha(), nr(Qn | _a, t);
}
function El(t) {
  rn.ensure();
  const e = nr(Nr | Sn, t);
  return (r = {}) => new Promise((n) => {
    r.outro ? Zr(e, () => {
      ht(e), n(void 0);
    }) : (ht(e), n(void 0));
  });
}
function Ns(t) {
  return nr(bn, t);
}
function Sl(t) {
  return nr(Ln | Sn, t);
}
function Ti(t, e = 0) {
  return nr(Qn | e, t);
}
function ue(t, e = [], r = [], n = []) {
  dl(n, e, r, (s) => {
    nr(Qn, () => t(...s.map(o)));
  });
}
function Ii(t, e = 0) {
  var r = nr(er | e, t);
  return r;
}
function It(t) {
  return nr(Kt | Sn, t);
}
function Wa(t) {
  var e = t.teardown;
  if (e !== null) {
    const r = gr, n = ee;
    Hi(!0), qt(null);
    try {
      e.call(null);
    } finally {
      Hi(r), qt(n);
    }
  }
}
function Ni(t, e = !1) {
  var r = t.first;
  for (t.first = t.last = null; r !== null; ) {
    const s = r.ac;
    s !== null && Ai(() => {
      s.abort(ur);
    });
    var n = r.next;
    r.f & Nr ? r.parent = null : ht(r, e), r = n;
  }
}
function Al(t) {
  for (var e = t.first; e !== null; ) {
    var r = e.next;
    e.f & Kt || ht(e), e = r;
  }
}
function ht(t, e = !0) {
  var r = !1;
  (e || t.f & Co) && t.nodes !== null && t.nodes.end !== null && (Cl(
    t.nodes.start,
    /** @type {TemplateNode} */
    t.nodes.end
  ), r = !0), Ee(t, Xs), Ni(t, e && !r), Dn(t, 0);
  var n = t.nodes && t.nodes.t;
  if (n !== null)
    for (const i of n)
      i.stop();
  Wa(t), t.f ^= Xs, t.f |= yt;
  var s = t.parent;
  s !== null && s.first !== null && Va(t), t.next = t.prev = t.teardown = t.ctx = t.deps = t.fn = t.nodes = t.ac = t.b = null;
}
function Cl(t, e) {
  for (; t !== null; ) {
    var r = t === e ? null : /* @__PURE__ */ Yn(t);
    t.remove(), t = r;
  }
}
function Va(t) {
  var e = t.parent, r = t.prev, n = t.next;
  r !== null && (r.next = n), n !== null && (n.prev = r), e !== null && (e.first === t && (e.first = n), e.last === t && (e.last = r));
}
function Zr(t, e, r = !0) {
  var n = [];
  Qa(t, n, !0);
  var s = () => {
    r && ht(t), e && e();
  }, i = n.length;
  if (i > 0) {
    var l = () => --i || s();
    for (var u of n)
      u.out(l);
  } else
    s();
}
function Qa(t, e, r) {
  if (!(t.f & it)) {
    t.f ^= it;
    var n = t.nodes && t.nodes.t;
    if (n !== null)
      for (const u of n)
        (u.is_global || r) && e.push(u);
    for (var s = t.first; s !== null; ) {
      var i = s.next;
      if (!(s.f & Nr)) {
        var l = (s.f & wn) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (s.f & Kt) !== 0 && (t.f & er) !== 0;
        Qa(s, e, l ? r : !1);
      }
      s = i;
    }
  }
}
function Pi(t) {
  Ya(t, !0);
}
function Ya(t, e) {
  if (t.f & it) {
    t.f ^= it, t.f & Oe || (Ee(t, Ze), rn.ensure().schedule(t));
    for (var r = t.first; r !== null; ) {
      var n = r.next, s = (r.f & wn) !== 0 || (r.f & Kt) !== 0;
      Ya(r, s ? e : !1), r = n;
    }
    var i = t.nodes && t.nodes.t;
    if (i !== null)
      for (const l of i)
        (l.is_global || e) && l.in();
  }
}
function qi(t, e) {
  if (t.nodes)
    for (var r = t.nodes.start, n = t.nodes.end; r !== null; ) {
      var s = r === n ? null : /* @__PURE__ */ Yn(r);
      e.append(r), r = s;
    }
}
let ps = !1, gr = !1;
function Hi(t) {
  gr = t;
}
let ee = null, jt = !1;
function qt(t) {
  ee = t;
}
let J = null;
function rr(t) {
  J = t;
}
let Pt = null;
function Za(t) {
  ee !== null && (Pt === null ? Pt = [t] : Pt.push(t));
}
let ft = null, gt = 0, At = null;
function Ml(t) {
  At = t;
}
let Xa = 1, Kr = 0, Xr = Kr;
function Gi(t) {
  Xr = t;
}
function Ja() {
  return ++Xa;
}
function Zn(t) {
  var e = t.f;
  if (e & Ze)
    return !0;
  if (e & Xe && (t.f &= ~tn), e & tr) {
    for (var r = (
      /** @type {Value[]} */
      t.deps
    ), n = r.length, s = 0; s < n; s++) {
      var i = r[s];
      if (Zn(
        /** @type {Derived} */
        i
      ) && Oa(
        /** @type {Derived} */
        i
      ), i.wv > t.wv)
        return !0;
    }
    e & Nt && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    Lt === null && Ee(t, Oe);
  }
  return !1;
}
function eo(t, e, r = !0) {
  var n = t.reactions;
  if (n !== null && !(Pt !== null && mn.call(Pt, t)))
    for (var s = 0; s < n.length; s++) {
      var i = n[s];
      i.f & Xe ? eo(
        /** @type {Derived} */
        i,
        e,
        !1
      ) : e === i && (r ? Ee(i, Ze) : i.f & Oe && Ee(i, tr), Ei(
        /** @type {Effect} */
        i
      ));
    }
}
function to(t) {
  var E;
  var e = ft, r = gt, n = At, s = ee, i = Pt, l = xt, u = jt, a = Xr, c = t.f;
  ft = /** @type {null | Value[]} */
  null, gt = 0, At = null, ee = c & (Kt | Nr) ? null : t, Pt = null, yn(t.ctx), jt = !1, Xr = ++Kr, t.ac !== null && (Ai(() => {
    t.ac.abort(ur);
  }), t.ac = null);
  try {
    t.f |= ws;
    var h = (
      /** @type {Function} */
      t.fn
    ), d = h();
    t.f |= sn;
    var f = t.deps, v = X?.is_fork;
    if (ft !== null) {
      var b;
      if (v || Dn(t, gt), f !== null && gt > 0)
        for (f.length = gt + ft.length, b = 0; b < ft.length; b++)
          f[gt + b] = ft[b];
      else
        t.deps = f = ft;
      if (Ci() && t.f & Nt)
        for (b = gt; b < f.length; b++)
          ((E = f[b]).reactions ?? (E.reactions = [])).push(t);
    } else !v && f !== null && gt < f.length && (Dn(t, gt), f.length = gt);
    if (ka() && At !== null && !jt && f !== null && !(t.f & (Xe | tr | Ze)))
      for (b = 0; b < /** @type {Source[]} */
      At.length; b++)
        eo(
          At[b],
          /** @type {Effect} */
          t
        );
    if (s !== null && s !== t) {
      if (Kr++, s.deps !== null)
        for (let m = 0; m < r; m += 1)
          s.deps[m].rv = Kr;
      if (e !== null)
        for (const m of e)
          m.rv = Kr;
      At !== null && (n === null ? n = At : n.push(.../** @type {Source[]} */
      At));
    }
    return t.f & Mr && (t.f ^= Mr), d;
  } catch (m) {
    return Sa(m);
  } finally {
    t.f ^= ws, ft = e, gt = r, At = n, ee = s, Pt = i, yn(l), jt = u, Xr = a;
  }
}
function Tl(t, e) {
  let r = e.reactions;
  if (r !== null) {
    var n = ko.call(r, t);
    if (n !== -1) {
      var s = r.length - 1;
      s === 0 ? r = e.reactions = null : (r[n] = r[s], r.pop());
    }
  }
  if (r === null && e.f & Xe && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (ft === null || !mn.call(ft, e))) {
    var i = (
      /** @type {Derived} */
      e
    );
    i.f & Nt && (i.f ^= Nt, i.f &= ~tn), i.v !== Le && xi(i), _l(i), Dn(i, 0);
  }
}
function Dn(t, e) {
  var r = t.deps;
  if (r !== null)
    for (var n = e; n < r.length; n++)
      Tl(t, r[n]);
}
function kn(t) {
  var e = t.f;
  if (!(e & yt)) {
    Ee(t, Oe);
    var r = J, n = ps;
    J = t, ps = !0;
    try {
      e & (er | ga) ? Al(t) : Ni(t), Wa(t);
      var s = to(t);
      t.teardown = typeof s == "function" ? s : null, t.wv = Xa;
      var i;
    } finally {
      ps = n, J = r;
    }
  }
}
async function Il() {
  await Promise.resolve(), ni();
}
function o(t) {
  var e = t.f, r = (e & Xe) !== 0;
  if (ee !== null && !jt) {
    var n = J !== null && (J.f & yt) !== 0;
    if (!n && (Pt === null || !mn.call(Pt, t))) {
      var s = ee.deps;
      if (ee.f & ws)
        t.rv < Kr && (t.rv = Kr, ft === null && s !== null && s[gt] === t ? gt++ : ft === null ? ft = [t] : ft.push(t));
      else {
        (ee.deps ?? (ee.deps = [])).push(t);
        var i = t.reactions;
        i === null ? t.reactions = [ee] : mn.call(i, ee) || i.push(ee);
      }
    }
  }
  if (gr && Yr.has(t))
    return Yr.get(t);
  if (r) {
    var l = (
      /** @type {Derived} */
      t
    );
    if (gr) {
      var u = l.v;
      return (!(l.f & Oe) && l.reactions !== null || no(l)) && (u = Si(l)), Yr.set(l, u), u;
    }
    var a = (l.f & Nt) === 0 && !jt && ee !== null && (ps || (ee.f & Nt) !== 0), c = (l.f & sn) === 0;
    Zn(l) && (a && (l.f |= Nt), Oa(l)), a && !c && (Fa(l), ro(l));
  }
  if (Lt?.has(t))
    return Lt.get(t);
  if (t.f & Mr)
    throw t.v;
  return t.v;
}
function ro(t) {
  if (t.f |= Nt, t.deps !== null)
    for (const e of t.deps)
      (e.reactions ?? (e.reactions = [])).push(t), e.f & Xe && !(e.f & Nt) && (Fa(
        /** @type {Derived} */
        e
      ), ro(
        /** @type {Derived} */
        e
      ));
}
function no(t) {
  if (t.v === Le) return !0;
  if (t.deps === null) return !1;
  for (const e of t.deps)
    if (Yr.has(e) || e.f & Xe && no(
      /** @type {Derived} */
      e
    ))
      return !0;
  return !1;
}
function wt(t) {
  var e = jt;
  try {
    return jt = !0, t();
  } finally {
    jt = e;
  }
}
function Nl(t) {
  if (!(typeof t != "object" || !t || t instanceof EventTarget)) {
    if (Qr in t)
      li(t);
    else if (!Array.isArray(t))
      for (let e in t) {
        const r = t[e];
        typeof r == "object" && r && Qr in r && li(r);
      }
  }
}
function li(t, e = /* @__PURE__ */ new Set()) {
  if (typeof t == "object" && t !== null && // We don't want to traverse DOM elements
  !(t instanceof EventTarget) && !e.has(t)) {
    e.add(t), t instanceof Date && t.getTime();
    for (let n in t)
      try {
        li(t[n], e);
      } catch {
      }
    const r = wi(t);
    if (r !== Object.prototype && r !== Array.prototype && r !== Map.prototype && r !== Set.prototype && r !== Date.prototype) {
      const n = va(r);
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
const Pl = ["touchstart", "touchmove"];
function ql(t) {
  return Pl.includes(t);
}
const Br = Symbol("events"), so = /* @__PURE__ */ new Set(), ui = /* @__PURE__ */ new Set();
function Rl(t, e, r, n = {}) {
  function s(i) {
    if (n.capture || ci.call(e, i), !i.cancelBubble)
      return Ai(() => r?.call(this, i));
  }
  return t.startsWith("pointer") || t.startsWith("touch") || t === "wheel" ? Tr(() => {
    e.addEventListener(t, s, n);
  }) : e.addEventListener(t, s, n), s;
}
function ss(t, e, r, n, s) {
  var i = { capture: n, passive: s }, l = Rl(t, e, r, i);
  (e === document.body || // @ts-ignore
  e === window || // @ts-ignore
  e === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  e instanceof HTMLMediaElement) && Mi(() => {
    e.removeEventListener(t, l, i);
  });
}
function De(t, e, r) {
  (e[Br] ?? (e[Br] = {}))[t] = r;
}
function Ps(t) {
  for (var e = 0; e < t.length; e++)
    so.add(t[e]);
  for (var r of ui)
    r(t);
}
let Wi = null;
function ci(t) {
  var e = this, r = (
    /** @type {Node} */
    e.ownerDocument
  ), n = t.type, s = t.composedPath?.() || [], i = (
    /** @type {null | Element} */
    s[0] || t.target
  );
  Wi = t;
  var l = 0, u = Wi === t && t[Br];
  if (u) {
    var a = s.indexOf(u);
    if (a !== -1 && (e === document || e === /** @type {any} */
    window)) {
      t[Br] = e;
      return;
    }
    var c = s.indexOf(e);
    if (c === -1)
      return;
    a <= c && (l = a);
  }
  if (i = /** @type {Element} */
  s[l] || t.target, i !== e) {
    da(t, "currentTarget", {
      configurable: !0,
      get() {
        return i || r;
      }
    });
    var h = ee, d = J;
    qt(null), rr(null);
    try {
      for (var f, v = []; i !== null; ) {
        var b = i.assignedSlot || i.parentNode || /** @type {any} */
        i.host || null;
        try {
          var E = i[Br]?.[n];
          E != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          t.target === i) && E.call(i, t);
        } catch (m) {
          f ? v.push(m) : f = m;
        }
        if (t.cancelBubble || b === e || b === null)
          break;
        i = b;
      }
      if (f) {
        for (let m of v)
          queueMicrotask(() => {
            throw m;
          });
        throw f;
      }
    } finally {
      t[Br] = e, delete t.currentTarget, qt(h), rr(d);
    }
  }
}
const Ol = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (t) => t
  })
);
function Fl(t) {
  return (
    /** @type {string} */
    Ol?.createHTML(t) ?? t
  );
}
function io(t) {
  var e = za("template");
  return e.innerHTML = Fl(t.replaceAll("<!>", "<!---->")), e.content;
}
function $n(t, e) {
  var r = (
    /** @type {Effect} */
    J
  );
  r.nodes === null && (r.nodes = { start: t, end: e, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function he(t, e) {
  var r = (e & ba) !== 0, n = (e & Yo) !== 0, s, i = !t.startsWith("<!>");
  return () => {
    s === void 0 && (s = io(i ? t : "<!>" + t), r || (s = /** @type {TemplateNode} */
    /* @__PURE__ */ vr(s)));
    var l = (
      /** @type {TemplateNode} */
      n || $a ? document.importNode(s, !0) : s.cloneNode(!0)
    );
    if (r) {
      var u = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ vr(l)
      ), a = (
        /** @type {TemplateNode} */
        l.lastChild
      );
      $n(u, a);
    } else
      $n(l, l);
    return l;
  };
}
// @__NO_SIDE_EFFECTS__
function Ll(t, e, r = "svg") {
  var n = !t.startsWith("<!>"), s = (e & ba) !== 0, i = "<".concat(r, ">").concat(n ? t : "<!>" + t, "</").concat(r, ">"), l;
  return () => {
    if (!l) {
      var u = (
        /** @type {DocumentFragment} */
        io(i)
      ), a = (
        /** @type {Element} */
        /* @__PURE__ */ vr(u)
      );
      if (s)
        for (l = document.createDocumentFragment(); /* @__PURE__ */ vr(a); )
          l.appendChild(
            /** @type {TemplateNode} */
            /* @__PURE__ */ vr(a)
          );
      else
        l = /** @type {Element} */
        /* @__PURE__ */ vr(a);
    }
    var c = (
      /** @type {TemplateNode} */
      l.cloneNode(!0)
    );
    if (s) {
      var h = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ vr(c)
      ), d = (
        /** @type {TemplateNode} */
        c.lastChild
      );
      $n(h, d);
    } else
      $n(c, c);
    return c;
  };
}
// @__NO_SIDE_EFFECTS__
function Bt(t, e) {
  return /* @__PURE__ */ Ll(t, e, "svg");
}
function fi() {
  var t = document.createDocumentFragment(), e = document.createComment(""), r = Ir();
  return t.append(e, r), $n(e, r), t;
}
function V(t, e) {
  t !== null && t.before(
    /** @type {Node} */
    e
  );
}
function jl() {
  var t;
  return (t = window.__svelte ?? (window.__svelte = {})).uid ?? (t.uid = 1), "c".concat(window.__svelte.uid++);
}
function Ie(t, e) {
  var r = e == null ? "" : typeof e == "object" ? "".concat(e) : e;
  r !== (t.__t ?? (t.__t = t.nodeValue)) && (t.__t = r, t.nodeValue = "".concat(r));
}
function Dl(t, e) {
  return $l(t, e);
}
const is = /* @__PURE__ */ new Map();
function $l(t, { target: e, anchor: r, props: n = {}, events: s, context: i, intro: l = !0, transformError: u }) {
  wl();
  var a = void 0, c = El(() => {
    var h = r ?? e.appendChild(Ir());
    ll(
      /** @type {TemplateNode} */
      h,
      {
        pending: () => {
        }
      },
      (v) => {
        An({});
        var b = (
          /** @type {ComponentContext} */
          xt
        );
        i && (b.c = i), s && (n.$$events = s), a = t(v, n) || {}, Cn();
      },
      u
    );
    var d = /* @__PURE__ */ new Set(), f = (v) => {
      for (var b = 0; b < v.length; b++) {
        var E = v[b];
        if (!d.has(E)) {
          d.add(E);
          var m = ql(E);
          for (const K of [e, document]) {
            var A = is.get(K);
            A === void 0 && (A = /* @__PURE__ */ new Map(), is.set(K, A));
            var C = A.get(E);
            C === void 0 ? (K.addEventListener(E, ci, { passive: m }), A.set(E, 1)) : A.set(E, C + 1);
          }
        }
      }
    };
    return f(Ts(so)), ui.add(f), () => {
      for (var v of d)
        for (const m of [e, document]) {
          var b = (
            /** @type {Map<string, number>} */
            is.get(m)
          ), E = (
            /** @type {number} */
            b.get(v)
          );
          --E == 0 ? (m.removeEventListener(v, ci), b.delete(v), b.size === 0 && is.delete(m)) : b.set(v, E);
        }
      ui.delete(f), h !== r && h.parentNode?.removeChild(h);
    };
  });
  return hi.set(a, c), a;
}
let hi = /* @__PURE__ */ new WeakMap();
function Vi(t, e) {
  const r = hi.get(t);
  return r ? (hi.delete(t), r(e)) : Promise.resolve();
}
var Ft, Xt, bt, Wr, Gn, Wn, As;
class Kl {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(e, r = !0) {
    /** @type {TemplateNode} */
    U(this, "anchor");
    /** @type {Map<Batch, Key>} */
    z(this, Ft, /* @__PURE__ */ new Map());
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
    z(this, Xt, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    z(this, bt, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    z(this, Wr, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    z(this, Gn, !0);
    /**
     * @param {Batch} batch
     */
    z(this, Wn, (e) => {
      if (p(this, Ft).has(e)) {
        var r = (
          /** @type {Key} */
          p(this, Ft).get(e)
        ), n = p(this, Xt).get(r);
        if (n)
          Pi(n), p(this, Wr).delete(r);
        else {
          var s = p(this, bt).get(r);
          s && (p(this, Xt).set(r, s.effect), p(this, bt).delete(r), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), n = s.effect);
        }
        for (const [i, l] of p(this, Ft)) {
          if (p(this, Ft).delete(i), i === e)
            break;
          const u = p(this, bt).get(l);
          u && (ht(u.effect), p(this, bt).delete(l));
        }
        for (const [i, l] of p(this, Xt)) {
          if (i === r || p(this, Wr).has(i)) continue;
          const u = () => {
            if (Array.from(p(this, Ft).values()).includes(i)) {
              var c = document.createDocumentFragment();
              qi(l, c), c.append(Ir()), p(this, bt).set(i, { effect: l, fragment: c });
            } else
              ht(l);
            p(this, Wr).delete(i), p(this, Xt).delete(i);
          };
          p(this, Gn) || !n ? (p(this, Wr).add(i), Zr(l, u, !1)) : u();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    z(this, As, (e) => {
      p(this, Ft).delete(e);
      const r = Array.from(p(this, Ft).values());
      for (const [n, s] of p(this, bt))
        r.includes(n) || (ht(s.effect), p(this, bt).delete(n));
    });
    this.anchor = e, Z(this, Gn, r);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(e, r) {
    var n = (
      /** @type {Batch} */
      X
    ), s = Ua();
    if (r && !p(this, Xt).has(e) && !p(this, bt).has(e))
      if (s) {
        var i = document.createDocumentFragment(), l = Ir();
        i.append(l), p(this, bt).set(e, {
          effect: It(() => r(l)),
          fragment: i
        });
      } else
        p(this, Xt).set(
          e,
          It(() => r(this.anchor))
        );
    if (p(this, Ft).set(n, e), s) {
      for (const [u, a] of p(this, Xt))
        u === e ? n.unskip_effect(a) : n.skip_effect(a);
      for (const [u, a] of p(this, bt))
        u === e ? n.unskip_effect(a.effect) : n.skip_effect(a.effect);
      n.oncommit(p(this, Wn)), n.ondiscard(p(this, As));
    } else
      p(this, Wn).call(this, n);
  }
}
Ft = new WeakMap(), Xt = new WeakMap(), bt = new WeakMap(), Wr = new WeakMap(), Gn = new WeakMap(), Wn = new WeakMap(), As = new WeakMap();
function Ne(t, e, r = !1) {
  var n = new Kl(t), s = r ? wn : 0;
  function i(l, u) {
    n.ensure(l, u);
  }
  Ii(() => {
    var l = !1;
    e((u, a = 0) => {
      l = !0, i(a, u);
    }), l || i(-1, null);
  }, s);
}
function xs(t, e) {
  return e;
}
function Bl(t, e, r) {
  for (var n = [], s = e.length, i, l = e.length, u = 0; u < s; u++) {
    let d = e[u];
    Zr(
      d,
      () => {
        if (i) {
          if (i.pending.delete(d), i.done.add(d), i.pending.size === 0) {
            var f = (
              /** @type {Set<EachOutroGroup>} */
              t.outrogroups
            );
            di(t, Ts(i.done)), f.delete(i), f.size === 0 && (t.outrogroups = null);
          }
        } else
          l -= 1;
      },
      !1
    );
  }
  if (l === 0) {
    var a = n.length === 0 && r !== null;
    if (a) {
      var c = (
        /** @type {Element} */
        r
      ), h = (
        /** @type {Element} */
        c.parentNode
      );
      yl(h), h.append(c), t.items.clear();
    }
    di(t, e, !a);
  } else
    i = {
      pending: new Set(e),
      done: /* @__PURE__ */ new Set()
    }, (t.outrogroups ?? (t.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function di(t, e, r = !0) {
  var n;
  if (t.pending.size > 0) {
    n = /* @__PURE__ */ new Set();
    for (const l of t.pending.values())
      for (const u of l)
        n.add(
          /** @type {EachItem} */
          t.items.get(u).e
        );
  }
  for (var s = 0; s < e.length; s++) {
    var i = e[s];
    if (n?.has(i)) {
      i.f |= Jt;
      const l = document.createDocumentFragment();
      qi(i, l);
    } else
      ht(e[s], r);
  }
}
var Qi;
function kr(t, e, r, n, s, i = null) {
  var l = t, u = /* @__PURE__ */ new Map(), a = (e & ma) !== 0;
  if (a) {
    var c = (
      /** @type {Element} */
      t
    );
    l = c.appendChild(Ir());
  }
  var h = null, d = /* @__PURE__ */ Ra(() => {
    var K = r();
    return ha(K) ? K : K == null ? [] : Ts(K);
  }), f, v = /* @__PURE__ */ new Map(), b = !0;
  function E(K) {
    C.effect.f & yt || (C.pending.delete(K), C.fallback = h, Ul(C, f, l, e, n), h !== null && (f.length === 0 ? h.f & Jt ? (h.f ^= Jt, qn(h, null, l)) : Pi(h) : Zr(h, () => {
      h = null;
    })));
  }
  function m(K) {
    C.pending.delete(K);
  }
  var A = Ii(() => {
    f = /** @type {V[]} */
    o(d);
    for (var K = f.length, Y = /* @__PURE__ */ new Set(), te = (
      /** @type {Batch} */
      X
    ), Se = Ua(), ne = 0; ne < K; ne += 1) {
      var q = f[ne], G = n(q, ne), Q = b ? null : u.get(G);
      Q ? (Q.v && xn(Q.v, q), Q.i && xn(Q.i, ne), Se && te.unskip_effect(Q.e)) : (Q = zl(
        u,
        b ? l : Qi ?? (Qi = Ir()),
        q,
        G,
        ne,
        s,
        e,
        r
      ), b || (Q.e.f |= Jt), u.set(G, Q)), Y.add(G);
    }
    if (K === 0 && i && !h && (b ? h = It(() => i(l)) : (h = It(() => i(Qi ?? (Qi = Ir()))), h.f |= Jt)), K > Y.size && Po(), !b)
      if (v.set(te, Y), Se) {
        for (const [Ae, Fe] of u)
          Y.has(Ae) || te.skip_effect(Fe.e);
        te.oncommit(E), te.ondiscard(m);
      } else
        E(te);
    o(d);
  }), C = { effect: A, items: u, pending: v, outrogroups: null, fallback: h };
  b = !1;
}
function Nn(t) {
  for (; t !== null && !(t.f & Kt); )
    t = t.next;
  return t;
}
function Ul(t, e, r, n, s) {
  var i = (n & zo) !== 0, l = e.length, u = t.items, a = Nn(t.effect.first), c, h = null, d, f = [], v = [], b, E, m, A;
  if (i)
    for (A = 0; A < l; A += 1)
      b = e[A], E = s(b, A), m = /** @type {EachItem} */
      u.get(E).e, m.f & Jt || (m.nodes?.a?.measure(), (d ?? (d = /* @__PURE__ */ new Set())).add(m));
  for (A = 0; A < l; A += 1) {
    if (b = e[A], E = s(b, A), m = /** @type {EachItem} */
    u.get(E).e, t.outrogroups !== null)
      for (const Q of t.outrogroups)
        Q.pending.delete(m), Q.done.delete(m);
    if (m.f & it && (Pi(m), i && (m.nodes?.a?.unfix(), (d ?? (d = /* @__PURE__ */ new Set())).delete(m))), m.f & Jt)
      if (m.f ^= Jt, m === a)
        qn(m, null, r);
      else {
        var C = h ? h.next : a;
        m === t.effect.last && (t.effect.last = m.prev), m.prev && (m.prev.next = m.next), m.next && (m.next.prev = m.prev), br(t, h, m), br(t, m, C), qn(m, C, r), h = m, f = [], v = [], a = Nn(h.next);
        continue;
      }
    if (m !== a) {
      if (c !== void 0 && c.has(m)) {
        if (f.length < v.length) {
          var K = v[0], Y;
          h = K.prev;
          var te = f[0], Se = f[f.length - 1];
          for (Y = 0; Y < f.length; Y += 1)
            qn(f[Y], K, r);
          for (Y = 0; Y < v.length; Y += 1)
            c.delete(v[Y]);
          br(t, te.prev, Se.next), br(t, h, te), br(t, Se, K), a = K, h = Se, A -= 1, f = [], v = [];
        } else
          c.delete(m), qn(m, a, r), br(t, m.prev, m.next), br(t, m, h === null ? t.effect.first : h.next), br(t, h, m), h = m;
        continue;
      }
      for (f = [], v = []; a !== null && a !== m; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(a), v.push(a), a = Nn(a.next);
      if (a === null)
        continue;
    }
    m.f & Jt || f.push(m), h = m, a = Nn(m.next);
  }
  if (t.outrogroups !== null) {
    for (const Q of t.outrogroups)
      Q.pending.size === 0 && (di(t, Ts(Q.done)), t.outrogroups?.delete(Q));
    t.outrogroups.size === 0 && (t.outrogroups = null);
  }
  if (a !== null || c !== void 0) {
    var ne = [];
    if (c !== void 0)
      for (m of c)
        m.f & it || ne.push(m);
    for (; a !== null; )
      !(a.f & it) && a !== t.fallback && ne.push(a), a = Nn(a.next);
    var q = ne.length;
    if (q > 0) {
      var G = n & ma && l === 0 ? r : null;
      if (i) {
        for (A = 0; A < q; A += 1)
          ne[A].nodes?.a?.measure();
        for (A = 0; A < q; A += 1)
          ne[A].nodes?.a?.fix();
      }
      Bl(t, ne, G);
    }
  }
  i && Tr(() => {
    if (d !== void 0)
      for (m of d)
        m.nodes?.a?.apply();
  });
}
function zl(t, e, r, n, s, i, l, u) {
  var a = l & Bo ? l & Ho ? nn(r) : /* @__PURE__ */ ja(r, !1, !1) : null, c = l & Uo ? nn(s) : null;
  return {
    v: a,
    i: c,
    e: It(() => (i(e, a ?? r, c ?? s, u), () => {
      t.delete(n);
    }))
  };
}
function qn(t, e, r) {
  if (t.nodes)
    for (var n = t.nodes.start, s = t.nodes.end, i = e && !(e.f & Jt) ? (
      /** @type {EffectNodes} */
      e.nodes.start
    ) : r; n !== null; ) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Yn(n)
      );
      if (i.before(n), n === s)
        return;
      n = l;
    }
}
function br(t, e, r) {
  e === null ? t.effect.first = r : e.next = r, r === null ? t.effect.last = e : r.prev = e;
}
function Mn(t, e) {
  Ns(() => {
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
      const s = za("style");
      s.id = e.hash, s.textContent = e.code, n.appendChild(s);
    }
  });
}
function gs(t, e, r) {
  Ns(() => {
    var n = wt(() => e(t, r?.()) || {});
    if (r && n?.update) {
      var s = !1, i = (
        /** @type {any} */
        {}
      );
      Ti(() => {
        var l = r();
        Nl(l), s && yi(i, l) && (i = l, n.update(l));
      }), s = !0;
    }
    if (n?.destroy)
      return () => (
        /** @type {Function} */
        n.destroy()
      );
  });
}
const Yi = [..." 	\n\r\f \v\uFEFF"];
function Hl(t, e, r) {
  var n = t == null ? "" : "" + t;
  if (r) {
    for (var s of Object.keys(r))
      if (r[s])
        n = n ? n + " " + s : s;
      else if (n.length)
        for (var i = s.length, l = 0; (l = n.indexOf(s, l)) >= 0; ) {
          var u = l + i;
          (l === 0 || Yi.includes(n[l - 1])) && (u === n.length || Yi.includes(n[u])) ? n = (l === 0 ? "" : n.substring(0, l)) + n.substring(u + 1) : l = u;
        }
  }
  return n === "" ? null : n;
}
function Zi(t, e = !1) {
  var r = e ? " !important;" : ";", n = "";
  for (var s of Object.keys(t)) {
    var i = t[s];
    i != null && i !== "" && (n += " " + s + ": " + i + r);
  }
  return n;
}
function js(t) {
  return t[0] !== "-" || t[1] !== "-" ? t.toLowerCase() : t;
}
function Gl(t, e) {
  if (e) {
    var r = "", n, s;
    if (Array.isArray(e) ? (n = e[0], s = e[1]) : n = e, t) {
      t = String(t).replaceAll(/\s*\/\*.*?\*\/\s*/g, "").trim();
      var i = !1, l = 0, u = !1, a = [];
      n && a.push(...Object.keys(n).map(js)), s && a.push(...Object.keys(s).map(js));
      var c = 0, h = -1;
      const E = t.length;
      for (var d = 0; d < E; d++) {
        var f = t[d];
        if (u ? f === "/" && t[d - 1] === "*" && (u = !1) : i ? i === f && (i = !1) : f === "/" && t[d + 1] === "*" ? u = !0 : f === '"' || f === "'" ? i = f : f === "(" ? l++ : f === ")" && l--, !u && i === !1 && l === 0) {
          if (f === ":" && h === -1)
            h = d;
          else if (f === ";" || d === E - 1) {
            if (h !== -1) {
              var v = js(t.substring(c, h).trim());
              if (!a.includes(v)) {
                f !== ";" && d++;
                var b = t.substring(c, d).trim();
                r += " " + b + ";";
              }
            }
            c = d + 1, h = -1;
          }
        }
      }
    }
    return n && (r += Zi(n)), s && (r += Zi(s, !0)), r = r.trim(), r === "" ? null : r;
  }
  return t == null ? null : String(t);
}
function $t(t, e, r, n, s, i) {
  var l = t.__className;
  if (l !== r || l === void 0) {
    var u = Hl(r, n, i);
    u == null ? t.removeAttribute("class") : e ? t.className = u : t.setAttribute("class", u), t.__className = r;
  } else if (i && s !== i)
    for (var a in i) {
      var c = !!i[a];
      (s == null || c !== !!s[a]) && t.classList.toggle(a, c);
    }
  return i;
}
function Ds(t, e = {}, r, n) {
  for (var s in r) {
    var i = r[s];
    e[s] !== i && (r[s] == null ? t.style.removeProperty(s) : t.style.setProperty(s, i, n));
  }
}
function fn(t, e, r, n) {
  var s = t.__style;
  if (s !== e) {
    var i = Gl(e, n);
    i == null ? t.removeAttribute("style") : t.style.cssText = i, t.__style = e;
  } else n && (Array.isArray(n) ? (Ds(t, r?.[0], n[0]), Ds(t, r?.[1], n[1], "important")) : Ds(t, r, n));
  return n;
}
const Wl = Symbol("is custom element"), Vl = Symbol("is html"), Ql = Io ? "progress" : "PROGRESS";
function Yl(t, e) {
  var r = ao(t);
  r.value === (r.value = // treat null and undefined the same for the initial value
  e ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  t.value === e && (e !== 0 || t.nodeName !== Ql) || (t.value = e ?? "");
}
function D(t, e, r, n) {
  var s = ao(t);
  s[e] !== (s[e] = r) && (e === "loading" && (t[To] = r), r == null ? t.removeAttribute(e) : typeof r != "string" && Zl(t).includes(e) ? t[e] = r : t.setAttribute(e, r));
}
function ao(t) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    // @ts-expect-error
    t.__attributes ?? (t.__attributes = {
      [Wl]: t.nodeName.includes("-"),
      [Vl]: t.namespaceURI === wa
    })
  );
}
var Xi = /* @__PURE__ */ new Map();
function Zl(t) {
  var e = t.getAttribute("is") || t.nodeName, r = Xi.get(e);
  if (r) return r;
  Xi.set(e, r = []);
  for (var n, s = t, i = Element.prototype; i !== s; ) {
    n = va(s);
    for (var l in n)
      n[l].set && r.push(l);
    s = wi(s);
  }
  return r;
}
var Ar, _n, Vn, Cs, oo;
const Ms = class Ms {
  /** @param {ResizeObserverOptions} options */
  constructor(e) {
    z(this, Cs);
    /** */
    z(this, Ar, /* @__PURE__ */ new WeakMap());
    /** @type {ResizeObserver | undefined} */
    z(this, _n);
    /** @type {ResizeObserverOptions} */
    z(this, Vn);
    Z(this, Vn, e);
  }
  /**
   * @param {Element} element
   * @param {(entry: ResizeObserverEntry) => any} listener
   */
  observe(e, r) {
    var n = p(this, Ar).get(e) || /* @__PURE__ */ new Set();
    return n.add(r), p(this, Ar).set(e, n), fe(this, Cs, oo).call(this).observe(e, p(this, Vn)), () => {
      var s = p(this, Ar).get(e);
      s.delete(r), s.size === 0 && (p(this, Ar).delete(e), p(this, _n).unobserve(e));
    };
  }
};
Ar = new WeakMap(), _n = new WeakMap(), Vn = new WeakMap(), Cs = new WeakSet(), oo = function() {
  return p(this, _n) ?? Z(this, _n, new ResizeObserver(
    /** @param {any} entries */
    (e) => {
      for (var r of e) {
        Ms.entries.set(r.target, r);
        for (var n of p(this, Ar).get(r.target) || [])
          n(r);
      }
    }
  ));
}, /** @static */
U(Ms, "entries", /* @__PURE__ */ new WeakMap());
let vi = Ms;
var Xl = /* @__PURE__ */ new vi({
  box: "border-box"
});
function Ji(t, e, r) {
  var n = Xl.observe(t, () => r(t[e]));
  Ns(() => (wt(() => r(t[e])), n));
}
function ea(t, e) {
  return t === e || t?.[Qr] === e;
}
function Jl(t = {}, e, r, n) {
  var s = (
    /** @type {ComponentContext} */
    xt.r
  ), i = (
    /** @type {Effect} */
    J
  );
  return Ns(() => {
    var l, u;
    return Ti(() => {
      l = u, u = [], wt(() => {
        t !== r(...u) && (e(t, ...u), l && ea(r(...l), t) && e(null, ...l));
      });
    }), () => {
      let a = i;
      for (; a !== s && a.parent !== null && a.parent.f & Xs; )
        a = a.parent;
      const c = () => {
        u && ea(r(...u), t) && e(null, ...u);
      }, h = a.teardown;
      a.teardown = () => {
        c(), h?.();
      };
    };
  }), t;
}
function Qe(t, e, r, n) {
  var s = (r & Vo) !== 0, i = (r & Qo) !== 0, l = (
    /** @type {V} */
    n
  ), u = !0, a = () => (u && (u = !1, l = i ? wt(
    /** @type {() => V} */
    n
  ) : (
    /** @type {V} */
    n
  )), l);
  let c;
  if (s) {
    var h = Qr in t || Mo in t;
    c = cn(t, e)?.set ?? (h && e in t ? (C) => t[e] = C : void 0);
  }
  var d, f = !1;
  s ? [d, f] = rl(() => (
    /** @type {V} */
    t[e]
  )) : d = /** @type {V} */
  t[e], d === void 0 && n !== void 0 && (d = a(), c && (Lo(), c(d)));
  var v;
  if (v = () => {
    var C = (
      /** @type {V} */
      t[e]
    );
    return C === void 0 ? a() : (u = !0, C);
  }, !(r & Wo))
    return v;
  if (c) {
    var b = t.$$legacy;
    return (
      /** @type {() => V} */
      function(C, K) {
        return arguments.length > 0 ? ((!K || b || f) && c(K ? v() : C), C) : v();
      }
    );
  }
  var E = !1, m = (r & Go ? Is : Ra)(() => (E = !1, v()));
  s && o(m);
  var A = (
    /** @type {Effect} */
    J
  );
  return (
    /** @type {() => V} */
    function(C, K) {
      if (arguments.length > 0) {
        const Y = K ? o(m) : s ? pr(C) : C;
        return P(m, Y), E = !0, l !== void 0 && (l = Y), C;
      }
      return gr && E || A.f & yt ? m.v : o(m);
    }
  );
}
function eu(t) {
  return t !== null ? { comment: t, variations: [] } : { variations: [] };
}
function tu(t, e, r, n, s) {
  const i = { move: t, variations: s };
  return e && (i.suffix = e), r && (i.nag = r), n !== null && (i.comment = n), i;
}
function ru(...t) {
  const [e, ...r] = t;
  let n = e;
  for (const s of r)
    s !== null && (n.variations = [s, ...s.variations], s.variations = [], n = s);
  return e;
}
function nu(t, e) {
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
function su(t, e) {
  function r() {
    this.constructor = t;
  }
  r.prototype = e.prototype, t.prototype = new r();
}
function En(t, e, r, n) {
  var s = Error.call(this, t);
  return Object.setPrototypeOf && Object.setPrototypeOf(s, En.prototype), s.expected = e, s.found = r, s.location = n, s.name = "SyntaxError", s;
}
su(En, Error);
function $s(t, e, r) {
  return r = r || " ", t.length > e ? t : (e -= t.length, r += r.repeat(e), t + r.slice(0, e));
}
En.prototype.format = function(t) {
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
      var u = this.location.end, a = $s("", i.line.toString().length, " "), c = r[s.line - 1], h = s.line === u.line ? u.column : c.length + 1, d = h - s.column || 1;
      e += "\n --> " + l + "\n" + a + " |\n" + i.line + " | " + c + "\n" + a + " | " + $s("", s.column - 1, " ") + $s("", d, "^");
    } else
      e += "\n at " + l;
  }
  return e;
};
En.buildMessage = function(t, e) {
  var r = {
    literal: function(c) {
      return '"' + s(c.text) + '"';
    },
    class: function(c) {
      var h = c.parts.map(function(d) {
        return Array.isArray(d) ? i(d[0]) + "-" + i(d[1]) : i(d);
      });
      return "[" + (c.inverted ? "^" : "") + h.join("") + "]";
    },
    any: function() {
      return "any character";
    },
    end: function() {
      return "end of input";
    },
    other: function(c) {
      return c.description;
    }
  };
  function n(c) {
    return c.charCodeAt(0).toString(16).toUpperCase();
  }
  function s(c) {
    return c.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(h) {
      return "\\x0" + n(h);
    }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(h) {
      return "\\x" + n(h);
    });
  }
  function i(c) {
    return c.replace(/\\/g, "\\\\").replace(/\]/g, "\\]").replace(/\^/g, "\\^").replace(/-/g, "\\-").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(h) {
      return "\\x0" + n(h);
    }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(h) {
      return "\\x" + n(h);
    });
  }
  function l(c) {
    return r[c.type](c);
  }
  function u(c) {
    var h = c.map(l), d, f;
    if (h.sort(), h.length > 0) {
      for (d = 1, f = 1; d < h.length; d++)
        h[d - 1] !== h[d] && (h[f] = h[d], f++);
      h.length = f;
    }
    switch (h.length) {
      case 1:
        return h[0];
      case 2:
        return h[0] + " or " + h[1];
      default:
        return h.slice(0, -1).join(", ") + ", or " + h[h.length - 1];
    }
  }
  function a(c) {
    return c ? '"' + s(c) + '"' : "end of input";
  }
  return "Expected " + u(t) + " but " + a(e) + " found.";
};
function iu(t, e) {
  e = e !== void 0 ? e : {};
  var r = {}, n = e.grammarSource, s = { pgn: mr }, i = mr, l = "[", u = '"', a = "]", c = ".", h = "O-O-O", d = "O-O", f = "0-0-0", v = "0-0", b = "$", E = "{", m = "}", A = ";", C = "(", K = ")", Y = "1-0", te = "0-1", Se = "1/2-1/2", ne = "*", q = /^[a-zA-Z]/, G = /^[^"]/, Q = /^[0-9]/, Ae = /^[.]/, Fe = /^[a-zA-Z1-8\-=]/, qe = /^[+#]/, Be = /^[!?]/, at = /^[^}]/, ot = /^[^\r\n]/, Ut = /^[ \t\r\n]/, de = We("tag pair"), _e = ve("[", !1), we = ve('"', !1), Je = ve("]", !1), Ce = We("tag name"), lt = Ge([["a", "z"], ["A", "Z"]], !1, !1), sr = We("tag value"), et = Ge(['"'], !0, !1), Ue = We("move number"), ut = Ge([["0", "9"]], !1, !1), Pr = ve(".", !1), tt = Ge(["."], !1, !1), ir = We("standard algebraic notation"), qr = ve("O-O-O", !1), Rr = ve("O-O", !1), Or = ve("0-0-0", !1), T = ve("0-0", !1), R = Ge([["a", "z"], ["A", "Z"], ["1", "8"], "-", "="], !1, !1), F = Ge(["+", "#"], !1, !1), x = We("suffix annotation"), S = Ge(["!", "?"], !1, !1), N = We("NAG"), W = ve("$", !1), oe = We("brace comment"), ye = ve("{", !1), pe = Ge(["}"], !0, !1), xe = ve("}", !1), dt = We("rest of line comment"), rt = ve(";", !1), se = Ge(["\r", "\n"], !0, !1), ie = We("variation"), $e = ve("(", !1), re = ve(")", !1), ce = We("game termination marker"), ze = ve("1-0", !1), Me = ve("0-1", !1), vt = ve("1/2-1/2", !1), zt = ve("*", !1), Ht = We("whitespace"), Rt = Ge([" ", "	", "\r", "\n"], !1, !1), Gt = function(g, w) {
    return nu(g, w);
  }, kt = function(g) {
    return Object.fromEntries(g);
  }, ar = function(g, w) {
    return [g, w];
  }, He = function(g, w) {
    return { root: g, marker: w };
  }, or = function(g, w) {
    return ru(eu(g), ...w.flat());
  }, Wt = function(g, w, y, O, L) {
    return tu(g, w, y, O, L);
  }, Et = function(g) {
    return g;
  }, Ot = function(g) {
    return g.replace(/[\r\n]+/g, " ");
  }, _r = function(g) {
    return g.trim();
  }, Tn = function(g) {
    return g;
  }, In = function(g, w) {
    return { result: g, comment: w };
  }, _ = e.peg$currPos | 0, ge = [{ line: 1, column: 1 }], ke = _, Vt = e.peg$maxFailExpected || [], k = e.peg$silentFails | 0, me;
  if (e.startRule) {
    if (!(e.startRule in s))
      throw new Error("Can't start parsing from rule \"" + e.startRule + '".');
    i = s[e.startRule];
  }
  function ve(g, w) {
    return { type: "literal", text: g, ignoreCase: w };
  }
  function Ge(g, w, y) {
    return { type: "class", parts: g, inverted: w, ignoreCase: y };
  }
  function an() {
    return { type: "end" };
  }
  function We(g) {
    return { type: "other", description: g };
  }
  function Xn(g) {
    var w = ge[g], y;
    if (w)
      return w;
    if (g >= ge.length)
      y = ge.length - 1;
    else
      for (y = g; !ge[--y]; )
        ;
    for (w = ge[y], w = {
      line: w.line,
      column: w.column
    }; y < g; )
      t.charCodeAt(y) === 10 ? (w.line++, w.column = 1) : w.column++, y++;
    return ge[g] = w, w;
  }
  function Jn(g, w, y) {
    var O = Xn(g), L = Xn(w), ae = {
      source: n,
      start: {
        offset: g,
        line: O.line,
        column: O.column
      },
      end: {
        offset: w,
        line: L.line,
        column: L.column
      }
    };
    return ae;
  }
  function M(g) {
    _ < ke || (_ > ke && (ke = _, Vt = []), Vt.push(g));
  }
  function Qt(g, w, y) {
    return new En(
      En.buildMessage(g, w),
      g,
      w,
      y
    );
  }
  function mr() {
    var g, w, y;
    return g = _, w = Fr(), y = vo(), g = Gt(w, y), g;
  }
  function Fr() {
    var g, w, y;
    for (g = _, w = [], y = Oi(); y !== r; )
      w.push(y), y = Oi();
    return y = nt(), g = kt(w), g;
  }
  function Oi() {
    var g, w, y, O, L, ae, Lr;
    return k++, g = _, nt(), t.charCodeAt(_) === 91 ? (w = l, _++) : (w = r, k === 0 && M(_e)), w !== r ? (nt(), y = fo(), y !== r ? (nt(), t.charCodeAt(_) === 34 ? (O = u, _++) : (O = r, k === 0 && M(we)), O !== r ? (L = ho(), t.charCodeAt(_) === 34 ? (ae = u, _++) : (ae = r, k === 0 && M(we)), ae !== r ? (nt(), t.charCodeAt(_) === 93 ? (Lr = a, _++) : (Lr = r, k === 0 && M(Je)), Lr !== r ? g = ar(y, L) : (_ = g, g = r)) : (_ = g, g = r)) : (_ = g, g = r)) : (_ = g, g = r)) : (_ = g, g = r), k--, g === r && k === 0 && M(de), g;
  }
  function fo() {
    var g, w, y;
    if (k++, g = _, w = [], y = t.charAt(_), q.test(y) ? _++ : (y = r, k === 0 && M(lt)), y !== r)
      for (; y !== r; )
        w.push(y), y = t.charAt(_), q.test(y) ? _++ : (y = r, k === 0 && M(lt));
    else
      w = r;
    return w !== r ? g = t.substring(g, _) : g = w, k--, g === r && (w = r, k === 0 && M(Ce)), g;
  }
  function ho() {
    var g, w, y;
    for (k++, g = _, w = [], y = t.charAt(_), G.test(y) ? _++ : (y = r, k === 0 && M(et)); y !== r; )
      w.push(y), y = t.charAt(_), G.test(y) ? _++ : (y = r, k === 0 && M(et));
    return g = t.substring(g, _), k--, w = r, k === 0 && M(sr), g;
  }
  function vo() {
    var g, w, y;
    return g = _, w = Fi(), nt(), y = wo(), y === r && (y = null), nt(), g = He(w, y), g;
  }
  function Fi() {
    var g, w, y, O;
    for (g = _, w = Os(), w === r && (w = null), y = [], O = Li(); O !== r; )
      y.push(O), O = Li();
    return g = or(w, y), g;
  }
  function Li() {
    var g, w, y, O, L, ae, Lr, es;
    if (g = _, nt(), po(), nt(), w = go(), w !== r) {
      for (y = _o(), y === r && (y = null), O = [], L = ji(); L !== r; )
        O.push(L), L = ji();
      for (L = nt(), ae = Os(), ae === r && (ae = null), Lr = [], es = Di(); es !== r; )
        Lr.push(es), es = Di();
      g = Wt(w, y, O, ae, Lr);
    } else
      _ = g, g = r;
    return g;
  }
  function po() {
    var g, w, y, O, L, ae;
    for (k++, g = _, w = [], y = t.charAt(_), Q.test(y) ? _++ : (y = r, k === 0 && M(ut)); y !== r; )
      w.push(y), y = t.charAt(_), Q.test(y) ? _++ : (y = r, k === 0 && M(ut));
    if (t.charCodeAt(_) === 46 ? (y = c, _++) : (y = r, k === 0 && M(Pr)), y !== r) {
      for (O = nt(), L = [], ae = t.charAt(_), Ae.test(ae) ? _++ : (ae = r, k === 0 && M(tt)); ae !== r; )
        L.push(ae), ae = t.charAt(_), Ae.test(ae) ? _++ : (ae = r, k === 0 && M(tt));
      w = [w, y, O, L], g = w;
    } else
      _ = g, g = r;
    return k--, g === r && (w = r, k === 0 && M(Ue)), g;
  }
  function go() {
    var g, w, y, O, L, ae;
    if (k++, g = _, w = _, t.substr(_, 5) === h ? (y = h, _ += 5) : (y = r, k === 0 && M(qr)), y === r && (t.substr(_, 3) === d ? (y = d, _ += 3) : (y = r, k === 0 && M(Rr)), y === r && (t.substr(_, 5) === f ? (y = f, _ += 5) : (y = r, k === 0 && M(Or)), y === r && (t.substr(_, 3) === v ? (y = v, _ += 3) : (y = r, k === 0 && M(T)), y === r))))
      if (y = _, O = t.charAt(_), q.test(O) ? _++ : (O = r, k === 0 && M(lt)), O !== r) {
        if (L = [], ae = t.charAt(_), Fe.test(ae) ? _++ : (ae = r, k === 0 && M(R)), ae !== r)
          for (; ae !== r; )
            L.push(ae), ae = t.charAt(_), Fe.test(ae) ? _++ : (ae = r, k === 0 && M(R));
        else
          L = r;
        L !== r ? (O = [O, L], y = O) : (_ = y, y = r);
      } else
        _ = y, y = r;
    return y !== r ? (O = t.charAt(_), qe.test(O) ? _++ : (O = r, k === 0 && M(F)), O === r && (O = null), y = [y, O], w = y) : (_ = w, w = r), w !== r ? g = t.substring(g, _) : g = w, k--, g === r && (w = r, k === 0 && M(ir)), g;
  }
  function _o() {
    var g, w, y;
    for (k++, g = _, w = [], y = t.charAt(_), Be.test(y) ? _++ : (y = r, k === 0 && M(S)); y !== r; )
      w.push(y), w.length >= 2 ? y = r : (y = t.charAt(_), Be.test(y) ? _++ : (y = r, k === 0 && M(S)));
    return w.length < 1 ? (_ = g, g = r) : g = w, k--, g === r && (w = r, k === 0 && M(x)), g;
  }
  function ji() {
    var g, w, y, O, L;
    if (k++, g = _, nt(), t.charCodeAt(_) === 36 ? (w = b, _++) : (w = r, k === 0 && M(W)), w !== r) {
      if (y = _, O = [], L = t.charAt(_), Q.test(L) ? _++ : (L = r, k === 0 && M(ut)), L !== r)
        for (; L !== r; )
          O.push(L), L = t.charAt(_), Q.test(L) ? _++ : (L = r, k === 0 && M(ut));
      else
        O = r;
      O !== r ? y = t.substring(y, _) : y = O, y !== r ? g = Et(y) : (_ = g, g = r);
    } else
      _ = g, g = r;
    return k--, g === r && k === 0 && M(N), g;
  }
  function Os() {
    var g;
    return g = mo(), g === r && (g = bo()), g;
  }
  function mo() {
    var g, w, y, O, L;
    if (k++, g = _, t.charCodeAt(_) === 123 ? (w = E, _++) : (w = r, k === 0 && M(ye)), w !== r) {
      for (y = _, O = [], L = t.charAt(_), at.test(L) ? _++ : (L = r, k === 0 && M(pe)); L !== r; )
        O.push(L), L = t.charAt(_), at.test(L) ? _++ : (L = r, k === 0 && M(pe));
      y = t.substring(y, _), t.charCodeAt(_) === 125 ? (O = m, _++) : (O = r, k === 0 && M(xe)), O !== r ? g = Ot(y) : (_ = g, g = r);
    } else
      _ = g, g = r;
    return k--, g === r && (w = r, k === 0 && M(oe)), g;
  }
  function bo() {
    var g, w, y, O, L;
    if (k++, g = _, t.charCodeAt(_) === 59 ? (w = A, _++) : (w = r, k === 0 && M(rt)), w !== r) {
      for (y = _, O = [], L = t.charAt(_), ot.test(L) ? _++ : (L = r, k === 0 && M(se)); L !== r; )
        O.push(L), L = t.charAt(_), ot.test(L) ? _++ : (L = r, k === 0 && M(se));
      y = t.substring(y, _), g = _r(y);
    } else
      _ = g, g = r;
    return k--, g === r && (w = r, k === 0 && M(dt)), g;
  }
  function Di() {
    var g, w, y, O;
    return k++, g = _, nt(), t.charCodeAt(_) === 40 ? (w = C, _++) : (w = r, k === 0 && M($e)), w !== r ? (y = Fi(), y !== r ? (nt(), t.charCodeAt(_) === 41 ? (O = K, _++) : (O = r, k === 0 && M(re)), O !== r ? g = Tn(y) : (_ = g, g = r)) : (_ = g, g = r)) : (_ = g, g = r), k--, g === r && k === 0 && M(ie), g;
  }
  function wo() {
    var g, w, y;
    return k++, g = _, t.substr(_, 3) === Y ? (w = Y, _ += 3) : (w = r, k === 0 && M(ze)), w === r && (t.substr(_, 3) === te ? (w = te, _ += 3) : (w = r, k === 0 && M(Me)), w === r && (t.substr(_, 7) === Se ? (w = Se, _ += 7) : (w = r, k === 0 && M(vt)), w === r && (t.charCodeAt(_) === 42 ? (w = ne, _++) : (w = r, k === 0 && M(zt))))), w !== r ? (nt(), y = Os(), y === r && (y = null), g = In(w, y)) : (_ = g, g = r), k--, g === r && (w = r, k === 0 && M(ce)), g;
  }
  function nt() {
    var g, w;
    for (k++, g = [], w = t.charAt(_), Ut.test(w) ? _++ : (w = r, k === 0 && M(Rt)); w !== r; )
      g.push(w), w = t.charAt(_), Ut.test(w) ? _++ : (w = r, k === 0 && M(Rt));
    return k--, w = r, k === 0 && M(Ht), g;
  }
  if (me = i(), e.peg$library)
    return (
      /** @type {any} */
      {
        peg$result: me,
        peg$currPos: _,
        peg$FAILED: r,
        peg$maxFailExpected: Vt,
        peg$maxFailPos: ke
      }
    );
  if (me !== r && _ === t.length)
    return me;
  throw me !== r && _ < t.length && M(an()), Qt(
    Vt,
    ke < t.length ? t.charAt(ke) : null,
    ke < t.length ? Jn(ke, ke + 1) : Jn(ke, ke)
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
const _s = 0xffffffffffffffffn;
function Ks(t, e) {
  return (t << e | t >> 64n - e) & 0xffffffffffffffffn;
}
function ta(t, e) {
  return t * e & _s;
}
function au(t) {
  return function() {
    let e = BigInt(t & _s), r = BigInt(t >> 64n & _s);
    const n = ta(Ks(ta(e, 5n), 7n), 9n);
    return r ^= e, e = (Ks(e, 24n) ^ r ^ r << 16n) & _s, r = Ks(r, 37n), t = r << 64n | e, n;
  };
}
const qs = au(0xa187eb39cdcaed8f31c4b365b102e01en), ou = Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => Array.from({ length: 128 }, () => qs()))), lu = Array.from({ length: 8 }, () => qs()), uu = Array.from({ length: 16 }, () => qs()), Bs = qs(), Ve = "w", pt = "b", Te = "p", pi = "n", ms = "b", Rn = "r", xr = "q", Re = "k", Us = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
class as {
  constructor(e, r) {
    U(this, "color");
    U(this, "from");
    U(this, "to");
    U(this, "piece");
    U(this, "captured");
    U(this, "promotion");
    /**
     * @deprecated This field is deprecated and will be removed in version 2.0.0.
     * Please use move descriptor functions instead: `isCapture`, `isPromotion`,
     * `isEnPassant`, `isKingsideCastle`, `isQueensideCastle`, `isCastle`, and
     * `isBigPawn`
     */
    U(this, "flags");
    U(this, "san");
    U(this, "lan");
    U(this, "before");
    U(this, "after");
    const { color: n, piece: s, from: i, to: l, flags: u, captured: a, promotion: c } = r, h = je(i), d = je(l);
    this.color = n, this.piece = s, this.from = h, this.to = d, this.san = e._moveToSan(r, e._moves({ legal: !0 })), this.lan = h + d, this.before = e.fen(), e._makeMove(r), this.after = e.fen(), e._undoMove(), this.flags = "";
    for (const f in B)
      B[f] & u && (this.flags += Dr[f]);
    a && (this.captured = a), c && (this.promotion = c, this.lan += c);
  }
  isCapture() {
    return this.flags.indexOf(Dr.CAPTURE) > -1;
  }
  isPromotion() {
    return this.flags.indexOf(Dr.PROMOTION) > -1;
  }
  isEnPassant() {
    return this.flags.indexOf(Dr.EP_CAPTURE) > -1;
  }
  isKingsideCastle() {
    return this.flags.indexOf(Dr.KSIDE_CASTLE) > -1;
  }
  isQueensideCastle() {
    return this.flags.indexOf(Dr.QSIDE_CASTLE) > -1;
  }
  isBigPawn() {
    return this.flags.indexOf(Dr.BIG_PAWN) > -1;
  }
}
const Ke = -1, Dr = {
  NORMAL: "n",
  CAPTURE: "c",
  BIG_PAWN: "b",
  EP_CAPTURE: "e",
  PROMOTION: "p",
  KSIDE_CASTLE: "k",
  QSIDE_CASTLE: "q",
  NULL_MOVE: "-"
}, B = {
  NORMAL: 1,
  CAPTURE: 2,
  BIG_PAWN: 4,
  EP_CAPTURE: 8,
  PROMOTION: 16,
  KSIDE_CASTLE: 32,
  QSIDE_CASTLE: 64,
  NULL_MOVE: 128
}, gi = {
  Event: "?",
  Site: "?",
  Date: "????.??.??",
  Round: "?",
  White: "?",
  Black: "?",
  Result: "*"
}, cu = {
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
}, fu = {
  ...gi,
  ...cu
}, $ = {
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
}, zs = {
  b: [16, 32, 17, 15],
  w: [-16, -32, -17, -15]
}, ra = {
  n: [-18, -33, -31, -14, 18, 33, 31, 14],
  b: [-17, -15, 17, 15],
  r: [-16, 1, 16, -1],
  q: [-17, -16, -15, 1, 17, 16, 15, -1],
  k: [-17, -16, -15, 1, 17, 16, 15, -1]
}, hu = [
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
], du = [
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
], vu = { p: 1, n: 2, b: 4, r: 8, q: 16, k: 32 }, pu = "pnbrqkPNBRQK", na = [pi, ms, Rn, xr], gu = 7, _u = 6, mu = 1, bu = 0, os = {
  [Re]: B.KSIDE_CASTLE,
  [xr]: B.QSIDE_CASTLE
}, wr = {
  w: [
    { square: $.a1, flag: B.QSIDE_CASTLE },
    { square: $.h1, flag: B.KSIDE_CASTLE }
  ],
  b: [
    { square: $.a8, flag: B.QSIDE_CASTLE },
    { square: $.h8, flag: B.KSIDE_CASTLE }
  ]
}, wu = { b: mu, w: _u }, Hs = "--";
function Jr(t) {
  return t >> 4;
}
function Kn(t) {
  return t & 15;
}
function lo(t) {
  return "0123456789".indexOf(t) !== -1;
}
function je(t) {
  const e = Kn(t), r = Jr(t);
  return "abcdefgh".substring(e, e + 1) + "87654321".substring(r, r + 1);
}
function Pn(t) {
  return t === Ve ? pt : Ve;
}
function yu(t) {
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
    let u = 0, a = !1;
    for (let c = 0; c < s[l].length; c++)
      if (lo(s[l][c])) {
        if (a)
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (consecutive number)"
          };
        u += parseInt(s[l][c], 10), a = !0;
      } else {
        if (!/^[prnbqkPRNBQK]$/.test(s[l][c]))
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (invalid piece)"
          };
        u += 1, a = !1;
      }
    if (u !== 8)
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
  for (const { color: l, regex: u } of i) {
    if (!u.test(e[0]))
      return { ok: !1, error: "Invalid FEN: missing ".concat(l, " king") };
    if ((e[0].match(u) || []).length > 1)
      return { ok: !1, error: "Invalid FEN: too many ".concat(l, " kings") };
  }
  return Array.from(s[0] + s[7]).some((l) => l.toUpperCase() === "P") ? {
    ok: !1,
    error: "Invalid FEN: some pawns are on the edge rows"
  } : { ok: !0 };
}
function xu(t, e) {
  const r = t.from, n = t.to, s = t.piece;
  let i = 0, l = 0, u = 0;
  for (let a = 0, c = e.length; a < c; a++) {
    const h = e[a].from, d = e[a].to, f = e[a].piece;
    s === f && r !== h && n === d && (i++, Jr(r) === Jr(h) && l++, Kn(r) === Kn(h) && u++);
  }
  return i > 0 ? l > 0 && u > 0 ? je(r) : u > 0 ? je(r).charAt(1) : je(r).charAt(0) : "";
}
function yr(t, e, r, n, s, i = void 0, l = B.NORMAL) {
  const u = Jr(n);
  if (s === Te && (u === gu || u === bu))
    for (let a = 0; a < na.length; a++) {
      const c = na[a];
      t.push({
        color: e,
        from: r,
        to: n,
        piece: s,
        captured: i,
        promotion: c,
        flags: l | B.PROMOTION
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
function sa(t) {
  let e = t.charAt(0);
  return e >= "a" && e <= "h" ? t.match(/[a-h]\d.*[a-h]\d/) ? void 0 : Te : (e = e.toLowerCase(), e === "o" ? Re : e);
}
function Gs(t) {
  return t.replace(/=/, "").replace(/[+#]?[?!]*$/, "");
}
class un {
  constructor(e = Us, { skipValidation: r = !1 } = {}) {
    U(this, "_board", new Array(128));
    U(this, "_turn", Ve);
    U(this, "_header", {});
    U(this, "_kings", { w: Ke, b: Ke });
    U(this, "_epSquare", -1);
    U(this, "_halfMoves", 0);
    U(this, "_moveNumber", 0);
    U(this, "_history", []);
    U(this, "_comments", {});
    U(this, "_castling", { w: 0, b: 0 });
    U(this, "_hash", 0n);
    // tracks number of times a position has been seen for repetition checking
    U(this, "_positionCount", /* @__PURE__ */ new Map());
    this.load(e, { skipValidation: r });
  }
  clear({ preserveHeaders: e = !1 } = {}) {
    this._board = new Array(128), this._kings = { w: Ke, b: Ke }, this._turn = Ve, this._castling = { w: 0, b: 0 }, this._epSquare = Ke, this._halfMoves = 0, this._moveNumber = 1, this._history = [], this._comments = {}, this._header = e ? this._header : { ...fu }, this._hash = this._computeHash(), this._positionCount = /* @__PURE__ */ new Map(), this._header.SetUp = null, this._header.FEN = null;
  }
  load(e, { skipValidation: r = !1, preserveHeaders: n = !1 } = {}) {
    let s = e.split(/\s+/);
    if (s.length >= 2 && s.length < 6) {
      const u = ["-", "-", "0", "1"];
      e = s.concat(u.slice(-(6 - s.length))).join(" ");
    }
    if (s = e.split(/\s+/), !r) {
      const { ok: u, error: a } = yu(e);
      if (!u)
        throw new Error(a);
    }
    const i = s[0];
    let l = 0;
    this.clear({ preserveHeaders: n });
    for (let u = 0; u < i.length; u++) {
      const a = i.charAt(u);
      if (a === "/")
        l += 8;
      else if (lo(a))
        l += parseInt(a, 10);
      else {
        const c = a < "a" ? Ve : pt;
        this._put({ type: a.toLowerCase(), color: c }, je(l)), l++;
      }
    }
    this._turn = s[1], s[2].indexOf("K") > -1 && (this._castling.w |= B.KSIDE_CASTLE), s[2].indexOf("Q") > -1 && (this._castling.w |= B.QSIDE_CASTLE), s[2].indexOf("k") > -1 && (this._castling.b |= B.KSIDE_CASTLE), s[2].indexOf("q") > -1 && (this._castling.b |= B.QSIDE_CASTLE), this._epSquare = s[3] === "-" ? Ke : $[s[3]], this._halfMoves = parseInt(s[4], 10), this._moveNumber = parseInt(s[5], 10), this._hash = this._computeHash(), this._updateSetup(e), this._incPositionCount();
  }
  fen({ forceEnpassantSquare: e = !1 } = {}) {
    let r = 0, n = "";
    for (let l = $.a8; l <= $.h1; l++) {
      if (this._board[l]) {
        r > 0 && (n += r, r = 0);
        const { color: u, type: a } = this._board[l];
        n += u === Ve ? a.toUpperCase() : a.toLowerCase();
      } else
        r++;
      l + 1 & 136 && (r > 0 && (n += r), l !== $.h1 && (n += "/"), r = 0, l += 8);
    }
    let s = "";
    this._castling[Ve] & B.KSIDE_CASTLE && (s += "K"), this._castling[Ve] & B.QSIDE_CASTLE && (s += "Q"), this._castling[pt] & B.KSIDE_CASTLE && (s += "k"), this._castling[pt] & B.QSIDE_CASTLE && (s += "q"), s = s || "-";
    let i = "-";
    if (this._epSquare !== Ke)
      if (e)
        i = je(this._epSquare);
      else {
        const l = this._epSquare + (this._turn === Ve ? 16 : -16), u = [l + 1, l - 1];
        for (const a of u) {
          if (a & 136)
            continue;
          const c = this._turn;
          if (this._board[a]?.color === c && this._board[a]?.type === Te) {
            this._makeMove({
              color: c,
              from: a,
              to: this._epSquare,
              piece: Te,
              captured: Te,
              flags: B.EP_CAPTURE
            });
            const h = !this._isKingAttacked(c);
            if (this._undoMove(), h) {
              i = je(this._epSquare);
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
    return ou[s][i][e];
  }
  _epKey() {
    return this._epSquare === Ke ? 0n : lu[this._epSquare & 7];
  }
  _castlingKey() {
    const e = this._castling.w >> 5 | this._castling.b >> 3;
    return uu[e];
  }
  _computeHash() {
    let e = 0n;
    for (let r = $.a8; r <= $.h1; r++) {
      if (r & 136) {
        r += 7;
        continue;
      }
      this._board[r] && (e ^= this._pieceKey(r));
    }
    return e ^= this._epKey(), e ^= this._castlingKey(), this._turn === "b" && (e ^= Bs), e;
  }
  /*
   * Called when the initial board setup is changed with put() or remove().
   * modifies the SetUp and FEN properties of the header object. If the FEN
   * is equal to the default position, the SetUp and FEN are deleted the setup
   * is only updated if history.length is zero, ie moves haven't been made.
   */
  _updateSetup(e) {
    this._history.length > 0 || (e !== Us ? (this._header.SetUp = "1", this._header.FEN = e) : (this._header.SetUp = null, this._header.FEN = null));
  }
  reset() {
    this.load(Us);
  }
  get(e) {
    return this._board[$[e]];
  }
  findPiece(e) {
    const r = [];
    for (let n = $.a8; n <= $.h1; n++) {
      if (n & 136) {
        n += 7;
        continue;
      }
      !this._board[n] || this._board[n]?.color !== e.color || this._board[n].color === e.color && this._board[n].type === e.type && r.push(je(n));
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
    if (pu.indexOf(e.toLowerCase()) === -1 || !(n in $))
      return !1;
    const s = $[n];
    if (e == Re && !(this._kings[r] == Ke || this._kings[r] == s))
      return !1;
    const i = this._board[s];
    return i && i.type === Re && (this._kings[i.color] = Ke), this._set(s, { type: e, color: r }), e === Re && (this._kings[r] = s), !0;
  }
  _clear(e) {
    this._hash ^= this._pieceKey(e), delete this._board[e];
  }
  remove(e) {
    const r = this.get(e);
    return this._clear($[e]), r && r.type === Re && (this._kings[r.color] = Ke), this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), r;
  }
  _updateCastlingRights() {
    this._hash ^= this._castlingKey();
    const e = this._board[$.e1]?.type === Re && this._board[$.e1]?.color === Ve, r = this._board[$.e8]?.type === Re && this._board[$.e8]?.color === pt;
    (!e || this._board[$.a1]?.type !== Rn || this._board[$.a1]?.color !== Ve) && (this._castling.w &= -65), (!e || this._board[$.h1]?.type !== Rn || this._board[$.h1]?.color !== Ve) && (this._castling.w &= -33), (!r || this._board[$.a8]?.type !== Rn || this._board[$.a8]?.color !== pt) && (this._castling.b &= -65), (!r || this._board[$.h8]?.type !== Rn || this._board[$.h8]?.color !== pt) && (this._castling.b &= -33), this._hash ^= this._castlingKey();
  }
  _updateEnPassantSquare() {
    if (this._epSquare === Ke)
      return;
    const e = this._epSquare + (this._turn === Ve ? -16 : 16), r = this._epSquare + (this._turn === Ve ? 16 : -16), n = [r + 1, r - 1];
    if (this._board[e] !== null || this._board[this._epSquare] !== null || this._board[r]?.color !== Pn(this._turn) || this._board[r]?.type !== Te) {
      this._hash ^= this._epKey(), this._epSquare = Ke;
      return;
    }
    const s = (i) => !(i & 136) && this._board[i]?.color === this._turn && this._board[i]?.type === Te;
    n.some(s) || (this._hash ^= this._epKey(), this._epSquare = Ke);
  }
  _attacked(e, r, n) {
    const s = [];
    for (let i = $.a8; i <= $.h1; i++) {
      if (i & 136) {
        i += 7;
        continue;
      }
      if (this._board[i] === void 0 || this._board[i].color !== e)
        continue;
      const l = this._board[i], u = i - r;
      if (u === 0)
        continue;
      const a = u + 119;
      if (hu[a] & vu[l.type]) {
        if (l.type === Te) {
          if (u > 0 && l.color === Ve || u <= 0 && l.color === pt)
            if (n)
              s.push(je(i));
            else
              return !0;
          continue;
        }
        if (l.type === "n" || l.type === "k")
          if (n) {
            s.push(je(i));
            continue;
          } else
            return !0;
        const c = du[a];
        let h = i + c, d = !1;
        for (; h !== r; ) {
          if (this._board[h] != null) {
            d = !0;
            break;
          }
          h += c;
        }
        if (!d)
          if (n) {
            s.push(je(i));
            continue;
          } else
            return !0;
      }
    }
    return n ? s : !1;
  }
  attackers(e, r) {
    return r ? this._attacked(r, $[e], !0) : this._attacked(this._turn, $[e], !0);
  }
  _isKingAttacked(e) {
    const r = this._kings[e];
    return r === -1 ? !1 : this._attacked(Pn(e), r);
  }
  hash() {
    return this._hash.toString(16);
  }
  isAttacked(e, r) {
    return this._attacked(r, $[e]);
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
    for (let i = $.a8; i <= $.h1; i++) {
      if (s = (s + 1) % 2, i & 136) {
        i += 7;
        continue;
      }
      const l = this._board[i];
      l && (e[l.type] = l.type in e ? e[l.type] + 1 : 1, l.type === ms && r.push(s), n++);
    }
    if (n === 2)
      return !0;
    if (
      // k vs. kn .... or .... k vs. kb
      n === 3 && (e[ms] === 1 || e[pi] === 1)
    )
      return !0;
    if (n === e[ms] + 2) {
      let i = 0;
      const l = r.length;
      for (let u = 0; u < l; u++)
        i += r[u];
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
    return e ? s.map((i) => new as(this, i)) : s.map((i) => this._moveToSan(i, s));
  }
  _moves({ legal: e = !0, piece: r = void 0, square: n = void 0 } = {}) {
    const s = n ? n.toLowerCase() : void 0, i = r?.toLowerCase(), l = [], u = this._turn, a = Pn(u);
    let c = $.a8, h = $.h1, d = !1;
    if (s)
      if (s in $)
        c = h = $[s], d = !0;
      else
        return [];
    for (let v = c; v <= h; v++) {
      if (v & 136) {
        v += 7;
        continue;
      }
      if (!this._board[v] || this._board[v].color === a)
        continue;
      const { type: b } = this._board[v];
      let E;
      if (b === Te) {
        if (i && i !== b)
          continue;
        E = v + zs[u][0], this._board[E] || (yr(l, u, v, E, Te), E = v + zs[u][1], wu[u] === Jr(v) && !this._board[E] && yr(l, u, v, E, Te, void 0, B.BIG_PAWN));
        for (let m = 2; m < 4; m++)
          E = v + zs[u][m], !(E & 136) && (this._board[E]?.color === a ? yr(l, u, v, E, Te, this._board[E].type, B.CAPTURE) : E === this._epSquare && yr(l, u, v, E, Te, Te, B.EP_CAPTURE));
      } else {
        if (i && i !== b)
          continue;
        for (let m = 0, A = ra[b].length; m < A; m++) {
          const C = ra[b][m];
          for (E = v; E += C, !(E & 136); ) {
            if (!this._board[E])
              yr(l, u, v, E, b);
            else {
              if (this._board[E].color === u)
                break;
              yr(l, u, v, E, b, this._board[E].type, B.CAPTURE);
              break;
            }
            if (b === pi || b === Re)
              break;
          }
        }
      }
    }
    if ((i === void 0 || i === Re) && (!d || h === this._kings[u])) {
      if (this._castling[u] & B.KSIDE_CASTLE) {
        const v = this._kings[u], b = v + 2;
        !this._board[v + 1] && !this._board[b] && !this._attacked(a, this._kings[u]) && !this._attacked(a, v + 1) && !this._attacked(a, b) && yr(l, u, this._kings[u], b, Re, void 0, B.KSIDE_CASTLE);
      }
      if (this._castling[u] & B.QSIDE_CASTLE) {
        const v = this._kings[u], b = v - 2;
        !this._board[v - 1] && !this._board[v - 2] && !this._board[v - 3] && !this._attacked(a, this._kings[u]) && !this._attacked(a, v - 1) && !this._attacked(a, b) && yr(l, u, this._kings[u], b, Re, void 0, B.QSIDE_CASTLE);
      }
    }
    if (!e || this._kings[u] === -1)
      return l;
    const f = [];
    for (let v = 0, b = l.length; v < b; v++)
      this._makeMove(l[v]), this._isKingAttacked(u) || f.push(l[v]), this._undoMove();
    return f;
  }
  move(e, { strict: r = !1 } = {}) {
    let n = null;
    if (typeof e == "string")
      n = this._moveFromSan(e, r);
    else if (e === null)
      n = this._moveFromSan(Hs, r);
    else if (typeof e == "object") {
      const i = this._moves();
      for (let l = 0, u = i.length; l < u; l++)
        if (e.from === je(i[l].from) && e.to === je(i[l].to) && (!("promotion" in i[l]) || e.promotion === i[l].promotion)) {
          n = i[l];
          break;
        }
    }
    if (!n)
      throw typeof e == "string" ? new Error("Invalid move: ".concat(e)) : new Error("Invalid move: ".concat(JSON.stringify(e)));
    if (this.isCheck() && n.flags & B.NULL_MOVE)
      throw new Error("Null move not allowed when in check");
    const s = new as(this, n);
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
    const r = this._turn, n = Pn(r);
    if (this._push(e), e.flags & B.NULL_MOVE) {
      r === pt && this._moveNumber++, this._halfMoves++, this._turn = n, this._epSquare = Ke;
      return;
    }
    if (this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), e.captured && (this._hash ^= this._pieceKey(e.to)), this._movePiece(e.from, e.to), e.flags & B.EP_CAPTURE && (this._turn === pt ? this._clear(e.to - 16) : this._clear(e.to + 16)), e.promotion && (this._clear(e.to), this._set(e.to, { type: e.promotion, color: r })), this._board[e.to].type === Re) {
      if (this._kings[r] = e.to, e.flags & B.KSIDE_CASTLE) {
        const s = e.to - 1, i = e.to + 1;
        this._movePiece(i, s);
      } else if (e.flags & B.QSIDE_CASTLE) {
        const s = e.to + 1, i = e.to - 2;
        this._movePiece(i, s);
      }
      this._castling[r] = 0;
    }
    if (this._castling[r]) {
      for (let s = 0, i = wr[r].length; s < i; s++)
        if (e.from === wr[r][s].square && this._castling[r] & wr[r][s].flag) {
          this._castling[r] ^= wr[r][s].flag;
          break;
        }
    }
    if (this._castling[n]) {
      for (let s = 0, i = wr[n].length; s < i; s++)
        if (e.to === wr[n][s].square && this._castling[n] & wr[n][s].flag) {
          this._castling[n] ^= wr[n][s].flag;
          break;
        }
    }
    if (this._hash ^= this._castlingKey(), e.flags & B.BIG_PAWN) {
      let s;
      r === pt ? s = e.to - 16 : s = e.to + 16, !(e.to - 1 & 136) && this._board[e.to - 1]?.type === Te && this._board[e.to - 1]?.color === n || !(e.to + 1 & 136) && this._board[e.to + 1]?.type === Te && this._board[e.to + 1]?.color === n ? (this._epSquare = s, this._hash ^= this._epKey()) : this._epSquare = Ke;
    } else
      this._epSquare = Ke;
    e.piece === Te ? this._halfMoves = 0 : e.flags & (B.CAPTURE | B.EP_CAPTURE) ? this._halfMoves = 0 : this._halfMoves++, r === pt && this._moveNumber++, this._turn = n, this._hash ^= Bs;
  }
  undo() {
    const e = this._hash, r = this._undoMove();
    if (r) {
      const n = new as(this, r);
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
    this._kings = e.kings, this._turn = e.turn, this._castling = e.castling, this._epSquare = e.epSquare, this._halfMoves = e.halfMoves, this._moveNumber = e.moveNumber, this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), this._hash ^= Bs;
    const n = this._turn, s = Pn(n);
    if (r.flags & B.NULL_MOVE)
      return r;
    if (this._movePiece(r.to, r.from), r.piece && (this._clear(r.from), this._set(r.from, { type: r.piece, color: n })), r.captured)
      if (r.flags & B.EP_CAPTURE) {
        let i;
        n === pt ? i = r.to - 16 : i = r.to + 16, this._set(i, { type: Te, color: s });
      } else
        this._set(r.to, { type: r.captured, color: s });
    if (r.flags & (B.KSIDE_CASTLE | B.QSIDE_CASTLE)) {
      let i, l;
      r.flags & B.KSIDE_CASTLE ? (i = r.to + 1, l = r.to - 1) : (i = r.to - 2, l = r.to + 1), this._movePiece(l, i);
    }
    return r;
  }
  pgn({ newline: e = "\n", maxWidth: r = 0 } = {}) {
    const n = [];
    let s = !1;
    for (const f in this._header)
      this._header[f] && n.push("[".concat(f, ' "').concat(this._header[f], '"]') + e), s = !0;
    s && this._history.length && n.push(e);
    const i = (f) => {
      const v = this._comments[this.fen()];
      if (typeof v < "u") {
        const b = f.length > 0 ? " " : "";
        f = "".concat(f).concat(b, "{").concat(v, "}");
      }
      return f;
    }, l = [];
    for (; this._history.length > 0; )
      l.push(this._undoMove());
    const u = [];
    let a = "";
    for (l.length === 0 && u.push(i("")); l.length > 0; ) {
      a = i(a);
      const f = l.pop();
      if (!f)
        break;
      if (!this._history.length && f.color === "b") {
        const v = "".concat(this._moveNumber, ". ...");
        a = a ? "".concat(a, " ").concat(v) : v;
      } else f.color === "w" && (a.length && u.push(a), a = this._moveNumber + ".");
      a = a + " " + this._moveToSan(f, this._moves({ legal: !0 })), this._makeMove(f);
    }
    if (a.length && u.push(i(a)), u.push(this._header.Result || "*"), r === 0)
      return n.join("") + u.join(" ");
    const c = function() {
      return n.length > 0 && n[n.length - 1] === " " ? (n.pop(), !0) : !1;
    }, h = function(f, v) {
      for (const b of v.split(" "))
        if (b) {
          if (f + b.length > r) {
            for (; c(); )
              f--;
            n.push(e), f = 0;
          }
          n.push(b), f += b.length, n.push(" "), f++;
        }
      return c() && f--, f;
    };
    let d = 0;
    for (let f = 0; f < u.length; f++) {
      if (d + u[f].length > r && u[f].includes("{")) {
        d = h(d, u[f]);
        continue;
      }
      d + u[f].length > r && f !== 0 ? (n[n.length - 1] === " " && n.pop(), n.push(e), d = 0) : f !== 0 && (n.push(" "), d++), n.push(u[f]), d += u[f].length;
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
    return this._header[e] = r ?? gi[e] ?? null, this.getHeaders();
  }
  removeHeader(e) {
    return e in this._header ? (this._header[e] = gi[e] || null, !0) : !1;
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
    const s = iu(e);
    this.reset();
    const i = s.headers;
    let l = "";
    for (const c in i)
      c.toLowerCase() === "fen" && (l = i[c]), this.header(c, i[c]);
    if (!r)
      l && this.load(l, { preserveHeaders: !0 });
    else if (i.SetUp === "1") {
      if (!("FEN" in i))
        throw new Error("Invalid PGN: FEN tag must be supplied with SetUp tag");
      this.load(i.FEN, { preserveHeaders: !0 });
    }
    let u = s.root;
    for (; u; ) {
      if (u.move) {
        const c = this._moveFromSan(u.move, r);
        if (c == null)
          throw new Error("Invalid move in PGN: ".concat(u.move));
        this._makeMove(c), this._incPositionCount();
      }
      u.comment !== void 0 && (this._comments[this.fen()] = u.comment), u = u.variations[0];
    }
    const a = s.result;
    a && Object.keys(this._header).length && this._header.Result !== a && this.setHeader("Result", a);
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
    if (e.flags & B.KSIDE_CASTLE)
      n = "O-O";
    else if (e.flags & B.QSIDE_CASTLE)
      n = "O-O-O";
    else {
      if (e.flags & B.NULL_MOVE)
        return Hs;
      if (e.piece !== Te) {
        const s = xu(e, r);
        n += e.piece.toUpperCase() + s;
      }
      e.flags & (B.CAPTURE | B.EP_CAPTURE) && (e.piece === Te && (n += je(e.from)[0]), n += "x"), n += je(e.to), e.promotion && (n += "=" + e.promotion.toUpperCase());
    }
    return this._makeMove(e), this.isCheck() && (this.isCheckmate() ? n += "#" : n += "+"), this._undoMove(), n;
  }
  // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
  _moveFromSan(e, r = !1) {
    let n = Gs(e);
    if (r || (n === "0-0" ? n = "O-O" : n === "0-0-0" && (n = "O-O-O")), n == Hs)
      return {
        color: this._turn,
        from: 0,
        to: 0,
        piece: "k",
        flags: B.NULL_MOVE
      };
    let s = sa(n), i = this._moves({ legal: !0, piece: s });
    for (let f = 0, v = i.length; f < v; f++)
      if (n === Gs(this._moveToSan(i[f], i)))
        return i[f];
    if (r)
      return null;
    let l, u, a, c, h, d = !1;
    if (u = n.match(/([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/), u ? (l = u[1], a = u[2], c = u[3], h = u[4], a.length == 1 && (d = !0)) : (u = n.match(/([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/), u && (l = u[1], a = u[2], c = u[3], h = u[4], a.length == 1 && (d = !0))), s = sa(n), i = this._moves({
      legal: !0,
      piece: l || s
    }), !c)
      return null;
    for (let f = 0, v = i.length; f < v; f++)
      if (a) {
        if ((!l || l.toLowerCase() == i[f].piece) && $[a] == i[f].from && $[c] == i[f].to && (!h || h.toLowerCase() == i[f].promotion))
          return i[f];
        if (d) {
          const b = je(i[f].from);
          if ((!l || l.toLowerCase() == i[f].piece) && $[c] == i[f].to && (a == b[0] || a == b[1]) && (!h || h.toLowerCase() == i[f].promotion))
            return i[f];
        }
      } else if (n === Gs(this._moveToSan(i[f], i)).replace("x", ""))
        return i[f];
    return null;
  }
  ascii() {
    let e = "   +------------------------+\n";
    for (let r = $.a8; r <= $.h1; r++) {
      if (Kn(r) === 0 && (e += " " + "87654321"[Jr(r)] + " |"), this._board[r]) {
        const n = this._board[r].type, i = this._board[r].color === Ve ? n.toUpperCase() : n.toLowerCase();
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
    for (let n = $.a8; n <= $.h1; n++)
      this._board[n] == null ? r.push(null) : r.push({
        square: je(n),
        type: this._board[n].type,
        color: this._board[n].color
      }), n + 1 & 136 && (e.push(r), r = [], n += 8);
    return e;
  }
  squareColor(e) {
    if (e in $) {
      const r = $[e];
      return (Jr(r) + Kn(r)) % 2 === 0 ? "light" : "dark";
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
      e ? n.push(new as(this, s)) : n.push(this._moveToSan(s, this._moves())), this._makeMove(s);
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
    for (const s of [Re, xr])
      r[s] !== void 0 && (r[s] ? this._castling[e] |= os[s] : this._castling[e] &= ~os[s]);
    this._updateCastlingRights();
    const n = this.getCastlingRights(e);
    return (r[Re] === void 0 || r[Re] === n[Re]) && (r[xr] === void 0 || r[xr] === n[xr]);
  }
  getCastlingRights(e) {
    return {
      [Re]: (this._castling[e] & os[Re]) !== 0,
      [xr]: (this._castling[e] & os[xr]) !== 0
    };
  }
  moveNumber() {
    return this._moveNumber;
  }
}
var ku = /* @__PURE__ */ Bt('<path class="white-advantage svelte-8aaq7v"></path><path class="black-advantage svelte-8aaq7v"></path><path class="trace svelte-8aaq7v"></path>', 1), Eu = /* @__PURE__ */ Bt("<ellipse><title> </title></ellipse>"), Su = /* @__PURE__ */ Bt('<ellipse class="head svelte-8aaq7v"></ellipse>'), Au = /* @__PURE__ */ Bt('<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" class="svelte-8aaq7v"><defs><clipPath><rect width="1000" height="50"></rect></clipPath><clipPath><rect y="50" width="1000" height="50"></rect></clipPath></defs><line x1="0" x2="1000" y1="50" y2="50" class="zero svelte-8aaq7v"></line><!><!><line class="cursor svelte-8aaq7v" y1="0" y2="100"></line><!></svg>'), Cu = /* @__PURE__ */ he('<span class="no-evals svelte-8aaq7v">No game evaluations</span>'), Mu = /* @__PURE__ */ he('<div><label for="seek" class="svelte-8aaq7v"><span>Evaluation</span><span class="score-label svelte-8aaq7v" aria-label="Game evaluation"><span>Game</span><strong data-eval="" class="svelte-8aaq7v"> </strong></span></label> <div><!> <input id="seek" type="range" min="0" class="svelte-8aaq7v"/></div> <output class="svelte-8aaq7v"> </output></div>');
const Tu = {
  hash: "svelte-8aaq7v",
  code: ".timeline.svelte-8aaq7v{display:flex;align-items:center;gap:12px;height:100%;min-height:20px;border-top:1px solid var(--border);color:var(--text-muted);font:10px ui-monospace,monospace;}label.svelte-8aaq7v,output.svelte-8aaq7v{white-space:nowrap}label.svelte-8aaq7v{display:grid;gap:2px;min-width:78px}.score-label.svelte-8aaq7v{display:flex;gap:8px;align-items:baseline}.score-label.svelte-8aaq7v strong:where(.svelte-8aaq7v){color:var(--text-primary);font-size:12px;font-variant-numeric:tabular-nums}.track.svelte-8aaq7v{flex:1;min-width:0;height:100%;position:relative}input.svelte-8aaq7v{width:100%;height:100%;margin:0;accent-color:var(--signal,var(--accent));cursor:ew-resize;touch-action:none}.graph.svelte-8aaq7v{color:var(--accent);background:linear-gradient(180deg,var(--surface-2),transparent);overflow:hidden}svg.svelte-8aaq7v{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.track.svelte-8aaq7v input:where(.svelte-8aaq7v){position:absolute;inset:0;opacity:0}.track.svelte-8aaq7v:focus-within{outline:2px solid var(--accent);outline-offset:-2px}.empty.svelte-8aaq7v{display:flex;align-items:center;justify-content:center}.no-evals.svelte-8aaq7v{font-size:10px;text-align:center}.white-advantage.svelte-8aaq7v{fill:var(--accent);opacity:.28}.black-advantage.svelte-8aaq7v{fill:var(--text-primary);opacity:.48}.zero.svelte-8aaq7v{stroke:var(--border);stroke-dasharray:3 5;vector-effect:non-scaling-stroke}.trace.svelte-8aaq7v{stroke:currentColor;stroke-width:2;fill:none;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}.point.svelte-8aaq7v{fill:currentColor;opacity:0}.point.swing.svelte-8aaq7v,.point.isolated.svelte-8aaq7v{opacity:1}.swing.svelte-8aaq7v{fill:var(--signal,var(--accent));stroke:var(--surface-1);stroke-width:1;vector-effect:non-scaling-stroke}.cursor.svelte-8aaq7v{stroke:var(--text-primary);stroke-width:1;vector-effect:non-scaling-stroke}.head.svelte-8aaq7v{fill:var(--surface-1);stroke:currentColor;stroke-width:2;vector-effect:non-scaling-stroke}\n  @media(max-height:400px){label.svelte-8aaq7v{display:flex;align-items:baseline;gap:4px;font-size:8px}.score-label.svelte-8aaq7v{gap:4px}.score-label.svelte-8aaq7v strong:where(.svelte-8aaq7v){font-size:10px}.timeline.svelte-8aaq7v{gap:6px}}"
};
function Iu(t, e) {
  const r = jl();
  An(e, !0), Mn(t, Tu);
  let n = /* @__PURE__ */ I(() => e.scores.some(Boolean));
  function s(q) {
    const G = q.mate !== null ? (q.mateWinner ? q.mateWinner === "b" : q.mate < 0) ? -1e3 : 1e3 : q.cp;
    return 50 - Math.tanh(G / 200) * 42;
  }
  let i = /* @__PURE__ */ le(1e3), l = /* @__PURE__ */ le(48), u = /* @__PURE__ */ I(() => {
    const q = [];
    let G = [];
    const Q = () => {
      if (!G.length) return;
      let Ae = "M".concat(G[0].x, ",").concat(G[0].y);
      for (let Fe = 1; Fe < G.length; Fe++) {
        const qe = G[Fe - 1], Be = G[Fe], at = (qe.x + Be.x) / 2;
        Ae += " C".concat(at, ",").concat(qe.y, " ").concat(at, ",").concat(Be.y, " ").concat(Be.x, ",").concat(Be.y);
      }
      q.push({
        trace: Ae,
        area: Ae + " L".concat(G.at(-1).x, ",50 L").concat(G[0].x, ",50 Z")
      }), G = [];
    };
    return e.scores.forEach((Ae, Fe) => {
      Ae ? G.push({ x: Fe / Math.max(1, e.total) * 1e3, y: s(Ae) }) : Q();
    }), Q(), q;
  });
  function a(q) {
    return q.mate !== null ? "".concat((q.mateWinner ? q.mateWinner === "b" : q.mate < 0) ? "-" : "", "M").concat(Math.abs(q.mate)) : "".concat(q.cp >= 0 ? "+" : "").concat((q.cp / 100).toFixed(2));
  }
  function c(q) {
    const G = e.scores[q - 1], Q = e.scores[q];
    return !!G && !!Q && Math.abs(s(G) - s(Q)) >= 15;
  }
  var h = Mu();
  let d;
  var f = j(h), v = H(j(f)), b = H(j(v)), E = j(b), m = H(f, 2);
  let A;
  var C = j(m);
  {
    var K = (q) => {
      var G = Au(), Q = j(G), Ae = j(Q), Fe = H(Ae), qe = H(Q, 2);
      kr(qe, 17, () => o(u), xs, (de, _e) => {
        var we = ku(), Je = jn(we), Ce = H(Je), lt = H(Ce);
        ue(() => {
          D(Je, "d", o(_e).area), D(Je, "clip-path", "url(#".concat(r, "-white)")), D(Ce, "d", o(_e).area), D(Ce, "clip-path", "url(#".concat(r, "-black)")), D(lt, "d", o(_e).trace);
        }), V(de, we);
      });
      var Be = H(qe);
      kr(Be, 17, () => e.scores, xs, (de, _e, we) => {
        var Je = fi(), Ce = jn(Je);
        {
          var lt = (sr) => {
            var et = Eu();
            let Ue;
            var ut = j(et), Pr = j(ut);
            ue(
              (tt, ir, qr, Rr, Or, T) => {
                Ue = $t(et, 0, "point svelte-8aaq7v", null, Ue, tt), D(et, "cx", ir), D(et, "cy", qr), D(et, "rx", Rr), D(et, "ry", Or), Ie(Pr, "Move ".concat(we).concat(T ?? ""));
              },
              [
                () => ({
                  swing: c(we),
                  isolated: !e.scores[we - 1] && !e.scores[we + 1]
                }),
                () => we / Math.max(1, e.total) * 1e3,
                () => s(o(_e)),
                () => (c(we) ? 3 : 2) * 1e3 / Math.max(1, o(i)),
                () => (c(we) ? 3 : 2) * 100 / Math.max(1, o(l)),
                () => c(we) ? " · large swing" : ""
              ]
            ), V(sr, et);
          };
          Ne(Ce, (sr) => {
            o(_e) && sr(lt);
          });
        }
        V(de, Je);
      });
      var at = H(Be), ot = H(at);
      {
        var Ut = (de) => {
          var _e = Su();
          ue(
            (we, Je, Ce, lt) => {
              D(_e, "cx", we), D(_e, "cy", Je), D(_e, "rx", Ce), D(_e, "ry", lt);
            },
            [
              () => e.ply / Math.max(1, e.total) * 1e3,
              () => s(e.scores[e.ply]),
              () => 4e3 / Math.max(1, o(i)),
              () => 400 / Math.max(1, o(l))
            ]
          ), V(de, _e);
        };
        Ne(ot, (de) => {
          e.scores[e.ply] && de(Ut);
        });
      }
      ue(
        (de, _e) => {
          D(Ae, "id", "".concat(r, "-white")), D(Fe, "id", "".concat(r, "-black")), D(at, "x1", de), D(at, "x2", _e);
        },
        [
          () => e.ply / Math.max(1, e.total) * 1e3,
          () => e.ply / Math.max(1, e.total) * 1e3
        ]
      ), V(q, G);
    }, Y = (q) => {
      var G = Cu();
      V(q, G);
    };
    Ne(C, (q) => {
      o(n) ? q(K) : q(Y, -1);
    });
  }
  var te = H(C, 2), Se = H(m, 2), ne = j(Se);
  ue(
    (q) => {
      d = $t(h, 1, "timeline svelte-8aaq7v", null, d, { scored: o(n) }), Ie(E, q), A = $t(m, 1, "track svelte-8aaq7v", null, A, { graph: o(n), empty: !o(n) }), D(te, "max", e.total), Yl(te, e.ply), D(te, "aria-label", o(n) ? "Scrub evaluation" : "Seek position"), D(te, "aria-valuetext", "Move ".concat(e.ply, " of ").concat(e.total)), Ie(ne, "".concat(e.ply ?? "", " / ").concat(e.total ?? ""));
    },
    [
      () => e.scores[e.ply] ? a(e.scores[e.ply]) : "—"
    ]
  ), De("input", te, (q) => e.onSeek(Number(q.currentTarget.value))), Ji(m, "clientWidth", (q) => P(i, q)), Ji(m, "clientHeight", (q) => P(l, q)), V(t, h), Cn();
}
Ps(["input"]);
var Nu = /* @__PURE__ */ Bt('<svg viewBox="0 0 48 48" aria-hidden="true"><path></path></svg>');
const Pu = {
  hash: "svelte-2ggap9",
  code: "svg.svelte-2ggap9 {width:100%;height:100%;overflow:visible;fill:#283038;stroke:#e4e0d5;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 1px #0004);}svg.white.svelte-2ggap9 {fill:#faf6eb;stroke:#323b40;}"
};
function Ws(t, e) {
  An(e, !0), Mn(t, Pu);
  const r = {
    p: "M18 17a6 6 0 1 1 12 0c0 3-2 5-4 6l2 8 5 5v4H15v-4l5-5 2-8c-2-1-4-3-4-6Z",
    r: "M13 9h6v6h3V9h4v6h3V9h6v12l-5 4v9l4 3v4H14v-4l4-3v-9l-5-4Z M18 21h12 M18 34h12",
    n: "M14 39h23l-2-7-1-13-7-8-8-3 1 6-8 10 2 6 9-4-1 5-6 4Z M20 19h2 M25 13l-1 8 M17 36h16",
    b: "M24 6c-4 5-10 9-10 15 0 5 4 8 8 9l-3 5-6 3v3h22v-3l-6-3-3-5c4-1 8-4 8-9 0-6-6-10-10-15Z M27 14l-6 10 M19 35h10",
    q: "M12 16l4 17h16l4-17-8 9-4-13-4 13Z M16 33l-3 7h22l-3-7Z M9 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M21 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M33 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
    k: "M24 5v11 M20 9h8 M24 20c-9-11-19 0-10 10l4 4h12l4-4c9-10-1-21-10-10Z M18 34l-4 7h20l-4-7 M24 20v12"
  };
  var n = Nu();
  let s;
  var i = j(n);
  ue(
    (l, u) => {
      s = $t(n, 0, "svelte-2ggap9", null, s, l), D(i, "d", u);
    },
    [
      () => ({ white: e.piece === e.piece.toUpperCase() }),
      () => r[e.piece.toLowerCase()]
    ]
  ), V(t, n), Cn();
}
const qu = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
function ia(t) {
  const e = t.trim().split(/\s+/);
  if (e.length < 1) throw new Error("empty FEN");
  const r = e[0].split("/");
  if (r.length !== 8) throw new Error("FEN must have 8 ranks, got ".concat(r.length));
  const n = [];
  for (const s of r) {
    const i = [];
    for (const l of s)
      if (l >= "1" && l <= "8") {
        const u = l.charCodeAt(0) - 48;
        for (let a = 0; a < u; a++) i.push(null);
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
function Vs(t, e) {
  return String.fromCharCode(97 + t) + (8 - e).toString();
}
var Ru = /* @__PURE__ */ he('<div class="board-error svelte-1tu9djm"> </div>'), Ou = /* @__PURE__ */ he('<span role="img"><!></span>'), Fu = /* @__PURE__ */ he('<span class="rank-label svelte-1tu9djm"> </span>'), Lu = /* @__PURE__ */ he('<span class="file-label svelte-1tu9djm"> </span>'), ju = /* @__PURE__ */ he('<button type="button"><!> <!> <!></button>'), Du = /* @__PURE__ */ he('<span class="capture piece svelte-1tu9djm" aria-hidden="true"><!></span>'), $u = /* @__PURE__ */ he('<span class="ghost piece svelte-1tu9djm" aria-hidden="true"><!></span>'), Ku = /* @__PURE__ */ Bt('<g class="svelte-1tu9djm"><line stroke="currentColor" stroke-linecap="round" class="svelte-1tu9djm"></line><polygon fill="currentColor" class="svelte-1tu9djm"></polygon></g>'), Bu = /* @__PURE__ */ Bt('<svg class="arrows svelte-1tu9djm" aria-hidden="true"></svg>'), Uu = /* @__PURE__ */ Bt('<circle fill="none" stroke="rgba(245,158,11,.82)" class="svelte-1tu9djm"></circle>'), zu = /* @__PURE__ */ Bt('<svg class="arrows svelte-1tu9djm" aria-hidden="true"></svg>'), Hu = /* @__PURE__ */ he('<div><div class="grid svelte-1tu9djm" role="group" aria-label="Chess board"><!> <!> <!> <!> <!></div></div>');
const Gu = {
  hash: "svelte-1tu9djm",
  code: ".board.svelte-1tu9djm {--light: var(--board-light, #e6dfcf);--dark: var(--board-dark, #77908a);--highlight: var(--board-highlight, rgba(255, 230, 100, 0.5));--piece-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);display:inline-block;}.grid.svelte-1tu9djm {position:relative;display:grid;width:calc(var(--size) * 8);grid-template-columns:repeat(8, var(--size));grid-template-rows:repeat(8, var(--size));border:1px solid var(--border-strong);border-radius:var(--radius-sm);overflow:hidden;}.arrows.svelte-1tu9djm {position:absolute;top:0;left:0;pointer-events:none;opacity:0.85;filter:drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));}.square.svelte-1tu9djm {position:relative;border:0;border-radius:0;padding:0;background:var(--sq-bg);cursor:default;width:var(--size);height:var(--size);display:flex;align-items:center;justify-content:center;}.square.svelte-1tu9djm:disabled {opacity:1;cursor:default;}.square.light.svelte-1tu9djm {--sq-bg: var(--light);}.square.dark.svelte-1tu9djm {--sq-bg: var(--dark);}.square.highlight.svelte-1tu9djm::before {content:'';position:absolute;inset:0;background:var(--highlight);pointer-events:none;}.square.check.svelte-1tu9djm::after {content:'';position:absolute;inset:0;background:radial-gradient(\n      circle at center,\n      rgba(220, 38, 38, 0.85) 0%,\n      rgba(220, 38, 38, 0.5) 35%,\n      rgba(220, 38, 38, 0) 70%\n    );pointer-events:none;}.square.selected.svelte-1tu9djm::after {content:'';position:absolute;inset:3px;border:3px solid color-mix(in srgb, var(--accent) 80%, white);border-radius:4px;pointer-events:none;}.square.legal-target.svelte-1tu9djm::after {content:'';position:absolute;width:24%;height:24%;border-radius:50%;background:rgba(18, 24, 32, 0.32);pointer-events:none;}.square.legal-target.svelte-1tu9djm:has(.piece:where(.svelte-1tu9djm))::after {width:78%;height:78%;background:transparent;border:4px solid rgba(18, 24, 32, 0.32);}.piece.svelte-1tu9djm {width:calc(var(--size) * 0.90);height:calc(var(--size) * 0.90);line-height:1;user-select:none;-webkit-user-select:none;text-shadow:var(--piece-shadow);color:#1a1a1a;pointer-events:none;}.capture.svelte-1tu9djm,.ghost.svelte-1tu9djm {position:absolute;pointer-events:none;z-index:4;}.ghost.svelte-1tu9djm {top:0;left:0;width:var(--size);height:var(--size);opacity:0;filter:drop-shadow(0 0 6px var(--accent));}.square.check.svelte-1tu9djm::after { animation:svelte-1tu9djm-check-pulse 360ms ease-out;}\n  @keyframes svelte-1tu9djm-check-pulse { from{opacity:.2;transform:scale(.5)} 60%{opacity:1} to{opacity:1;transform:scale(1)} }\n  @media(prefers-reduced-motion:reduce) {.square.check.svelte-1tu9djm::after{animation:none}.capture.svelte-1tu9djm,.ghost.svelte-1tu9djm{display:none} }.piece.draggable.svelte-1tu9djm {pointer-events:auto;cursor:grab;}.piece.white.svelte-1tu9djm {color:#f9f9f9;text-shadow:-1px -1px 0 #1a1a1a,\n      1px -1px 0 #1a1a1a,\n      -1px 1px 0 #1a1a1a,\n      1px 1px 0 #1a1a1a,\n      0 1px 2px rgba(0, 0, 0, 0.5);}.rank-label.svelte-1tu9djm,\n  .file-label.svelte-1tu9djm {position:absolute;font-size:9px;font-weight:600;pointer-events:none;color:var(--text-muted);opacity:0.85;}.square.light.svelte-1tu9djm .rank-label:where(.svelte-1tu9djm),\n  .square.light.svelte-1tu9djm .file-label:where(.svelte-1tu9djm) {color:var(--dark);}.square.dark.svelte-1tu9djm .rank-label:where(.svelte-1tu9djm),\n  .square.dark.svelte-1tu9djm .file-label:where(.svelte-1tu9djm) {color:var(--light);}.rank-label.svelte-1tu9djm {top:2px;left:3px;}.file-label.svelte-1tu9djm {bottom:1px;right:4px;}.board-error.svelte-1tu9djm {padding:var(--space-sm) var(--space-md);background:rgba(248, 113, 113, 0.1);border:1px solid var(--danger);border-radius:var(--radius-sm);color:var(--danger);font-size:0.85rem;}"
};
function Wu(t, e) {
  An(e, !0), Mn(t, Gu);
  let r = Qe(e, "fen", 3, qu), n = Qe(e, "motionFrom", 3, ""), s = Qe(e, "animateMove", 3, !0), i = Qe(e, "ghost", 3, null), l = Qe(e, "flipped", 3, !1), u = Qe(e, "showCoords", 3, !0), a = Qe(e, "lastMove", 3, null), c = Qe(e, "size", 3, 56), h = Qe(e, "arrows", 19, () => []), d = Qe(e, "checkSquare", 3, null), f = Qe(e, "legalMoves", 19, () => []), v = Qe(e, "selectedSquare", 3, null), b = /* @__PURE__ */ le(null), E = /* @__PURE__ */ le(null), m = /* @__PURE__ */ le(pr([])), A = /* @__PURE__ */ le(pr([])), C = "";
  St(() => {
    C && C !== r() && (P(m, [], !0), P(A, [], !0)), C = r();
  });
  function K(T, R) {
    const F = f().filter((x) => x.slice(0, 2) === T && x.slice(2, 4) === R);
    return F.length === 0 ? null : F.length > 1 && F.some((x) => x.length === 5) ? "".concat(T).concat(R) : F[0];
  }
  function Y(T, R) {
    T.preventDefault();
    const F = o(b) ?? T.dataTransfer?.getData("text/plain") ?? "", x = K(F, R);
    P(b, null), x && e.onMove?.(x);
  }
  function te(T) {
    return !!v() && f().some((R) => R.slice(0, 2) === v() && R.slice(2, 4) === T);
  }
  function Se(T) {
    const F = T.currentTarget.getBoundingClientRect(), x = Math.floor((T.clientX - F.left) / c()), S = Math.floor((T.clientY - F.top) / c());
    if (x < 0 || x > 7 || S < 0 || S > 7) return null;
    const N = l() ? 7 - x : x, W = l() ? 7 - S : S;
    return Vs(N, W);
  }
  function ne(T) {
    T.button === 2 && (T.preventDefault(), P(E, Se(T), !0));
  }
  function q(T) {
    if (T.button !== 2 || !o(E)) return;
    T.preventDefault();
    const R = o(E), F = Se(T);
    if (P(E, null), !!F)
      if (R === F) P(
        A,
        o(A).includes(F) ? o(A).filter((x) => x !== F) : [...o(A), F],
        !0
      );
      else {
        const x = o(m).some((S) => S.from === R && S.to === F);
        P(
          m,
          x ? o(m).filter((S) => S.from !== R || S.to !== F) : [
            ...o(m),
            { from: R, to: F, color: "rgba(245,158,11,.82)", weight: 0.85 }
          ],
          !0
        );
      }
  }
  let G = /* @__PURE__ */ I(() => Ae(r())), Q = /* @__PURE__ */ I(() => Fe(r()));
  function Ae(T) {
    try {
      return ia(T);
    } catch {
      return null;
    }
  }
  function Fe(T) {
    try {
      return ia(T), null;
    } catch (R) {
      return String(R);
    }
  }
  function qe() {
    return !a() || a().length < 4 ? /* @__PURE__ */ new Set() : /* @__PURE__ */ new Set([a().slice(0, 2), a().slice(2, 4)]);
  }
  let Be = /* @__PURE__ */ I(qe), at = /* @__PURE__ */ I(() => l() ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]), ot = /* @__PURE__ */ I(() => l() ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]);
  function Ut(T, R) {
    return (T + R) % 2 === 0;
  }
  function de(T) {
    if (!T || T.length < 2) return null;
    const R = T.charCodeAt(0) - 97, F = parseInt(T[1], 10);
    if (R < 0 || R > 7 || isNaN(F) || F < 1 || F > 8) return null;
    const x = 8 - F, S = l() ? 7 - x : x;
    return {
      x: (l() ? 7 - R : R) * c() + c() / 2,
      y: S * c() + c() / 2
    };
  }
  function _e(T = h()) {
    const R = [];
    for (const F of T ?? []) {
      const x = de(F.from), S = de(F.to);
      if (!x || !S) continue;
      const N = S.x - x.x, W = S.y - x.y, oe = Math.hypot(N, W) || 1, ye = c() * 0.25, pe = S.x - N / oe * ye, xe = S.y - W / oe * ye;
      R.push({
        x1: x.x,
        y1: x.y,
        x2: pe,
        y2: xe,
        color: F.color ?? "var(--accent)",
        weight: F.weight ?? 1
      });
    }
    return R;
  }
  let we = /* @__PURE__ */ I(() => _e([...h(), ...o(m)])), Je = /* @__PURE__ */ I(() => o(A).map((T) => de(T)).filter((T) => !!T)), Ce = /* @__PURE__ */ I(() => c() * 8), lt = /* @__PURE__ */ I(() => Math.max(3, c() * 0.12)), sr = /* @__PURE__ */ I(() => o(lt) * 2.6), et = /* @__PURE__ */ I(() => {
    const T = /* @__PURE__ */ new Map(), R = [];
    if (!n() || !o(G) || !s()) return { offsets: T, captures: R };
    const F = Ae(n());
    if (!F) return { offsets: T, captures: R };
    const x = [], S = [];
    for (let N = 0; N < 8; N++) for (let W = 0; W < 8; W++) {
      const oe = F.board[N][W], ye = o(G).board[N][W], pe = Vs(W, N);
      oe !== ye && (oe && x.push({ square: pe, piece: oe }), ye && S.push({ square: pe, piece: ye }));
    }
    for (const N of S) {
      let W = x.findIndex((xe) => xe.piece === N.piece);
      if (W < 0 && (W = x.findIndex((xe) => {
        if (xe.piece === xe.piece.toUpperCase() != (N.piece === N.piece.toUpperCase())) return !1;
        const dt = xe.piece.toUpperCase() === "P" ? xe : N.piece.toUpperCase() === "P" ? N : null;
        if (!dt) return !1;
        const rt = dt === xe ? N : xe, se = dt.piece === "P";
        return "QRBN".includes(rt.piece.toUpperCase()) && dt.square[1] === (se ? "7" : "2") && rt.square[1] === (se ? "8" : "1") && Math.abs(dt.square.charCodeAt(0) - rt.square.charCodeAt(0)) <= 1;
      })), W < 0) continue;
      const oe = x.splice(W, 1)[0], ye = de(oe.square), pe = de(N.square);
      T.set(N.square, { dx: ye.x - pe.x, dy: ye.y - pe.y, key: r() });
    }
    return R.push(...x), { offsets: T, captures: R };
  });
  function Ue(T) {
    if (!s()) return null;
    if (n()) return o(et).offsets.get(T) ?? null;
    if (!a() || T !== a().slice(2, 4)) return null;
    const R = de(a().slice(0, 2)), F = de(T);
    return R && F ? { dx: R.x - F.x, dy: R.y - F.y, key: r() } : null;
  }
  function ut(T, R) {
    let F, x = "";
    const S = (N) => {
      if (F?.cancel(), T.style.zIndex = N ? "3" : "", !N) {
        x = "";
        return;
      }
      N.key === x || window.matchMedia("(prefers-reduced-motion: reduce)").matches || (x = N.key, F = T.animate(
        [
          { transform: "translate(".concat(N.dx, "px,").concat(N.dy, "px)") },
          { transform: "translate(0,0)" }
        ],
        { duration: 240, easing: "cubic-bezier(.2,.7,.2,1)" }
      ));
    };
    return S(R), { update: S, destroy: () => F?.cancel() };
  }
  function Pr(T) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const R = T.animate(
      [
        { opacity: 0.8, transform: "scale(1)" },
        { opacity: 0, transform: "scale(.55)" }
      ],
      { duration: 190, fill: "forwards", easing: "ease-out" }
    );
    return { destroy: () => R.cancel() };
  }
  function tt(T, R) {
    let F;
    const x = (S) => {
      if (F?.cancel(), !S || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const N = de(S.from), W = de(S.to);
      F = T.animate(
        [
          {
            transform: "translate(".concat(N.x - c() / 2, "px,").concat(N.y - c() / 2, "px)"),
            opacity: 0
          },
          { opacity: 0.6, offset: 0.18 },
          {
            transform: "translate(".concat(W.x - c() / 2, "px,").concat(W.y - c() / 2, "px)"),
            opacity: 0.55,
            offset: 0.75
          },
          {
            transform: "translate(".concat(W.x - c() / 2, "px,").concat(W.y - c() / 2, "px)"),
            opacity: 0
          }
        ],
        { duration: 800, fill: "forwards", easing: "ease-in-out" }
      );
    };
    return x(R), { update: x, destroy: () => F?.cancel() };
  }
  var ir = fi(), qr = jn(ir);
  {
    var Rr = (T) => {
      var R = Ru(), F = j(R);
      ue(() => Ie(F, "Invalid FEN: ".concat(o(Q) ?? ""))), V(T, R);
    }, Or = (T) => {
      var R = Hu();
      let F, x;
      var S = j(R), N = j(S);
      kr(N, 16, () => o(at), (se) => se, (se, ie) => {
        var $e = fi(), re = jn($e);
        kr(re, 16, () => o(ot), (ce) => ce, (ce, ze) => {
          const Me = /* @__PURE__ */ I(() => Vs(ze, ie)), vt = /* @__PURE__ */ I(() => o(G).board[ie][ze]), zt = /* @__PURE__ */ I(() => Ut(ze, ie)), Ht = /* @__PURE__ */ I(() => o(Be).has(o(Me))), Rt = /* @__PURE__ */ I(() => d() === o(Me)), Gt = /* @__PURE__ */ I(() => v() === o(Me)), kt = /* @__PURE__ */ I(() => te(o(Me))), ar = /* @__PURE__ */ I(() => Ue(o(Me)));
          var He = ju();
          let or;
          var Wt = j(He);
          {
            var Et = (_) => {
              var ge = Ou();
              let ke;
              var Vt = j(ge);
              Ws(Vt, {
                get piece() {
                  return o(vt);
                }
              }), gs(ge, (k, me) => ut?.(k, me), () => o(ar)), ue(
                (k) => {
                  D(ge, "aria-label", o(vt)), ke = $t(ge, 1, "piece svelte-1tu9djm", null, ke, k), D(ge, "draggable", !!e.onMove);
                },
                [
                  () => ({
                    white: o(vt) === o(vt).toUpperCase(),
                    draggable: !!e.onMove
                  })
                ]
              ), ss("dragstart", ge, (k) => {
                P(b, o(Me), !0), k.dataTransfer?.setData("text/plain", o(Me)), k.dataTransfer && (k.dataTransfer.effectAllowed = "move");
              }), ss("dragend", ge, () => {
                P(b, null);
              }), V(_, ge);
            };
            Ne(Wt, (_) => {
              o(vt) && _(Et);
            });
          }
          var Ot = H(Wt, 2);
          {
            var _r = (_) => {
              var ge = Fu(), ke = j(ge);
              ue(() => Ie(ke, 8 - ie)), V(_, ge);
            };
            Ne(Ot, (_) => {
              u() && ze === o(ot)[0] && _(_r);
            });
          }
          var Tn = H(Ot, 2);
          {
            var In = (_) => {
              var ge = Lu(), ke = j(ge);
              ue((Vt) => Ie(ke, Vt), [() => String.fromCharCode(97 + ze)]), V(_, ge);
            };
            Ne(Tn, (_) => {
              u() && ie === o(at)[7] && _(In);
            });
          }
          ue(() => {
            or = $t(He, 1, "square svelte-1tu9djm", null, or, {
              light: o(zt),
              dark: !o(zt),
              highlight: o(Ht),
              check: o(Rt),
              selected: o(Gt),
              "legal-target": o(kt)
            }), D(He, "data-square", o(Me)), D(He, "tabindex", e.onSquareClick || e.onMove ? 0 : -1), He.disabled = !e.onSquareClick && !e.onMove;
          }), De("click", He, () => e.onSquareClick?.(o(Me))), ss("dragover", He, (_) => {
            o(b) && K(o(b), o(Me)) && _.preventDefault();
          }), ss("drop", He, (_) => Y(_, o(Me))), V(ce, He);
        }), V(se, $e);
      });
      var W = H(N, 2);
      kr(W, 17, () => o(et).captures, (se) => r() + se.square, (se, ie) => {
        const $e = /* @__PURE__ */ I(() => de(o(ie).square));
        var re = Du();
        let ce;
        var ze = j(re);
        Ws(ze, {
          get piece() {
            return o(ie).piece;
          }
        }), gs(re, (Me) => Pr?.(Me)), ue(() => ce = fn(re, "", ce, {
          left: "".concat(o($e).x - c() * 0.45, "px"),
          top: "".concat(o($e).y - c() * 0.45, "px")
        })), V(se, re);
      });
      var oe = H(W, 2);
      {
        var ye = (se) => {
          var ie = $u(), $e = j(ie);
          Ws($e, {
            get piece() {
              return i().piece;
            }
          }), gs(ie, (re, ce) => tt?.(re, ce), i), ue(() => D(ie, "data-ghost", i().key)), V(se, ie);
        };
        Ne(oe, (se) => {
          i() && se(ye);
        });
      }
      var pe = H(oe, 2);
      {
        var xe = (se) => {
          var ie = Bu();
          kr(ie, 21, () => o(we), xs, ($e, re) => {
            const ce = /* @__PURE__ */ I(() => o(sr) * o(re).weight), ze = /* @__PURE__ */ I(() => o(re).x2 - o(re).x1), Me = /* @__PURE__ */ I(() => o(re).y2 - o(re).y1), vt = /* @__PURE__ */ I(() => Math.hypot(o(ze), o(Me)) || 1), zt = /* @__PURE__ */ I(() => o(ze) / o(vt)), Ht = /* @__PURE__ */ I(() => o(Me) / o(vt)), Rt = /* @__PURE__ */ I(() => o(re).x2 - o(zt) * o(ce) * 0.6), Gt = /* @__PURE__ */ I(() => o(re).y2 - o(Ht) * o(ce) * 0.6), kt = /* @__PURE__ */ I(() => o(re).x2 - o(zt) * o(ce)), ar = /* @__PURE__ */ I(() => o(re).y2 - o(Ht) * o(ce)), He = /* @__PURE__ */ I(() => -o(Ht) * o(ce) * 0.45), or = /* @__PURE__ */ I(() => o(zt) * o(ce) * 0.45);
            var Wt = Ku(), Et = j(Wt), Ot = H(Et);
            ue(() => {
              fn(Wt, "color: ".concat(o(re).color ?? "")), D(Et, "x1", o(re).x1), D(Et, "y1", o(re).y1), D(Et, "x2", o(Rt)), D(Et, "y2", o(Gt)), D(Et, "stroke-width", o(lt) * o(re).weight), D(Ot, "points", "".concat(o(re).x2 ?? "", ",").concat(o(re).y2 ?? "", " ").concat(o(kt) + o(He), ",").concat(o(ar) + o(or), " ").concat(o(kt) - o(He), ",").concat(o(ar) - o(or)));
            }), V($e, Wt);
          }), ue(() => {
            D(ie, "viewBox", "0 0 ".concat(o(Ce) ?? "", " ").concat(o(Ce) ?? "")), D(ie, "width", o(Ce)), D(ie, "height", o(Ce));
          }), V(se, ie);
        };
        Ne(pe, (se) => {
          o(we).length > 0 && se(xe);
        });
      }
      var dt = H(pe, 2);
      {
        var rt = (se) => {
          var ie = zu();
          kr(ie, 21, () => o(Je), xs, ($e, re) => {
            var ce = Uu();
            ue(
              (ze) => {
                D(ce, "cx", o(re).x), D(ce, "cy", o(re).y), D(ce, "r", c() * 0.38), D(ce, "stroke-width", ze);
              },
              [() => Math.max(3, c() * 0.075)]
            ), V($e, ce);
          }), ue(() => {
            D(ie, "viewBox", "0 0 ".concat(o(Ce) ?? "", " ").concat(o(Ce) ?? "")), D(ie, "width", o(Ce)), D(ie, "height", o(Ce));
          }), V(se, ie);
        };
        Ne(dt, (se) => {
          o(Je).length > 0 && se(rt);
        });
      }
      ue(() => {
        F = $t(R, 1, "board svelte-1tu9djm", null, F, { "with-coords": u() }), x = fn(R, "", x, {
          "--size": "".concat(c() ?? "", "px"),
          width: "".concat(c() * 8 + (u() ? 18 : 0), "px")
        });
      }), De("pointerdown", S, ne), De("pointerup", S, q), De("contextmenu", S, (se) => se.preventDefault()), V(T, R);
    };
    Ne(qr, (T) => {
      o(Q) ? T(Rr) : o(G) && T(Or, 1);
    });
  }
  V(t, ir), Cn();
}
Ps(["pointerdown", "pointerup", "contextmenu", "click"]);
var Vu = /* @__PURE__ */ he('<button class="root current svelte-ro7fqx">Root</button>'), Qu = /* @__PURE__ */ he('<button class="more svelte-ro7fqx"> </button>'), Yu = /* @__PURE__ */ he('<button><span class="number svelte-ro7fqx"> </span> </button>'), Zu = /* @__PURE__ */ he('<div class="moves svelte-ro7fqx" aria-label="Moves"><!> <!> <!></div>');
const Xu = {
  hash: "svelte-ro7fqx",
  code: ".moves.svelte-ro7fqx {display:flex;align-content:flex-start;flex-wrap:wrap;gap:3px;min-height:76px;max-height:210px;overflow:auto;padding:10px;}button.svelte-ro7fqx {padding:3px 7px;border:0;background:transparent;margin-left:calc(var(--depth) * 10px);font-weight:600;}button.svelte-ro7fqx:hover {background:var(--surface-2);}button.current.svelte-ro7fqx {color:var(--accent);background:color-mix(in srgb,var(--accent) 15%,transparent);}button.branch.svelte-ro7fqx {border-left:2px solid var(--border-strong);border-radius:0 4px 4px 0;}.number.svelte-ro7fqx {color:var(--text-muted);font-size:.78rem;margin-right:3px;font-weight:500;}"
};
function Ju(t, e) {
  An(e, !0), Mn(t, Xu);
  let r = /* @__PURE__ */ I(() => e.tab.rootFen.split(/\s+/)[1] === "b"), n = /* @__PURE__ */ I(() => Number(e.tab.rootFen.split(/\s+/)[5] || 1));
  function s() {
    const E = [], m = (A, C, K) => {
      const Y = e.tab.nodes[A];
      if (!Y) return;
      const te = e.tab.mainline[A] ?? Y.children[0];
      (te ? [te, ...Y.children.filter((ne) => ne !== te)] : Y.children).forEach((ne, q) => {
        const G = e.tab.nodes[ne];
        if (!G) return;
        const Q = K + (q > 0 ? 1 : 0);
        E.push({ node: G, depth: Q, ply: C }), m(ne, C + 1, Q);
      });
    };
    return m("root", 0, 0), E;
  }
  let i = /* @__PURE__ */ I(s), l = /* @__PURE__ */ le(0);
  St(() => {
    const E = o(i).findIndex((m) => m.node.id === e.tab.currentId);
    P(l, e.limit && E >= 0 ? Math.floor(E / e.limit) : 0, !0);
  });
  let u = /* @__PURE__ */ I(() => e.limit ? o(i).slice(o(l) * e.limit, (o(l) + 1) * e.limit) : o(i)), a = /* @__PURE__ */ I(() => o(i).length - o(u).length);
  var c = Zu(), h = j(c);
  {
    var d = (E) => {
      var m = Vu();
      De("click", m, () => e.onSelect("root")), V(E, m);
    };
    Ne(h, (E) => {
      o(i).length === 0 && E(d);
    });
  }
  var f = H(h, 2);
  {
    var v = (E) => {
      var m = Qu(), A = j(m);
      ue(() => Ie(A, "+".concat(o(a) ?? "", " more"))), De("click", m, () => P(l, (o(l) + 1) % Math.ceil(o(i).length / e.limit))), V(E, m);
    };
    Ne(f, (E) => {
      e.limit && o(a) > 0 && E(v);
    });
  }
  var b = H(f, 2);
  kr(b, 17, () => o(u), (E) => E.node.id, (E, m) => {
    const A = /* @__PURE__ */ I(() => o(r) ? o(m).ply % 2 === 0 : o(m).ply % 2 === 1);
    var C = Yu();
    let K, Y;
    var te = j(C), Se = j(te), ne = H(te, 1, !0);
    ue(
      (q) => {
        D(C, "title", o(m).node.uci), K = $t(C, 1, "svelte-ro7fqx", null, K, {
          current: o(m).node.id === e.tab.currentId,
          branch: o(m).depth > 0
        }), Y = fn(C, "", Y, { "--depth": o(m).depth }), Ie(Se, "".concat(q ?? "").concat(o(A) ? "…" : ".")), Ie(ne, o(m).node.san);
      },
      [
        () => o(n) + Math.floor((o(m).ply + (o(r) ? 1 : 0)) / 2)
      ]
    ), De("click", C, () => e.onSelect(o(m).node.id)), V(E, C);
  }), V(t, c), Cn();
}
Ps(["click"]);
var ec = /* @__PURE__ */ he("<span> </span>"), tc = /* @__PURE__ */ he('<div><div class="white svelte-1vvecsr"></div> <div class="black svelte-1vvecsr"></div> <!></div>');
const rc = {
  hash: "svelte-1vvecsr",
  code: ".evalbar.svelte-1vvecsr {position:relative;width:var(--eval-bar-width, 20px);align-self:stretch;flex-shrink:0;min-height:100px;display:flex;flex-direction:column-reverse; /* white at the bottom */border-radius:var(--radius-sm);overflow:hidden;border:1px solid var(--border);background:#3a3a3a;}.evalbar.flipped.svelte-1vvecsr {flex-direction:column; /* white at the top when the board is flipped */}.white.svelte-1vvecsr {background:#ededed;transition:flex-basis 200ms ease;}.black.svelte-1vvecsr {background:#2b2b2b;transition:flex-basis 200ms ease;}.label.svelte-1vvecsr {position:absolute;left:0;right:0;text-align:center;font-family:ui-monospace, SFMono-Regular, monospace;font-size:var(--eval-label-size, 0.6rem);font-weight:600;line-height:1;padding:2px 0;pointer-events:none;}\n\n  /* Label sits at white's end, in contrasting ink. */.label.on-white.svelte-1vvecsr {bottom:2px;color:#1a1a1a;}.label.on-black.svelte-1vvecsr {top:2px;color:#ededed;}.evalbar.flipped.svelte-1vvecsr .label.on-white:where(.svelte-1vvecsr) {bottom:auto;top:2px;}.evalbar.flipped.svelte-1vvecsr .label.on-black:where(.svelte-1vvecsr) {top:auto;bottom:2px;}"
};
function nc(t, e) {
  Mn(t, rc);
  let r = Qe(e, "cp", 3, null), n = Qe(e, "mate", 3, null), s = Qe(e, "mateWinner", 3, null), i = Qe(e, "flipped", 3, !1), l = /* @__PURE__ */ I(() => s() ? s() === "w" : (n() ?? 0) > 0), u = /* @__PURE__ */ I(() => {
    if (n() !== null && n() !== void 0) return o(l) ? 1 : 0;
    if (r() === null || r() === void 0) return 0.5;
    const C = 1 / (1 + Math.pow(10, -r() / 400));
    return Math.max(0.02, Math.min(0.98, C));
  }), a = /* @__PURE__ */ I(() => {
    if (n() !== null && n() !== void 0) return o(l) ? "M".concat(Math.abs(n())) : "-M".concat(Math.abs(n()));
    if (r() === null || r() === void 0) return "";
    const C = r() / 100;
    return C >= 0 ? "+".concat(C.toFixed(1)) : C.toFixed(1);
  }), c = /* @__PURE__ */ I(() => o(u) >= 0.5);
  var h = tc();
  let d;
  var f = j(h);
  let v;
  var b = H(f, 2);
  let E;
  var m = H(b, 2);
  {
    var A = (C) => {
      var K = ec();
      let Y;
      var te = j(K);
      ue(() => {
        Y = $t(K, 1, "label svelte-1vvecsr", null, Y, {
          "on-white": o(c),
          "on-black": !o(c)
        }), Ie(te, o(a));
      }), V(C, K);
    };
    Ne(m, (C) => {
      o(a) && C(A);
    });
  }
  ue(() => {
    d = $t(h, 1, "evalbar svelte-1vvecsr", null, d, { flipped: i() }), D(h, "title", o(a)), v = fn(f, "", v, { "flex-basis": "".concat(o(u) * 100, "%") }), E = fn(b, "", E, { "flex-basis": "".concat((1 - o(u)) * 100, "%") });
  }), V(t, h);
}
function* sc(t) {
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
function ic(t, e) {
  const r = [];
  let n = "", s = 0;
  for (const i of sc(e))
    r.push([i.key, i.value.replace(/\\(["\\])/g, "$1")]), n += e.slice(s, i.start), /^(FEN|SetUp|Result)$/.test(i.key) && (n += e.slice(i.start, i.end)), s = i.end;
  t.loadPgn(n + e.slice(s));
  for (const [i, l] of r) t.setHeader(i, l);
}
function _i(t) {
  const e = new un();
  ic(e, t);
  const r = e.getHeaders(), n = e.history({ verbose: !0 }), s = n[0]?.before ?? e.fen(), i = new Map(e.getComments().map(({ fen: h, comment: d }) => [h, d])), l = [s, ...n.map((h) => h.after)].map((h) => {
    const d = i.get(h)?.match(/\[%eval\s+(#[+-]?\d+|[+-]?\d+(?:\.\d+)?)(?:,\d+)?\]/);
    if (!d) return null;
    if (!d[1].startsWith("#")) return { cp: Math.round(Number(d[1]) * 100), mate: null, mateWinner: null };
    const f = Number(d[1].slice(1));
    if (f !== 0) return { cp: null, mate: f, mateWinner: null };
    const v = new un(h);
    if (!v.isCheckmate()) return null;
    const b = v.turn() === "b" ? "w" : "b";
    return { cp: null, mate: f, mateWinner: b };
  }), u = [{ w: null, b: null }], a = [null];
  n.forEach((h, d) => {
    const f = i.get(h.after) ?? "", v = f.match(/\[%clk\s+(\d+:\d{2}:\d{2}(?:\.\d+)?)\]/)?.[1] ?? null, b = f.match(/\[%emt\s+(\d+:\d{2}:\d{2}(?:\.\d+)?|\d+(?:\.\d+)?)\]/)?.[1] ?? null;
    u.push({ ...u[d], [h.color]: v }), a.push(b);
  });
  const c = {
    id: "game",
    title: "",
    rootFen: s,
    result: r.Result ?? "*",
    currentId: "root",
    flipped: !1,
    nodes: { root: { id: "root", parentId: null, uci: "", san: "", fen: s, children: [] } },
    mainline: {}
  };
  return n.forEach((h, d) => {
    const f = String(d + 1), v = d ? String(d) : "root";
    c.nodes[f] = { id: f, parentId: v, uci: h.from + h.to + (h.promotion ?? ""), san: h.san, fen: h.after, children: [] }, c.nodes[v].children.push(f), c.mainline[v] = f;
  }), { headers: r, history: n, start: s, scores: l, clocks: u, times: a, tab: c };
}
var ac = /* @__PURE__ */ he('<p role="status">Loading game…</p>'), oc = /* @__PURE__ */ he('<p role="alert"> </p>'), lc = /* @__PURE__ */ he('<div class="evaluation svelte-1uaf56g" aria-label="Evaluation" title="White\'s advantage"><!></div>'), uc = /* @__PURE__ */ he('<span>White <strong data-clock="w" class="svelte-1uaf56g"> </strong></span>'), cc = /* @__PURE__ */ he('<span>Black <strong data-clock="b" class="svelte-1uaf56g"> </strong></span>'), fc = /* @__PURE__ */ he('<span>Move time <strong data-emt="" class="svelte-1uaf56g"> </strong></span>'), hc = /* @__PURE__ */ he('<div class="annotations svelte-1uaf56g" aria-label="Move annotations"><!> <!> <!></div>'), dc = /* @__PURE__ */ Bt('<path d="M7 4v12M13 4v12"></path>'), vc = /* @__PURE__ */ Bt('<path d="M6 3l10 7-10 7Z"></path>'), pc = /* @__PURE__ */ he('<header class="svelte-1uaf56g"><div class="svelte-1uaf56g"><strong> </strong><span class="versus svelte-1uaf56g">vs</span><strong> </strong></div><span class="result svelte-1uaf56g" aria-label="Result"> </span></header> <div class="meta svelte-1uaf56g"> </div> <div class="board-area svelte-1uaf56g"><div class="board-row svelte-1uaf56g"><!> <!></div></div> <!> <nav aria-label="Playback" class="svelte-1uaf56g"><button aria-label="First move" class="svelte-1uaf56g"><svg viewBox="0 0 20 20" aria-hidden="true" class="svelte-1uaf56g"><path d="M5 4v12M15 4l-7 6 7 6"></path></svg></button> <button aria-label="Previous move" class="svelte-1uaf56g"><svg viewBox="0 0 20 20" aria-hidden="true" class="svelte-1uaf56g"><path d="M12 4l-6 6 6 6"></path></svg></button> <button class="play svelte-1uaf56g"><svg viewBox="0 0 20 20" aria-hidden="true" class="svelte-1uaf56g"><!></svg> </button> <button aria-label="Next move" class="svelte-1uaf56g"><svg viewBox="0 0 20 20" aria-hidden="true" class="svelte-1uaf56g"><path d="M8 4l6 6-6 6"></path></svg></button> <button aria-label="Last move" class="svelte-1uaf56g"><svg viewBox="0 0 20 20" aria-hidden="true" class="svelte-1uaf56g"><path d="M5 4l7 6-7 6M15 4v12"></path></svg></button> <span class="count svelte-1uaf56g" aria-live="off"> </span></nav> <div class="river svelte-1uaf56g"><!></div> <div class="move-list svelte-1uaf56g"><!></div>', 1), gc = /* @__PURE__ */ he('<p role="status">No game loaded.</p>'), _c = /* @__PURE__ */ he('<div role="group" aria-label="Chess game viewer"><!></div>');
const mc = {
  hash: "svelte-1uaf56g",
  code: ":host {display:block;min-width:0;contain:inline-size;color-scheme:light dark;}.viewer.svelte-1uaf56g {--viewer-surface-1:#fffdf8;--surface-1:var(--viewer-surface-1);--viewer-surface-2:#eeeae1;--surface-2:var(--viewer-surface-2);--viewer-text-primary:#202e2c;--text-primary:var(--viewer-text-primary);--viewer-text-muted:#62726c;--text-muted:var(--viewer-text-muted);--viewer-border:#d6dcd2;--border:var(--viewer-border);--viewer-border-strong:#a6b5a9;--border-strong:var(--viewer-border-strong);--viewer-accent:#176b51;--accent:var(--viewer-accent);--radius-sm:4px;color:var(--text-primary);background:var(--surface-1);border:1px solid var(--border);border-radius:12px;padding:16px;font:14px/1.5 system-ui,sans-serif;box-sizing:border-box;}.viewer.svelte-1uaf56g:focus-visible {outline:2px solid var(--accent);outline-offset:3px;}header.svelte-1uaf56g {display:flex;gap:12px;align-items:start;justify-content:space-between;font-size:16px;line-height:1.4;}header.svelte-1uaf56g div:where(.svelte-1uaf56g) {min-width:0;overflow-wrap:anywhere;}.versus.svelte-1uaf56g {margin:0 .35em;}.versus.svelte-1uaf56g,.meta.svelte-1uaf56g,.count.svelte-1uaf56g {color:var(--text-muted);}.result.svelte-1uaf56g {white-space:nowrap;font:600 13px/1.5 ui-monospace,monospace;background:var(--surface-2);border-radius:5px;padding:3px 8px;}.meta.svelte-1uaf56g {font-size:12px;margin:6px 0 14px;min-height:18px;}.board-row.svelte-1uaf56g {display:flex;gap:10px;align-items:stretch;justify-content:center;}.evaluation.svelte-1uaf56g {display:flex;}.annotations.svelte-1uaf56g {display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:10px;color:var(--text-muted);font-size:12px;}.annotations.svelte-1uaf56g strong:where(.svelte-1uaf56g) {color:var(--text-primary);font-variant-numeric:tabular-nums;}nav.svelte-1uaf56g {display:flex;gap:4px;align-items:center;margin:12px 0;}nav.svelte-1uaf56g button:where(.svelte-1uaf56g) {display:inline-flex;align-items:center;justify-content:center;gap:6px;}nav.svelte-1uaf56g svg:where(.svelte-1uaf56g) {width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;}button.svelte-1uaf56g {font:inherit;color:var(--text-primary);background:var(--surface-2);border:1px solid var(--border);border-radius:5px;min-height:36px;min-width:36px;cursor:pointer;}button.svelte-1uaf56g:hover {border-color:var(--accent);}button.svelte-1uaf56g:disabled {opacity:.35;cursor:default;}button.svelte-1uaf56g:focus-visible {outline:2px solid var(--accent);}.play.svelte-1uaf56g {padding:0 12px;min-width:64px;}.count.svelte-1uaf56g {margin-left:auto;font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap;}.move-list.svelte-1uaf56g {position:relative;border-top:1px solid var(--border);}.move-list.svelte-1uaf56g button {color:var(--text-primary);font:inherit;cursor:pointer;border-radius:4px;min-height:30px;}:host([compact]) .viewer.svelte-1uaf56g {display:grid;grid-template-columns:minmax(80px, min(48vw, 640px)) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:4px 10px;height:100%;padding:6px;overflow:hidden;}:host([compact]) header.svelte-1uaf56g {grid-column:1 / -1;font-size:13px;line-height:20px;}:host([compact]) header.svelte-1uaf56g div:where(.svelte-1uaf56g) {white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}:host([compact]) .meta.svelte-1uaf56g, :host([compact]) .annotations.svelte-1uaf56g {display:none;}:host([compact]) .board-area.svelte-1uaf56g {grid-column:1;min-width:0;min-height:0;height:100%;display:grid;align-items:center;}:host([compact]) .board-row.svelte-1uaf56g {gap:4px;--eval-bar-width:6px;--eval-label-size:0;}:host([compact]) .move-list.svelte-1uaf56g {grid-column:2;grid-row:2;min-height:0;overflow:hidden;border:0;}:host([compact]) .move-list.svelte-1uaf56g .moves {box-sizing:border-box;height:100%;max-height:none;min-height:0;padding:2px;}:host([compact]) .move-list.svelte-1uaf56g button {min-height:24px;padding:1px 4px;font-size:12px;}:host([compact]) nav.svelte-1uaf56g {grid-column:1 / -1;grid-row:3;margin:0;}:host([compact]) nav.svelte-1uaf56g button:where(.svelte-1uaf56g) {min-width:30px;min-height:28px;}:host([compact]) nav.svelte-1uaf56g .play:where(.svelte-1uaf56g) {min-width:52px;}\n  @media(max-height:350px) {:host([compact]) header.svelte-1uaf56g {grid-column:2;grid-row:1;font-size:11px;gap:4px;}:host([compact]) .board-area.svelte-1uaf56g {grid-row:1 / 3;}:host([compact]) .result.svelte-1uaf56g {padding:1px 4px;font-size:11px;}\n  }\n  @media(prefers-color-scheme:dark) {.viewer.svelte-1uaf56g {--viewer-surface-1:#182521;--viewer-surface-2:#24372f;--viewer-text-primary:#e8eee3;--viewer-text-muted:#a4b5aa;--viewer-border:#374c41;--viewer-border-strong:#577361;--viewer-accent:#9bd4ae;} }\n  @media(max-width:420px) {.viewer.svelte-1uaf56g {padding:12px;}header.svelte-1uaf56g {font-size:14px;} }\n  /* Home colors are optional; standalone compact embeds keep the system palette. */:host([compact]) .viewer.svelte-1uaf56g {--surface-1:var(--page,var(--viewer-surface-1));--surface-2:var(--panel,var(--viewer-surface-2));--text-primary:var(--ink,var(--viewer-text-primary));--text-muted:var(--muted,var(--viewer-text-muted));--border:var(--line,var(--viewer-border));--border-strong:var(--line,var(--viewer-border-strong));--accent:var(--blue,var(--viewer-accent));--radius-sm:0px;--board-light:var(--board-light-home,#e6dfcf);--board-dark:var(--board-dark-home,#77908a);--board-highlight:rgba(76,106,255,.32);background:var(--surface-1);border:0;border-radius:0;padding:0;grid-template-columns:minmax(0,1.5fr) minmax(200px,1fr);grid-template-rows:34px minmax(0,1fr) 40px 32px;gap:0 24px;}:host([compact]) .board-area.svelte-1uaf56g {grid-column:1;grid-row:1 / 3;justify-items:center;background:var(--surface-2);border-block:1px solid var(--border);}:host([compact]) header.svelte-1uaf56g {grid-column:2;grid-row:1;align-items:center;border-top:2px solid var(--accent);}:host([compact]) .result.svelte-1uaf56g {background:var(--signal,var(--accent));color:var(--surface-1);border-radius:0;}:host([compact]) .move-list.svelte-1uaf56g {grid-column:2;grid-row:2;}:host([compact]) .move-list.svelte-1uaf56g .moves {display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:36px;align-content:start;gap:0;padding:0;}:host([compact]) .move-list.svelte-1uaf56g button {text-align:left;border-radius:0;border-bottom:1px solid var(--border);margin:0;padding:0 10px;font:13px ui-monospace,monospace;}:host([compact]) .move-list.svelte-1uaf56g button.more {grid-column:1 / -1;}:host([compact]) .move-list.svelte-1uaf56g button.current {background:var(--blue-bg,var(--surface-2));color:var(--accent);box-shadow:inset 2px 0 var(--accent);}:host([compact]) nav.svelte-1uaf56g {grid-column:1 / -1;grid-row:3;justify-content:center;position:relative;}:host([compact]) nav.svelte-1uaf56g .count:where(.svelte-1uaf56g) {position:absolute;right:0;}:host([compact]) nav.svelte-1uaf56g button:where(.svelte-1uaf56g) {border:0;border-radius:0;background:var(--surface-2);}:host([compact]) nav.svelte-1uaf56g .play:where(.svelte-1uaf56g) {background:var(--text-primary);color:var(--surface-1);}\n  @media(max-width:700px) and (min-height:401px) {:host([compact]) .viewer.svelte-1uaf56g {grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) 26px 106px 44px 44px;gap:4px;}:host([compact]) .board-area.svelte-1uaf56g {grid-column:1;grid-row:1;}:host([compact]) .river.svelte-1uaf56g {grid-row:5;}:host([compact]) header.svelte-1uaf56g {grid-column:1;grid-row:2;}:host([compact]) .move-list.svelte-1uaf56g {grid-column:1;grid-row:3;}:host([compact]) .move-list.svelte-1uaf56g .moves {grid-auto-rows:32px;}:host([compact]) nav.svelte-1uaf56g {grid-row:4;}:host([compact]) nav.svelte-1uaf56g button:where(.svelte-1uaf56g) {min-height:44px;min-width:44px;}\n  }\n  @media(max-height:400px) {:host([compact]) .viewer.svelte-1uaf56g {grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);grid-template-rows:20px minmax(0,1fr) 27px 20px;gap:0 10px;}:host([compact]) .board-area.svelte-1uaf56g {grid-column:1;grid-row:1 / 3;}:host([compact]) header.svelte-1uaf56g {grid-column:2;grid-row:1;font-size:10px;}:host([compact]) .move-list.svelte-1uaf56g {grid-column:2;grid-row:2;}:host([compact]) .move-list.svelte-1uaf56g .moves {grid-auto-rows:25px;}:host([compact]) .move-list.svelte-1uaf56g button {min-height:24px;padding:0 4px;font-size:11px;}:host([compact]) nav.svelte-1uaf56g {grid-row:3;}:host([compact]) nav.svelte-1uaf56g button:where(.svelte-1uaf56g) {min-height:24px;}\n  }\n  @media(prefers-reduced-motion:reduce) {* { animation:none!important;transition:none!important;} }.river.svelte-1uaf56g {height:60px;min-width:0;}:host([compact]) .river.svelte-1uaf56g {grid-column:1 / -1;grid-row:4;height:100%;}\n  @media(min-width:701px) and (min-height:401px) {:host([compact]) .viewer.annotated.svelte-1uaf56g {grid-template-rows:34px minmax(0,1fr) 40px 48px;}:host([compact]) .annotated.svelte-1uaf56g .board-area:where(.svelte-1uaf56g) {grid-row:1 / 3;}:host([compact]) .annotated.svelte-1uaf56g nav:where(.svelte-1uaf56g) {grid-row:3;}\n  }\n  @media(max-width:700px) and (min-height:401px) {:host([compact]) .river.svelte-1uaf56g {grid-row:5;} }"
};
function bc(t, e) {
  An(e, !0), Mn(t, mc);
  const r = () => ns(e.line, "$line", l), n = () => ns(e.preview, "$preview", l), s = () => ns(e.source, "$source", l), i = () => ns(e.seekRequest, "$seekRequest", l), [l, u] = tl();
  let a = /* @__PURE__ */ le(null), c = /* @__PURE__ */ le(""), h = /* @__PURE__ */ le(!1), d = /* @__PURE__ */ le(0), f = /* @__PURE__ */ le(!1), v = /* @__PURE__ */ le(400), b = /* @__PURE__ */ le(400), E = /* @__PURE__ */ le(!1);
  St(() => {
    P(E, e.host.hasAttribute("compact"), !0);
    const x = new MutationObserver(() => {
      P(E, e.host.hasAttribute("compact"), !0);
    });
    return x.observe(e.host, { attributes: !0, attributeFilter: ["compact"] }), () => x.disconnect();
  });
  let m = /* @__PURE__ */ le(void 0), A = /* @__PURE__ */ I(() => o(a) ? o(d) ? o(a).history[o(d) - 1].after : o(a).start : ""), C = /* @__PURE__ */ I(() => r()?.fen === o(A) ? r() : null), K = /* @__PURE__ */ le(pr([])), Y = /* @__PURE__ */ I(() => o(a)?.scores ?? []), te = /* @__PURE__ */ I(() => o(C) ? { ...o(C), mateWinner: null } : o(K)[o(d)] ?? o(Y)[o(d)]), Se = /* @__PURE__ */ I(() => !!o(C) || o(K).some(Boolean) || o(Y).some(Boolean)), ne = /* @__PURE__ */ le(""), q = "", G = -10, Q = null;
  kl(() => {
    const x = o(A), S = o(d), N = o(a);
    wt(() => {
      P(ne, N === Q && Math.abs(S - G) === 1 ? q : "", !0), q = x, G = S, Q = N;
    });
  }), St(() => {
    o(a), wt(() => {
      P(K, [], !0);
    });
  }), St(() => {
    if (o(C)) {
      const x = o(C).mate !== null ? { cp: null, mate: o(C).mate, mateWinner: null } : { cp: o(C).cp ?? 0, mate: null, mateWinner: null };
      wt(() => {
        o(K)[o(d)] = x;
      });
    }
  });
  let Ae = /* @__PURE__ */ le(!1);
  St(() => {
    const x = window.matchMedia("(prefers-reduced-motion: reduce)"), S = () => {
      P(Ae, x.matches, !0);
    };
    return S(), x.addEventListener("change", S), () => x.removeEventListener("change", S);
  });
  let Fe = /* @__PURE__ */ I(() => !!o(C) && n() && !o(Ae)), qe = /* @__PURE__ */ le(null), Be = /* @__PURE__ */ I(() => o(Fe) && o(qe)?.root === o(A) ? o(qe).before : o(A)), at = /* @__PURE__ */ I(() => {
    if (!o(Be)) return null;
    const x = new un(o(Be));
    return x.isCheck() ? x.board().flat().find((S) => S?.type === "k" && S.color === x.turn())?.square ?? null : null;
  });
  St(() => {
    const x = o(A), S = o(Fe);
    if (P(qe, null), !S || !x) return;
    let N = 0, W = new un(x), oe = [];
    const ye = () => {
      if (N >= Math.min(6, oe.length) && (N = 0, W = new un(x), oe = wt(() => [...o(C)?.pv ?? []])), !oe.length) {
        P(qe, null);
        return;
      }
      try {
        const xe = oe[N], dt = W.fen(), rt = W.move({
          from: xe.slice(0, 2),
          to: xe.slice(2, 4),
          promotion: xe[4]
        });
        P(
          qe,
          {
            piece: rt.color === "w" ? rt.piece.toUpperCase() : rt.piece,
            from: rt.from,
            to: rt.to,
            key: x + N + xe,
            root: x,
            before: dt
          },
          !0
        ), N++;
      } catch {
        N = 0, W = new un(x), P(qe, null);
      }
    };
    ye();
    const pe = setInterval(ye, 850);
    return () => clearInterval(pe);
  });
  let ot = /* @__PURE__ */ I(() => o(a)?.clocks[o(d)]), Ut = /* @__PURE__ */ I(() => o(a)?.times[o(d)]), de, _e = /* @__PURE__ */ I(() => o(a) ? {
    ...o(a).tab,
    currentId: o(d) ? String(o(d)) : "root"
  } : null);
  function we(x) {
    let S = 0;
    const N = new ResizeObserver(() => {
      cancelAnimationFrame(S), S = requestAnimationFrame(() => {
        P(v, x.clientWidth, !0), P(b, x.clientHeight, !0);
      });
    });
    return N.observe(x), {
      destroy() {
        N.disconnect(), cancelAnimationFrame(S);
      }
    };
  }
  St(() => {
    const { pgn: x, src: S, admitted: N, controlled: W } = s(), oe = new AbortController();
    wt(() => {
      P(f, !1), P(a, null), P(c, ""), P(d, 0), P(h, !!S);
    });
    const ye = (pe) => {
      if (!oe.signal.aborted) {
        try {
          pe.trim() && P(a, _i(pe), !0);
        } catch {
          P(c, "Unable to read this PGN. Check the moves and try again.");
        }
        P(h, !1);
      }
    };
    return W ? (P(a, W.game, !0), P(h, !1)) : N ? (P(a, N.game, !0), P(h, !1)) : S ? fetch(S, { signal: oe.signal }).then((pe) => {
      if (!pe.ok) throw new Error(String(pe.status));
      return pe.text();
    }).then(ye).catch(() => {
      oe.signal.aborted || (P(c, "Unable to load this game."), P(h, !1));
    }) : ye(x), () => oe.abort();
  }), St(() => {
    const x = i(), S = s();
    o(a) && x !== de && wt(() => {
      x.source === S && Ue(x.ply), de = x;
    });
  }), St(() => {
    o(d), o(A), o(f), s(), wt(e.changed);
  });
  function Je() {
    return { ply: o(d), fen: o(A), playing: o(f) };
  }
  function Ce(x, S) {
    const N = _i(x.pgn);
    e.source.set({
      pgn: x.pgn,
      src: "",
      controlled: { envelope: x, loadId: S, game: N }
    });
  }
  function lt(x) {
    if (!o(a)) throw new TypeError("No game loaded");
    if (!Number.isSafeInteger(x) || x < 0 || x > o(a).history.length) throw new RangeError("Ply is outside the main line");
    Ue(x);
  }
  function sr() {
    if (!o(a)) throw new TypeError("No game loaded");
    o(d) === o(a).history.length && P(d, 0), P(f, o(a).history.length > 0);
  }
  function et() {
    P(f, !1);
  }
  St(() => {
    if (!o(f) || !o(a)) return;
    const x = setInterval(
      () => {
        o(a) && o(d) < o(a).history.length && bl(d), (!o(a) || o(d) >= o(a).history.length) && P(f, !1);
      },
      700
    );
    return () => clearInterval(x);
  }), St(() => {
    if (!o(a)) return;
    o(
      v
      // Recenter the selection when responsive move rows reflow.
    ), e.host.dispatchEvent(new CustomEvent("rungine-position", {
      detail: { ply: o(d), fen: o(A) },
      bubbles: !0,
      composed: !0
    }));
    let x = !1;
    return Il().then(() => {
      if (x || !o(m)) return;
      const S = o(m).querySelector(".moves"), N = S?.querySelector(".current");
      if (!S) return;
      if (!N) {
        o(d) === 0 && (S.scrollTop = 0);
        return;
      }
      const W = N.getBoundingClientRect(), oe = S.getBoundingClientRect();
      S.scrollTop += W.top - oe.top - S.clientTop - (S.clientHeight - W.height) / 2;
    }), () => {
      x = !0;
    };
  });
  function Ue(x) {
    P(f, !1), P(d, Math.max(0, Math.min(o(a)?.history.length ?? 0, x)), !0);
  }
  function ut(x) {
    const S = {
      ArrowLeft: o(d) - 1,
      ArrowRight: o(d) + 1,
      Home: 0,
      End: o(a)?.history.length ?? 0
    };
    x.key in S && (x.preventDefault(), Ue(S[x.key]));
  }
  var Pr = { position: Je, loadEnvelope: Ce, seek: lt, play: sr, pause: et }, tt = _c();
  let ir;
  var qr = j(tt);
  {
    var Rr = (x) => {
      var S = ac();
      V(x, S);
    }, Or = (x) => {
      var S = oc(), N = j(S);
      ue(() => Ie(N, o(c))), V(x, S);
    }, T = (x) => {
      var S = pc(), N = jn(S), W = j(N), oe = j(W), ye = j(oe), pe = H(oe, 2), xe = j(pe), dt = H(W), rt = j(dt), se = H(N, 2), ie = j(se), $e = H(se, 2), re = j($e), ce = j(re);
      {
        var ze = (k) => {
          var me = lc(), ve = j(me);
          {
            let Ge = /* @__PURE__ */ I(() => o(te)?.cp ?? null), an = /* @__PURE__ */ I(() => o(te)?.mate ?? null), We = /* @__PURE__ */ I(() => o(te)?.mateWinner ?? null);
            nc(ve, {
              get cp() {
                return o(Ge);
              },
              get mate() {
                return o(an);
              },
              get mateWinner() {
                return o(We);
              }
            });
          }
          V(k, me);
        };
        Ne(ce, (k) => {
          o(Se) && k(ze);
        });
      }
      var Me = H(ce, 2);
      {
        let k = /* @__PURE__ */ I(() => o(qe) ? "" : o(ne)), me = /* @__PURE__ */ I(() => !o(qe) && !!o(ne)), ve = /* @__PURE__ */ I(() => o(d) ? o(_e).nodes[String(o(d))].uci : null), Ge = /* @__PURE__ */ I(() => Math.max(o(E) ? 4 : 12, Math.min(o(E) ? 80 : 44, (o(v) - (o(Se) ? o(E) ? 12 : 32 : 0) - 20) / 8, o(E) ? (o(b) - 2) / 8 : 80)));
        Wu(Me, {
          get fen() {
            return o(Be);
          },
          get motionFrom() {
            return o(k);
          },
          get animateMove() {
            return o(me);
          },
          get checkSquare() {
            return o(at);
          },
          get ghost() {
            return o(qe);
          },
          get lastMove() {
            return o(ve);
          },
          get size() {
            return o(Ge);
          }
        });
      }
      gs($e, (k) => we?.(k));
      var vt = H($e, 2);
      {
        var zt = (k) => {
          var me = hc(), ve = j(me);
          {
            var Ge = (M) => {
              var Qt = uc(), mr = H(j(Qt)), Fr = j(mr);
              ue(() => Ie(Fr, o(ot).w)), V(M, Qt);
            };
            Ne(ve, (M) => {
              o(ot)?.w && M(Ge);
            });
          }
          var an = H(ve, 2);
          {
            var We = (M) => {
              var Qt = cc(), mr = H(j(Qt)), Fr = j(mr);
              ue(() => Ie(Fr, o(ot).b)), V(M, Qt);
            };
            Ne(an, (M) => {
              o(ot)?.b && M(We);
            });
          }
          var Xn = H(an, 2);
          {
            var Jn = (M) => {
              var Qt = fc(), mr = H(j(Qt)), Fr = j(mr);
              ue(() => Ie(Fr, o(Ut))), V(M, Qt);
            };
            Ne(Xn, (M) => {
              o(Ut) && M(Jn);
            });
          }
          V(k, me);
        };
        Ne(vt, (k) => {
          (o(ot)?.w || o(ot)?.b || o(Ut)) && k(zt);
        });
      }
      var Ht = H(vt, 2), Rt = j(Ht), Gt = H(Rt, 2), kt = H(Gt, 2), ar = j(kt), He = j(ar);
      {
        var or = (k) => {
          var me = dc();
          V(k, me);
        }, Wt = (k) => {
          var me = vc();
          V(k, me);
        };
        Ne(He, (k) => {
          o(f) ? k(or) : k(Wt, -1);
        });
      }
      var Et = H(ar, 1, !0), Ot = H(kt, 2), _r = H(Ot, 2), Tn = H(_r, 2), In = j(Tn), _ = H(Ht, 2), ge = j(_);
      Iu(ge, {
        get scores() {
          return o(Y);
        },
        get ply() {
          return o(d);
        },
        get total() {
          return o(a).history.length;
        },
        onSeek: Ue
      });
      var ke = H(_, 2), Vt = j(ke);
      {
        let k = /* @__PURE__ */ I(() => o(E) ? 24 : void 0);
        Ju(Vt, {
          get tab() {
            return o(_e);
          },
          get limit() {
            return o(k);
          },
          onSelect: (me) => Ue(me === "root" ? 0 : Number(me))
        });
      }
      Jl(ke, (k) => P(m, k), () => o(m)), ue(
        (k) => {
          D(W, "title", "".concat(o(a).headers.White ?? "White", " vs ").concat(o(a).headers.Black ?? "Black")), Ie(ye, o(a).headers.White ?? "White"), Ie(xe, o(a).headers.Black ?? "Black"), Ie(rt, o(a).headers.Result ?? "*"), Ie(ie, k), Rt.disabled = o(d) === 0, Gt.disabled = o(d) === 0, D(kt, "aria-label", o(f) ? "Pause" : "Play"), Ie(Et, o(f) ? "Pause" : "Play"), Ot.disabled = o(d) === o(a).history.length, _r.disabled = o(d) === o(a).history.length, Ie(In, "".concat(o(d) ?? "", " / ").concat(o(a).history.length ?? ""));
        },
        [
          () => [
            o(a).headers.Event,
            o(a).headers.Date?.includes("?") ? "" : o(a).headers.Date?.replaceAll(".", "·")
          ].filter(Boolean).join(" · ")
        ]
      ), De("keydown", Rt, ut), De("click", Rt, () => Ue(0)), De("keydown", Gt, ut), De("click", Gt, () => Ue(o(d) - 1)), De("keydown", kt, ut), De("click", kt, () => {
        o(d) === o(a).history.length && P(d, 0), P(f, !o(f));
      }), De("keydown", Ot, ut), De("click", Ot, () => Ue(o(d) + 1)), De("keydown", _r, ut), De("click", _r, () => Ue(o(a).history.length)), V(x, S);
    }, R = (x) => {
      var S = gc();
      V(x, S);
    };
    Ne(qr, (x) => {
      o(h) ? x(Rr) : o(c) ? x(Or, 1) : o(a) && o(_e) ? x(T, 2) : x(R, -1);
    });
  }
  ue(
    (x) => {
      ir = $t(tt, 1, "viewer svelte-1uaf56g", null, ir, x), D(tt, "data-fen", o(A)), D(tt, "data-ply", o(d)), D(tt, "data-analysis-fen", o(C) ? o(A) : void 0), D(tt, "data-game-id", (s().controlled?.envelope ?? s().admitted?.selected)?.gameId), D(tt, "data-run-id", (s().controlled?.envelope ?? s().admitted?.selected)?.runId);
    },
    [
      () => ({
        annotated: !!o(a)?.scores.some(Boolean) || !!o(a)?.clocks.some((x) => x.w || x.b)
      })
    ]
  ), V(t, tt);
  var F = Cn(Pr);
  return u(), F;
}
Ps(["keydown", "click"]);
const wc = 256 * 1024, bs = 192 * 1024, yc = 128, xc = new TextEncoder();
function Dt(t) {
  throw new TypeError("Invalid GameEnvelope: ".concat(t));
}
function Rs(t, e) {
  return (t === null || typeof t != "object" || Array.isArray(t)) && Dt(e), t;
}
function aa(t, e) {
  return (typeof t != "number" || !Number.isSafeInteger(t) || t < 0) && Dt(e), t;
}
function ks(t, e) {
  return (typeof t != "string" || !t.length || t.length > 256 || [...t].length > yc || /[\u0000-\u001f\u007f]/u.test(t)) && Dt(e), t;
}
function Ri(t, e, r) {
  return (typeof t != "string" || t.length > r || xc.encode(t).length > r) && Dt(e), t;
}
function uo(t, e) {
  return (typeof t != "string" || !/^[a-f0-9]{64}$/.test(t)) && Dt(e), t;
}
function oa(t, e) {
  const r = Rs(t, e);
  return {
    name: r.name === null ? null : Ri(r.name, "".concat(e, ".name"), 256),
    version: r.version === null ? null : ks(r.version, "".concat(e, ".version")),
    binarySha256: r.binarySha256 === null ? null : uo(r.binarySha256, "".concat(e, ".binarySha256"))
  };
}
function kc(t) {
  const e = Rs(t, "provenance");
  return e.kind !== "inline" && e.kind !== "runner-live-feed" && Dt("provenance.kind"), {
    kind: e.kind,
    sourceId: e.sourceId === null ? null : ks(e.sourceId, "provenance.sourceId"),
    white: oa(e.white, "provenance.white"),
    black: oa(e.black, "provenance.black")
  };
}
function Ec(t) {
  if (t == null) return null;
  const e = Rs(t, "score");
  return (e.unit !== "cp" && e.unit !== "mate" || e.pov !== "white" || e.bound !== "exact" && e.bound !== "lower" && e.bound !== "upper" || typeof e.value != "number" || !Number.isSafeInteger(e.value) || e.unit === "mate" && e.value === 0) && Dt("score"), { unit: e.unit, value: e.value, pov: "white", bound: e.bound };
}
function Sc(t, e) {
  return Ri(t, "serialized bytes", e), Rs(JSON.parse(t), "object");
}
function Ac(t) {
  return t === "1-0" || t === "0-1" || t === "1/2-1/2";
}
function mi(t) {
  const e = Sc(t, wc);
  e.version !== 1 && Dt("version");
  const r = {
    version: 1,
    runId: ks(e.runId, "runId"),
    gameId: ks(e.gameId, "gameId"),
    epoch: aa(e.epoch, "epoch"),
    revision: aa(e.revision, "revision"),
    pgn: Ri(e.pgn, "pgn", bs),
    contentSha256: uo(e.contentSha256, "contentSha256"),
    provenance: kc(e.provenance),
    score: Ec(e.score)
  };
  return e.state === "finished" ? (Ac(e.result) || Dt("finished result"), { ...r, state: e.state, result: e.result }) : (e.state !== "scheduled" && e.state !== "running" && e.state !== "interrupted" && Dt("state"), e.result !== void 0 && e.result !== null && Dt("non-final result"), { ...r, state: e.state, result: null });
}
const la = 512, Qs = 4 * 1024 * 1024, Cc = 1024 * 1024;
class en extends Error {
  constructor(e, r, n) {
    const s = n instanceof Error ? n.message : String(n);
    super(s, { cause: n }), this.name = "PackAdmissionError", this.code = e, this.runId = r?.runId ?? null, this.gameId = r?.gameId ?? null;
  }
  toJSON() {
    return { code: this.code, runId: this.runId, gameId: this.gameId, cause: this.message };
  }
}
function Ye(t, e, r) {
  throw new en(t, e, r);
}
function ua(t) {
  if (!t || typeof t != "object" || Array.isArray(t)) throw new TypeError("Expected an object");
  return t;
}
function Mc(t) {
  if (typeof t != "string" || t.length > 512 || !t.endsWith(".pgn") || t.split("/").some((e) => e.length > 128 || !/^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(e) || e.endsWith(".") || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(e)))
    throw new TypeError("Expected a safe relative PGN filename");
  return t;
}
async function ca(t, e, r) {
  if (t instanceof Uint8Array)
    return t.byteLength > e && Ye("size", r, "Decoded bytes exceed ".concat(e)), new Uint8Array(t);
  (!t.ok || !t.body) && Ye("load", r, "Unreadable response (".concat(t.status, ")"));
  const n = t.body.getReader(), s = new Uint8Array(e);
  let i = 0;
  try {
    for (; ; ) {
      const { value: l, done: u } = await n.read();
      if (u) break;
      i + l.byteLength > e && Ye("size", r, "Decoded bytes exceed ".concat(e)), s.set(l, i), i += l.byteLength;
    }
  } catch (l) {
    throw await n.cancel().catch(() => {
    }), l;
  } finally {
    n.releaseLock();
  }
  return s.slice(0, i);
}
function fa(t, e) {
  try {
    return new TextDecoder("utf-8", { fatal: !0, ignoreBOM: !0 }).decode(t);
  } catch (r) {
    return Ye("utf8", e, r);
  }
}
async function Tc(t, e, r) {
  let n;
  try {
    const d = ua(JSON.parse(fa(await ca(t, Cc, null), null)));
    (d.version !== 1 || !Array.isArray(d.games) || !d.games.length || d.games.length > la) && Ye("manifest", null, "Expected version 1 and 1–".concat(la, " games")), n = d.games;
  } catch (d) {
    if (d instanceof en) throw d;
    return Ye("manifest", null, d);
  }
  const s = /* @__PURE__ */ new Set();
  let i = 0;
  const l = n.map((d) => {
    let f = null;
    try {
      const v = ua(d);
      f = { runId: typeof v.runId == "string" ? v.runId : "", gameId: typeof v.sourceGameId == "string" ? v.sourceGameId : "" };
      const b = mi(JSON.stringify({
        version: 1,
        ...f,
        epoch: 0,
        revision: 0,
        state: "interrupted",
        result: null,
        pgn: "",
        contentSha256: v.contentSha256,
        provenance: v.provenance
      })), E = JSON.stringify([b.runId, b.gameId]);
      s.has(E) && Ye("duplicate", f, "Repeated (runId, gameId)"), s.add(E);
      let m;
      try {
        m = Mc(v.pgn);
      } catch (A) {
        return Ye("filename", f, A);
      }
      return (typeof v.bytes != "number" || !Number.isSafeInteger(v.bytes) || v.bytes < 0 || v.bytes > bs) && Ye("size", f, "Expected PGN byte count at most ".concat(bs)), i += v.bytes, i > Qs && Ye("size", f, "Decoded PGN total exceeds ".concat(Qs)), { envelope: b, path: m, bytes: v.bytes };
    } catch (v) {
      if (v instanceof en) throw v;
      return Ye("envelope", f, v);
    }
  }), u = r ?? l[0].envelope;
  l.some(({ envelope: d }) => d.runId === u.runId && d.gameId === u.gameId) || Ye("selection", u, "Selected game is absent");
  const a = [];
  let c = 0;
  for (const d of l) {
    const f = d.envelope;
    try {
      const v = await ca(await e(d.path), Math.min(bs, Qs - c), f);
      c += v.byteLength, v.byteLength !== d.bytes && Ye("bytes", f, "Expected ".concat(d.bytes, " PGN bytes, got ").concat(v.byteLength));
      const b = new Uint8Array(await crypto.subtle.digest("SHA-256", v));
      Array.from(b, (A) => A.toString(16).padStart(2, "0")).join("") !== f.contentSha256 && Ye("hash", f, "PGN SHA-256 mismatch");
      const m = fa(v, f);
      a.push(mi(JSON.stringify({ ...f, pgn: m })));
    } catch (v) {
      if (v instanceof en) throw v;
      return Ye("content", f, v);
    }
  }
  const h = a.find((d) => d.runId === u.runId && d.gameId === u.gameId);
  try {
    return { games: a, selected: h, game: _i(h.pgn), integrity: "sha256-verified", independentlyAudited: !1 };
  } catch (d) {
    return Ye("pgn", h, d);
  }
}
let Ic = 0;
class co extends HTMLElement {
  constructor() {
    super();
    U(this, "source", ts({ pgn: "", src: "" }));
    U(this, "seek", ts({ ply: 0, source: ls(this.source) }));
    U(this, "line", ts(null));
    U(this, "preview", ts(!0));
    U(this, "app");
    U(this, "inline", "");
    U(this, "value");
    U(this, "loadRevision", 0);
    U(this, "instanceId", globalThis.crypto?.randomUUID?.() ?? "viewer-".concat(++Ic));
    this.attachShadow({ mode: "open" });
  }
  /** Seek the loaded game's mainline without reloading its PGN. */
  set ply(r) {
    this.seek.set({ ply: r, source: ls(this.source) });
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
    this.loadRevision++, this.app && (Vi(this.app), this.app = void 0);
  }
  attributeChangedCallback() {
    this.update();
  }
  update() {
    this.loadRevision++, this.source.set({ pgn: this.pgn, src: this.getAttribute("src") ?? "" });
  }
  mountViewer() {
    this.app || ni(() => {
      this.app = Dl(bc, { target: this.shadowRoot, props: {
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
    const r = ls(this.source), n = r.controlled?.envelope ?? r.admitted?.selected;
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
    const s = () => r ? { ...r } : this.position(), i = (a, c = "command") => ({
      status: "error",
      code: c,
      message: a instanceof Error ? a.message : String(a),
      snapshot: s()
    }), l = (a, c = "command") => {
      if (r || !this.isConnected || !this.app) return i("Viewer is disconnected or destroyed", "destroyed");
      try {
        return ni(a), { status: "ok", snapshot: s() };
      } catch (h) {
        return i(h, c);
      }
    }, u = (a) => {
      if (r) return i("Viewer is destroyed", "destroyed");
      if (a !== "white" && a !== "black") return i("Expected white or black", "orientation");
      const c = this.setOrientation;
      return typeof c == "function" ? l(() => c.call(this, a)) : { status: "unsupported", snapshot: s() };
    };
    return {
      configure: (a) => {
        if (a.instanceId !== void 0 && (typeof a.instanceId != "string" || !a.instanceId.trim())) throw new TypeError("Expected an instanceId");
        if (a.orientation !== void 0 && a.orientation !== "white" && a.orientation !== "black") throw new TypeError("Expected white or black");
        this.instanceId = a.instanceId ?? this.instanceId, this.mountViewer(), a.orientation && u(a.orientation);
        const c = [
          "load",
          "seek",
          "play",
          "pause",
          "snapshot",
          "destroy",
          ...typeof this.setOrientation == "function" ? ["orientation"] : []
        ];
        return { ...s(), protocolVersion: 1, capabilities: c };
      },
      snapshot: s,
      load: async (a) => {
        if (r || !this.isConnected) return i("Viewer is disconnected or destroyed", "destroyed");
        const c = ++this.loadRevision;
        ++n;
        let h;
        try {
          const d = mi(JSON.stringify(a)), f = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(d.pgn)));
          if (r || c !== this.loadRevision || !this.isConnected) h = { status: "superseded", snapshot: s() };
          else {
            if (Array.from(f, (v) => v.toString(16).padStart(2, "0")).join("") !== d.contentSha256) throw new TypeError("PGN SHA-256 mismatch");
            h = l(() => {
              this.app.loadEnvelope(d, c), this.value = d.pgn;
            }, "load");
          }
        } catch (d) {
          h = i(d, "load");
        }
        return r || this.publish({
          type: "load",
          ...h.snapshot,
          status: h.status,
          ...h.status === "error" ? { code: h.code, message: h.message } : {}
        }), h;
      },
      seek: async (a) => {
        const c = ++n, h = this.loadRevision;
        return await Promise.resolve(), r || c !== n || h !== this.loadRevision ? { status: "superseded", snapshot: s() } : l(() => this.app.seek(a?.ply), "seek");
      },
      play: () => l(() => this.app.play()),
      pause: () => l(() => this.app.pause()),
      setOrientation: u,
      destroy: () => {
        r || (l(() => this.app.pause()), r = s(), ++this.loadRevision, ++n, this.app && (Vi(this.app), this.app = void 0), this.publish({ type: "destroy", ...r }));
      }
    };
  }
  /** Verify the entire archive and parse its selection before committing once.
   * A rejection leaves the current game, cursor and playback untouched.
   */
  async loadPack(r, n, s) {
    const i = ++this.loadRevision;
    try {
      const l = await Tc(r, n, s);
      if (i !== this.loadRevision) throw new en("superseded", s ?? l.selected, "A newer load replaced this request");
      this.value = l.selected.pgn;
      const u = { pgn: this.value, src: "", admitted: l };
      return this.seek.set({ ply: 0, source: u }), this.source.set(u), l;
    } catch (l) {
      const u = l instanceof en ? l : new en("load", s ?? null, l);
      throw this.dispatchEvent(new CustomEvent("rungine-pack-error", { detail: u.toJSON(), bubbles: !0, composed: !0 })), u;
    }
  }
}
U(co, "observedAttributes", ["pgn", "src"]);
customElements.get("rungine-viewer") || customElements.define("rungine-viewer", co);
const qc = 1, Ys = /* @__PURE__ */ new WeakMap();
function Rc(t, e = {}) {
  const r = t.viewerController;
  if (t.localName !== "rungine-viewer" || !t.isConnected || !r)
    throw new TypeError("createViewer requires a connected rungine-viewer element");
  if (Ys.has(t)) throw new TypeError("This element already has a controller");
  const n = r.configure(e), s = /* @__PURE__ */ new Set();
  let i = !1;
  const l = {
    ready: Promise.resolve(n),
    load: (u) => r.load(u),
    seek: (u) => r.seek(u),
    play: () => r.play(),
    pause: () => r.pause(),
    setOrientation: (u) => r.setOrientation(u),
    snapshot: () => r.snapshot(),
    on(u, a) {
      if (i) return () => {
      };
      const c = (d) => {
        const f = d.detail;
        f.type === u && a(f);
      }, h = () => {
        t.removeEventListener("rungine-controller", c), s.delete(h);
      };
      return t.addEventListener("rungine-controller", c), s.add(h), h;
    },
    destroy() {
      if (!i) {
        i = !0, r.destroy();
        for (const u of s) u();
        Ys.delete(t);
      }
    }
  };
  return Ys.set(t, l), queueMicrotask(() => {
    i || t.dispatchEvent(new CustomEvent("rungine-controller", {
      detail: { type: "ready", ...n },
      bubbles: !0,
      composed: !0
    }));
  }), l;
}
export {
  qc as VIEWER_PROTOCOL_VERSION,
  Rc as createViewer
};

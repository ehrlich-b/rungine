// SIMD128 integer kernels. Go owns the imported linear memory; no allocator,
// C runtime, data segments, or private memory are used. Widths are multiples
// of 16; destinations may exactly alias their source or be disjoint.
#include <stdint.h>
#include <wasm_simd128.h>

static inline v128_t row32(const int16_t *p) {
    return wasm_i32x4_extend_low_i16x8(wasm_v128_load64_zero(p));
}
#define LOAD16(p) wasm_v128_load(p)
#define LOAD32(p) wasm_v128_load(p)
#define ROW16(p) wasm_v128_load(p)
#define ROW32(p) row32(p)
#define ADD16(a,b) wasm_i16x8_add(a,b)
#define SUB16(a,b) wasm_i16x8_sub(a,b)
#define ADD32(a,b) wasm_i32x4_add(a,b)
#define SUB32(a,b) wasm_i32x4_sub(a,b)
// op: 0 add, 1 subtract, 2 move, 3 capture, 4 castle.
#define UPDATE(BITS, STEP, TYPE) \
void update##BITS(TYPE *dst, const TYPE *src, const int16_t *r1, \
                  const int16_t *r2, const int16_t *a1, const int16_t *a2, \
                  uint32_t n, uint32_t op) { \
    for (uint32_t i=0; i<n; i+=STEP) { \
        v128_t x = LOAD##BITS(src+i); \
        if (op==0) x=ADD##BITS(x,ROW##BITS(a1+i)); \
        else if (op==1) x=SUB##BITS(x,ROW##BITS(r1+i)); \
        else { \
            x=SUB##BITS(x,ROW##BITS(r1+i)); \
            if (op>=3) x=SUB##BITS(x,ROW##BITS(r2+i)); \
            x=ADD##BITS(x,ROW##BITS(a1+i)); \
            if (op==4) x=ADD##BITS(x,ROW##BITS(a2+i)); \
        } \
        wasm_v128_store(dst+i,x); \
    } \
}
UPDATE(16,8,int16_t)
UPDATE(32,4,int32_t)

static inline v128_t products(v128_t x, v128_t w) {
    x=wasm_i32x4_min(wasm_i32x4_max(x,wasm_i32x4_splat(0)),wasm_i32x4_splat(255));
    return wasm_i32x4_mul(wasm_i32x4_mul(x,x),w);
}
static inline v128_t sum64(v128_t sum, v128_t p) {
    sum=wasm_i64x2_add(sum,wasm_i64x2_extend_low_i32x4(p));
    return wasm_i64x2_add(sum,wasm_i64x2_extend_high_i32x4(p));
}
int64_t dot16(const int16_t *a, const int16_t *b, const int16_t *w, uint32_t n) {
    v128_t sum=wasm_i64x2_splat(0);
    for (uint32_t i=0;i<n;i+=4) {
        sum=sum64(sum,products(row32(a+i),row32(w+i)));
        sum=sum64(sum,products(row32(b+i),row32(w+n+i)));
    }
    return wasm_i64x2_extract_lane(sum,0)+wasm_i64x2_extract_lane(sum,1);
}
int64_t dot32(const int32_t *a, const int32_t *b, const int16_t *w, uint32_t n) {
    v128_t sum=wasm_i64x2_splat(0);
    for (uint32_t i=0;i<n;i+=4) {
        sum=sum64(sum,products(wasm_v128_load(a+i),row32(w+i)));
        if (b) sum=sum64(sum,products(wasm_v128_load(b+i),row32(w+n+i)));
    }
    return wasm_i64x2_extract_lane(sum,0)+wasm_i64x2_extract_lane(sum,1);
}

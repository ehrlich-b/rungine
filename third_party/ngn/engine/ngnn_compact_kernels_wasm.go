//go:build wasm && ngn_simd

package engine

import "unsafe"

// Calls are synchronous and cannot grow Go memory or retain these pointers.
// The SIMD instance imports the same WebAssembly.Memory exported by Go.
//
//go:noescape
//go:wasmimport ngnsimd update16
func simdUpdate16(dst, src, r1, r2, a1, a2 unsafe.Pointer, n, op uint32)

//go:noescape
//go:wasmimport ngnsimd dot16
func simdDot16(us, them, weights unsafe.Pointer, n uint32) int64

func ngnn16AddRow(acc []int16, row []int16) {
	simdUpdate16(unsafe.Pointer(&acc[0]), unsafe.Pointer(&acc[0]), nil, nil, unsafe.Pointer(&row[0]), nil, uint32(len(row)), 0)
}
func ngnn16SubRow(acc []int16, row []int16) {
	simdUpdate16(unsafe.Pointer(&acc[0]), unsafe.Pointer(&acc[0]), unsafe.Pointer(&row[0]), nil, nil, nil, uint32(len(row)), 1)
}
func ngnn16MoveRows(dst, src []int16, remove, add []int16) {
	simdUpdate16(unsafe.Pointer(&dst[0]), unsafe.Pointer(&src[0]), unsafe.Pointer(&remove[0]), nil, unsafe.Pointer(&add[0]), nil, uint32(len(add)), 2)
}
func ngnn16MovePair(dst, src []int16, removeUs, addUs, removeThem, addThem []int16) {
	h := len(addUs)
	ngnn16MoveRows(dst[:h], src[:h], removeUs, addUs)
	ngnn16MoveRows(dst[h:], src[h:], removeThem, addThem)
}
func ngnn16CaptureRows(dst, src []int16, remove, capture, add []int16) {
	simdUpdate16(unsafe.Pointer(&dst[0]), unsafe.Pointer(&src[0]), unsafe.Pointer(&remove[0]), unsafe.Pointer(&capture[0]), unsafe.Pointer(&add[0]), nil, uint32(len(add)), 3)
}
func ngnn16CapturePair(dst, src []int16, removeUs, captureUs, addUs, removeThem, captureThem, addThem []int16) {
	h := len(addUs)
	ngnn16CaptureRows(dst[:h], src[:h], removeUs, captureUs, addUs)
	ngnn16CaptureRows(dst[h:], src[h:], removeThem, captureThem, addThem)
}
func ngnn16CastleRows(dst, src []int16, removeKing, removeRook, addKing, addRook []int16) {
	simdUpdate16(unsafe.Pointer(&dst[0]), unsafe.Pointer(&src[0]), unsafe.Pointer(&removeKing[0]), unsafe.Pointer(&removeRook[0]), unsafe.Pointer(&addKing[0]), unsafe.Pointer(&addRook[0]), uint32(len(addKing)), 4)
}
func ngnn16OutputSmall(us, them []int16, weights []int16) int64 {
	return simdDot16(unsafe.Pointer(&us[0]), unsafe.Pointer(&them[0]), unsafe.Pointer(&weights[0]), uint32(len(us)))
}

//go:build wasm && ngn_simd

package engine

import "unsafe"

// Calls are synchronous and cannot grow Go memory or retain these pointers.
// The SIMD instance imports the same WebAssembly.Memory exported by Go.
//
//go:noescape
//go:wasmimport ngnsimd update32
func simdUpdate32(dst, src, r1, r2, a1, a2 unsafe.Pointer, n, op uint32)

//go:noescape
//go:wasmimport ngnsimd dot32
func simdDot32(us, them, weights unsafe.Pointer, n uint32) int64

const ngnn1KernelBackend = "simd128"

func ngnn1AddRow(acc []int32, row []int16) {
	simdUpdate32(unsafe.Pointer(&acc[0]), unsafe.Pointer(&acc[0]), nil, nil, unsafe.Pointer(&row[0]), nil, uint32(len(row)), 0)
}
func ngnn1SubRow(acc []int32, row []int16) {
	simdUpdate32(unsafe.Pointer(&acc[0]), unsafe.Pointer(&acc[0]), unsafe.Pointer(&row[0]), nil, nil, nil, uint32(len(row)), 1)
}
func ngnn1MoveRows(dst, src []int32, remove, add []int16) {
	simdUpdate32(unsafe.Pointer(&dst[0]), unsafe.Pointer(&src[0]), unsafe.Pointer(&remove[0]), nil, unsafe.Pointer(&add[0]), nil, uint32(len(add)), 2)
}
func ngnn1MovePair(dst, src []int32, removeUs, addUs, removeThem, addThem []int16) {
	h := len(addUs)
	ngnn1MoveRows(dst[:h], src[:h], removeUs, addUs)
	ngnn1MoveRows(dst[h:], src[h:], removeThem, addThem)
}
func ngnn1CaptureRows(dst, src []int32, remove, capture, add []int16) {
	simdUpdate32(unsafe.Pointer(&dst[0]), unsafe.Pointer(&src[0]), unsafe.Pointer(&remove[0]), unsafe.Pointer(&capture[0]), unsafe.Pointer(&add[0]), nil, uint32(len(add)), 3)
}
func ngnn1CapturePair(dst, src []int32, removeUs, captureUs, addUs, removeThem, captureThem, addThem []int16) {
	h := len(addUs)
	ngnn1CaptureRows(dst[:h], src[:h], removeUs, captureUs, addUs)
	ngnn1CaptureRows(dst[h:], src[h:], removeThem, captureThem, addThem)
}
func ngnn1CastleRows(dst, src []int32, removeKing, removeRook, addKing, addRook []int16) {
	simdUpdate32(unsafe.Pointer(&dst[0]), unsafe.Pointer(&src[0]), unsafe.Pointer(&removeKing[0]), unsafe.Pointer(&removeRook[0]), unsafe.Pointer(&addKing[0]), unsafe.Pointer(&addRook[0]), uint32(len(addKing)), 4)
}
func ngnn1OutputSmall(us, them []int32, weights []int16) int64 {
	return simdDot32(unsafe.Pointer(&us[0]), unsafe.Pointer(&them[0]), unsafe.Pointer(&weights[0]), uint32(len(us)))
}
func ngnn1Dot(acc []int32, weights []int16) int64 {
	return simdDot32(unsafe.Pointer(&acc[0]), nil, unsafe.Pointer(&weights[0]), uint32(len(weights)))
}

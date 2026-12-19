/**
 * Format angka menjadi mata uang Rupiah standar ActionVerse: "Rp 1.250.000"
 */
export function formatRupiah(amount) {
  const numeric = Number(amount) || 0
  return `Rp ${Math.round(numeric).toLocaleString('id-ID')}`
}

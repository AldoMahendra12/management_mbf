import { dedupeById } from './supabase-pagination';

export interface EggStockBalance {
  horn: number;  // Telur Ayam Horn - Merah (kg)
  krem: number;  // Telur Ayam Horn - Krem (kg)
  arab: number;  // Telur Ayam Arab (butir)
  puyuh: number; // Telur Puyuh (butir)
}

export interface EggStockBreakdownItem {
  stokAwal: number;
  masuk: number;
  keluar: number;
  saldo: number;
}

export interface EggStockSummary {
  balance: EggStockBalance;
  breakdown: Record<keyof EggStockBalance, EggStockBreakdownItem>;
  processedCount: number;
  skippedDuplicateCount: number;
  warnings: string[];
}

export interface EggTransactionLike {
  id?: string | number | null;
  jenis_transaksi?: string | null;
  jumlah_kg?: number | string | null;
  keterangan?: string | null;
}

export type EggTransactionDirection = 'stok_awal' | 'add' | 'sub' | 'unknown';

export const EGG_UNIT_MULTIPLIERS = {
  horn: 15,  // 1 ikat = 15 kg
  krem: 15,  // 1 ikat = 15 kg
  arab: 300, // 1 ikat = 300 butir
  puyuh: 10, // 1 ikat = 10 butir
} as const;

export function normalizeStockNumber(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const rounded = Math.round(value * 1000) / 1000;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function classifyEggTransaction(jenisTransaksi?: string | null): EggTransactionDirection {
  const type = (jenisTransaksi || '').toLowerCase().trim();
  if (!type) return 'unknown';
  if (type.includes('stok awal')) return 'stok_awal';
  if (type.includes('jual') || type.includes('keluar')) return 'sub';
  if (
    type.includes('terima') ||
    type.includes('beli') ||
    type.includes('setoran') ||
    type.includes('masuk')
  ) {
    return 'add';
  }
  return 'unknown';
}

export function resolveEggBucket(
  typeRaw?: string | null,
  gradeRaw?: string | null
): keyof EggStockBalance | null {
  const type = (typeRaw || '').toLowerCase().trim();
  const grade = (gradeRaw || '').toLowerCase().trim();

  if (type === 'telur ayam arab' || type.includes('arab')) return 'arab';
  if (type === 'telur puyuh' || type.includes('puyuh')) return 'puyuh';
  if (type === 'telur ayam horn' || type.includes('horn')) {
    if (grade === 'krem') return 'krem';
    if (grade === 'merah' || grade === '') return 'horn';
    return null;
  }
  return null;
}

function resolveLegacyEggBucket(keterangan: string): keyof EggStockBalance | null {
  const ket = keterangan.toLowerCase();
  if (ket.includes('jenis: telur ayam arab')) return 'arab';
  if (ket.includes('jenis: telur puyuh')) return 'puyuh';
  if (ket.includes('jenis: telur ayam horn - krem') || ket.includes('telur krem')) return 'krem';
  if (
    ket.includes('jenis: telur ayam horn') ||
    ket.includes('telur merah') ||
    !ket.includes('jenis:')
  ) {
    return 'horn';
  }
  return null;
}

function applyDelta(
  item: EggStockBreakdownItem,
  direction: EggTransactionDirection,
  qty: number
) {
  if (direction === 'stok_awal') {
    item.stokAwal += qty;
    item.saldo += qty;
  } else if (direction === 'add') {
    item.masuk += qty;
    item.saldo += qty;
  } else if (direction === 'sub') {
    item.keluar += qty;
    item.saldo -= qty;
  }
}

/**
 * Single source of truth for egg stock calculation.
 * Formula: saldoAkhir = saldoSebelumnya + stokAwal + stokMasuk - stokKeluar
 * Preserves negative balances (never clamps to 0) and deduplicates by transaction `id`.
 */
export function calculateEggStockSummary(
  transactions: EggTransactionLike[] = [],
  initialBalance: Partial<EggStockBalance> = {}
): EggStockSummary {
  const breakdown: Record<keyof EggStockBalance, EggStockBreakdownItem> = {
    horn: { stokAwal: 0, masuk: 0, keluar: 0, saldo: Number(initialBalance.horn) || 0 },
    krem: { stokAwal: 0, masuk: 0, keluar: 0, saldo: Number(initialBalance.krem) || 0 },
    arab: { stokAwal: 0, masuk: 0, keluar: 0, saldo: Number(initialBalance.arab) || 0 },
    puyuh: { stokAwal: 0, masuk: 0, keluar: 0, saldo: Number(initialBalance.puyuh) || 0 },
  };

  const warnings: string[] = [];
  const { unique, skippedDuplicates } = dedupeById(transactions);

  for (const tx of unique) {
    if (!tx) continue;
    const direction = classifyEggTransaction(tx.jenis_transaksi);
    if (direction === 'unknown') {
      warnings.push(`Jenis transaksi tidak dikenali (${tx.id ?? 'tanpa-id'}): "${tx.jenis_transaksi ?? ''}"`);
      continue;
    }

    const keterangan = tx.keterangan || '';
    if (keterangan.includes('| JSON:')) {
      try {
        const jsonRaw = keterangan.split('| JSON:')[1];
        const items = JSON.parse(jsonRaw);
        if (!Array.isArray(items)) {
          throw new Error('Payload JSON bukan array');
        }
        for (const item of items) {
          const qty = Number(item?.qty) || 0;
          if (qty === 0) continue;
          const bucket = resolveEggBucket(item?.type, item?.grade);
          if (!bucket) {
            warnings.push(
              `Jenis/grade telur tidak dikenali (${tx.id ?? 'tanpa-id'}): "${item?.type ?? ''}" / "${item?.grade ?? ''}"`
            );
            continue;
          }
          applyDelta(breakdown[bucket], direction, qty);
        }
        continue;
      } catch (err: any) {
        warnings.push(`Gagal parse JSON transaksi (${tx.id ?? 'tanpa-id'}): ${err?.message || err}`);
      }
    }

    const amount = Number(tx.jumlah_kg) || 0;
    if (amount === 0) continue;
    const legacyBucket = resolveLegacyEggBucket(keterangan);
    if (!legacyBucket) {
      warnings.push(`Jenis telur legacy tidak dikenali (${tx.id ?? 'tanpa-id'}): "${keterangan.slice(0, 80)}"`);
      continue;
    }
    applyDelta(breakdown[legacyBucket], direction, amount);
  }

  for (const key of ['horn', 'krem', 'arab', 'puyuh'] as const) {
    breakdown[key].stokAwal = normalizeStockNumber(breakdown[key].stokAwal);
    breakdown[key].masuk = normalizeStockNumber(breakdown[key].masuk);
    breakdown[key].keluar = normalizeStockNumber(breakdown[key].keluar);
    breakdown[key].saldo = normalizeStockNumber(breakdown[key].saldo);
  }

  return {
    balance: {
      horn: breakdown.horn.saldo,
      krem: breakdown.krem.saldo,
      arab: breakdown.arab.saldo,
      puyuh: breakdown.puyuh.saldo,
    },
    breakdown,
    processedCount: unique.length,
    skippedDuplicateCount: skippedDuplicates,
    warnings,
  };
}

export function calculateEggStock(
  transactions: EggTransactionLike[] = [],
  initialBalance: Partial<EggStockBalance> = {}
): EggStockBalance {
  return calculateEggStockSummary(transactions, initialBalance).balance;
}

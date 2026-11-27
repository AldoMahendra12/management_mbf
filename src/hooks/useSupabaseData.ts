import { useState, useCallback } from 'react';

export const HIDDEN_FEED_NAMES = ['PAR G', 'Super 36'];

// Fallback static data
const FALLBACK_FEED_ITEMS = [
  { id: 'f1',  nama_bahan: 'Jagung',              satuan: 'kg',  stok_sekarang: 19583.5, batas_minimum: 2000, harga_jual_default: 6600 },
  { id: 'f2',  nama_bahan: 'Katul (Bekatul)',     satuan: 'kg',  stok_sekarang: 6197,    batas_minimum: 1000, harga_jual_default: 4500 },
  { id: 'f3',  nama_bahan: 'Super 36 SPR',        satuan: 'sak', stok_sekarang: 49,      batas_minimum: 10,   harga_jual_default: 387500 },
  { id: 'f5',  nama_bahan: 'PAR S',               satuan: 'sak', stok_sekarang: 30,      batas_minimum: 10,   harga_jual_default: 416500 },
  { id: 'f7',  nama_bahan: 'PAR DOC',             satuan: 'sak', stok_sekarang: 0,       batas_minimum: 10,   harga_jual_default: 436500 },
  { id: 'f8',  nama_bahan: 'Mineral',             satuan: 'kg',  stok_sekarang: 475,     batas_minimum: 50,   harga_jual_default: 4000 },
  { id: 'f9',  nama_bahan: 'SAMS QUIN',           satuan: 'kg',  stok_sekarang: 370,     batas_minimum: 10,   harga_jual_default: 328500 },
  { id: 'f10', nama_bahan: 'MIX SAMS',            satuan: 'kg',  stok_sekarang: 253,     batas_minimum: 10,   harga_jual_default: 70000 },
  { id: 'f11', nama_bahan: '785-3',               satuan: 'sak', stok_sekarang: 76,      batas_minimum: 10,   harga_jual_default: 0 },
  { id: 'f12', nama_bahan: '785-2',               satuan: 'sak', stok_sekarang: 8,       batas_minimum: 10,   harga_jual_default: 0 },
  { id: 'f13', nama_bahan: 'Konsentrat Grower 1', satuan: 'sak', stok_sekarang: 7,       batas_minimum: 10,   harga_jual_default: 417000 },
  { id: 'f14', nama_bahan: 'PIALA SPR TEPUNG',    satuan: 'sak', stok_sekarang: 0,       batas_minimum: 10,   harga_jual_default: 0 },
];

export const useSupabaseData = (supabase: any) => {
  const [feedItems, setFeedItems] = useState<any[]>(FALLBACK_FEED_ITEMS);
  const [isLoadingFeedItems, setIsLoadingFeedItems] = useState(false);
  
  const [eggStock, setEggStock] = useState<any>({ horn: 0, krem: 0, arab: 0, puyuh: 0 });
  
  const [feedTransactions, setFeedTransactions] = useState<any[]>([]);
  const [isLoadingFeedTrx, setIsLoadingFeedTrx] = useState(false);
  
  const [eggTransactions, setEggTransactions] = useState<any[]>([]);
  const [isLoadingEggs, setIsLoadingEggs] = useState(false);
  
  const [afkirTransactions, setAfkirTransactions] = useState<any[]>([]);
  const [isLoadingAfkir, setIsLoadingAfkir] = useState(false);
  
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);

  const fetchFeedMaster = useCallback(async () => {
    setIsLoadingFeedItems(true);
    if (!supabase) {
      setFeedItems(FALLBACK_FEED_ITEMS);
      setIsLoadingFeedItems(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('master_pakan')
        .select('*')
        .order('nama_bahan', { ascending: true });

      if (error) {
        setFeedItems(FALLBACK_FEED_ITEMS);
      } else if (!data || data.length === 0) {
        setFeedItems(FALLBACK_FEED_ITEMS);
      } else {
        const finalData = [...data];
        const missingFallbacks = FALLBACK_FEED_ITEMS.filter(
          f => !data.some((d: any) => d.id === f.id || d.nama_bahan === f.nama_bahan)
        );
        const mergedData = [...finalData, ...missingFallbacks]
          .map((item: any) => ({
            ...item,
            is_archived: HIDDEN_FEED_NAMES.includes(item.nama_bahan),
          }))
          .sort((a, b) => a.nama_bahan.localeCompare(b.nama_bahan));
        setFeedItems(mergedData);
      }
    } catch (err) {
      console.error('Error fetching feed master:', err);
      setFeedItems(FALLBACK_FEED_ITEMS);
    } finally {
      setIsLoadingFeedItems(false);
    }
  }, [supabase]);

  const fetchEggStock = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('transaksi_telur')
        .select('jumlah_kg, jenis_transaksi, keterangan');

      if (error) throw error;
      
      const stock = (data || []).reduce((acc, curr) => {
        const isArab = curr.keterangan?.includes('Jenis: Telur Ayam Arab');
        const isPuyuh = curr.keterangan?.includes('Jenis: Telur Puyuh');
        let isKrem = false;
        let isHornMerah = false;
        
        const amount = Number(curr.jumlah_kg) || 0;
        const type = (curr.jenis_transaksi || '').toLowerCase();

        const isAdd = type.includes('terima') || type.includes('beli') || type.includes('setoran') || type.includes('stok awal');
        const isSub = type.includes('jual') || type.includes('keluar');

        if (curr.keterangan?.includes('| JSON:')) {
          try {
            const items = JSON.parse(curr.keterangan.split('| JSON:')[1]);
            items.forEach((item: any) => {
              const qty = Number(item.qty) || 0;
              if (item.type === 'Telur Ayam Arab') {
                if (isAdd) acc.arab += qty;
                else if (isSub) acc.arab -= qty;
              } else if (item.type === 'Telur Puyuh') {
                if (isAdd) acc.puyuh += qty;
                else if (isSub) acc.puyuh -= qty;
              } else if (item.type === 'Telur Ayam Horn' && item.grade === 'Krem') {
                if (isAdd) acc.krem += qty;
                else if (isSub) acc.krem -= qty;
              } else {
                if (isAdd) acc.horn += qty;
                else if (isSub) acc.horn -= qty;
              }
            });
            return acc;
          } catch (e) {}
        }

        isHornMerah = !isArab && !isPuyuh;

        if (isAdd) {
          if (isHornMerah) acc.horn += amount;
          else if (isArab) acc.arab += amount;
          else if (isPuyuh) acc.puyuh += amount;
        } else if (isSub) {
          if (isHornMerah) acc.horn -= amount;
          else if (isArab) acc.arab -= amount;
          else if (isPuyuh) acc.puyuh -= amount;
        }
        return acc;
      }, { horn: 0, krem: 0, arab: 0, puyuh: 0 });
      
      setEggStock(stock);
    } catch (err) {
      console.error('Error fetching egg stock:', err);
    }
  }, [supabase]);

  const fetchFeedTransactions = useCallback(async () => {
    setIsLoadingFeedTrx(true);
    if (!supabase) {
        setIsLoadingFeedTrx(false);
        return;
    }
    try {
      const { data, error } = await supabase
        .from('transaksi_pakan')
        .select(`
          *,
          details:detail_transaksi_pakan(*)
        `)
        .order('tanggal', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFeedTransactions(data || []);
    } catch (err) {
      console.error('Error fetching feed transactions:', err);
    } finally {
      setIsLoadingFeedTrx(false);
    }
  }, [supabase]);

  const fetchEggTransactions = useCallback(async () => {
    setIsLoadingEggs(true);
    if (!supabase) {
        setIsLoadingEggs(false);
        return;
    }
    try {
      const { data, error } = await supabase
        .from('transaksi_telur')
        .select('*')
        .order('tanggal', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEggTransactions(data || []);
    } catch (err) {
      console.error('Error fetching egg transactions:', err);
    } finally {
      setIsLoadingEggs(false);
    }
  }, [supabase]);

  const fetchAfkirTransactions = useCallback(async () => {
    setIsLoadingAfkir(true);
    if (!supabase) {
        setIsLoadingAfkir(false);
        return;
    }
    try {
      const { data, error } = await supabase
        .from('transaksi_afkir')
        .select('*')
        .order('tanggal', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) {
        // Table may not exist, use mock data
        setAfkirTransactions([]);
      } else {
        setAfkirTransactions(data || []);
      }
    } catch (err) {
      console.error('Error fetching afkir transactions:', err);
    } finally {
      setIsLoadingAfkir(false);
    }
  }, [supabase]);

  const fetchPaymentHistory = useCallback(async (transaksi_id: string) => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('log_pembayaran')
        .select('*')
        .eq('transaksi_id', transaksi_id)
        .order('tanggal', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) {
        // Table may not exist yet — fail silently
        console.warn('log_pembayaran not available:', error.message);
        setPaymentHistory([]);
        return;
      }
      setPaymentHistory(data || []);
    } catch (err) {
      console.warn('Payment history fetch skipped:', err);
      setPaymentHistory([]);
    }
  }, [supabase]);

  const isLoading = isLoadingFeedItems || isLoadingFeedTrx || isLoadingEggs;

  return {
    feedItems, fetchFeedMaster, isLoadingFeedItems,
    eggStock, fetchEggStock,
    feedTransactions, fetchFeedTransactions, isLoadingFeedTrx, setFeedTransactions,
    eggTransactions, fetchEggTransactions, isLoadingEggs, setEggTransactions,
    afkirTransactions, fetchAfkirTransactions, isLoadingAfkir,
    paymentHistory, fetchPaymentHistory, setPaymentHistory,
    isLoading
  };
};

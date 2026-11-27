import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSupabaseData, HIDDEN_FEED_NAMES } from '../hooks/useSupabaseData';
import { useFinancialEngine } from '../hooks/useFinancialEngine';

interface DashboardContextType {
  // Auth & Roles
  user: any;
  userRole: 'admin' | 'editor' | 'viewer' | null;
  
  // Navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;
  
  // Notifications
  notification: { show: boolean; message: string; type: 'success' | 'error' };
  showToast: (message: string, type?: 'success' | 'error') => void;
  
  // Data from Hooks
  supabase: any;
  isLoading: boolean;
  feedItems: any[];
  eggStock: any;
  eggTransactions: any[];
  feedTransactions: any[];
  summaryTelur: any;
  summaryPakan: any;
  eggReceivables: any[];
  eggPayables: any[];
  feedRecv: any[];
  feedPayables: any[];
  sisaUtangTelur: number;
  sisaUtangPakan: number;
  financialData: any;
  dashboardStats: any;
  recentCombinedActivities: any[];
  isSandbox: boolean;
  
  // Modals & Forms (Shared)
  mitraName: string;
  setMitraName: (name: string) => void;
  
  // Egg Modal State
  eggModalType: 'terima' | 'jual' | null;
  setEggModalType: (type: 'terima' | 'jual' | null) => void;
  eggDate: string;
  setEggDate: (date: string) => void;
  eggIkat: number;
  setEggIkat: (ikat: number) => void;
  eggQty: number;
  eggPrice: number;
  setEggPrice: (price: number) => void;
  eggNotes: string;
  setEggNotes: (notes: string) => void;
  eggType: string;
  setEggType: (type: string) => void;
  isSubmittingEggs: boolean;
  handleSubmitEgg: () => void;
  
  // Feed Modal State
  feedModalType: 'beli' | 'jual' | null;
  setFeedModalType: (type: 'beli' | 'jual' | null) => void;
  feedCart: any[];
  setFeedCart: (cart: any[]) => void;
  addFeedCartRow: () => void;
  removeFeedCartRow: (index: number) => void;
  updateFeedCartRow: (index: number, field: string, value: any) => void;
  handleBahanChange: (index: number, id: string) => void;
  feedCartTotal: number;
  feedNotes: string;
  setFeedNotes: (notes: string) => void;
  isSubmittingFeed: boolean;
  handleSubmitFeed: () => void;
  
  // Filters
  eggSearchQuery: string;
  setEggSearchQuery: (q: string) => void;
  eggTypeFilter: 'Semua' | 'Beli Telur' | 'Jual Telur';
  setEggTypeFilter: (f: 'Semua' | 'Beli Telur' | 'Jual Telur') => void;
  eggMonthFilter: string;
  setEggMonthFilter: (f: string) => void;
  eggMitraFilter: string;
  setEggMitraFilter: (f: string) => void;
  
  feedSearchQuery: string;
  setFeedSearchQuery: (q: string) => void;
  feedTypeFilter: 'Semua' | 'Beli Pakan' | 'Jual Pakan';
  setFeedTypeFilter: (f: 'Semua' | 'Beli Pakan' | 'Jual Pakan') => void;
  feedMonthFilter: string;
  setFeedMonthFilter: (f: string) => void;
  feedMitraFilter: string;
  setFeedMitraFilter: (f: string) => void;

  // Details
  selectedEggDetail: any;
  setSelectedEggDetail: (d: any) => void;
  isEggDetailOpen: boolean;
  setIsEggDetailOpen: (o: boolean) => void;
  selectedFeedDetail: any;
  setSelectedFeedDetail: (d: any) => void;
  isFeedDetailOpen: boolean;
  setIsFeedDetailOpen: (o: boolean) => void;
  isAfkirModalOpen: boolean;
  setIsAfkirModalOpen: (o: boolean) => void;
  
  // Payment Modal
  invoiceModalMode: 'bayar' | 'detail' | null;
  setInvoiceModalMode: (mode: 'bayar' | 'detail' | null) => void;
  selectedInvoice: any;
  setSelectedInvoice: (inv: any) => void;
  paymentAmount: number;
  setPaymentAmount: (amt: number) => void;
  paymentDate: string;
  paymentNotes: string;
  setPaymentNotes: (notes: string) => void;
  setPaymentDate: (date: string) => void;
  paymentHistory: any[];
  fetchPaymentHistory: (id: string) => void;

  // Billing Specific
  billingMode: 'telur' | 'pakan';
  setBillingMode: (mode: 'telur' | 'pakan') => void;
  billingSubMode: 'piutang' | 'hutang';
  setBillingSubMode: (mode: 'piutang' | 'hutang') => void;
  
  // Refetch Methods
  fetchFeedMaster: () => void;
  fetchEggStock: () => void;
  fetchEggTransactions: () => void;
  fetchFeedTransactions: () => void;
  handleDeleteEggTransaction: (id: string) => Promise<void>;
  handleDeleteFeedTransaction: (id: string) => Promise<void>;
  
  // Payment Submission
  isSubmittingPayment: boolean;
  setIsSubmittingPayment: (val: boolean) => void;
  handleSubmitPayment: () => Promise<void>;
  
  // Afkir State
  afkirTransactions: any[];
  afkirDate: string;
  setAfkirDate: (d: string) => void;
  afkirQty: number;
  setAfkirQty: (q: number) => void;
  afkirWeight: number;
  setAfkirWeight: (w: number) => void;
  afkirPrice: number;
  setAfkirPrice: (p: number) => void;
  afkirNotes: string;
  setAfkirNotes: (n: string) => void;
  afkirMitra: string;
  setAfkirMitra: (m: string) => void;
  isSubmittingAfkir: boolean;
  handleSubmitAfkir: () => Promise<void>;
  fetchAfkirTransactions: () => void;
  
  setNotification: (n: { show: boolean, message: string, type: 'success' | 'error' }) => void;

    confirmModal: {
    isOpen: boolean;
    title: string;
    message: string;
    type?: 'confirm' | 'alert';
    onConfirm: () => void;
  };
  setConfirmModal: (state: any) => void;
  showConfirm: (title: string, message: string, onConfirm: () => void) => void;
  showAlert: (title: string, message: string) => void;

  // Utility
  formatMoney: (amount: number, short?: boolean) => string;
  handleOCRFeedResult: (data: any) => void;
  handleOCREggResult: (data: any) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const DashboardProvider = ({ children }: { children: ReactNode }) => {
  const { user, userRole, supabase } = useAuth();
  const isSandbox = !!localStorage.getItem('mbf_sandbox_user');
  const [activeTab, setActiveTab] = useState('Beranda');
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' as 'success' | 'error' });

  // Shared State
  const [mitraName, setMitraName] = useState('');

  // Egg State
  const [eggModalType, setEggModalType] = useState<'terima' | 'jual' | null>(null);
  const [eggDate, setEggDate] = useState(new Date().toISOString().split('T')[0]);
  const [eggCart, setEggCart] = useState<any[]>([{ type: 'Telur Ayam Horn', grade: 'Krem', ikat: 0, qty: 0, price: 0, notes: '' }]);
  const [isSubmittingEggs, setIsSubmittingEggs] = useState(false);
  
  const addEggCartRow = useCallback(() => {
    setEggCart(prev => [...prev, { type: 'Telur Ayam Horn', grade: 'Krem', ikat: 0, qty: 0, price: 0, notes: '', inputMode: 'ikat' }]);
  }, []);

  const removeEggCartRow = useCallback((index: number) => {
    setEggCart(prev => prev.filter((_, i) => i !== index));
  }, []);

  const updateEggCartRow = useCallback((index: number, field: string, value: any) => {
    setEggCart(prev => prev.map((row, i) => {
      if (i !== index) return row;
      const newRow = { ...row, [field]: value };
      
      if (field === 'type') {
        if (value === 'Telur Ayam Horn') newRow.grade = 'Krem';
        else newRow.grade = '';
      }
      
      // Auto calc ikat -> qty based on type
      if (field === 'ikat' || field === 'type' || (field === 'inputMode' && value === 'ikat')) {
        let multiplier = 15; // Horn default
        if (newRow.type === 'Telur Ayam Arab') multiplier = 300;
        else if (newRow.type === 'Telur Puyuh') multiplier = 10;
        
        newRow.qty = (newRow.ikat || 0) * multiplier;
      }
      
      return newRow;
    }));
  }, []);

  const eggCartTotal = useMemo(() => {
    return eggCart.reduce((acc, curr) => acc + ((curr.qty || 0) * (curr.price || 0)), 0);
  }, [eggCart]);

  // Feed State
  const [feedModalType, setFeedModalType] = useState<'beli' | 'jual' | null>(null);
  const [feedDate, setFeedDate] = useState(new Date().toISOString().split('T')[0]);
  const [feedCart, setFeedCart] = useState<any[]>([{ id_bahan: '', qty: 0, harga_per_satuan: 0 }]);
  const [isSubmittingFeed, setIsSubmittingFeed] = useState(false);
  const [feedNotes, setFeedNotes] = useState<string>('');

  // --- SANDBOX STATES (In-Memory for Trial Users) ---
  const [sandboxEggTransactions, setSandboxEggTransactions] = useState<any[]>([]);
  const [sandboxFeedTransactions, setSandboxFeedTransactions] = useState<any[]>([]);
  const [sandboxAfkirTransactions, setSandboxAfkirTransactions] = useState<any[]>([]);
  const [sandboxFeedStockAdjustments, setSandboxFeedStockAdjustments] = useState<Record<string, number>>({});

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'confirm' | 'alert';
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'confirm',
    onConfirm: () => {}
  });

  const showConfirm = useCallback((title: string, message: string, onConfirm: () => void) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      type: 'confirm',
      onConfirm
    });
  }, []);

  const showAlert = useCallback((title: string, message: string) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      type: 'alert',
      onConfirm: () => {}
    });
  }, []);

  // Filters
  const [eggSearchQuery, setEggSearchQuery] = useState('');
  const [eggTypeFilter, setEggTypeFilter] = useState<'Semua' | 'Beli Telur' | 'Jual Telur'>('Semua');
  const [eggMonthFilter, setEggMonthFilter] = useState<string>('all');
  const [eggMitraFilter, setEggMitraFilter] = useState('Semua');

  const [feedSearchQuery, setFeedSearchQuery] = useState('');
  const [feedTypeFilter, setFeedTypeFilter] = useState<'Semua' | 'Beli Pakan' | 'Jual Pakan'>('Semua');
  const [feedMonthFilter, setFeedMonthFilter] = useState<string>('all');
  const [feedMitraFilter, setFeedMitraFilter] = useState('Semua');

  // Details
  const [selectedEggDetail, setSelectedEggDetail] = useState<any>(null);
  const [isEggDetailOpen, setIsEggDetailOpen] = useState(false);
  const [selectedFeedDetail, setSelectedFeedDetail] = useState<any>(null);
  const [isFeedDetailOpen, setIsFeedDetailOpen] = useState(false);
  const [isAfkirModalOpen, setIsAfkirModalOpen] = useState(false);

  // Payment
  const [invoiceModalMode, setInvoiceModalMode] = useState<'bayar' | 'detail' | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentDate, setPaymentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [paymentNotes, setPaymentNotes] = useState<string>('');
  const [billingMode, setBillingMode] = useState<'telur' | 'pakan'>('telur');
  const [billingSubMode, setBillingSubMode] = useState<'piutang' | 'hutang'>('piutang');
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  
  // Afkir
  const [afkirDate, setAfkirDate] = useState(new Date().toISOString().split('T')[0]);
  const [afkirQty, setAfkirQty] = useState<number>(0);
  const [afkirWeight, setAfkirWeight] = useState<number>(0);
  const [afkirPrice, setAfkirPrice] = useState<number>(0);
  const [afkirNotes, setAfkirNotes] = useState<string>('');
  const [afkirMitra, setAfkirMitra] = useState<string>('');
  const [afkirKandang, setAfkirKandang] = useState<string>('');
  const [isSubmittingAfkir, setIsSubmittingAfkir] = useState(false);

  const {
    isLoading: isDataLoading,
    feedItems,
    eggStock,
    eggTransactions,
    feedTransactions,
    afkirTransactions,
    paymentHistory,
    fetchFeedMaster,
    fetchEggStock,
    fetchEggTransactions,
    fetchFeedTransactions,
    fetchAfkirTransactions,
    fetchPaymentHistory,
    setEggTransactions,
    setFeedTransactions
  } = useSupabaseData(supabase);

  // --- MERGE REAL + SANDBOX DATA ---
  const effectiveEggTransactions = useMemo(() => [
    ...sandboxEggTransactions,
    ...eggTransactions
  ], [sandboxEggTransactions, eggTransactions]);

  const effectiveFeedTransactions = useMemo(() => [
    ...sandboxFeedTransactions,
    ...feedTransactions
  ], [sandboxFeedTransactions, feedTransactions]);

  const effectiveAfkirTransactions = useMemo(() => [
    ...sandboxAfkirTransactions,
    ...afkirTransactions
  ], [sandboxAfkirTransactions, afkirTransactions]);

  // --- RECALCULATE EFFECTIVE STOCK (SANDBOX) ---
  const effectiveEggStock = useMemo(() => {
    return effectiveEggTransactions.reduce((acc, curr) => {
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
  }, [effectiveEggTransactions]);

  const effectiveFeedItems = useMemo(() => {
    return feedItems.map(item => ({
      ...item,
      is_archived: item.is_archived ?? HIDDEN_FEED_NAMES.includes(item.nama_bahan),
      stok_sekarang: (item.stok_sekarang || 0) + (sandboxFeedStockAdjustments[String(item.id)] || 0)
    }));
  }, [feedItems, sandboxFeedStockAdjustments]);

  const {
    summaryTelur,
    summaryPakan,
    eggReceivables,
    eggPayables,
    feedRecv,
    feedPayables,
    sisaUtangTelur,
    sisaUtangPakan,
    financialData,
    dashboardStats,
    recentCombinedActivities
  } = useFinancialEngine(
    effectiveEggTransactions, 
    effectiveFeedTransactions, 
    effectiveAfkirTransactions, 
    effectiveEggStock, 
    effectiveFeedItems
  );

  // Handlers
  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification(prev => ({ ...prev, show: false })), 3000);
  }, []);

  const handleSubmitEgg = useCallback(async () => {
    if (!mitraName || eggCart.some(i => i.qty <= 0)) {
      showToast('Mohon lengkapi data transaksi telur', 'error');
      return;
    }
    setIsSubmittingEggs(true);
    
    const jenis = eggModalType === 'terima' ? 'Beli Telur' : 'Jual Telur';

    let total_qty = 0;
    let total_harga = 0;
    
    eggCart.forEach(item => {
      total_qty += item.qty;
      total_harga += (item.qty * item.price);
    });

    const itemsSummary = eggCart.map(item => {
      let itemName = item.type;
      if (item.grade) itemName += ` - ${item.grade}`;
      const unit = (item.type === 'Telur Ayam Arab' || item.type === 'Telur Puyuh') ? 'btr' : 'kg';
      return `${itemName} ${item.qty} ${unit}`;
    }).join(', ');

    const keterangan = `Mitra: ${mitraName} | ${itemsSummary} | JSON:${JSON.stringify(eggCart)}`;

    const insertData = [{
      tanggal: eggDate,
      jenis_transaksi: jenis,
      keterangan,
      jumlah_kg: total_qty,
      harga_per_kg: total_qty > 0 ? (total_harga / total_qty) : 0,
      total_harga: total_harga,
      jumlah_dibayar: 0
    }];

    if (isSandbox) {
      const sandboxRows = insertData.map((data) => ({
        ...data,
        id: `sandbox-${Date.now()}`,
        created_at: new Date().toISOString()
      }));
      setSandboxEggTransactions(prev => [...sandboxRows, ...prev]);
      showToast('Berhasil mencatat transaksi (Mode Trial)', 'success');
      setEggModalType(null);
      setEggCart([{ type: 'Telur Ayam Horn', grade: 'Krem', ikat: 0, qty: 0, price: 0, notes: '' }]);
      setIsSubmittingEggs(false);
      return;
    }

    try {
      if (supabase) {
        const { error } = await supabase
          .from('transaksi_telur')
          .insert(insertData);
          
        if (error) throw error;
        
        await fetchEggTransactions();
        await fetchEggStock();
        showToast(`Berhasil mencatat ${eggModalType === 'terima' ? 'pembelian' : 'penjualan'} telur`);
        setEggModalType(null);
        setEggCart([{ type: 'Telur Ayam Horn', grade: 'Krem', ikat: 0, qty: 0, price: 0, notes: '' }]);
      }
    } catch (err: any) {
      console.error('Error submitting egg transaction:', err);
      showToast(err.message || 'Gagal menyimpan transaksi', 'error');
    } finally {
      setIsSubmittingEggs(false);
    }
  }, [
    mitraName, eggCart, eggModalType, eggDate,
    fetchEggTransactions, fetchEggStock, showToast, supabase, isSandbox
  ]);

  const addFeedCartRow = useCallback(() => {
    setFeedCart(prev => [...prev, { id_bahan: '', qty: 0, harga_per_satuan: 0 }]);
  }, []);

  const removeFeedCartRow = useCallback((index: number) => {
    setFeedCart(prev => prev.filter((_, i) => i !== index));
  }, []);

  const updateFeedCartRow = useCallback((index: number, field: string, value: any) => {
    setFeedCart(prev => prev.map((row, i) => i === index ? { ...row, [field]: value } : row));
  }, []);

  const handleBahanChange = useCallback((index: number, id: string) => {
    const item = feedItems.find(f => String(f.id) === String(id));
    if (item) {
      updateFeedCartRow(index, 'id_bahan', id);
      updateFeedCartRow(index, 'harga_per_satuan', item.harga_jual_default || 0);
    }
  }, [feedItems, updateFeedCartRow]);

  const feedCartTotal = useMemo(() => {
    return feedCart.reduce((acc, curr) => acc + ((curr.qty || 0) * (curr.harga_per_satuan || 0)), 0);
  }, [feedCart]);

  const handleSubmitFeed = useCallback(async () => {
    if (!mitraName || feedCart.some(i => !i.id_bahan || i.qty <= 0)) {
      showToast('Mohon lengkapi data keranjang pakan', 'error');
      return;
    }
    setIsSubmittingFeed(true);

    if (isSandbox) {
      const jenis = feedModalType === 'beli' ? 'Beli Pakan' : 'Jual Pakan';
      const fakeId = `sandbox-${Date.now()}`;
      
      const newHeader = {
        id: fakeId,
        tanggal: feedDate,
        jenis_transaksi: jenis,
        nama_mitra: mitraName,
        total_tagihan: feedCartTotal,
        dibayar_hari_ini: 0,
        keterangan: `Mitra: ${mitraName}${feedNotes ? ` | Ket: ${feedNotes}` : ''}`,
        created_at: new Date().toISOString(),
        details: feedCart.map((item, idx) => ({
          id: `${fakeId}-det-${idx}`,
          transaksi_pakan_id: fakeId,
          bahan_id: item.id_bahan,
          qty: item.qty,
          harga_satuan: item.harga_per_satuan,
          subtotal: item.qty * item.harga_per_satuan
        }))
      };

      // Update Stock adjustment
      const newAdjustments = { ...sandboxFeedStockAdjustments };
      feedCart.forEach(item => {
        const currentAdj = newAdjustments[String(item.id_bahan)] || 0;
        newAdjustments[String(item.id_bahan)] = jenis === 'Beli Pakan' 
          ? currentAdj + item.qty 
          : currentAdj - item.qty;
      });

      setSandboxFeedTransactions(prev => [newHeader, ...prev]);
      setSandboxFeedStockAdjustments(newAdjustments);
      
      showToast('Berhasil mencatat pakan (Mode Trial)', 'success');
      setFeedModalType(null);
      setMitraName('');
      setFeedNotes('');
      setFeedCart([{ id_bahan: '', qty: 0, harga_per_satuan: 0 }]);
      setIsSubmittingFeed(false);
      return;
    }

    const jenis = feedModalType === 'beli' ? 'Beli Pakan' : 'Jual Pakan';
    
    try {
      if (supabase) {
        const { data: insertedHeaders, error: headerError } = await supabase
          .from('transaksi_pakan')
          .insert([{
            tanggal: feedDate,
            jenis_transaksi: jenis,
            nama_mitra: mitraName,
            total_tagihan: feedCartTotal,
            dibayar_hari_ini: 0,
            keterangan: `Mitra: ${mitraName}${feedNotes ? ` | Ket: ${feedNotes}` : ''}`
          }])
          .select();

        if (headerError) throw headerError;
        if (!insertedHeaders || insertedHeaders.length === 0) throw new Error('Header insert returned empty');
        const header = insertedHeaders[0];

        const details = feedCart.map(item => ({
          transaksi_pakan_id: header.id,
          bahan_id: item.id_bahan,
          qty: item.qty,
          harga_satuan: item.harga_per_satuan,
          subtotal: item.qty * item.harga_per_satuan
        }));

        const { error: detailError } = await supabase
          .from('detail_transaksi_pakan')
          .insert(details);

        if (detailError) throw detailError;

        for (const item of feedCart) {
          const currentItem = feedItems.find(f => String(f.id) === String(item.id_bahan));
          if (currentItem) {
            const newStock = jenis === 'Beli Pakan' 
              ? currentItem.stok_sekarang + item.qty
              : currentItem.stok_sekarang - item.qty;
              
            await supabase
              .from('master_pakan')
              .update({ stok_sekarang: newStock })
              .eq('id', item.id_bahan);
          }
        }

        await fetchFeedTransactions();
        await fetchFeedMaster();
        showToast(`Berhasil mencatat ${feedModalType === 'beli' ? 'pembelian' : 'penjualan'} pakan`);
        setFeedModalType(null);
        setMitraName('');
        setFeedNotes('');
        setFeedCart([{ id_bahan: '', qty: 0, harga_per_satuan: 0 }]);
      }
    } catch (err: any) {
      console.error('Error submitting feed transaction:', err);
      showToast(err.message || 'Gagal menyimpan transaksi pakan', 'error');
    } finally {
      setIsSubmittingFeed(false);
    }
  }, [mitraName, feedCart, feedModalType, feedDate, feedCartTotal, feedItems, fetchFeedTransactions, fetchFeedMaster, showToast, supabase, isSandbox]);


  // --- Fuzzy matching helper for feed items ---
  const matchFeedItem = useCallback((ocrName: string) => {
    const name = ocrName.toLowerCase().trim();
    if (!name) return null;

    // Keyword alias map: maps common OCR words to DB name keywords
    const ALIAS: Record<string, string[]> = {
      'jagung': ['jagung', 'corn'],
      'katul': ['katul', 'bekatul', 'bran'],
      'bekatul': ['katul', 'bekatul'],
      'super 36 spr': ['super 36 spr', '36 spr', 'spr'],
      'super 36': ['super 36'],
      'kik s 36 spr': ['super 36 spr', 'spr'],
      'klk super 36': ['super 36'],
      'par s': ['par s', 'pars'],
      'par g': ['par g', 'parg'],
      'par doc': ['par doc', 'pardoc', 'doc'],
      'mineral': ['mineral'],
      'sams quin': ['sams quin', 'samquin', 'quin'],
      'mix sams': ['mix sams', 'mixsams'],
      '785-3': ['785-3', '7853', '758-3', '7583'],
      '785-2': ['785-2', '7852', '758-2', '7582'],
      'piala spr tepung': ['piala spr tepung', 'piala spr', 'piala tepung', 'piala'],
    };

    // 1. Try exact match first
    const exact = feedItems.find(f => f.nama_bahan.toLowerCase().trim() === name);
    if (exact) return exact;

    // 2. Try alias lookup
    for (const [key, aliases] of Object.entries(ALIAS)) {
      if (name.includes(key) || aliases.some(a => name.includes(a))) {
        const found = feedItems.find(f => 
          aliases.some(a => f.nama_bahan.toLowerCase().includes(a))
        );
        if (found) return found;
      }
    }

    // 3. Try token overlap (at least 1 meaningful token matches)
    const tokens = name.split(/\s+/).filter(t => t.length > 2);
    const scored = feedItems.map(f => {
      const dbTokens = f.nama_bahan.toLowerCase().split(/\s+/);
      const overlap = tokens.filter(t => dbTokens.some((dt: string) => dt.includes(t) || t.includes(dt))).length;
      return { item: f, score: overlap };
    });
    const best = scored.sort((a, b) => b.score - a.score)[0];
    if (best && best.score > 0) return best.item;

    return null;
  }, [feedItems]);

  const handleOCRFeedResult = useCallback((data: any) => {
    if (data.nama_mitra) setMitraName(data.nama_mitra);
    if (data.tanggal) {
      try {
        const d = new Date(data.tanggal);
        if (!isNaN(d.getTime())) {
          setFeedDate(d.toISOString().split('T')[0]);
        }
      } catch (e) {}
    }
    if (data.items && data.items.length > 0) {
      const newCart = data.items.map((item: any) => {
        const ocrName = (item.name || item.nama_bahan || '').toLowerCase().trim();
        const matched = matchFeedItem(ocrName);
        return {
          id_bahan: matched ? String(matched.id) : '',
          qty: item.qty || 0,
          harga_per_satuan: item.price || item.harga || 0
        };
      });
      setFeedCart(newCart);
    }
  }, [feedItems, matchFeedItem]);

  // OCR handler for Egg transactions
  const handleOCREggResult = useCallback((data: any) => {
    if (data.nama_mitra) setMitraName(data.nama_mitra);
    if (data.tanggal) {
      try {
        const d = new Date(data.tanggal);
        if (!isNaN(d.getTime())) {
          setEggDate(d.toISOString().split('T')[0]);
        }
      } catch (e) {}
    }
    // Map egg type from OCR result
    const mapType = (name: string): { type: string; grade: string } => {
      const n = (name || '').toLowerCase();
      if (n.includes('arab')) return { type: 'Telur Ayam Arab', grade: '' };
      if (n.includes('puyuh')) return { type: 'Telur Puyuh', grade: '' };
      if (n.includes('krem') || n.includes('cream')) return { type: 'Telur Ayam Horn', grade: 'Krem' };
      if (n.includes('merah') || n.includes('red')) return { type: 'Telur Ayam Horn', grade: 'Merah' };
      return { type: 'Telur Ayam Horn', grade: 'Merah' };
    };
    if (data.items && data.items.length > 0) {
      const newCart = data.items.map((item: any) => {
        const { type, grade } = mapType(item.name || '');
        const qty = item.qty || 0;
        const isArab = type === 'Telur Ayam Arab';
        const ikat = (!isArab && type !== 'Telur Puyuh') ? Math.round(qty / 15) : 0;
        return { type, grade, ikat, qty, price: item.price || 0, notes: '', inputMode: 'kg' };
      });
      setEggCart(newCart);
    } else if (data.jumlah_kg) {
      // Fallback: single item from jumlah_kg
      setEggCart([{ type: 'Telur Ayam Horn', grade: 'Merah', ikat: Math.round(data.jumlah_kg / 15), qty: data.jumlah_kg, price: data.harga_per_kg || 0, notes: '', inputMode: 'kg' }]);
    }
  }, []);

  const handleSubmitAfkir = useCallback(async () => {
    if (afkirQty <= 0 || !afkirMitra) {
      showToast('Mohon lengkapi data afkir', 'error');
      return;
    }
    setIsSubmittingAfkir(true);

    const keteranganFinal = afkirKandang ? `Kandang Asal: ${afkirKandang}${afkirNotes ? ` | Ket: ${afkirNotes}` : ''}` : afkirNotes;

    if (isSandbox) {
      const totalHarga = afkirQty * afkirPrice;
      const fakeId = `sandbox-${Date.now()}`;
      const newTrx = {
        id: fakeId,
        tanggal: afkirDate,
        mitra_name: afkirMitra,
        qty_ekor: afkirQty,
        berat_total_kg: 0,
        harga_per_satuan: afkirPrice,
        total_harga: totalHarga,
        keterangan: keteranganFinal,
        jumlah_dibayar: totalHarga,
        created_at: new Date().toISOString()
      };

      setSandboxAfkirTransactions(prev => [newTrx, ...prev]);
      showToast('Berhasil mencatat afkir (Mode Trial)', 'success');
      setIsAfkirModalOpen(false);
      setAfkirNotes('');
      setAfkirKandang('');
      setAfkirQty(0);
      setAfkirPrice(0);
      setAfkirMitra('');
      setIsSubmittingAfkir(false);
      return;
    }

    try {
      if (supabase) {
        const totalHarga = afkirQty * afkirPrice;
        const { error } = await supabase
          .from('transaksi_afkir')
          .insert([{
            tanggal: afkirDate,
            mitra_name: afkirMitra,
            qty_ekor: afkirQty,
            berat_total_kg: 0,
            harga_per_satuan: afkirPrice,
            total_harga: totalHarga,
            keterangan: keteranganFinal,
            jumlah_dibayar: totalHarga
          }]);

        if (error) throw error;
        await fetchAfkirTransactions();
        showToast('Berhasil mencatat penjualan ayam afkir');
        setIsAfkirModalOpen(false);
        setAfkirNotes('');
        setAfkirKandang('');
        setAfkirQty(0);
        setAfkirPrice(0);
        setAfkirMitra('');
      }
    } catch (err: any) {
      console.error('Error submitting afkir:', err);
      showToast(err.message || 'Gagal menyimpan data afkir', 'error');
    } finally {
      setIsSubmittingAfkir(false);
    }
  }, [afkirQty, afkirMitra, afkirPrice, afkirDate, afkirNotes, afkirKandang, supabase, fetchAfkirTransactions, showToast, setIsAfkirModalOpen, isSandbox]);

  const formatMoney = useCallback((amount: number, short: boolean = false) => {
    if (short && amount >= 1000000) {
      return `Rp ${(amount / 1000000).toFixed(1)}jt`;
    }
    const formatted = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0 }).format(amount);
    return `Rp ${formatted}`;
  }, []);

  const handleDeleteEggTransaction = useCallback(async (id: string) => {
    if (userRole === 'viewer') {
      showToast('Anda tidak memiliki akses untuk menghapus data', 'error');
      return;
    }

    showConfirm(
      'Hapus Transaksi?',
      'Transaksi ini akan dihapus permanen beserta riwayat pembayarannya.',
      async () => {
        try {
          if (isSandbox) {
            if (id.toString().startsWith('sandbox-')) {
              setSandboxEggTransactions(prev => prev.filter(t => t.id !== id));
              showToast('Penghapusan berhasil (Mode Trial)', 'success');
            } else {
              showToast('Anda tidak dapat menghapus data asli dalam mode Trial', 'error');
            }
            return;
          }

          if (!supabase) {
            showToast('Koneksi database tidak tersedia', 'error');
            return;
          }

          // 1. Delete payment logs first (foreign key)
          const { error: logErr } = await supabase.from('log_pembayaran').delete().eq('transaksi_id', id);
          if (logErr) console.warn('log_pembayaran delete warning:', logErr.message);

          // 2. Delete the transaction and verify with .select()
          const { data: deleted, error } = await supabase
            .from('transaksi_telur')
            .delete()
            .eq('id', id)
            .select();

          if (error) {
            console.error('Supabase DELETE error:', error);
            showToast(`Gagal hapus: ${error.message}`, 'error');
            return;
          }

          // 3. Check if RLS silently blocked the delete
          if (!deleted || deleted.length === 0) {
            console.error('DELETE returned 0 rows — likely blocked by RLS policy');
            showToast('Gagal hapus: akses ditolak oleh database (RLS). Hubungi admin.', 'error');
            return;
          }

          // 4. Success — now refresh data from database
          await fetchEggTransactions();
          await fetchEggStock();
          showToast('Transaksi telur berhasil dihapus');
        } catch (err: any) {
          console.error('Error deleting egg trx:', err);
          showToast(`Gagal menghapus: ${err?.message || 'Unknown error'}`, 'error');
          await fetchEggTransactions();
        }
      }
    );
  }, [supabase, fetchEggTransactions, fetchEggStock, showToast, showConfirm, isSandbox, userRole, setEggTransactions, sandboxEggTransactions]);

  const handleDeleteFeedTransaction = useCallback(async (id: string) => {
    if (userRole === 'viewer') {
      showToast('Anda tidak memiliki akses untuk menghapus data', 'error');
      return;
    }

    showConfirm(
      'Hapus Transaksi Pakan?',
      'Stok pakan akan dikembalikan dan riwayat pembayaran akan dihapus.',
      async () => {
        try {
          if (isSandbox) {
            if (id.toString().startsWith('sandbox-')) {
              const trxToDelete = sandboxFeedTransactions.find(t => t.id === id);
              if (trxToDelete) {
                // Reverse stock adjustments
                const newAdjustments = { ...sandboxFeedStockAdjustments };
                (trxToDelete.details || []).forEach((det: any) => {
                  const currentAdj = newAdjustments[String(det.bahan_id)] || 0;
                  newAdjustments[String(det.bahan_id)] = trxToDelete.jenis_transaksi === 'Beli Pakan'
                    ? currentAdj - det.qty
                    : currentAdj + det.qty;
                });
                setSandboxFeedStockAdjustments(newAdjustments);
                setSandboxFeedTransactions(prev => prev.filter(t => t.id !== id));
                showToast('Penghapusan berhasil (Mode Trial)', 'success');
              }
            } else {
              showToast('Anda tidak dapat menghapus data asli dalam mode Trial', 'error');
            }
            return;
          }

          if (!supabase) {
            showToast('Koneksi database tidak tersedia', 'error');
            return;
          }

          // 1. Reverse stock changes
          const { data: details, error: detErr } = await supabase
            .from('detail_transaksi_pakan')
            .select('*')
            .eq('transaksi_pakan_id', id);
          
          if (detErr) console.warn('detail fetch warning:', detErr.message);

          const { data: trxHeader } = await supabase
            .from('transaksi_pakan')
            .select('jenis_transaksi')
            .eq('id', id)
            .single();

          if (details && trxHeader) {
            for (const item of details) {
              const currentItem = feedItems.find(f => String(f.id) === String(item.bahan_id));
              if (currentItem) {
                const newStock = trxHeader.jenis_transaksi === 'Beli Pakan'
                  ? currentItem.stok_sekarang - item.qty
                  : currentItem.stok_sekarang + item.qty;
                
                await supabase.from('master_pakan').update({ stok_sekarang: newStock }).eq('id', item.bahan_id);
              }
            }
          }

          // 2. Delete related records first (foreign keys)
          const { error: logErr } = await supabase.from('log_pembayaran').delete().eq('transaksi_id', id);
          if (logErr) console.warn('log_pembayaran delete warning:', logErr.message);

          await supabase.from('detail_transaksi_pakan').delete().eq('transaksi_pakan_id', id);

          // 3. Delete main transaction and verify
          const { data: deleted, error } = await supabase
            .from('transaksi_pakan')
            .delete()
            .eq('id', id)
            .select();

          if (error) {
            console.error('Supabase DELETE error:', error);
            showToast(`Gagal hapus: ${error.message}`, 'error');
            return;
          }

          if (!deleted || deleted.length === 0) {
            console.error('DELETE returned 0 rows — likely blocked by RLS policy');
            showToast('Gagal hapus: akses ditolak oleh database (RLS). Hubungi admin.', 'error');
            return;
          }

          // 4. Success — refresh all data
          await fetchFeedTransactions();
          await fetchFeedMaster();
          showToast('Transaksi pakan berhasil dihapus');
        } catch (err: any) {
          console.error('Error deleting feed trx:', err);
          showToast(`Gagal menghapus: ${err?.message || 'Unknown error'}`, 'error');
          await fetchFeedTransactions();
        }
      }
    );
  }, [supabase, feedItems, fetchFeedTransactions, fetchFeedMaster, showToast, showConfirm, isSandbox, userRole, setFeedTransactions, sandboxFeedTransactions, sandboxFeedStockAdjustments]);

  const handleDeleteAfkirTransaction = useCallback(async (id: string) => {
    if (userRole === 'viewer') {
      showToast('Anda tidak memiliki akses untuk menghapus data', 'error');
      return;
    }

    showConfirm(
      'Hapus Transaksi Afkir?',
      'Transaksi afkir ini akan dihapus permanen.',
      async () => {
        try {
          if (isSandbox) {
            if (id.toString().startsWith('sandbox-')) {
              setSandboxAfkirTransactions(prev => prev.filter(t => t.id !== id));
              showToast('Penghapusan berhasil (Mode Trial)', 'success');
            } else {
              showToast('Anda tidak dapat menghapus data asli dalam mode Trial', 'error');
            }
            return;
          }

          if (!supabase) {
            showToast('Koneksi database tidak tersedia', 'error');
            return;
          }

          const { data: deleted, error } = await supabase
            .from('transaksi_afkir')
            .delete()
            .eq('id', id)
            .select();

          if (error) {
            console.error('Supabase DELETE error:', error);
            showToast(`Gagal hapus: ${error.message}`, 'error');
            return;
          }

          if (!deleted || deleted.length === 0) {
            console.error('DELETE returned 0 rows — likely blocked by RLS policy');
            showToast('Gagal hapus: akses ditolak oleh database (RLS). Hubungi admin.', 'error');
            return;
          }

          await fetchAfkirTransactions();
          showToast('Transaksi afkir berhasil dihapus');
        } catch (err: any) {
          console.error('Error deleting afkir trx:', err);
          showToast(`Gagal menghapus: ${err?.message || 'Unknown error'}`, 'error');
          await fetchAfkirTransactions();
        }
      }
    );
  }, [supabase, fetchAfkirTransactions, showToast, showConfirm, isSandbox, userRole, setSandboxAfkirTransactions]);

  const handleSubmitPayment = useCallback(async () => {
    if (paymentAmount <= 0) {
      showAlert('Nominal Tidak Valid', 'Nominal pembayaran harus lebih dari Rp 0.');
      return;
    }

    if (isSandbox) {
      setIsSubmittingPayment(true);
      setTimeout(() => {
        showToast('Pembayaran berhasil (Mode Trial)', 'success');
        setInvoiceModalMode(null);
        setIsSubmittingPayment(false);
      }, 800);
      return;
    }

    if (!selectedInvoice || !supabase) {
      showAlert('Error', 'Data invoice atau koneksi database tidak tersedia.');
      return;
    }

    setIsSubmittingPayment(true);
    try {
      const { error: logError } = await supabase
        .from('log_pembayaran')
        .insert([{
          transaksi_id: selectedInvoice.id,
          nominal: paymentAmount,
          tanggal: paymentDate,
          keterangan: paymentNotes,
          created_at: new Date().toISOString()
        }]);

      if (logError) {
        console.warn('log_pembayaran not available, skipping log but updating balance:', logError.message);
      }

      const currentPaid = selectedInvoice.jumlah_dibayar ?? selectedInvoice.dibayar_hari_ini ?? 0;
      const newTotalPaid = currentPaid + paymentAmount;

      if (billingMode === 'telur') {
        const { error: updError } = await supabase
          .from('transaksi_telur')
          .update({ jumlah_dibayar: newTotalPaid })
          .eq('id', selectedInvoice.id);
        if (updError) throw updError;
      } else {
        const { error: updError } = await supabase
          .from('transaksi_pakan')
          .update({ dibayar_hari_ini: newTotalPaid })
          .eq('id', selectedInvoice.id);
        if (updError) throw updError;
      }

      await Promise.all([
        fetchEggTransactions(),
        fetchFeedTransactions(),
        fetchPaymentHistory(selectedInvoice.id)
      ]);

      if (selectedEggDetail && selectedEggDetail.id === selectedInvoice.id) {
        setSelectedEggDetail((prev: any) => ({ ...prev, [billingMode === 'telur' ? 'jumlah_dibayar' : 'dibayar_hari_ini']: newTotalPaid }));
      }
      if (selectedFeedDetail && selectedFeedDetail.id === selectedInvoice.id) {
        setSelectedFeedDetail((prev: any) => ({ ...prev, [billingMode === 'telur' ? 'jumlah_dibayar' : 'dibayar_hari_ini']: newTotalPaid }));
      }
      
      showAlert('Pembayaran Berhasil', `Berhasil mencatat pembayaran sebesar ${formatMoney(paymentAmount)}.`);
      setPaymentAmount(0);
      setPaymentNotes('');
      setInvoiceModalMode(null);
    } catch (err: any) {
      console.error('Error saving payment:', err);
      showAlert('Gagal Menyimpan', err.message || 'Terjadi kesalahan saat menghubungi server.');
    } finally {
      setIsSubmittingPayment(false);
    }
  }, [
    paymentAmount, paymentDate, paymentNotes, selectedInvoice, supabase, 
    billingMode, fetchEggTransactions, fetchFeedTransactions, fetchPaymentHistory, 
    formatMoney, showAlert, setInvoiceModalMode
  ]);

  useEffect(() => {
    if (supabase) {
      fetchFeedMaster();
      fetchEggStock();
      fetchEggTransactions();
      fetchFeedTransactions();
      fetchAfkirTransactions();
    }
  }, [supabase, fetchFeedMaster, fetchEggStock, fetchEggTransactions, fetchFeedTransactions, fetchAfkirTransactions]);

  useEffect(() => {
    if (eggModalType || feedModalType) {
      fetchEggStock();
      fetchFeedMaster();
    }
  }, [eggModalType, feedModalType, fetchEggStock, fetchFeedMaster]);

  useEffect(() => {
    if (isEggDetailOpen && selectedEggDetail?.id) {
      fetchPaymentHistory(selectedEggDetail.id);
    }
  }, [isEggDetailOpen, selectedEggDetail, fetchPaymentHistory]);

  useEffect(() => {
    if (isFeedDetailOpen && selectedFeedDetail?.id) {
      fetchPaymentHistory(selectedFeedDetail.id);
    }
  }, [isFeedDetailOpen, selectedFeedDetail, fetchPaymentHistory]);

  const isLoading = isDataLoading && user !== null;

  const value = {
    user,
    userRole: userRole as any,
    activeTab,
    setActiveTab,
    notification,
    showToast,
    supabase,
    isLoading,
    feedItems: effectiveFeedItems,
    eggStock: effectiveEggStock,
    eggTransactions: effectiveEggTransactions,
    feedTransactions: effectiveFeedTransactions,
    summaryTelur,
    summaryPakan,
    eggReceivables,
    eggPayables,
    feedRecv,
    feedPayables,
    sisaUtangTelur,
    sisaUtangPakan,
    financialData,
    dashboardStats,
    recentCombinedActivities,
    isSandbox,
    mitraName,
    setMitraName,
    eggModalType,
    setEggModalType,
    eggDate,
    setEggDate,
    eggCart,
    setEggCart,
    addEggCartRow,
    removeEggCartRow,
    updateEggCartRow,
    eggCartTotal,
    feedNotes,
    setFeedNotes,
    isSubmittingEggs,
    handleSubmitEgg,
    feedModalType,
    setFeedModalType,
    feedCart,
    setFeedCart,
    addFeedCartRow,
    removeFeedCartRow,
    updateFeedCartRow,
    handleBahanChange,
    feedCartTotal,
    isSubmittingFeed,
    handleSubmitFeed,
    eggSearchQuery,
    setEggSearchQuery,
    eggTypeFilter,
    setEggTypeFilter,
    eggMonthFilter,
    setEggMonthFilter,
    eggMitraFilter,
    setEggMitraFilter,
    feedSearchQuery,
    setFeedSearchQuery,
    feedTypeFilter,
    setFeedTypeFilter,
    feedMonthFilter,
    setFeedMonthFilter,
    feedMitraFilter,
    setFeedMitraFilter,
    selectedEggDetail,
    setSelectedEggDetail,
    isEggDetailOpen,
    setIsEggDetailOpen,
    selectedFeedDetail,
    setSelectedFeedDetail,
    isFeedDetailOpen,
    setIsFeedDetailOpen,
    isAfkirModalOpen,
    setIsAfkirModalOpen,
    invoiceModalMode,
    setInvoiceModalMode,
    selectedInvoice,
    setSelectedInvoice,
    paymentAmount,
    setPaymentAmount,
    paymentDate,
    setPaymentDate,
    paymentNotes,
    setPaymentNotes,
    paymentHistory,
    fetchPaymentHistory,
    fetchFeedMaster,
    fetchEggStock,
    fetchEggTransactions,
    fetchFeedTransactions,
    handleDeleteEggTransaction,
    handleDeleteFeedTransaction,
    handleDeleteAfkirTransaction,
    handleSubmitPayment,
    isSubmittingPayment,
    setIsSubmittingPayment,
    feedDate,
    setFeedDate,
    billingMode,
    setBillingMode,
    billingSubMode,
    setBillingSubMode,
    afkirTransactions: effectiveAfkirTransactions,
    afkirDate,
    setAfkirDate,
    afkirQty,
    setAfkirQty,
    afkirWeight,
    setAfkirWeight,
    afkirPrice,
    setAfkirPrice,
    afkirNotes,
    setAfkirNotes,
    afkirMitra,
    setAfkirMitra,
    isSubmittingAfkir,
    handleSubmitAfkir,
    fetchAfkirTransactions,
    formatMoney,
    handleOCRFeedResult,
    handleOCREggResult,
    setNotification,
    confirmModal,
    setConfirmModal,
    showConfirm,
    showAlert
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};

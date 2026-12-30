import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Fingerprint,
  Home,
  List,
  Lock,
  MessageSquareText,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Unlock,
  Wallet,
  WifiOff,
  X,
} from 'lucide-react';

type DemoTab = 'overview' | 'ledger' | 'vaults' | 'sync';
type CalendarSystem = 'BS' | 'AD';
type TxKind = 'expense' | 'gain' | 'transfer';

interface DemoAccount {
  id: string;
  name: string;
  kind: 'BANK' | 'Wallet' | 'Cash';
  balance: number;
  color: string;
}

interface DemoTx {
  id: string;
  merchant: string;
  accountId: string;
  category: string;
  kind: TxKind;
  amount: number;
  bsDate: string;
  adDate: string;
  source: 'SMS' | 'Manual';
}

interface DemoBudget {
  category: string;
  limit: number;
  color: string;
}

const MONTHS = [
  { bs: 'Kartik 2083 BS', ad: 'Oct – Nov 2026', shortBs: 'KAR 2083', shortAd: 'OCT 2026', scale: 0.9 },
  { bs: 'Mangsir 2083 BS', ad: '17 Nov – 15 Dec 2026', shortBs: 'MAN 2083', shortAd: 'NOV 2026', scale: 1 },
  { bs: 'Poush 2083 BS', ad: '16 Dec – 14 Jan 2027', shortBs: 'POU 2083', shortAd: 'DEC 2026', scale: 1.08 },
];

const INITIAL_ACCOUNTS: DemoAccount[] = [
  { id: 'nabil', name: 'Nabil Bank', kind: 'BANK', balance: 92400, color: '#059669' },
  { id: 'esewa', name: 'eSewa', kind: 'Wallet', balance: 13200, color: '#10b981' },
  { id: 'khalti', name: 'Khalti', kind: 'Wallet', balance: 4700, color: '#7c3aed' },
  { id: 'cash', name: 'Cash Wallet', kind: 'Cash', balance: 4500, color: '#d97706' },
];

const INITIAL_TXS: DemoTx[] = [
  {
    id: 'tx-1',
    merchant: 'Bhatbhateni QR',
    accountId: 'nabil',
    category: 'Groceries',
    kind: 'expense',
    amount: 4850,
    bsDate: '19 Man',
    adDate: '4 Dec',
    source: 'SMS',
  },
  {
    id: 'tx-2',
    merchant: 'Monthly Salary Credit',
    accountId: 'nabil',
    category: 'Salary',
    kind: 'gain',
    amount: 85000,
    bsDate: '15 Man',
    adDate: '30 Nov',
    source: 'SMS',
  },
  {
    id: 'tx-3',
    merchant: 'WorldLink FiberNet',
    accountId: 'esewa',
    category: 'Utilities',
    kind: 'expense',
    amount: 1850,
    bsDate: '17 Man',
    adDate: '2 Dec',
    source: 'SMS',
  },
  {
    id: 'tx-4',
    merchant: 'Pathao Ride',
    accountId: 'khalti',
    category: 'Transport',
    kind: 'expense',
    amount: 480,
    bsDate: '18 Man',
    adDate: '3 Dec',
    source: 'SMS',
  },
  {
    id: 'tx-5',
    merchant: 'Foodmandu Order',
    accountId: 'esewa',
    category: 'Food',
    kind: 'expense',
    amount: 1240,
    bsDate: '16 Man',
    adDate: '1 Dec',
    source: 'SMS',
  },
  {
    id: 'tx-6',
    merchant: 'Nabil → eSewa Load',
    accountId: 'esewa',
    category: 'Self-Transfer',
    kind: 'transfer',
    amount: 12000,
    bsDate: '16 Man',
    adDate: '1 Dec',
    source: 'SMS',
  },
  {
    id: 'tx-7',
    merchant: 'Freelance UI Milestone',
    accountId: 'nabil',
    category: 'Freelance',
    kind: 'gain',
    amount: 15150,
    bsDate: '12 Man',
    adDate: '27 Nov',
    source: 'Manual',
  },
  {
    id: 'tx-8',
    merchant: 'Himalayan Java Coffee',
    accountId: 'khalti',
    category: 'Food',
    kind: 'expense',
    amount: 690,
    bsDate: '14 Man',
    adDate: '29 Nov',
    source: 'SMS',
  },
  {
    id: 'tx-9',
    merchant: 'Monthly Apartment Rent',
    accountId: 'nabil',
    category: 'Housing',
    kind: 'expense',
    amount: 22000,
    bsDate: '05 Man',
    adDate: '20 Nov',
    source: 'Manual',
  },
  {
    id: 'tx-10',
    merchant: 'Daraz Electronics',
    accountId: 'esewa',
    category: 'Shopping',
    kind: 'expense',
    amount: 12400,
    bsDate: '09 Man',
    adDate: '24 Nov',
    source: 'SMS',
  },
];

const INITIAL_BUDGETS: DemoBudget[] = [
  { category: 'Groceries', limit: 6500, color: '#f59e0b' },
  { category: 'Utilities', limit: 3500, color: '#10b981' },
  { category: 'Food', limit: 3000, color: '#14b8a6' },
  { category: 'Transport', limit: 2500, color: '#38bdf8' },
  { category: 'Shopping', limit: 12000, color: '#f43f5e' },
];

const TREND_BARS = [
  { labelBs: 'Shr', labelAd: 'Jul', gain: 78, exp: 42 },
  { labelBs: 'Bha', labelAd: 'Aug', gain: 84, exp: 49 },
  { labelBs: 'Ash', labelAd: 'Sep', gain: 92, exp: 58 },
  { labelBs: 'Kar', labelAd: 'Oct', gain: 86, exp: 46 },
  { labelBs: 'Man', labelAd: 'Nov', gain: 100, exp: 44 },
];

const SMS_SAMPLES = [
  {
    id: 'esewa-bhat',
    label: 'eSewa Payment',
    sender: 'eSewa',
    text: 'Rs. 1,450.00 paid to Salesberry Mart via eSewa QR. Ref: ESW8831.',
  },
  {
    id: 'nabil-credit',
    label: 'Nabil Credit',
    sender: 'NABIL_ALERT',
    text: 'Your A/C ##4421 has been credited with NPR 18,500.00 — Client Payout.',
  },
  {
    id: 'khalti-ride',
    label: 'Khalti Ride',
    sender: 'Khalti',
    text: 'NPR 360 paid to Pathao Nepal from Khalti Wallet. Txn ID KH921.',
  },
  {
    id: 'otp-block',
    label: 'OTP Privacy Test',
    sender: 'NIC_ASIA',
    text: 'Your OTP is 649201 for mobile banking login. Never share your MPIN.',
  },
];

/** Format integer NPR in Nepali/South-Asian grouping (e.g., 1,00,150) */
function formatNpr(amount: number): string {
  const neg = amount < 0;
  const n = Math.round(Math.abs(amount));
  const str = String(n);
  if (str.length <= 3) return `${neg ? '-' : ''}Rs. ${str}`;
  const last3 = str.slice(-3);
  const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${neg ? '-' : ''}Rs. ${rest},${last3}`;
}

interface ParsedSmsResult {
  blockedOtp: boolean;
  reason?: string;
  merchant?: string;
  amount?: number;
  kind?: TxKind;
  accountId?: string;
  category?: string;
}

function parseNepaliSms(raw: string): ParsedSmsResult {
  const lower = raw.toLowerCase();
  if (/\b(otp|mpin|verification code|one time password|pin is)\b/i.test(raw)) {
    return {
      blockedOtp: true,
      reason: 'OTP / MPIN Privacy Gate matched — message rejected and never written to SQLite.',
    };
  }

  const amtMatch = raw.match(/(?:rs\.?|npr)\s*([\d,]+(?:\.\d{1,2})?)/i);
  const amount = amtMatch ? Math.round(parseFloat(amtMatch[1].replace(/,/g, ''))) : 950;
  const isGain = /\b(credited|received|deposit|salary|payout)\b/i.test(lower);
  const kind: TxKind = isGain ? 'gain' : 'expense';

  const accountId = lower.includes('esewa')
    ? 'esewa'
    : lower.includes('khalti')
      ? 'khalti'
      : 'nabil';

  const toMatch = raw.match(/(?:paid to|at|to)\s+([A-Za-z0-9 &.-]{3,28}?)(?:\s+(?:via|from|on|ref)|\.)/i);
  const merchant = toMatch
    ? toMatch[1].trim()
    : isGain
      ? 'Bank Credit Payout'
      : 'Nepali Merchant QR';

  let category = isGain ? 'Income' : 'Shopping';
  if (/bhatbhateni|salesberry|mart|grocery/i.test(lower)) category = 'Groceries';
  else if (/pathao|indrive|fuel|petrol/i.test(lower)) category = 'Transport';
  else if (/worldlink|vianet|nea|ntc|ncell/i.test(lower)) category = 'Utilities';
  else if (/foodmandu|coffee|cafe|restaurant/i.test(lower)) category = 'Food';

  return {
    blockedOtp: false,
    merchant,
    amount: Math.max(10, amount),
    kind,
    accountId,
    category,
  };
}

interface InteractivePaisaPalDemoProps {
  onClose: () => void;
  appLogo?: string;
}

export function InteractivePaisaPalDemo({
  onClose,
  appLogo = './images/apps/paisapal/logo.png',
}: InteractivePaisaPalDemoProps) {
  const [tab, setTab] = useState<DemoTab>('overview');
  const [calendar, setCalendar] = useState<CalendarSystem>('BS');
  const [monthIdx, setMonthIdx] = useState(1);
  const [darkPhone, setDarkPhone] = useState(false);

  const [accounts, setAccounts] = useState<DemoAccount[]>(INITIAL_ACCOUNTS);
  const [txs, setTxs] = useState<DemoTx[]>(INITIAL_TXS);
  const [budgets, setBudgets] = useState<DemoBudget[]>(INITIAL_BUDGETS);

  // Ledger filters
  const [searchQuery, setSearchQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | TxKind>('all');

  // Quick Add modal inside phone
  const [addKind, setAddKind] = useState<TxKind | null>(null);
  const [draftMerchant, setDraftMerchant] = useState('');
  const [draftAmount, setDraftAmount] = useState('');
  const [draftCategory, setDraftCategory] = useState('Food');
  const [draftAccount, setDraftAccount] = useState('esewa');

  // SMS Parser state
  const [smsText, setSmsText] = useState(SMS_SAMPLES[0].text);
  const [parsedSms, setParsedSms] = useState<ParsedSmsResult | null>(() =>
    parseNepaliSms(SMS_SAMPLES[0].text),
  );
  const [smsToast, setSmsToast] = useState<string | null>(null);

  // Vault Security PIN lock simulation
  const [vaultLocked, setVaultLocked] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState(false);

  const activeMonth = MONTHS[monthIdx];

  const stats = useMemo(() => {
    const scale = activeMonth.scale;
    const totalGain = Math.round(
      txs.filter((t) => t.kind === 'gain').reduce((s, t) => s + t.amount, 0) * scale,
    );
    const totalExpense = Math.round(
      txs.filter((t) => t.kind === 'expense').reduce((s, t) => s + t.amount, 0) * scale,
    );
    const totalTransfers = txs
      .filter((t) => t.kind === 'transfer')
      .reduce((s, t) => s + t.amount, 0);
    const net = totalGain - totalExpense;
    const savedPct = totalGain > 0 ? Math.max(0, Math.round((net / totalGain) * 1000) / 10) : 0;
    const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
    return { totalGain, totalExpense, totalTransfers, net, savedPct, totalBalance };
  }, [txs, accounts, activeMonth.scale]);

  const filteredTxs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return txs.filter((t) => {
      if (kindFilter !== 'all' && t.kind !== kindFilter) return false;
      if (!q) return true;
      const acct = accounts.find((a) => a.id === t.accountId)?.name.toLowerCase() || '';
      return (
        t.merchant.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        acct.includes(q)
      );
    });
  }, [txs, searchQuery, kindFilter, accounts]);

  const commitTransaction = (
    merchant: string,
    amount: number,
    kind: TxKind,
    accountId: string,
    category: string,
    source: 'Manual' | 'SMS' = 'Manual',
  ) => {
    const nextTx: DemoTx = {
      id: `tx-${Date.now()}`,
      merchant: merchant.trim() || (kind === 'gain' ? 'Income Entry' : 'Quick Expense'),
      accountId,
      category,
      kind,
      amount,
      bsDate: '20 Man',
      adDate: '5 Dec',
      source,
    };
    setTxs((prev) => [nextTx, ...prev]);
    if (kind !== 'transfer') {
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === accountId
            ? { ...a, balance: Math.max(0, a.balance + (kind === 'gain' ? amount : -amount)) }
            : a,
        ),
      );
    }
  };

  const handleQuickAddSubmit = () => {
    if (!addKind) return;
    const amt = Math.round(Number(draftAmount));
    if (!amt || amt <= 0) return;
    commitTransaction(
      draftMerchant || (addKind === 'transfer' ? 'Self Wallet Transfer' : 'Quick Entry'),
      amt,
      addKind,
      draftAccount,
      addKind === 'transfer' ? 'Self-Transfer' : addKind === 'gain' ? 'Income' : draftCategory,
      'Manual',
    );
    setDraftMerchant('');
    setDraftAmount('');
    setAddKind(null);
  };

  const handleDeleteTx = (tx: DemoTx) => {
    setTxs((prev) => prev.filter((x) => x.id !== tx.id));
    if (tx.kind !== 'transfer') {
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === tx.accountId
            ? { ...a, balance: Math.max(0, a.balance + (tx.kind === 'gain' ? -tx.amount : tx.amount)) }
            : a,
        ),
      );
    }
  };

  const handleImportParsedSms = () => {
    if (!parsedSms || parsedSms.blockedOtp || !parsedSms.amount) return;
    commitTransaction(
      parsedSms.merchant || 'Parsed Alert',
      parsedSms.amount,
      parsedSms.kind || 'expense',
      parsedSms.accountId || 'esewa',
      parsedSms.category || 'Shopping',
      'SMS',
    );
    setSmsToast(`Imported ${formatNpr(parsedSms.amount)} (${parsedSms.merchant}) to Ledger!`);
    window.setTimeout(() => setSmsToast(null), 2600);
  };

  const handlePinTap = (digit: string) => {
    setPinError(false);
    const next = (pinEntry + digit).slice(0, 4);
    setPinEntry(next);
    if (next.length === 4) {
      if (next === '1234') {
        setVaultLocked(false);
        setPinEntry('');
      } else {
        setPinError(true);
        window.setTimeout(() => {
          setPinEntry('');
          setPinError(false);
        }, 550);
      }
    }
  };

  // Theme colors straight from Noyal's PaisaPal theme.ts
  const bg = darkPhone ? 'bg-[#071411] text-[#ECFDF5]' : 'bg-[#F3F7F6] text-[#0C211C]';
  const card = darkPhone
    ? 'bg-[#0E201C] border-[#1F3F38]'
    : 'bg-white border-[#D7E4E0] shadow-xs';
  const muted = darkPhone ? 'text-[#6F938A]' : 'text-[#6E8780]';
  const subtle = darkPhone ? 'bg-[#162F2A]' : 'bg-[#EAF1EF]';

  const resetDemo = () => {
    setTab('overview');
    setCalendar('BS');
    setMonthIdx(1);
    setAccounts(INITIAL_ACCOUNTS);
    setTxs(INITIAL_TXS);
    setBudgets(INITIAL_BUDGETS);
    setSearchQuery('');
    setKindFilter('all');
    setAddKind(null);
    setDraftMerchant('');
    setDraftAmount('');
    setDraftCategory('Food');
    setDraftAccount('esewa');
    setSmsText(SMS_SAMPLES[0].text);
    setParsedSms(parseNepaliSms(SMS_SAMPLES[0].text));
    setSmsToast(null);
    setVaultLocked(false);
    setPinEntry('');
    setPinError(false);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 backdrop-blur-xl animate-[fadeIn_220ms_ease-out] sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex flex-col items-center gap-3"
      >
        {/* Top Floating Status Bar */}
        <div className="flex w-full max-w-[364px] items-center justify-between gap-2 px-1 text-xs text-white/90">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-950/75 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>PaisaPal · Live</span>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={resetDemo}
              title="Reset Demo"
              aria-label="Reset PaisaPal Demo"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white hover:bg-rose-600 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Realistic Smartphone Bezel */}
        <div className="relative h-[710px] max-h-[86vh] w-[364px] max-w-[94vw] overflow-hidden rounded-[48px] border-[7px] border-slate-800 bg-slate-950 p-1.5 shadow-[0_32px_95px_rgba(0,0,0,0.75)] ring-1 ring-white/20">
          <div className={`relative flex h-full w-full flex-col overflow-hidden rounded-[39px] transition-colors duration-300 ${bg}`}>
            {/* Dynamic Island & Status Bar */}
            <div className="flex shrink-0 items-center justify-between px-6 pb-1.5 pt-2.5 text-[10px] font-bold">
              <span>11:15</span>
              <div className="h-4 w-20 rounded-full bg-black" />
              <div className="flex items-center gap-1.5">
                <WifiOff className="h-3 w-3 text-emerald-500" />
                <span>94%</span>
              </div>
            </div>

            {/* App Top Bar: Logo + Offline Vault + BS|AD Switcher + Theme */}
            <div className="flex shrink-0 items-center justify-between gap-2 px-4 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <img
                  src={appLogo}
                  alt="PaisaPal"
                  className="h-8 w-8 shrink-0 rounded-xl object-cover shadow-sm"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold leading-tight">PaisaPal</p>
                  <p
                    className={`truncate text-[9px] font-semibold ${
                      darkPhone ? 'text-emerald-400' : 'text-emerald-700'
                    }`}
                  >
                    ✓ 100% Offline Vault
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Iconic BS | AD Calendar Switcher */}
                <div className={`flex rounded-full p-0.5 border ${darkPhone ? 'border-[#1F3F38] bg-[#0E201C]' : 'border-[#D7E4E0] bg-white'}`}>
                  {(['BS', 'AD'] as CalendarSystem[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCalendar(c)}
                      className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold transition-all cursor-pointer ${
                        calendar === c
                          ? 'bg-[#0F766E] text-white shadow-xs'
                          : `${muted} hover:text-emerald-600`
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setDarkPhone((v) => !v)}
                  aria-label="Toggle PaisaPal theme"
                  className={`flex h-7 w-7 items-center justify-center rounded-full border cursor-pointer ${card}`}
                >
                  {darkPhone ? (
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-[#064E3B]" />
                  )}
                </button>
              </div>
            </div>

            {/* ═══ MAIN SCROLLABLE APP SCREEN ═══ */}
            <div className="cinema-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-1 space-y-3.5">
              {/* ─── TAB 1: OVERVIEW DASHBOARD ─── */}
              {tab === 'overview' && (
                <>
                  {/* Month Stepper */}
                  <div className={`flex items-center justify-between rounded-2xl border px-3 py-2 ${card}`}>
                    <button
                      type="button"
                      onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
                      disabled={monthIdx === 0}
                      className="p-1 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <div className="text-center">
                      <p className="text-xs font-extrabold">
                        {calendar === 'BS' ? activeMonth.bs : activeMonth.ad}
                      </p>
                      <p className={`text-[9px] ${muted}`}>
                        {calendar === 'BS' ? activeMonth.ad : activeMonth.bs}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMonthIdx((i) => Math.min(MONTHS.length - 1, i + 1))}
                      disabled={monthIdx === MONTHS.length - 1}
                      className="p-1 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Deep Emerald Net Cashflow Hero Card */}
                  <div className="rounded-[22px] bg-gradient-to-br from-[#064E3B] via-[#085f4b] to-[#0F766E] p-4 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-emerald-200/90">
                        NET CASHFLOW ({calendar === 'BS' ? activeMonth.shortBs : activeMonth.shortAd})
                      </p>
                      <span className="rounded-full border border-amber-300/40 bg-amber-400/20 px-2 py-0.5 text-[9px] font-bold text-amber-200">
                        {stats.savedPct}% saved
                      </span>
                    </div>

                    <p className="mt-1.5 text-2xl font-black tracking-tight">
                      {stats.net >= 0 ? '+ ' : ''}
                      {formatNpr(stats.net)}
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-white/10 p-2.5 backdrop-blur-xs">
                        <p className="text-[9px] font-semibold text-emerald-200">↗ Total Gain</p>
                        <p className="mt-0.5 text-xs font-extrabold">{formatNpr(stats.totalGain)}</p>
                      </div>
                      <div className="rounded-xl bg-white/10 p-2.5 backdrop-blur-xs">
                        <p className="text-[9px] font-semibold text-rose-200">↘ Expenditure</p>
                        <p className="mt-0.5 text-xs font-extrabold">{formatNpr(stats.totalExpense)}</p>
                      </div>
                    </div>

                    <p className="mt-2.5 text-center text-[9px] text-emerald-200/85">
                      {formatNpr(stats.totalTransfers)} in self-transfers excluded from spend &amp; gain
                    </p>
                  </div>

                  {/* 4 Quick Action Buttons */}
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      {
                        label: 'Expense',
                        icon: ArrowUpRight,
                        bg: 'bg-rose-500/15 text-rose-500',
                        onClick: () => setAddKind('expense'),
                      },
                      {
                        label: 'Gain',
                        icon: ArrowDownLeft,
                        bg: 'bg-emerald-500/15 text-emerald-500',
                        onClick: () => setAddKind('gain'),
                      },
                      {
                        label: 'Transfer',
                        icon: ArrowLeftRight,
                        bg: 'bg-sky-500/15 text-sky-500',
                        onClick: () => setAddKind('transfer'),
                      },
                      {
                        label: 'SMS Sync',
                        icon: MessageSquareText,
                        bg: 'bg-amber-500/15 text-amber-500',
                        onClick: () => setTab('sync'),
                      },
                    ].map((act) => {
                      const Icon = act.icon;
                      return (
                        <button
                          key={act.label}
                          type="button"
                          onClick={act.onClick}
                          className={`flex flex-col items-center gap-1.5 rounded-2xl border py-2.5 transition-transform active:scale-95 cursor-pointer ${card}`}
                        >
                          <span className={`flex h-7 w-7 items-center justify-center rounded-full ${act.bg}`}>
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="text-[9px] font-bold">{act.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Accounts & Wallets Horizontal Strip */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-extrabold">Accounts &amp; Wallets</p>
                      <p className={`text-[10px] font-bold ${muted}`}>
                        Total: {formatNpr(stats.totalBalance)}
                      </p>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {accounts.map((acc) => (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setTab('vaults')}
                          className={`w-28 shrink-0 rounded-2xl border p-2.5 text-left cursor-pointer ${card}`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: acc.color }}
                            />
                            <span className={`font-mono text-[8px] font-bold ${muted}`}>{acc.kind}</span>
                          </div>
                          <p className="mt-1.5 truncate text-[10px] font-bold">{acc.name}</p>
                          <p
                            className={`text-[11px] font-black ${
                              darkPhone ? 'text-emerald-400' : 'text-emerald-700'
                            }`}
                          >
                            {formatNpr(acc.balance)}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mini Cashflow Trend Chart */}
                  <div className={`rounded-2xl border p-3 ${card}`}>
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-extrabold">Cashflow Trend</p>
                      <span className={`font-mono text-[9px] ${muted}`}>Gain vs Expense</span>
                    </div>
                    <div className="mt-3 flex h-20 items-end justify-between gap-2 px-1">
                      {TREND_BARS.map((b) => (
                        <div key={b.labelBs} className="flex flex-1 flex-col items-center gap-1">
                          <div className="flex h-14 items-end gap-1">
                            <div
                              className="w-2.5 rounded-t bg-emerald-500 transition-all duration-300"
                              style={{ height: `${b.gain * 0.54}px` }}
                            />
                            <div
                              className="w-2.5 rounded-t bg-rose-400/90 transition-all duration-300"
                              style={{ height: `${b.exp * 0.54}px` }}
                            />
                          </div>
                          <span className={`font-mono text-[8px] font-bold ${muted}`}>
                            {calendar === 'BS' ? b.labelBs : b.labelAd}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div className={`rounded-2xl border p-3 space-y-2.5 ${card}`}>
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-extrabold">Recent Activity</p>
                      <button
                        type="button"
                        onClick={() => setTab('ledger')}
                        className={`text-[10px] font-bold cursor-pointer ${
                          darkPhone ? 'text-teal-400' : 'text-[#0F766E]'
                        }`}
                      >
                        See all ({txs.length})
                      </button>
                    </div>
                    <div
                      className={`divide-y ${
                        darkPhone ? 'divide-white/8' : 'divide-black/6'
                      }`}
                    >
                      {txs.slice(0, 4).map((t) => {
                        const acctName =
                          accounts.find((a) => a.id === t.accountId)?.name || t.accountId;
                        return (
                          <div key={t.id} className="flex items-center justify-between py-2 first:pt-0 last:pb-0">
                            <div className="min-w-0 pr-2">
                              <p className="truncate text-[11px] font-bold">{t.merchant}</p>
                              <p className={`truncate text-[9px] ${muted}`}>
                                {acctName} · {t.category} · {calendar === 'BS' ? t.bsDate : t.adDate}
                              </p>
                            </div>
                            <span
                              className={`shrink-0 text-[11px] font-extrabold ${
                                t.kind === 'gain'
                                  ? darkPhone
                                    ? 'text-emerald-400'
                                    : 'text-emerald-700'
                                  : t.kind === 'transfer'
                                    ? darkPhone
                                      ? 'text-sky-400'
                                      : 'text-sky-700'
                                    : darkPhone
                                      ? 'text-rose-400'
                                      : 'text-rose-600'
                              }`}
                            >
                              {t.kind === 'gain' ? '+' : t.kind === 'transfer' ? '⇄' : '-'} {formatNpr(t.amount)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* ─── TAB 2: SEARCHABLE TRANSACTION LEDGER ─── */}
              {tab === 'ledger' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-extrabold">Transaction Ledger</p>
                      <p className={`text-[10px] ${muted}`}>
                        Dual {calendar} dates · Integer paisa precision
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAddKind('expense')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0F766E] px-2.5 py-1.5 text-[10px] font-bold text-white cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add</span>
                    </button>
                  </div>

                  {/* Search Input */}
                  <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${card}`}>
                    <Search className={`h-3.5 w-3.5 ${muted}`} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search merchant, bank, category..."
                      className="w-full bg-transparent text-[11px] outline-none"
                    />
                  </div>

                  {/* Filter Pills */}
                  <div className="flex gap-1.5">
                    {(['all', 'expense', 'gain', 'transfer'] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setKindFilter(k)}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize cursor-pointer ${
                          kindFilter === k
                            ? 'bg-[#0F766E] text-white'
                            : `${subtle} ${muted}`
                        }`}
                      >
                        {k}
                      </button>
                    ))}
                  </div>

                  {/* Transactions List */}
                  <div className="space-y-2">
                    {filteredTxs.map((t) => {
                      const acctName =
                        accounts.find((a) => a.id === t.accountId)?.name || t.accountId;
                      return (
                        <div
                          key={t.id}
                          className={`flex items-center justify-between gap-2 rounded-2xl border p-3 ${card}`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate text-[11px] font-bold">{t.merchant}</p>
                              <span
                                className={`rounded px-1 py-0.5 font-mono text-[8px] font-bold ${subtle} ${muted}`}
                              >
                                {t.source}
                              </span>
                            </div>
                            <p className={`mt-0.5 truncate text-[9px] ${muted}`}>
                              {acctName} · {t.category} · {t.bsDate} • {t.adDate}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[11px] font-extrabold ${
                                t.kind === 'gain'
                                  ? darkPhone
                                    ? 'text-emerald-400'
                                    : 'text-emerald-700'
                                  : t.kind === 'transfer'
                                    ? darkPhone
                                      ? 'text-sky-400'
                                      : 'text-sky-700'
                                    : darkPhone
                                      ? 'text-rose-400'
                                      : 'text-rose-600'
                              }`}
                            >
                              {t.kind === 'gain' ? '+' : t.kind === 'transfer' ? '⇄' : '-'}{' '}
                              {formatNpr(t.amount)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteTx(t)}
                              aria-label="Delete transaction"
                              className="rounded-lg p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ─── TAB 3: VAULTS & MONTHLY BUDGETS ─── */}
              {tab === 'vaults' && (
                <div className="space-y-3.5">
                  <div>
                    <p className="text-sm font-extrabold">Vaults &amp; Budgets</p>
                    <p className={`text-[10px] ${muted}`}>
                      Nepali banks, wallets &amp; {calendar} category spending alerts
                    </p>
                  </div>

                  {/* Accounts Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    {accounts.map((acc) => (
                      <div key={acc.id} className={`rounded-2xl border p-3 ${card}`}>
                        <div className="flex items-center justify-between">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: acc.color }}
                          />
                          <span className={`font-mono text-[8px] font-bold ${muted}`}>
                            {acc.kind}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] font-bold">{acc.name}</p>
                        <p
                          className={`mt-0.5 text-xs font-black ${
                            darkPhone ? 'text-emerald-400' : 'text-emerald-700'
                          }`}
                        >
                          {formatNpr(acc.balance)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Monthly Category Budgets */}
                  <div className={`rounded-2xl border p-3.5 space-y-3 ${card}`}>
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-extrabold">
                        Monthly Budgets ({calendar === 'BS' ? activeMonth.shortBs : activeMonth.shortAd})
                      </p>
                      <span className={`text-[9px] ${muted}`}>80% / 100% alerts</span>
                    </div>

                    {budgets.map((b) => {
                      const spent = txs
                        .filter((t) => t.kind === 'expense' && t.category === b.category)
                        .reduce((s, t) => s + t.amount, 0);
                      const pct = Math.min(100, Math.round((spent / Math.max(1, b.limit)) * 100));
                      const alertColor =
                        pct >= 100
                          ? 'bg-rose-500'
                          : pct >= 80
                            ? 'bg-amber-500'
                            : 'bg-emerald-500';
                      return (
                        <div key={b.category} className="space-y-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-bold">{b.category}</span>
                            <span className="font-mono font-bold">
                              {formatNpr(spent)} / {formatNpr(b.limit)}{' '}
                              <span
                                className={
                                  pct >= 100
                                    ? 'text-rose-500'
                                    : pct >= 80
                                      ? 'text-amber-500'
                                      : 'text-emerald-500'
                                }
                              >
                                ({pct}%)
                              </span>
                            </span>
                          </div>
                          <div className={`h-2 w-full overflow-hidden rounded-full ${subtle}`}>
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${alertColor}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="flex justify-end gap-1.5 pt-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                setBudgets((prev) =>
                                  prev.map((x) =>
                                    x.category === b.category
                                      ? { ...x, limit: Math.max(1000, x.limit - 1000) }
                                      : x,
                                  ),
                                )
                              }
                              className={`rounded px-1.5 py-0.5 text-[9px] font-bold cursor-pointer ${subtle}`}
                            >
                              -1k
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setBudgets((prev) =>
                                  prev.map((x) =>
                                    x.category === b.category
                                      ? { ...x, limit: x.limit + 1000 }
                                      : x,
                                  ),
                                )
                              }
                              className={`rounded px-1.5 py-0.5 text-[9px] font-bold cursor-pointer ${subtle}`}
                            >
                              +1k
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ─── TAB 4: LIVE NEPALI SMS PARSER & VAULT SECURITY ─── */}
              {tab === 'sync' && (
                <div className="space-y-3.5">
                  <div>
                    <p className="text-sm font-extrabold">SMS Sync &amp; Vault Security</p>
                    <p className={`text-[10px] ${muted}`}>
                      Test on-device Nepali bank/wallet alert parsing &amp; OTP Privacy Gate
                    </p>
                  </div>

                  {/* Sample Nepali SMS Pills */}
                  <div className={`rounded-2xl border p-3 space-y-2.5 ${card}`}>
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Test Nepali Bank / Wallet SMS</span>
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {SMS_SAMPLES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSmsText(s.text);
                            setParsedSms(parseNepaliSms(s.text));
                          }}
                          className={`console-snappy rounded-lg px-2 py-1 text-[9px] font-bold cursor-pointer ${
                            smsText === s.text
                              ? 'bg-[#0F766E] text-white shadow-xs'
                              : `${subtle} ${darkPhone ? 'text-slate-300' : 'text-[#3E5751]'}`
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={2}
                      value={smsText}
                      onChange={(e) => {
                        setSmsText(e.target.value);
                        setParsedSms(parseNepaliSms(e.target.value));
                      }}
                      className={`w-full rounded-xl border p-2 text-[10px] leading-relaxed outline-none ${card}`}
                    />

                    {/* Live Parse Result */}
                    {parsedSms && (
                      parsedSms.blockedOtp ? (
                        <div
                          className={`rounded-xl border border-amber-500/40 bg-amber-500/12 p-2.5 text-[10px] ${
                            darkPhone ? 'text-amber-200' : 'text-amber-900'
                          }`}
                        >
                          <p className="flex items-center gap-1.5 font-extrabold">
                            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                            <span>OTP / MPIN Blocked Automatically</span>
                          </p>
                          <p className="mt-0.5 leading-relaxed opacity-90">{parsedSms.reason}</p>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-2.5 space-y-2">
                          <div className="flex items-center justify-between text-[10px]">
                            <span
                              className={`font-extrabold ${
                                darkPhone ? 'text-emerald-300' : 'text-emerald-800'
                              }`}
                            >
                              ✓ Parsed On-Device
                            </span>
                            <span className="font-mono font-extrabold">
                              {parsedSms.kind === 'gain' ? '+' : '-'}{' '}
                              {formatNpr(parsedSms.amount || 0)}
                            </span>
                          </div>
                          <p className="text-[10px]">
                            <strong>{parsedSms.merchant}</strong> · {parsedSms.category} ·{' '}
                            {parsedSms.accountId?.toUpperCase()}
                          </p>
                          <button
                            type="button"
                            onClick={handleImportParsedSms}
                            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F766E] py-1.5 text-[10px] font-extrabold text-white cursor-pointer hover:brightness-110"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Import to Ledger Now</span>
                          </button>
                        </div>
                      )
                    )}

                    {smsToast && (
                      <p className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-center text-[10px] font-bold text-white">
                        {smsToast}
                      </p>
                    )}
                  </div>

                  {/* Vault Security & Backup */}
                  <div className={`rounded-2xl border p-3.5 space-y-2.5 ${card}`}>
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Offline Vault &amp; Encrypted Backup</span>
                    </p>
                    <p className={`text-[10px] leading-relaxed ${muted}`}>
                      Salted PBKDF2-HMAC-SHA256 PIN + Biometric lock &amp; ChaCha20 encrypted local backups.
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setVaultLocked(true)}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-[#064E3B] py-2 text-[10px] font-bold text-white cursor-pointer hover:brightness-110"
                      >
                        <Lock className="h-3 w-3" />
                        <span>Test Vault Lock</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSmsToast('Exported RFC 4180 CSV (AD + BS dates) ✓');
                          window.setTimeout(() => setSmsToast(null), 2400);
                        }}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[10px] font-bold cursor-pointer ${card}`}
                      >
                        <Download className="h-3 w-3 text-emerald-500" />
                        <span>CSV Export</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ═══ QUICK ADD TRANSACTION SHEET (INSIDE PHONE) ═══ */}
            {addKind && (
              <div className="absolute inset-0 z-30 flex items-end bg-black/55 backdrop-blur-xs">
                <div className={`w-full rounded-t-3xl border-t p-4 space-y-3 ${bg} ${darkPhone ? 'border-[#1F3F38]' : 'border-[#D7E4E0]'}`}>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-extrabold capitalize">Add {addKind}</p>
                    <button
                      type="button"
                      onClick={() => setAddKind(null)}
                      className="rounded-full p-1 hover:bg-black/10 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={draftMerchant}
                    onChange={(e) => setDraftMerchant(e.target.value)}
                    placeholder={addKind === 'gain' ? 'Source (e.g., Freelance, Salary)' : 'Merchant (e.g., Bhatbhateni, Pathao)'}
                    className={`w-full rounded-xl border px-3 py-2 text-xs outline-none ${card}`}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={draftAmount}
                      onChange={(e) => setDraftAmount(e.target.value)}
                      placeholder="Amount (NPR)"
                      className={`w-full rounded-xl border px-3 py-2 text-xs outline-none ${card}`}
                    />
                    <select
                      value={draftAccount}
                      onChange={(e) => setDraftAccount(e.target.value)}
                      className={`w-full rounded-xl border px-2 py-2 text-xs outline-none ${card}`}
                    >
                      {accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {addKind === 'expense' && (
                    <div className="flex flex-wrap gap-1.5">
                      {['Groceries', 'Food', 'Transport', 'Utilities', 'Shopping'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setDraftCategory(c)}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                            draftCategory === c ? 'bg-[#0F766E] text-white' : subtle
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleQuickAddSubmit}
                    className="w-full rounded-xl bg-[#0F766E] py-2.5 text-xs font-extrabold text-white shadow-md cursor-pointer hover:brightness-110"
                  >
                    Save to Offline Vault
                  </button>
                </div>
              </div>
            )}

            {/* ═══ SIMULATED BIOMETRIC / PIN VAULT LOCK OVERLAY ═══ */}
            {vaultLocked && (
              <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#064E3B] p-6 text-center text-white">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/25">
                  <Lock className="h-6 w-6 text-emerald-200" />
                </div>
                <p className="mt-3 text-base font-extrabold">PaisaPal Vault Locked</p>
                <p className="mt-1 text-[11px] text-emerald-200/85">
                  Enter demo PIN <strong className="text-white">1234</strong> or tap Biometric Unlock
                </p>

                <div className="mt-4 flex gap-3">
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className={`h-3 w-3 rounded-full border transition-all ${
                        pinError
                          ? 'border-rose-400 bg-rose-400'
                          : pinEntry.length > i
                            ? 'border-emerald-300 bg-emerald-300 scale-110'
                            : 'border-white/40'
                      }`}
                    />
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'bio', '0', 'del'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        if (k === 'bio') {
                          setVaultLocked(false);
                          setPinEntry('');
                        } else if (k === 'del') {
                          setPinEntry((p) => p.slice(0, -1));
                        } else {
                          handlePinTap(k);
                        }
                      }}
                      className="flex h-11 w-14 items-center justify-center rounded-2xl bg-white/10 text-sm font-bold hover:bg-white/20 active:scale-95 cursor-pointer"
                    >
                      {k === 'bio' ? (
                        <Fingerprint className="h-5 w-5 text-emerald-300" />
                      ) : k === 'del' ? (
                        '⌫'
                      ) : (
                        k
                      )}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setVaultLocked(false);
                    setPinEntry('');
                  }}
                  className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-200 underline cursor-pointer"
                >
                  <Unlock className="h-3.5 w-3.5" />
                  <span>Unlock with Biometrics</span>
                </button>
              </div>
            )}

            {/* ═══ BOTTOM 4-TAB NAVIGATION BAR ═══ */}
            <nav
              className={`grid shrink-0 grid-cols-4 border-t px-2 pb-4 pt-2 ${
                darkPhone
                  ? 'border-[#18332D] bg-[#0B1A17]'
                  : 'border-[#DFEBE7] bg-white'
              }`}
            >
              {(
                [
                  { id: 'overview', label: 'Overview', icon: Home },
                  { id: 'ledger', label: 'Ledger', icon: List },
                  { id: 'vaults', label: 'Vaults', icon: Wallet },
                  { id: 'sync', label: 'Settings', icon: Settings },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl py-1 transition-all cursor-pointer ${
                      active
                        ? darkPhone
                          ? 'text-[#2DD4BF]'
                          : 'text-[#0F766E]'
                        : muted
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'scale-110' : ''}`} />
                    <span className="text-[9px] font-bold">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}

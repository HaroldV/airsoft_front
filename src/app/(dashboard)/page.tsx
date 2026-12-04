'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  TrendingUp,
  Clock,
  Receipt,
  FileText,
  Truck,
  PlusCircle,
  Landmark,
  Store,
  RefreshCw,
  Wallet,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import apiClient from '@/infrastructure/api/api-client';
import {
  DashboardPanels,
  type DashboardSale,
  type DashboardQuotation,
  type DashboardProduct,
  type DashboardBankAccount,
} from './subcomponents/DashboardPanels';

interface DashboardReceivable {
  id?: string;
  pending_balance_usd?: number | string;
  balance_due?: number | string;
  amount_usd?: number | string;
}

interface QuickActionItem {
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  gradient: string;
  permission: string;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  { label: 'Punto de Venta POS', desc: 'Cobrar en caja', icon: Store, path: '/pos', gradient: 'from-indigo-600 to-violet-600', permission: 'pos:create' },
  { label: 'Nueva Cotización', desc: 'Emitir a cliente', icon: FileText, path: '/sales/quotations', gradient: 'from-blue-600 to-cyan-600', permission: 'sales:quotations' },
  { label: 'Registrar Compra', desc: 'Factura proveedor', icon: Truck, path: '/inventory/purchases/new', gradient: 'from-amber-600 to-orange-600', permission: 'purchases:new' },
  { label: 'Crear Producto', desc: 'Catálogo de stock', icon: PlusCircle, path: '/inventory/initial', gradient: 'from-emerald-600 to-teal-600', permission: 'inventory:create' },
  { label: 'Cuentas Bancarias', desc: 'Bancos y cajas', icon: Landmark, path: '/accounts/banks', gradient: 'from-purple-600 to-pink-600', permission: 'banks:accounts' },
];

function extractArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    if ('data' in payload && Array.isArray((payload as { data?: unknown }).data)) {
      return (payload as { data: T[] }).data;
    }
    if ('items' in payload && Array.isArray((payload as { items?: unknown }).items)) {
      return (payload as { items: T[] }).items;
    }
  }
  return [];
}

export default function WelcomeDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  const [currentDate, setCurrentDate] = useState('');
  const [exchangeRate, setExchangeRate] = useState<number>(36.50);
  const [isLoading, setIsLoading] = useState(true);

  const [sales, setSales] = useState<DashboardSale[]>([]);
  const [quotations, setQuotations] = useState<DashboardQuotation[]>([]);
  const [products, setProducts] = useState<DashboardProduct[]>([]);
  const [bankAccounts, setBankAccounts] = useState<DashboardBankAccount[]>([]);
  const [receivables, setReceivables] = useState<DashboardReceivable[]>([]);

  const permissions = useMemo(() => user?.permissions ?? [], [user?.permissions]);
  const enabledModules = useMemo(() => user?.enabled_modules ?? [], [user?.enabled_modules]);
  const isOwner = user?.role === 'OWNER';

  const hasPermission = useCallback(
    (perm: string) => permissions.includes(perm),
    [permissions],
  );

  const canViewSales = hasPermission('sales:invoicing') && (isOwner || hasPermission('pos:create'));
  const canViewQuotations = hasPermission('sales:quotations');
  const showQuotationsFocus = canViewQuotations && !canViewSales;
  const canViewStock = hasPermission('inventory:stock');
  const canViewBanks = hasPermission('banks:accounts') && (isOwner || enabledModules.includes('POS'));
  const canViewReceivables = isOwner
    ? hasPermission('accounts:receivables')
    : hasPermission('accounts:receivables') && hasPermission('banks:view');

  const authorizedQuickActions = useMemo(
    () => QUICK_ACTIONS.filter((act) => hasPermission(act.permission)),
    [hasPermission],
  );

  const fetchLiveDashboardData = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const rateRes = await apiClient.get('/auth/bcv/rate').catch(() => ({ data: null }));
      const liveUsdRate = Number(rateRes.data?.USD?.rate ?? rateRes.data?.rate ?? 0);
      if (liveUsdRate > 0) setExchangeRate(liveUsdRate);

      const tasks: Promise<void>[] = [];

      if (canViewSales) {
        tasks.push(
          apiClient.get('/sales').then((res) => setSales(extractArray<DashboardSale>(res.data))).catch(() => setSales([])),
        );
      } else {
        setSales([]);
      }

      if (showQuotationsFocus) {
        tasks.push(
          apiClient
            .get('/sales/documents', { params: { type: 'QUOTATION' } })
            .then((res) => setQuotations(extractArray<DashboardQuotation>(res.data)))
            .catch(() => setQuotations([])),
        );
      } else {
        setQuotations([]);
      }

      if (canViewStock) {
        tasks.push(
          apiClient.get('/inventory/products').then((res) => setProducts(extractArray<DashboardProduct>(res.data))).catch(() => setProducts([])),
        );
      } else {
        setProducts([]);
      }

      if (canViewBanks) {
        tasks.push(
          apiClient.get('/bank-accounts').then((res) => setBankAccounts(extractArray<DashboardBankAccount>(res.data))).catch(() => setBankAccounts([])),
        );
      } else {
        setBankAccounts([]);
      }

      if (canViewReceivables) {
        tasks.push(
          apiClient.get('/accounts/receivables').then((res) => setReceivables(extractArray<DashboardReceivable>(res.data))).catch(() => setReceivables([])),
        );
      } else {
        setReceivables([]);
      }

      await Promise.all(tasks);
    } catch (err) {
      console.error('Error fetching live dashboard metrics:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user, canViewSales, showQuotationsFocus, canViewStock, canViewBanks, canViewReceivables]);

  useEffect(() => {
    if (user?.must_change_password) {
      router.replace('/change-password');
      return;
    }
    const formatted = new Date().toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    setCurrentDate(formatted.charAt(0).toUpperCase() + formatted.slice(1));
    fetchLiveDashboardData();
  }, [user, router, fetchLiveDashboardData]);

  const todaySales = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return sales.filter((s) => {
      const d = s.issue_date ?? (s.created_at ? s.created_at.split('T')[0] : '');
      return d === todayStr || sales.length <= 5;
    });
  }, [sales]);

  const todaySalesTotalUsd = useMemo(
    () => todaySales.reduce((acc, s) => acc + (Number(s.total_usd) || 0), 0),
    [todaySales],
  );

  const quotationsTotalUsd = useMemo(
    () => quotations.reduce((acc, q) => acc + (Number(q.total_usd) || 0), 0),
    [quotations],
  );

  const pendingQuotationsCount = useMemo(
    () => quotations.filter((q) => q.status === 'SENT' || q.status === 'ACCEPTED').length,
    [quotations],
  );

  const convertedQuotationsCount = useMemo(
    () => quotations.filter((q) => q.status === 'CONVERTED').length,
    [quotations],
  );

  const criticalStockItems = useMemo(
    () => products.filter((p) => (p.current_stock ?? 0) <= 5).slice(0, 4),
    [products],
  );

  const totalReceivablesUsd = useMemo(
    () => receivables.reduce((acc, r) => acc + (Number(r.pending_balance_usd ?? r.balance_due ?? r.amount_usd) || 0), 0),
    [receivables],
  );

  const totalLiquidityUsd = useMemo(
    () => bankAccounts.reduce((acc, b) => {
      const bal = Number(b.current_balance) || 0;
      if (b.currency === 'USD') return acc + bal;
      return acc + (exchangeRate > 0 ? bal / exchangeRate : 0);
    }, 0),
    [bankAccounts, exchangeRate],
  );

  const firstName = user?.full_name ? user.full_name.trim().split(/\s+/)[0] : 'Usuario';
  const roleLabel = user?.role_name || user?.role || 'OPERADOR';
  const hasAnyKpi = canViewSales || showQuotationsFocus || canViewBanks || canViewStock || canViewReceivables;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* 1. Header Ejecutivo de Bienvenida */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="flex items-center gap-3.5">
          <div className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-xl p-3 shadow-md shadow-indigo-100 flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                ¡Hola de nuevo, {firstName}!
              </h1>
              <span className="font-mono text-[10px] font-bold uppercase text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2.5 py-0.5 rounded-lg">
                {roleLabel}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Panel Operativo Diario • Resumen personalizado según tus permisos activos
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-start lg:justify-end">
          <div className="flex items-center space-x-2.5 bg-slate-50 p-3 rounded-2xl border border-slate-200/70 text-xs font-semibold text-slate-700">
            <Clock className="h-4 w-4 text-indigo-600 shrink-0" />
            <span>{currentDate || 'Cargando fecha...'}</span>
            <button
              onClick={fetchLiveDashboardData}
              className="p-1 hover:text-indigo-600 transition-colors cursor-pointer"
              title="Actualizar datos"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Accesos Rápidos Filtrados por Permisos */}
      {authorizedQuickActions.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {authorizedQuickActions.map((act) => (
            <button
              key={act.path}
              onClick={() => router.push(act.path)}
              className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between group cursor-pointer text-left"
            >
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${act.gradient} text-white flex items-center justify-center shadow-sm mb-3 group-hover:scale-105 transition-transform`}>
                <act.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-slate-900 text-xs sm:text-sm group-hover:text-indigo-600 transition-colors">
                  {act.label}
                </p>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">{act.desc}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 3. Tarjetas KPI Autorizadas */}
      {hasAnyKpi && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {canViewSales && (
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2 hover:border-indigo-200 transition-all">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Ventas Facturadas</span>
                <div className="p-2 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div>
                <p className="font-mono font-black text-2xl text-slate-900 tracking-tight">
                  ${todaySalesTotalUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1.5">
                  <span className="font-mono font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                    Bs. {(todaySalesTotalUsd * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span>• {todaySales.length} transacciones</span>
                </p>
              </div>
            </div>
          )}

          {showQuotationsFocus && (
            <>
              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2 hover:border-indigo-200 transition-all">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Mis Cotizaciones Emitidas</span>
                  <div className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl">
                    <FileText className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <p className="font-mono font-black text-2xl text-slate-900 tracking-tight">
                    {quotations.length} {quotations.length === 1 ? 'cotización' : 'cotizaciones'}
                  </p>
                  <p className="text-xs text-slate-500 font-medium mt-1">
                    Total acumulado <span className="font-mono font-bold text-indigo-700">${quotationsTotalUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2 hover:border-indigo-200 transition-all">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Pendientes por Facturar</span>
                  <div className="p-2 bg-amber-50 border border-amber-100 text-amber-600 rounded-xl">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <p className="font-mono font-black text-2xl text-amber-600 tracking-tight">{pendingQuotationsCount}</p>
                  <p className="text-xs text-slate-500 font-medium mt-1">Listas para cobro en caja POS</p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2 hover:border-indigo-200 transition-all">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Convertidas a Venta</span>
                  <div className="p-2 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <p className="font-mono font-black text-2xl text-emerald-700 tracking-tight">{convertedQuotationsCount}</p>
                  <p className="text-xs text-slate-500 font-medium mt-1">Facturadas exitosamente</p>
                </div>
              </div>
            </>
          )}

          {canViewBanks && (
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2 hover:border-indigo-200 transition-all">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Saldo Disponible</span>
                <div className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl">
                  <Wallet className="w-4 h-4" />
                </div>
              </div>
              <div>
                <p className="font-mono font-black text-2xl text-indigo-700 tracking-tight">
                  ${totalLiquidityUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Distribuido en <span className="font-bold text-slate-800">{bankAccounts.length} cuentas activas</span>
                </p>
              </div>
            </div>
          )}

          {canViewStock && (
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2 hover:border-indigo-200 transition-all">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Alertas de Inventario</span>
                <div className="p-2 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl">
                  <AlertTriangle className="w-4 h-4" />
                </div>
              </div>
              <div>
                <p className="font-mono font-black text-2xl text-rose-600 tracking-tight">
                  {criticalStockItems.length} {criticalStockItems.length === 1 ? 'producto' : 'productos'}
                </p>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Requieren <span className="font-bold text-rose-700">reposición inmediata</span>
                </p>
              </div>
            </div>
          )}

          {canViewReceivables && (
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-2 hover:border-indigo-200 transition-all">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Por Cobrar (CxC)</span>
                <div className="p-2 bg-amber-50 border border-amber-100 text-amber-600 rounded-xl">
                  <Receipt className="w-4 h-4" />
                </div>
              </div>
              <div>
                <p className="font-mono font-black text-2xl text-slate-900 tracking-tight">
                  ${totalReceivablesUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-slate-500 font-medium mt-1">Crédito otorgado a clientes pendientes</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Paneles Inferiores Filtrados por Permisos */}
      <DashboardPanels
        canViewSales={canViewSales}
        showQuotationsFocus={showQuotationsFocus}
        canViewBanks={canViewBanks}
        canViewStock={canViewStock}
        sales={sales}
        quotations={quotations}
        bankAccounts={bankAccounts}
        criticalStockItems={criticalStockItems}
        exchangeRate={exchangeRate}
        onNavigate={(path) => router.push(path)}
      />
    </div>
  );
}

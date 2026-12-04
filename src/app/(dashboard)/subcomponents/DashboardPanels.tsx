'use client';

import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Landmark,
  Store,
} from 'lucide-react';

export interface DashboardSale {
  id?: string;
  invoice_number?: string;
  document_number?: string;
  client_name?: string;
  client?: { name?: string };
  payment_method?: string;
  total_usd?: number | string;
  exchange_rate?: number | string;
  issue_date?: string;
  created_at?: string;
}

export interface DashboardQuotation {
  id: string;
  document_number?: string;
  client_name?: string;
  status?: string;
  total_usd?: number | string;
  exchange_rate?: number | string;
  created_at?: string;
}

export interface DashboardProduct {
  id?: string;
  name?: string;
  sku?: string;
  current_stock?: number;
}

export interface DashboardBankAccount {
  id?: string;
  bank_name?: string;
  name?: string;
  account_type?: string;
  currency?: string;
  current_balance?: number | string;
}

const QUOTATION_STATUS_LABELS: Record<string, { label: string; style: string }> = {
  SENT: { label: 'Enviada', style: 'bg-amber-50 text-amber-700 border-amber-200' },
  ACCEPTED: { label: 'Aceptada', style: 'bg-blue-50 text-blue-700 border-blue-200' },
  CONVERTED: { label: 'Facturada', style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  REJECTED: { label: 'Rechazada', style: 'bg-rose-50 text-rose-700 border-rose-200' },
  EXPIRED: { label: 'Vencida', style: 'bg-slate-100 text-slate-600 border-slate-200' },
};

interface DashboardPanelsProps {
  canViewSales: boolean;
  showQuotationsFocus: boolean;
  canViewBanks: boolean;
  canViewStock: boolean;
  sales: DashboardSale[];
  quotations: DashboardQuotation[];
  bankAccounts: DashboardBankAccount[];
  criticalStockItems: DashboardProduct[];
  exchangeRate: number;
  onNavigate: (path: string) => void;
}

export function DashboardPanels({
  canViewSales,
  showQuotationsFocus,
  canViewBanks,
  canViewStock,
  sales,
  quotations,
  bankAccounts,
  criticalStockItems,
  exchangeRate,
  onNavigate,
}: DashboardPanelsProps) {
  const hasSidePanels = canViewBanks || canViewStock;

  if (!canViewSales && !showQuotationsFocus && !hasSidePanels) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {canViewSales && (
        <div className={`${hasSidePanels ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4`}>
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Store className="w-4 h-4 text-indigo-600" />
                <span>Últimas Transacciones Registradas</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">Movimientos recientes facturados en el sistema</p>
            </div>
            <button
              onClick={() => onNavigate('/sales')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Ver todas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="rounded-2xl border border-slate-200/80 overflow-hidden bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 border-b border-slate-200/70 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Doc. #</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Método</th>
                  <th className="py-3 px-4 text-right">Total ($ USD)</th>
                  <th className="py-3 px-4 text-right">Total (Bs.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sales.slice(0, 5).map((s, i) => (
                  <tr key={s.id ?? i} className="hover:bg-indigo-50/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {s.invoice_number ?? s.document_number ?? `VTA-${i + 101}`}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-800">
                      {s.client_name ?? s.client?.name ?? 'Cliente Mostrador'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                        {s.payment_method ?? 'EFECTIVO'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      ${Number(s.total_usd ?? 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-slate-600 text-xs">
                      Bs. {(Number(s.total_usd ?? 0) * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
                {sales.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 italic">
                      No hay transacciones registradas hoy.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showQuotationsFocus && (
        <div className={`${hasSidePanels ? 'lg:col-span-2' : 'lg:col-span-3'} bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4`}>
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Mis Últimas Cotizaciones</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">Seguimiento en tiempo real de tus cotizaciones emitidas</p>
            </div>
            <button
              onClick={() => onNavigate('/sales/quotations')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Ir a Cotizaciones</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="rounded-2xl border border-slate-200/80 overflow-hidden bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 border-b border-slate-200/70 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Cotización #</th>
                  <th className="py-3 px-4">Cliente</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Total ($ USD)</th>
                  <th className="py-3 px-4 text-right">Total (Bs.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quotations.slice(0, 5).map((q) => {
                  const badge = QUOTATION_STATUS_LABELS[q.status ?? ''] ?? {
                    label: q.status ?? 'Emitida',
                    style: 'bg-slate-100 text-slate-600 border-slate-200',
                  };
                  return (
                    <tr key={q.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{q.document_number ?? 'COT'}</td>
                      <td className="py-3 px-4 font-bold text-slate-800">{q.client_name ?? 'Cliente'}</td>
                      <td className="py-3 px-4">
                        <span className={`border text-[10px] font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center ${badge.style}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                        ${Number(q.total_usd ?? 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-slate-600 text-xs">
                        Bs. {(Number(q.total_usd ?? 0) * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
                {quotations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400 italic">
                      Aún no has emitido cotizaciones.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {hasSidePanels && (
        <div className="space-y-6">
          {canViewBanks && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-indigo-600" />
                  <span>Cuentas Bancarias</span>
                </h3>
                <button
                  onClick={() => onNavigate('/accounts/banks')}
                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  Gestionar
                </button>
              </div>
              <div className="space-y-2">
                {bankAccounts.slice(0, 3).map((acc, i) => (
                  <div key={acc.id ?? i} className="p-3 bg-slate-50/80 border border-slate-200/70 rounded-xl flex items-center justify-between shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                        {acc.currency === 'USD' ? '$' : 'Bs'}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-xs">{acc.bank_name ?? acc.name ?? 'Cuenta'}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{acc.account_type ?? 'CORRIENTE'}</p>
                      </div>
                    </div>
                    <span className="font-mono font-black text-xs text-slate-900">
                      {acc.currency === 'USD'
                        ? `$${Number(acc.current_balance ?? 0).toFixed(2)}`
                        : `Bs. ${Number(acc.current_balance ?? 0).toLocaleString('es-VE', { minimumFractionDigits: 2 })}`}
                    </span>
                  </div>
                ))}
                {bankAccounts.length === 0 && (
                  <p className="text-xs text-slate-400 italic text-center py-3">No hay cuentas bancarias registradas.</p>
                )}
              </div>
            </div>
          )}

          {canViewStock && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500" />
                  <span>Stock Bajo / Reabastecer</span>
                </h3>
                <button
                  onClick={() => onNavigate('/inventory/stock')}
                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  Inventario
                </button>
              </div>
              <div className="space-y-2">
                {criticalStockItems.map((prod, i) => (
                  <div key={prod.id ?? i} className="p-3 bg-rose-50/60 border border-rose-100 rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-900 text-xs">{prod.name ?? 'Producto'}</p>
                      <p className="text-[10px] font-mono text-slate-500">SKU: {prod.sku ?? 'N/A'}</p>
                    </div>
                    <span className="font-mono font-bold text-xs text-rose-700 bg-white border border-rose-200 px-2 py-0.5 rounded-md">
                      {prod.current_stock ?? 0} un.
                    </span>
                  </div>
                ))}
                {criticalStockItems.length === 0 && (
                  <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Todos los productos con stock saludable.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

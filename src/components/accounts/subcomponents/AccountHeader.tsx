'use client';

import React from 'react';
import { Landmark, RefreshCw } from 'lucide-react';
import { ACCOUNT_TYPES, AccountType } from '@/constants/domain-constants';

interface AccountHeaderProps {
  activeTab: AccountType;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export function AccountHeader({
  activeTab,
  onRefresh,
  isRefreshing = false,
}: AccountHeaderProps) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl">
          <Landmark className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            {activeTab === ACCOUNT_TYPES.PAYABLE ? 'Cuentas por Pagar (CxP)' : 'Cuentas por Cobrar (CxC)'}
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {activeTab === ACCOUNT_TYPES.PAYABLE
              ? 'Control de compromisos financieros con proveedores, compras y egresos'
              : 'Gestión de saldos pendientes de clientes, facturas fiscales y cobranzas'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="group flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-indigo-50/70 active:scale-95 text-slate-700 hover:text-indigo-700 border border-slate-200/90 hover:border-indigo-300 font-semibold rounded-xl transition-all duration-200 text-xs cursor-pointer shadow-2xs hover:shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          title="Actualizar listado de cuentas"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 transition-transform duration-500 ${
              isRefreshing
                ? 'animate-spin text-indigo-600'
                : 'text-indigo-500 group-hover:rotate-180'
            }`}
          />
          <span>{isRefreshing ? 'Actualizando...' : 'Actualizar'}</span>
        </button>
      </div>
    </div>
  );
}

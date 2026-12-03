'use client';

import React from 'react';
import { Building2, X, AlertCircle, RefreshCw, Check, ChevronDown, Lock, Unlock } from 'lucide-react';
import { TenantCompany, SaasPlan } from '../SuperAdminBackoffice';
import { RifValidator } from '@/utils/rif-validator';
import { SAAS_ADDON_PRICING, PLAN_DEFAULT_MODULES, SAAS_PLAN_CODES, type SaasPlanCode } from '@/constants/domain-constants';
import { CurrencyInput } from '@/components/CurrencyInput';

interface ModuleSubmodule {
  key: string;
  label: string;
  desc: string;
}

interface ModuleGroup {
  key: string;
  label: string;
  color: string;
  submodules: ModuleSubmodule[];
}

interface TenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTenant: TenantCompany | null;
  onSave: (e: React.FormEvent) => void;
  modalError: string | null;
  isSaving: boolean;
  name: string;
  setName: (v: string) => void;
  taxId: string;
  setTaxId: (v: string) => void;
  subdomain: string;
  setSubdomain: (v: string) => void;
  plan: string;
  onSelectPlan: (v: string) => void;
  status: 'ACTIVE' | 'SUSPENDED';
  setStatus: (v: 'ACTIVE' | 'SUSPENDED') => void;
  planIsActive?: boolean;
  setPlanIsActive?: (v: boolean) => void;
  subscriptionExpiresAt?: string;
  setSubscriptionExpiresAt?: (v: string) => void;
  maxUsers: number;
  setMaxUsers: (v: number) => void;
  maxProducts: number;
  setMaxProducts: (v: number) => void;
  monthlyFee: number;
  setMonthlyFee: (v: number) => void;
  basePlanPrice?: number;
  hasCustomPricing?: boolean;
  setHasCustomPricing?: (v: boolean) => void;
  discountType?: 'FIXED' | 'PERCENTAGE';
  setDiscountType?: (v: 'FIXED' | 'PERCENTAGE') => void;
  discountValue?: number;
  setDiscountValue?: (v: number) => void;
  pricingNotes?: string;
  setPricingNotes?: (v: string) => void;
  ownerName: string;
  setOwnerName: (v: string) => void;
  ownerEmail: string;
  setOwnerEmail: (v: string) => void;
  ownerPassword?: string;
  setOwnerPassword?: (v: string) => void;
  ownerPasswordConfirm?: string;
  setOwnerPasswordConfirm?: (v: string) => void;
  saasPlans: SaasPlan[];
  formModules: string[];
  formPermissions: string[];
  expandedModuleGroups: string[];
  allModuleGroups: ModuleGroup[];
  onToggleModule: (key: string) => void;
  onToggleModuleGroup: (key: string) => void;
  onToggleSubmodule: (groupKey: string, subKey: string) => void;
  resetPassword?: boolean;
  setResetPassword?: (v: boolean) => void;
  bulkUploadCompleted?: boolean;
  setBulkUploadCompleted?: (v: boolean) => void;
  bulkUploadAllowed?: boolean;
  setBulkUploadAllowed?: (v: boolean) => void;
  showBinanceRate?: boolean;
  setShowBinanceRate?: (v: boolean) => void;
  showCopRate?: boolean;
  setShowCopRate?: (v: boolean) => void;
}

export const TenantModal: React.FC<TenantModalProps> = ({
  isOpen,
  onClose,
  editingTenant,
  onSave,
  modalError,
  isSaving,
  name,
  setName,
  taxId,
  setTaxId,
  subdomain,
  setSubdomain,
  plan,
  onSelectPlan,
  status,
  setStatus,
  planIsActive = true,
  setPlanIsActive,
  subscriptionExpiresAt = '',
  setSubscriptionExpiresAt,
  maxUsers,
  setMaxUsers,
  maxProducts,
  setMaxProducts,
  monthlyFee,
  setMonthlyFee,
  basePlanPrice = 25,
  hasCustomPricing = false,
  setHasCustomPricing,
  discountType = 'FIXED',
  setDiscountType,
  discountValue = 0,
  setDiscountValue,
  pricingNotes = '',
  setPricingNotes,
  ownerName,
  setOwnerName,
  ownerEmail,
  setOwnerEmail,
  ownerPassword = '',
  setOwnerPassword,
  bulkUploadCompleted = false,
  setBulkUploadCompleted,
  bulkUploadAllowed = false,
  setBulkUploadAllowed,
  showBinanceRate = false,
  setShowBinanceRate,
  showCopRate = false,
  setShowCopRate,
  ownerPasswordConfirm = '',
  setOwnerPasswordConfirm,
  saasPlans,
  formModules,
  formPermissions,
  expandedModuleGroups,
  allModuleGroups,
  onToggleModule,
  onToggleModuleGroup,
  onToggleSubmodule,
  resetPassword = false,
  setResetPassword,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        {/* Capa 1: Header Fijo */}
        <div className="flex justify-between items-center px-6 py-4.5 border-b border-slate-100 bg-gradient-to-r from-slate-50/80 via-white to-indigo-50/30 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-xl p-3 shadow-md shadow-indigo-100 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {editingTenant ? 'Editar Empresa' : 'Registrar Nueva Empresa'}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Asignación de RIF, subdominio, plan de suscripción y límites operativos
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
            title="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Capa 2: Cuerpo Scrollable */}
        <form onSubmit={onSave} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
            {modalError && (
              <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {/* Fiscal Details */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                1. Datos Fiscales y Subdominio
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Razón Social / Nombre Comercial *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Distribuidora JP"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      RIF Fiscal (J/V/G/E) *
                    </label>
                    {taxId && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${RifValidator.validate(taxId).isValid
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                        {RifValidator.validate(taxId).isValid ? '✓ SENIAT Válido' : '✗ RIF Invalido'}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="J-12345678-9"
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Subdominio de Acceso
                  </label>
                  <input
                    type="text"
                    placeholder="nuestrosaman"
                    value={subdomain}
                    onChange={(e) => setSubdomain(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none lowercase"
                  />
                </div>
              </div>
            </div>

            {/* Subscription & Limits */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                2. Plan SaaS, Estado y Límites Contratados
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Plan de Suscripción
                  </label>
                  <div className="relative">
                    <select
                      value={plan}
                      onChange={(e) => onSelectPlan(e.target.value)}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none cursor-pointer appearance-none"
                    >
                      {saasPlans.length > 0 ? (
                        saasPlans.map(p => (
                          <option key={p.id} value={p.code}>
                            {p.name} (${Number(p.monthly_fee_usd || 0).toFixed(2)}/mes — {p.max_users} Usuarios · {p.max_products >= 999999 ? 'Ilimitado' : `${p.max_products.toLocaleString('es-VE')} Prods`})
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="EMPRENDEDOR">Emprendedor ($25.00/mes — 2 Usuarios · 500 Prods · 1 Almacén)</option>
                          <option value="COMERCIAL_PRO">Comercial Pro ($50.00/mes — 5 Usuarios · 5.000 Prods · 5 Almacenes)</option>
                          <option value="CORPORATIVO">Corporativo ($120.00/mes — 50 Usuarios · Ilimitado · Nómina)</option>
                        </>
                      )}
                    </select>
                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Estado de la Cuenta
                  </label>
                  <div className="relative">
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm font-semibold focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none cursor-pointer appearance-none"
                    >
                      <option value="ACTIVE">Activa (Acceso Total)</option>
                      <option value="SUSPENDED">Inactiva (Suspendida)</option>
                    </select>
                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Opción 2: Habilitación Inmediata de Plan Comercial y Fecha de Vencimiento */}
              {setPlanIsActive && (
                <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="plan_is_active_toggle"
                        checked={planIsActive}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setPlanIsActive(checked);
                          if (checked && !subscriptionExpiresAt && setSubscriptionExpiresAt) {
                            const d = new Date();
                            d.setMonth(d.getMonth() + 3);
                            setSubscriptionExpiresAt(d.toISOString().split('T')[0]);
                          }
                        }}
                        className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                      />
                      <label htmlFor="plan_is_active_toggle" className="text-xs font-bold text-slate-800 cursor-pointer select-none">
                        Habilitar Plan Comercial Inmediatamente (Período de Prueba o Cortesía)
                      </label>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      planIsActive 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {planIsActive ? 'Acceso Habilitado' : 'Requiere Pago'}
                    </span>
                  </div>

                  {planIsActive && setSubscriptionExpiresAt && (
                    <div className="pt-2 border-t border-slate-200/60 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                          Vencimiento de Prueba / Suscripción
                        </label>
                        <input
                          type="date"
                          value={subscriptionExpiresAt}
                          onChange={(e) => setSubscriptionExpiresAt(e.target.value)}
                          className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 pt-3 sm:pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            const d = new Date();
                            d.setMonth(d.getMonth() + 1);
                            setSubscriptionExpiresAt(d.toISOString().split('T')[0]);
                          }}
                          className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[10px] font-bold text-slate-600 transition-all cursor-pointer"
                        >
                          +1 Mes
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const d = new Date();
                            d.setMonth(d.getMonth() + 3);
                            setSubscriptionExpiresAt(d.toISOString().split('T')[0]);
                          }}
                          className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[10px] font-bold text-slate-600 transition-all cursor-pointer"
                        >
                          +3 Meses
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const d = new Date();
                            d.setMonth(d.getMonth() + 6);
                            setSubscriptionExpiresAt(d.toISOString().split('T')[0]);
                          }}
                          className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[10px] font-bold text-slate-600 transition-all cursor-pointer"
                        >
                          +6 Meses
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Máximo de Usuarios
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={maxUsers}
                    onChange={(e) => setMaxUsers(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Máximo de Productos
                  </label>
                  <input
                    type="number"
                    min="100"
                    value={maxProducts}
                    onChange={(e) => setMaxProducts(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Cuota Mensual (USD)
                  </label>
                  <CurrencyInput
                    value={monthlyFee}
                    onChange={(val) => setMonthlyFee(val)}
                    placeholder="0.00"
                    currencyPrefix="$"
                    className={hasCustomPricing ? 'bg-amber-50/60 border-amber-300 focus:ring-amber-500/20 text-amber-900 font-bold' : ''}
                  />
                </div>
              </div>

              {/* Sub-panel de Tarifa Especial y Descuento Personalizado (Luminous Theme) */}
              {setHasCustomPricing && (
                <div className={`p-4 rounded-xl border transition-all ${
                  hasCustomPricing 
                    ? 'bg-gradient-to-br from-amber-50/70 via-white to-orange-50/40 border-amber-200 shadow-2xs' 
                    : 'bg-slate-50/60 border-slate-200/70'
                }`}>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasCustomPricing}
                        onChange={(e) => setHasCustomPricing(e.target.checked)}
                        className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 focus:ring-indigo-500 cursor-pointer"
                      />
                      <span className="text-xs font-bold text-slate-800">
                        Aplicar Tarifa Especial / Descuento Personalizado
                      </span>
                    </label>
                    {hasCustomPricing && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-md border border-amber-200">
                        Tarifa Negociada Activa
                      </span>
                    )}
                  </div>

                  {hasCustomPricing && (
                    <div className="mt-3.5 pt-3 border-t border-amber-200/60 space-y-3 animate-in fade-in duration-150">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                            Motivo / Justificación Comercial *
                          </label>
                          <input
                            type="text"
                            placeholder="Ej. Convenio Aliado / Cliente Fundador"
                            value={pricingNotes}
                            onChange={(e) => setPricingNotes && setPricingNotes(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-amber-200 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-amber-500/20 outline-none"
                          />
                        </div>
                        <div className="flex flex-col justify-end">
                          <div className="p-2.5 bg-white/90 border border-slate-200/80 rounded-lg flex items-center justify-between">
                            <span className="text-xs text-slate-500 font-medium">Precio Lista Base:</span>
                            <span className="text-xs font-mono font-bold text-slate-700">${Number(basePlanPrice).toFixed(2)}/mes</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Contact Information & Initial Password */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                  3. Contacto & Credenciales de Acceso Inicial
                </h4>
                {setOwnerPassword && setOwnerPasswordConfirm && (
                  <button
                    type="button"
                    onClick={() => {
                      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$';
                      let pass = '';
                      for (let i = 0; i < 10; i++) {
                        pass += chars.charAt(Math.floor(Math.random() * chars.length));
                      }
                      setOwnerPassword(pass);
                      setOwnerPasswordConfirm(pass);
                    }}
                    className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Generar Clave Temporal
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Nombre del Propietario
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Juan Pérez"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Correo de Acceso Principal *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="admin@empresa.com"
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  />
                </div>
              </div>

              {editingTenant && setResetPassword && (
                <div className="mt-3 p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      id="reset_password_checkbox"
                      checked={resetPassword}
                      onChange={(e) => setResetPassword(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 border-slate-300 cursor-pointer"
                    />
                    <label htmlFor="reset_password_checkbox" className="text-xs font-bold text-slate-800 cursor-pointer">
                      Regenerar Contraseña Temporal de Acceso
                    </label>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500">
                    Asigna <code className="font-mono text-indigo-700 font-bold bg-white px-1.5 py-0.5 rounded border border-indigo-100">ArivPassword123!</code> y exige cambio al iniciar sesión
                  </span>
                </div>
              )}

              {/* Custom Password Fields (Required when creating, optional when editing) */}
              {setOwnerPassword && setOwnerPasswordConfirm && (!editingTenant || !resetPassword) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {editingTenant ? 'Establecer Nueva Contraseña (Opcional)' : 'Contraseña Temporal de Acceso *'}
                    </label>
                    <input
                      type="text"
                      required={!editingTenant}
                      placeholder={editingTenant ? "Dejar en blanco para no cambiar" : "Mínimo 6 caracteres (Ej. Admin123!)"}
                      value={ownerPassword}
                      onChange={(e) => setOwnerPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-sm font-mono focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {editingTenant ? 'Confirmar Nueva Contraseña' : 'Confirmar Contraseña *'}
                    </label>
                    <input
                      type="text"
                      required={!editingTenant || Boolean(ownerPassword)}
                      placeholder={editingTenant ? "Repita la nueva contraseña" : "Repita la contraseña"}
                      value={ownerPasswordConfirm}
                      onChange={(e) => setOwnerPasswordConfirm(e.target.value)}
                      className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-slate-800 text-sm font-mono focus:bg-white focus:ring-2 outline-none ${
                        ownerPassword && ownerPasswordConfirm && ownerPassword !== ownerPasswordConfirm
                          ? 'border-rose-300 focus:ring-rose-500/20 text-rose-700'
                          : 'border-slate-200 focus:ring-indigo-500/20'
                      }`}
                    />
                    {ownerPassword && ownerPasswordConfirm && ownerPassword !== ownerPasswordConfirm && (
                      <span className="text-[10px] font-bold text-rose-600 mt-1 block">
                        Las contraseñas no coinciden
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Enabled Modules Matrix */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                  4. Módulos y Permisos Habilitados
                </h4>
                <span className="text-[10px] text-slate-400 font-medium">
                  {formModules.length} módulo{formModules.length !== 1 ? 's' : ''} · {formPermissions.length} permiso{formPermissions.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-2">
                {allModuleGroups.map((group) => {
                  const moduleEnabled = formModules.includes(group.key);
                  const isExpanded = expandedModuleGroups.includes(group.key);
                  const enabledSubCount = group.submodules.filter(s => formPermissions.includes(s.key)).length;
                  const colorMap: Record<string, { header: string; active: string; badge: string; check: string; subRow: string }> = {
                    indigo: { header: 'bg-indigo-50 border-indigo-200', active: 'text-indigo-700', badge: 'bg-indigo-100 text-indigo-700', check: 'bg-indigo-600', subRow: 'hover:bg-indigo-50/50' },
                    emerald: { header: 'bg-emerald-50 border-emerald-200', active: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-700', check: 'bg-emerald-600', subRow: 'hover:bg-emerald-50/50' },
                    teal: { header: 'bg-teal-50 border-teal-200', active: 'text-teal-700', badge: 'bg-teal-100 text-teal-700', check: 'bg-teal-600', subRow: 'hover:bg-teal-50/50' },
                    blue: { header: 'bg-blue-50 border-blue-200', active: 'text-blue-700', badge: 'bg-blue-100 text-blue-700', check: 'bg-blue-600', subRow: 'hover:bg-blue-50/50' },
                    purple: { header: 'bg-purple-50 border-purple-200', active: 'text-purple-700', badge: 'bg-purple-100 text-purple-700', check: 'bg-purple-600', subRow: 'hover:bg-purple-50/50' },
                    amber: { header: 'bg-amber-50 border-amber-200', active: 'text-amber-700', badge: 'bg-amber-100 text-amber-700', check: 'bg-amber-600', subRow: 'hover:bg-amber-50/50' },
                  };
                  const c = colorMap[group.color] || colorMap.indigo;

                  return (
                    <div key={group.key} className={`rounded-xl border overflow-hidden transition-all ${moduleEnabled ? c.header : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-center gap-3 px-3.5 py-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleModule(group.key)}
                          className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all cursor-pointer ${moduleEnabled ? `${c.check} border-transparent` : 'border-slate-300 bg-white hover:border-slate-400'
                            }`}
                        >
                          {moduleEnabled && <Check className="w-3 h-3 text-white" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleModuleGroup(group.key)}
                          className="flex-1 flex items-center justify-between cursor-pointer text-left"
                        >
                          <span className={`text-xs font-bold ${moduleEnabled ? c.active : 'text-slate-500'}`}>
                            {group.label}
                          </span>
                          <div className="flex items-center gap-2">
                            {moduleEnabled && (() => {
                              const planCodeTyped = (plan as SaasPlanCode) || SAAS_PLAN_CODES.EMPRENDEDOR;
                              const planObj = saasPlans.find(p => p.code === plan);
                              const defaultMods = planObj?.enabled_modules && planObj.enabled_modules.length > 0
                                ? planObj.enabled_modules
                                : (PLAN_DEFAULT_MODULES[planCodeTyped] || ['POS', 'INVENTORY_PURCHASES', 'INVENTORY', 'BANKS', 'SETTINGS']);
                              const isAddon = !defaultMods.includes(group.key);

                              return isAddon ? (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200">
                                  Add-on (+${(SAAS_ADDON_PRICING[group.key] || 10).toFixed(2)}/mes)
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700">
                                  En Plan
                                </span>
                              );
                            })()}
                            {moduleEnabled && enabledSubCount > 0 && (
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${c.badge}`}>
                                {enabledSubCount}/{group.submodules.length}
                              </span>
                            )}
                            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                          </div>
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-slate-200/60 bg-white/80">
                          {group.submodules.map((sub, si) => {
                            const subEnabled = formPermissions.includes(sub.key);
                            return (
                              <button
                                key={sub.key}
                                type="button"
                                onClick={() => onToggleSubmodule(group.key, sub.key)}
                                className={`w-full flex items-start gap-3 px-4 py-2.5 text-left transition-all cursor-pointer ${si < group.submodules.length - 1 ? 'border-b border-slate-100' : ''
                                  } ${subEnabled ? c.subRow : 'hover:bg-slate-50'}`}
                              >
                                <span className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${subEnabled ? `${c.check} border-transparent` : 'border-slate-300 bg-white'
                                  }`}>
                                  {subEnabled && <Check className="w-2.5 h-2.5 text-white" />}
                                </span>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-xs font-semibold leading-tight ${subEnabled ? 'text-slate-800' : 'text-slate-500'}`}>
                                    {sub.label}
                                  </p>
                                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 leading-snug">
                                    {sub.desc}
                                  </p>
                                </div>
                                <code className="text-[9px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded shrink-0 self-center">
                                  {sub.key}
                                </code>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Control de Tasas de Referencia Adicionales (TK-07: Binance P2P y COP) */}
            {(setShowBinanceRate || setShowCopRate) && (
              <div className="p-4 rounded-2xl border border-indigo-100/90 bg-gradient-to-br from-indigo-50/40 via-white to-slate-50/70 space-y-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
                    Tasas de Referencia Especiales (Control Super Admin)
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    Habilita de forma selectiva la visibilidad en la barra superior de tasas adicionales para esta cuenta.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {setShowBinanceRate && (
                    <label className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 select-none ${
                      showBinanceRate
                        ? 'bg-amber-50/70 border-amber-300 shadow-2xs'
                        : 'bg-white border-slate-200 hover:border-amber-200'
                    }`}>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 font-black text-xs shrink-0">
                          ₮
                        </span>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-900 block truncate">
                            Tasa Binance P2P
                          </span>
                          <span className="text-[10px] text-slate-500 block truncate">
                            USDT / VES en vivo
                          </span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={showBinanceRate}
                        onChange={(e) => setShowBinanceRate(e.target.checked)}
                        className="w-4 h-4 rounded border-amber-300 text-amber-600 focus:ring-amber-500 cursor-pointer shrink-0"
                      />
                    </label>
                  )}

                  {setShowCopRate && (
                    <label className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 select-none ${
                      showCopRate
                        ? 'bg-teal-50/70 border-teal-300 shadow-2xs'
                        : 'bg-white border-slate-200 hover:border-teal-200'
                    }`}>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-teal-50 border border-teal-200 text-teal-700 font-black text-[10px] shrink-0">
                          COL$
                        </span>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-slate-900 block truncate">
                            Tasa Peso Colombiano
                          </span>
                          <span className="text-[10px] text-slate-500 block truncate">
                            COP / USD en vivo
                          </span>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={showCopRate}
                        onChange={(e) => setShowCopRate(e.target.checked)}
                        className="w-4 h-4 rounded border-teal-300 text-teal-600 focus:ring-teal-500 cursor-pointer shrink-0"
                      />
                    </label>
                  )}
                </div>
              </div>
            )}

            {/* Control de Carga Masiva Inicial (TK-04) */}
            {editingTenant && setBulkUploadAllowed && setBulkUploadCompleted && (
              <div className="p-4 rounded-2xl border border-amber-200/80 bg-amber-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className={`p-2.5 rounded-xl border shrink-0 ${
                    bulkUploadCompleted && !bulkUploadAllowed
                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  }`}>
                    {bulkUploadCompleted && !bulkUploadAllowed ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        Carga Masiva Inicial de Productos (Excel)
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        bulkUploadCompleted && !bulkUploadAllowed
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : bulkUploadAllowed
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {bulkUploadCompleted && !bulkUploadAllowed
                          ? 'Bloqueada'
                          : bulkUploadAllowed
                          ? 'Habilitada (1 uso)'
                          : 'Disponible (Primer uso)'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                      Bloquea la carga masiva para empresas que ya la utilizaron o habilítala temporalmente por 1 uso.
                    </p>
                  </div>
                </div>
                <div className="inline-flex p-1 bg-white border border-slate-200 rounded-xl shadow-2xs shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setBulkUploadCompleted(true);
                      setBulkUploadAllowed(false);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      bulkUploadCompleted && !bulkUploadAllowed
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Bloqueada</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBulkUploadAllowed(true);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      !(bulkUploadCompleted && !bulkUploadAllowed)
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Habilitada</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Capa 3: Footer Fijo */}
          <div className="flex justify-between items-center px-6 py-4 border-t border-slate-100 bg-slate-50/80 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-semibold rounded-xl text-xs transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:from-indigo-700 active:to-violet-700 text-white font-semibold rounded-xl text-xs transition-all shadow-md shadow-indigo-200 cursor-pointer active:scale-98 disabled:opacity-50"
            >
              {isSaving ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{isSaving ? 'Guardando...' : editingTenant ? 'Guardar Cambios' : 'Registrar Empresa'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

'use client';

import React, { useState, useMemo } from 'react';
import { 
  Package, 
  Plus, 
  Trash2, 
  Search, 
  Layers, 
  DollarSign, 
  Info,
  Scale
} from 'lucide-react';
import { InventoryProduct, ProductComponentItem } from '../types/stock.types';
import { PRODUCT_TYPE } from '@/constants/domain-constants';
import { SearchableSelect, SelectOption } from '@/components/SearchableSelect';

interface ProductRecipeManagerProps {
  currentProductId?: string;
  components: ProductComponentItem[];
  availableProducts: InventoryProduct[];
  onChange: (updatedComponents: ProductComponentItem[]) => void;
  priceUsd: number;
}

export const ProductRecipeManager: React.FC<ProductRecipeManagerProps> = ({
  currentProductId,
  components,
  availableProducts,
  onChange,
  priceUsd,
}) => {
  const [selectedChildId, setSelectedChildId] = useState('');
  const [quantityInput, setQuantityInput] = useState<number>(1);

  // Filtrar productos elegibles como componentes:
  // 1. No puede ser el mismo producto actual
  // 2. No puede ser un producto compuesto (evitar anidación recursiva)
  // 3. No puede estar ya en la receta de componentes
  const existingChildIds = useMemo(() => new Set(components.map(c => c.child_product_id)), [components]);

  const selectOptions: SelectOption[] = useMemo(() => {
    return availableProducts
      .filter(p => {
        if (currentProductId && p.id === currentProductId) return false;
        if (p.product_type === PRODUCT_TYPE.COMPOUND) return false;
        if (existingChildIds.has(p.id)) return false;
        return true;
      })
      .map(p => ({
        value: p.id,
        label: p.name,
        sublabel: `SKU: ${p.sku} • Stock: ${p.current_stock ?? 0} ${p.unit_of_measure || 'un.'}`,
        badge: `Costo: $${(p.costUsd ?? 0).toFixed(2)}`,
        badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      }));
  }, [availableProducts, currentProductId, existingChildIds]);

  // Manejador para agregar un componente
  const handleAddComponent = () => {
    if (!selectedChildId || quantityInput <= 0) return;
    const selectedProd = availableProducts.find(p => p.id === selectedChildId);
    if (!selectedProd) return;

    const newComponent: ProductComponentItem = {
      child_product_id: selectedProd.id,
      quantity: Number(quantityInput),
      unit_cost_at_definition: selectedProd.costUsd ?? 0,
      child_product: {
        id: selectedProd.id,
        sku: selectedProd.sku,
        name: selectedProd.name,
        costUsd: selectedProd.costUsd ?? 0,
        priceUsd: selectedProd.priceUsd ?? 0,
        unit_of_measure: selectedProd.unit_of_measure ?? 'unidades',
        current_stock: selectedProd.current_stock ?? 0,
      },
    };

    onChange([...components, newComponent]);
    setSelectedChildId('');
    setQuantityInput(1);
  };

  // Manejador para actualizar cantidad en tabla
  const handleUpdateQuantity = (index: number, newQty: number) => {
    if (newQty <= 0) return;
    const updated = components.map((c, i) => i === index ? { ...c, quantity: newQty } : c);
    onChange(updated);
  };

  // Manejador para eliminar un componente
  const handleRemoveComponent = (index: number) => {
    const updated = components.filter((_, i) => i !== index);
    onChange(updated);
  };

  // Costo total acumulado de los componentes de la receta
  const totalRecipeCost = useMemo(() => {
    return components.reduce((sum, c) => {
      const child = c.child_product || availableProducts.find(p => p.id === c.child_product_id);
      const childCost = child?.costUsd ?? (child as any)?.cost_usd ?? 0;
      const unitCost = Number(c.unit_cost_at_definition ?? childCost ?? 0);
      const qty = Number(c.quantity || 0);
      return sum + (unitCost * qty);
    }, 0);
  }, [components, availableProducts]);

  // Margen estimado respecto al precio de venta del combo
  const estimatedMargin = useMemo(() => {
    if (priceUsd <= 0 || totalRecipeCost <= 0) return 0;
    return ((priceUsd - totalRecipeCost) / priceUsd) * 100;
  }, [priceUsd, totalRecipeCost]);

  // Cantidad máxima teórica de combos armables según el stock actual de cada hijo
  const maxBuildableCombos = useMemo(() => {
    if (components.length === 0) return 0;
    let minCombos = Infinity;
    for (const comp of components) {
      const child = comp.child_product || availableProducts.find(p => p.id === comp.child_product_id);
      const stock = Number(child?.current_stock ?? 0);
      const requiredQty = Number(comp.quantity);
      if (requiredQty <= 0) continue;
      const possible = Math.floor(stock / requiredQty);
      if (possible < minCombos) {
        minCombos = possible;
      }
    }
    return minCombos === Infinity ? 0 : Math.max(0, minCombos);
  }, [components, availableProducts]);

  return (
    <div className="space-y-4 bg-gradient-to-br from-indigo-50/50 via-slate-50 to-purple-50/30 border border-indigo-100 rounded-2xl p-4 sm:p-5 shadow-2xs">
      {/* Cabecera del Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-100/80 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-100/80 text-indigo-700 rounded-xl">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Receta y Componentes del Producto Compuesto
            </h4>
            <p className="text-[11px] text-slate-500 font-medium">
              Define los productos simples que integran este combo, bulto o kit.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100/90 text-indigo-700 font-bold text-xs rounded-xl">
          <Package className="w-3.5 h-3.5" />
          {components.length} {components.length === 1 ? 'componente' : 'componentes'}
        </span>
      </div>

      {/* Selector Rápido de Componentes */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
          {/* Selector de Producto con Autocompletado */}
          <div className="sm:col-span-7 space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Seleccionar Producto Hijo
            </label>
            <SearchableSelect
              options={selectOptions}
              value={selectedChildId}
              onChange={(val) => setSelectedChildId(val)}
              placeholder="Buscar por nombre o SKU..."
            />
          </div>

          {/* Input de Cantidad */}
          <div className="sm:col-span-3 space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Cantidad en Combo
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                min="0.0001"
                className="w-full px-3 py-2 bg-slate-50/80 hover:bg-white border border-slate-200/80 hover:border-indigo-300 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none font-mono"
                value={quantityInput}
                onChange={(e) => setQuantityInput(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>

          {/* Botón Agregar */}
          <div className="sm:col-span-2">
            <button
              type="button"
              disabled={!selectedChildId || quantityInput <= 0}
              onClick={handleAddComponent}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:from-indigo-700 active:to-violet-700 text-white font-semibold rounded-xl text-xs transition-all shadow-xs shadow-indigo-200 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabla de Componentes Agregados */}
      {components.length === 0 ? (
        <div className="bg-white/80 border border-dashed border-indigo-200 rounded-2xl p-6 text-center space-y-2">
          <Package className="w-8 h-8 text-indigo-300 mx-auto" />
          <p className="text-xs font-bold text-slate-600">Aún no has agregado componentes a la receta.</p>
          <p className="text-[11px] text-slate-400">
            Selecciona productos simples arriba para componer este combo o bulto.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/70 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                  <th className="py-2.5 px-3">Componente / Producto Hijo</th>
                  <th className="py-2.5 px-3 text-center">Cantidad</th>
                  <th className="py-2.5 px-3 text-right">Costo Unit.</th>
                  <th className="py-2.5 px-3 text-right">Subtotal Costo</th>
                  <th className="py-2.5 px-3 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {components.map((comp, idx) => {
                  const resolvedProduct = comp.child_product || availableProducts.find(p => p.id === comp.child_product_id);
                  const name = resolvedProduct?.name || 'Producto Componente';
                  const sku = resolvedProduct?.sku || 'N/A';
                  const uom = resolvedProduct?.unit_of_measure || 'un.';
                  const childCost = resolvedProduct?.costUsd ?? (resolvedProduct as any)?.cost_usd ?? 0;
                  const unitCost = Number(comp.unit_cost_at_definition ?? childCost ?? 0);
                  const qty = Number(comp.quantity || 0);
                  const subtotal = unitCost * qty;

                  return (
                    <tr key={comp.child_product_id || idx} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900">{name}</span>
                          <span className="font-mono text-[10px] text-slate-500 font-semibold">SKU: {sku}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <div className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
                          <input
                            type="number"
                            step="any"
                            min="0.0001"
                            className="w-16 text-center font-bold font-mono text-emerald-700 bg-transparent outline-none text-xs"
                            value={Number(comp.quantity || 0)}
                            onChange={(e) => handleUpdateQuantity(idx, parseFloat(e.target.value) || 0)}
                          />
                          <span className="text-[10px] text-slate-400 font-medium">{uom}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-600">
                        ${unitCost.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                        ${subtotal.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveComponent(idx)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                          title="Quitar de la receta"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Resumen Financiero y Disponibilidad de la Receta */}
          <div className="bg-indigo-50/50 border-t border-indigo-100/90 p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2 text-indigo-900 font-medium">
                <Info className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  Costo de Componentes: <strong className="font-mono font-bold text-slate-900">${totalRecipeCost.toFixed(2)}</strong>
                </span>
              </div>

              {/* Disponibilidad Teórica */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-indigo-200/80 rounded-lg shadow-2xs">
                <span className="text-slate-500 font-medium text-[11px]">Disponibilidad según stock:</span>
                <span className={`font-mono font-bold text-xs ${maxBuildableCombos > 0 ? 'text-indigo-700' : 'text-amber-600'}`}>
                  {maxBuildableCombos} {maxBuildableCombos === 1 ? 'combo armable' : 'combos armables'}
                </span>
              </div>
            </div>

            {priceUsd > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Margen Proyectado:</span>
                <span className={`px-2 py-0.5 rounded-md font-mono font-bold text-[11px] ${
                  estimatedMargin >= 20 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                  estimatedMargin >= 0 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                  'bg-rose-50 text-rose-700 border border-rose-200'
                }`}>
                  {estimatedMargin >= 0 ? '+' : ''}{estimatedMargin.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

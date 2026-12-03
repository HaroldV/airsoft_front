import { ProductTaxType, ProductType } from '@/constants/domain-constants';

export interface ProductVariation {
  name: string;
  quantity: number;
  sku?: string;
  unit_cost?: number;
}

export interface ProductComponentItem {
  id?: string;
  parent_product_id?: string;
  child_product_id: string;
  quantity: number;
  unit_cost_at_definition?: number;
  child_product?: {
    id: string;
    sku: string;
    name: string;
    costUsd?: number;
    priceUsd?: number;
    unit_of_measure?: string;
    current_stock?: number;
  };
}

export interface AdvancedProductFields {
  expiration_date?: string;
  location?: string;
  security_stock?: number;
  description?: string;
}

export interface InventoryProduct {
  id: string;
  sku: string;
  name: string;
  costUsd: number;
  priceUsd: number;
  taxRate: number;
  tax_type?: ProductTaxType | string;
  product_type?: ProductType | string;
  productType?: ProductType | string;
  is_perishable?: boolean;
  has_batch_control?: boolean;
  current_stock: number;
  theoretical_stock?: number;
  unit_of_measure?: string;
  category?: string;
  category_id?: string | null;
  image_url?: string;
  imageUrl?: string;
  created_by_user_name?: string;
  updated_by_user_name?: string;
  created_at?: string;
  updated_at?: string;
  variations?: ProductVariation[];
  advanced_fields?: AdvancedProductFields;
  warehouse_stocks?: {
    warehouse_id: string;
    warehouse_name: string;
    branch_name?: string;
    stock: number;
  }[];
  theoretical_warehouse_stocks?: {
    warehouse_id: string;
    warehouse_name: string;
    branch_name?: string;
    stock: number;
  }[];
}

export interface ProductCategoryOption {
  id: string;
  name: string;
  tenant_id: string | null;
  code: string | null;
}

export type SortField = 'name' | 'sku' | 'category' | 'costUsd' | 'priceUsd' | 'current_stock';
export type SortOrder = 'asc' | 'desc';
export type SearchFieldScope = 'ALL' | 'SKU' | 'NAME';

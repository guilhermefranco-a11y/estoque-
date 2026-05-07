export interface StockItem {
  id: string;
  name: string;
  description: string | null;
  quantity: number;
  min_quantity: number | null;
  category: string;
  created_at: string;
  updated_at: string;
}

export type NewStockItem = Omit<StockItem, 'id' | 'created_at' | 'updated_at'>;

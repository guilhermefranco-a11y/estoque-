/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Plus, Minus, Package, Search, AlertCircle, Trash2, RefreshCw, X, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from './lib/supabase';
import type { StockItem, NewStockItem } from './types';

export default function App() {
  const [items, setItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  const [newItem, setNewItem] = useState<NewStockItem>({
    name: '',
    description: '',
    quantity: 0,
    min_quantity: 5,
    category: 'Geral',
  });

  const categories = ['all', 'Geral', 'Eletrônicos', 'Escritório', 'Limpeza', 'Alimentos'];

  useEffect(() => {
    fetchItems();
  }, []);

  async function fetchItems() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setItems(data || []);
    } catch (err: any) {
      console.error('Error fetching items:', err.message);
      setError('Falha ao carregar estoque.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    try {
      const { data, error } = await supabase
        .from('items')
        .insert([newItem])
        .select();

      if (error) throw error;
      
      setItems([...items, ...(data || [])]);
      setNewItem({
        name: '',
        description: '',
        quantity: 0,
        min_quantity: 5,
        category: 'Geral',
      });
    } catch (err: any) {
      alert('Erro ao adicionar item: ' + err.message);
    }
  }

  async function updateQuantity(id: string, currentQuantity: number, amount: number) {
    const newQuantity = Math.max(0, currentQuantity + amount);
    try {
      const { error } = await supabase
        .from('items')
        .update({ quantity: newQuantity })
        .eq('id', id);

      if (error) throw error;

      setItems(items.map(item => 
        item.id === id ? { ...item, quantity: newQuantity } : item
      ));
    } catch (err: any) {
      alert('Erro ao atualizar quantidade: ' + err.message);
    }
  }

  async function deleteItem(id: string) {
    if (!confirm('Tem certeza que deseja excluir este item?')) return;
    
    try {
      const { error } = await supabase
        .from('items')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setItems(items.filter(item => item.id !== id));
    } catch (err: any) {
      alert('Erro ao excluir item: ' + err.message);
    }
  }

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const lowStockItems = items.filter(item => item.min_quantity !== null && item.quantity <= item.min_quantity);

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#1A1A1A] font-sans flex flex-col p-6 md:p-10 selection:bg-[#1A1A1A] selection:text-white">
      {/* Header Section: High Editorial Typography */}
      <header className="flex flex-col md:flex-row justify-between items-baseline mb-12 border-b border-[#1A1A1A] pb-6 gap-6">
        <div className="flex flex-col">
          <h1 className="text-6xl md:text-8xl font-serif italic leading-none tracking-tighter">Estoque</h1>
          <span className="text-[10px] uppercase tracking-[0.3em] font-bold mt-2 ml-1 opacity-60 italic">Invento Logistics & Inventory Ledger — v.1.0.4</span>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-widest text-[#1A1A1A]/50">Database Connection</span>
            <div className="flex items-center">
              <div className={`w-2 h-2 rounded-full mr-2 ${error ? 'bg-red-500' : 'bg-[#3ECF8E]'}`}></div>
              <span className="text-xs font-mono tracking-tight uppercase">SUPABASE_CLOUD_{error ? 'OFFLINE' : 'LIVE'}</span>
            </div>
          </div>
          <div className="h-12 w-[px] bg-[#1A1A1A] opacity-20"></div>
          <button 
            onClick={fetchItems}
            className="px-6 py-2 border border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-[#F9F8F6] transition-colors text-[10px] uppercase tracking-widest font-bold flex items-center gap-2"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-12 overflow-hidden">
        {/* Sidebar: Registration Form */}
        <aside className="md:col-span-4 flex flex-col gap-10">
          <section className="border-l-4 border-[#1A1A1A] pl-6 h-fit">
            <h2 className="text-3xl font-serif italic mb-8">Novo Registro</h2>
            <form onSubmit={handleAddItem} className="space-y-8">
              <div className="group">
                <label className="block text-[10px] uppercase tracking-widest text-[#1A1A1A]/50 mb-1 group-focus-within:text-[#1A1A1A] font-bold transition-colors">Nome do Produto</label>
                <input 
                  required
                  type="text" 
                  placeholder="Ex: Cadeira Bauhaus" 
                  className="w-full bg-transparent border-b border-[#1A1A1A] py-2 focus:outline-none placeholder:opacity-30 font-medium"
                  value={newItem.name}
                  onChange={e => setNewItem({...newItem, name: e.target.value})}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="group">
                  <label className="block text-[10px] uppercase tracking-widest text-[#1A1A1A]/50 mb-1 font-bold">Quantidade</label>
                  <input 
                    required
                    type="number" 
                    min="0"
                    className="w-full bg-transparent border-b border-[#1A1A1A] py-2 focus:outline-none font-mono"
                    value={newItem.quantity}
                    onChange={e => setNewItem({...newItem, quantity: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="group">
                  <label className="block text-[10px] uppercase tracking-widest text-[#1A1A1A]/50 mb-1 font-bold">Mín. Alerta</label>
                  <input 
                    type="number" 
                    min="0"
                    className="w-full bg-transparent border-b border-[#1A1A1A] py-2 focus:outline-none font-mono"
                    value={newItem.min_quantity || ''}
                    onChange={e => setNewItem({...newItem, min_quantity: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="group">
                <label className="block text-[10px] uppercase tracking-widest text-[#1A1A1A]/50 mb-1 font-bold">Categoria</label>
                <select 
                  className="w-full bg-transparent border-b border-[#1A1A1A] py-2 focus:outline-none font-medium cursor-pointer appearance-none"
                  value={newItem.category}
                  onChange={e => setNewItem({...newItem, category: e.target.value})}
                >
                  {categories.filter(c => c !== 'all').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="group">
                <label className="block text-[10px] uppercase tracking-widest text-[#1A1A1A]/50 mb-1 font-bold">Resumo / Descrição</label>
                <textarea 
                  rows={2}
                  placeholder="Notas do inventário..." 
                  className="w-full bg-transparent border-b border-[#1A1A1A] py-2 focus:outline-none placeholder:opacity-30 font-medium resize-none"
                  value={newItem.description || ''}
                  onChange={e => setNewItem({...newItem, description: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                className="w-full py-5 bg-[#1A1A1A] text-[#F9F8F6] text-[10px] uppercase tracking-[0.3em] font-black mt-4 hover:bg-[#2A2A2A] transition-all active:scale-[0.99] shadow-xl"
              >
                Cadastrar Item
              </button>
            </form>
          </section>

          {/* Integration Status Footer */}
          <div className="mt-auto hidden md:block">
            <div className="p-8 bg-[#1A1A1A] text-[#F9F8F6] rounded-sm relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <Package className="w-16 h-16 -rotate-12" />
              </div>
              <p className="text-[11px] leading-relaxed opacity-80 uppercase tracking-widest font-medium relative z-10">
                Sistema integrado via <span className="text-[#3ECF8E] font-mono">SUPABASE_DB_01</span>. 
                <br />Sincronização em tempo real habilitada.
              </p>
              <div className="mt-4 flex gap-2 relative z-10">
                <span className="px-2 py-0.5 bg-white/10 text-[9px] font-bold tracking-widest uppercase">Git: Main</span>
                <span className="px-2 py-0.5 bg-white/10 text-[9px] font-bold tracking-widest uppercase">Env: PROD</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content: Inventory List */}
        <section className="md:col-span-8 flex flex-col h-full overflow-hidden">
          {/* List Headers & Controls */}
          <div className="flex flex-col gap-6 mb-8">
            <div className="flex justify-between items-end border-b border-[#1A1A1A]/10 pb-4">
              <h2 className="text-[11px] uppercase tracking-[0.4em] font-black">Acervo Ativo</h2>
              <span className="text-[10px] font-mono opacity-50 uppercase tracking-tighter">LISTANDO {filteredItems.length} / {items.length} ITENS REGISTRADOS</span>
            </div>

            <div className="flex gap-4">
              <div className="relative flex-1 group">
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 text-[#1A1A1A]/30 w-4 h-4 group-focus-within:text-[#1A1A1A] transition-colors" />
                <input 
                  type="text" 
                  placeholder="Pesquisar por SKU ou Nome..."
                  className="w-full bg-transparent border-b border-[#1A1A1A]/20 py-2 pl-8 focus:outline-none focus:border-[#1A1A1A] transition-all text-sm font-medium"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-3">
                <Filter className="w-4 h-4 text-[#1A1A1A]/20" />
                <select 
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-transparent text-[10px] uppercase tracking-widest font-bold border-b border-[#1A1A1A]/20 py-2 focus:outline-none cursor-pointer appearance-none px-4 text-center"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat === 'all' ? 'Ver Todos' : cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="flex-1 overflow-auto border-t border-[#1A1A1A]">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-6 opacity-30">
                <RefreshCw className="w-10 h-10 animate-spin" />
                <span className="text-[10px] uppercase tracking-[0.3em] font-bold">Indexing Ledger Assets...</span>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="py-24 flex flex-col items-center justify-center gap-4 text-center">
                <h3 className="text-4xl font-serif italic opacity-10">Vazio</h3>
                <p className="text-[10px] uppercase tracking-widest font-bold opacity-40">Nenhum registro encontrado para esta consulta.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead className="text-[10px] uppercase tracking-[0.2em] font-black text-[#1A1A1A]/40 sticky top-0 bg-[#F9F8F6] z-10 border-b border-[#1A1A1A]/10">
                  <tr>
                    <th className="py-6 font-normal">Identificador</th>
                    <th className="py-6 font-normal">Item / Especificação</th>
                    <th className="py-6 font-normal text-center">Qtd.</th>
                    <th className="py-6 font-normal text-center">Status</th>
                    <th className="py-6 font-normal text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-[#1A1A1A]/10">
                  <AnimatePresence mode="popLayout">
                    {filteredItems.map((item, idx) => {
                      const isLow = item.min_quantity !== null && item.quantity <= item.min_quantity;
                      return (
                        <motion.tr 
                          key={item.id}
                          layout
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ delay: idx * 0.03 }}
                          className="group hover:bg-[#1A1A1A]/[0.02] transition-colors"
                        >
                          <td className="py-6 font-mono text-[11px] opacity-40">SKU-{item.id.slice(0, 8).toUpperCase()}</td>
                          <td className="py-6 pr-4">
                            <div className="flex flex-col">
                              <span className="font-serif italic text-xl tracking-tight text-[#1A1A1A]">{item.name}</span>
                              <span className="text-[10px] uppercase tracking-widest font-bold opacity-30 mt-1">{item.category}</span>
                            </div>
                          </td>
                          <td className="py-6 text-center">
                            <div className="flex items-center justify-center gap-4">
                              <button 
                                onClick={() => updateQuantity(item.id, item.quantity, -1)}
                                className="w-6 h-6 flex items-center justify-center rounded-full border border-[#1A1A1A]/10 hover:bg-[#1A1A1A] hover:text-[#F9F8F6] transition-colors active:scale-90"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-mono text-lg font-bold w-12 tabular-nums">{item.quantity}</span>
                              <button 
                                onClick={() => updateQuantity(item.id, item.quantity, 1)}
                                className="w-6 h-6 flex items-center justify-center rounded-full border border-[#1A1A1A]/10 hover:bg-[#1A1A1A] hover:text-[#F9F8F6] transition-colors active:scale-90"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                          <td className="py-6 text-center">
                            <span className={`px-3 py-1 text-[9px] uppercase tracking-[0.2em] font-black rounded-full ${isLow ? 'bg-red-500 text-white' : 'bg-transparent border border-[#3ECF8E] text-[#3ECF8E]'}`}>
                              {isLow ? 'Crítico' : 'Estável'}
                            </span>
                          </td>
                          <td className="py-6 text-right">
                            <div className="flex items-center justify-end gap-2 pr-2">
                              <button 
                                onClick={() => deleteItem(item.id)}
                                className="text-[10px] uppercase font-black border-b-2 border-transparent hover:border-red-500 hover:text-red-500 transition-all ml-4"
                              >
                                Expurgar
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            )}
          </div>

          {/* Footer Navigation Overlay */}
          <footer className="mt-8 flex justify-between items-center bg-[#F9F8F6] py-4 border-t border-[#1A1A1A]">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-[2px] bg-[#1A1A1A]"></div>
              <div className="w-12 h-[2px] bg-[#1A1A1A] opacity-10"></div>
              <div className="w-12 h-[2px] bg-[#1A1A1A] opacity-10"></div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] uppercase underline tracking-widest font-black cursor-pointer hover:opacity-60 transition-opacity">Voltar ao Topo</span>
              <span className="text-[8px] font-mono uppercase opacity-30 mt-1">Invento Ledger Management Engine // All Rights Reserved</span>
            </div>
          </footer>
        </section>
      </main>

      {/* Database Setup Alert (Styled) */}
      {!import.meta.env.VITE_SUPABASE_URL && (
        <motion.div 
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4"
        >
          <div className="bg-[#1A1A1A] text-[#F9F8F6] p-10 border-t-8 border-[#3ECF8E] shadow-2xl relative overflow-hidden">
            <div className="absolute -top-10 -right-10 opacity-5 rotate-12">
              <AlertCircle className="w-48 h-48" />
            </div>
            <div className="relative z-10">
              <h4 className="text-3xl font-serif italic mb-2 tracking-tight">Setup Necessário</h4>
              <p className="text-xs uppercase tracking-[0.2em] opacity-60 mb-8 font-bold">Conexão Supabase Requerida para Persistência de Dados</p>
              
              <div className="bg-white/5 p-6 border border-white/10 rounded-sm mb-6">
                <p className="text-[9px] font-mono text-white/40 mb-3 uppercase tracking-widest">Procedimento SQL (Executar no Supabase Editor):</p>
                <code className="text-[10px] block bg-black/40 p-4 font-mono text-[#3ECF8E] break-all border border-white/5 leading-relaxed">
                  -- Criar tabela e Políticas de Acesso (RLS) {"\n"}
                  create table items ( id uuid default uuid_generate_v4() primary key, name text not null, description text, quantity int default 0, min_quantity int default 5, category text, created_at timestamp with time zone default timezone('utc'::text, now()) not null, updated_at timestamp with time zone default timezone('utc'::text, now()) not null ); {"\n"}
                  alter table items enable row level security; {"\n"}
                  create policy "All Access" on items for all using (true) with check (true);
                </code>
              </div>
              
              <p className="text-[10px] font-medium leading-relaxed opacity-60">
                1. Registre as chaves API nas configurações do projeto / 2. Execute o SQL acima / 3. O sistema sincronizará automaticamente.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

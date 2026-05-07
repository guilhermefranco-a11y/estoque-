# Invento - Stock Management System

Modern, efficient, and real-time stock management built with React, Tailwind CSS, and Supabase.

## 🚀 Como configurar o Supabase

Para que o sistema funcione corretamente, você precisa criar uma tabela no seu projeto Supabase:

1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard).
2. Vá em **SQL Editor**.
3. Clique em **New Query** e cole o seguinte código:

```sql
-- 1. Criar a tabela
create table items (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  quantity int default 0,
  min_quantity int default 5,
  category text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Habilitar RLS e criar políticas (essencial para funcionar)
alter table items enable row level security;

create policy "Acesso Total Público" on items for all using (true) with check (true);

-- 3. Habilitar Realtime
alter publication supabase_realtime add table items;
```

4. Vá em **Project Settings > API** e pegue a `Project URL` e a `anon public key`.
5. Insira esses valores nas configurações do projeto aqui no AI Studio (Secrets).

## 📦 Deploy para GitHub e Vercel

Para levar este projeto para produção:

1. **GitHub**:
   - Use o botão de exportar no menu do AI Studio para criar um repositório no GitHub.
   - Certifique-se de que o `.gitignore` está configurado para não enviar o `.env`.

2. **Vercel**:
   - Importe o repositório do GitHub na Vercel.
   - Nas **Environment Variables** da Vercel, adicione:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
   - O comando de build será `npm run build` e o diretório de saída será `dist`.

## ✨ Funcionalidades

- ✅ Cadastro de Itens
- ✅ Controle de Estoque (Aumentar/Diminuir)
- ✅ Alerta de Estoque Baixo
- ✅ Filtros por Categoria
- ✅ Busca em Tempo Real
- ✅ Interface Responsiva e Animada

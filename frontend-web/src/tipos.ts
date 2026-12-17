// Formato de um livro como o backend devolve
export interface Livro {
  id: number;
  titulo: string;
  autor: string;
  total_paginas: number;
  genero_id: number | null;
  genero_nome?: string;
  capa_url: string | null;
}

export interface Genero {
  id: number;
  nome: string;
}

// Uma leitura = o livro dentro da estante do usuário
export interface Leitura {
  id: number;
  livroId: number; // o backend devolve em camelCase
  status: string;
}

// Resenha como o backend devolve em GET /api/resenhas
export interface Resenha {
  id: number;
  leituraId: number;
  livroId: number;
  avaliacao: number;
  comentario: string | null;
}
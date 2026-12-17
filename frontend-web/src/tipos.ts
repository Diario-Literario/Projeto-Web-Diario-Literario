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
  livro_id: number;
  status: string;
  paginas_lidas: number;
}

// Resenha como o backend devolve em GET /api/resenhas
export interface Resenha {
  id: number;
  leitura_id: number;
  avaliacao: number;
  comentario: string | null;
  livro_id: number;
}
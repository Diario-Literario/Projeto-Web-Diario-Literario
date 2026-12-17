export interface Livro {
  id: number;
  titulo: string;
  autor: string;
  total_paginas: number;
  genero_id: number | null;
  genero_nome?: string;
  capa_url: string | null;
}

export interface Leitura {
  id: number;
  livroId: number; // o backend devolve em camelCase
  status: string;
}

export interface Resenha {
  id: number;
  leituraId: number;
  livroId: number;
  avaliacao: number;
  comentario: string | null;
}

export interface Genero {
  id: number;
  nome: string;
}
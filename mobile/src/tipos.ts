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
  livro_id: number;
  status: string;
  paginas_lidas: number;
}

export interface Resenha {
  id: number;
  leitura_id: number;
  avaliacao: number;
  comentario: string | null;
  livro_id: number;
}
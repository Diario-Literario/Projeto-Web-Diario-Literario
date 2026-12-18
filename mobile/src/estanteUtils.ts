import { API_URL } from "./api";
import type { StatusLeitura } from "./tipos";

export const OPCOES_STATUS: { valor: StatusLeitura; rotulo: string }[] = [
  { valor: "QUERO_LER", rotulo: "Quero ler" },
  { valor: "LENDO", rotulo: "Lendo" },
  { valor: "LIDO", rotulo: "Lido" },
  { valor: "ABANDONADO", rotulo: "Abandonado" },
];

export function rotuloStatus(status: string): string {
  return OPCOES_STATUS.find((opcao) => opcao.valor === status)?.rotulo ?? status;
}

export function resolverCapa(capaUrl: string | null): string | null {
  if (!capaUrl) return null;
  return capaUrl.startsWith("/") ? `${API_URL}${capaUrl}` : capaUrl;
}

export function formatarData(valor: string | null): string | null {
  if (!valor) return null;
  const partes = valor.slice(0, 10).split("-");
  if (partes.length !== 3) return null;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}
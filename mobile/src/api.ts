import AsyncStorage from "@react-native-async-storage/async-storage";

// O App.tsx registra aqui o que fazer quando a sessão expira
let aoSessaoExpirar: (() => void) | null = null;
export function definirAoExpirar(fn: (() => void) | null) {
  aoSessaoExpirar = fn;
}

export const API_URL = "http://192.168.3.6:3000";

export async function api<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  const token = await AsyncStorage.getItem("token");
  const headers = new Headers(opcoes.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (typeof opcoes.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Se o servidor não responder em 10 segundos, mostra erro em vez de girar para sempre
  const controle = new AbortController();
  const relogio = setTimeout(() => controle.abort(), 10000);
  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, { ...opcoes, headers, signal: controle.signal });
  } catch {
    throw new Error(`Não consegui falar com o servidor (${API_URL}). Confira o IP, o Wi-Fi e se o backend está ligado.`);
  } finally {
    clearTimeout(relogio);
  }
  const dados = await resposta.json().catch(() => null);

    if (!resposta.ok) {
      // Token expirado ou inválido: apaga e volta pro login
      if (resposta.status === 401 && token) {
        await AsyncStorage.removeItem("token");
        aoSessaoExpirar?.();
        throw new Error("Sua sessão expirou. Entre novamente.");
      }
      throw new Error(dados?.error?.message ?? "Erro ao falar com o servidor.");
    }
    return dados as T;
}
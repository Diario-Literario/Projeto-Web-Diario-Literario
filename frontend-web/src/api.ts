export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export async function api<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  // Se a pessoa estiver logada, o token fica guardado no navegador e vai em todo pedido
  const token = localStorage.getItem("token");
  const headers = new Headers(opcoes.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  // Se o corpo é texto (JSON), avisa o servidor. FormData (upload de capa) fica de fora.
  if (typeof opcoes.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const resposta = await fetch(`${API_URL}${caminho}`, { ...opcoes, headers });
  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    throw new Error(dados?.error?.message ?? "Erro ao falar com o servidor.");
  }
  return dados as T;
}
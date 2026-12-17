import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "./api";
import { cores, fontes, sombra } from "./tema";
import type { Leitura, Resenha } from "./tipos";

function Estrelas({ valor, aoMudar }: { valor: number; aoMudar: (n: number) => void }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "center", marginBottom: 10 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} onPress={() => aoMudar(n)} hitSlop={6}>
          <Text style={{ fontSize: 44, color: n <= valor ? cores.estrela : cores.borda }}>★</Text>
        </Pressable>
      ))}
    </View>
  );
}

interface Props {
  livroId: number;
  totalPaginas: number;
  aoFocarCampo?: () => void; // a tela de detalhe usa isto para rolar até o campo
}

export default function ResenhaLivro({ livroId, totalPaginas, aoFocarCampo }: Props) {
  const [leitura, setLeitura] = useState<Leitura | null>(null);
  const [resenha, setResenha] = useState<Resenha | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState("");

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const leituras = await api<Leitura[]>("/api/leituras");
        const minha = leituras.find((l) => l.livroId === livroId) ?? null;
        if (!ativo) return;
        setLeitura(minha);
        if (minha) {
          const resenhas = await api<Resenha[]>("/api/resenhas");
          const existente = resenhas.find((r) => r.leituraId === minha.id) ?? null;
          if (!ativo) return;
          setResenha(existente);
          if (existente) {
            setNota(existente.avaliacao);
            setComentario(existente.comentario ?? "");
          }
        }
      } catch (e) {
        if (ativo) setErro((e as Error).message);
      } finally {
        if (ativo) setCarregando(false);
      }
    })();
    return () => {
      ativo = false;
    };
  }, [livroId]);

  async function adicionarNaEstante() {
    setErro("");
    try {
      const r = await api<{ leitura: Leitura }>("/api/leituras", {
        method: "POST",
        body: JSON.stringify({ livroId }),
      });
      setLeitura({ id: r.leitura.id, livroId, status: r.leitura.status });
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function marcarComoLido() {
    if (!leitura) return;
    setErro("");
    try {
      await api(`/api/leituras/${leitura.id}/progresso`, {
        method: "PATCH",
        body: JSON.stringify({ paginasLidas: totalPaginas }),
      });
      setLeitura({ ...leitura, status: "LIDO" });
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  async function salvar() {
    setErro("");
    setAviso("");
    if (nota < 1) return setErro("Escolha uma nota de 1 a 5 estrelas.");
    if (!leitura) return;
    try {
      if (resenha) {
        await api(`/api/resenhas/${resenha.id}`, {
          method: "PUT",
          body: JSON.stringify({ avaliacao: nota, comentario }),
        });
        setResenha({ ...resenha, avaliacao: nota, comentario });
        setAviso("Resenha atualizada!");
      } else {
        await api("/api/resenhas", {
          method: "POST",
          body: JSON.stringify({ leituraId: leitura.id, avaliacao: nota, comentario }),
        });
        const todas = await api<Resenha[]>("/api/resenhas");
        setResenha(todas.find((r) => r.leituraId === leitura.id) ?? null);
        setAviso("Resenha salva!");
      }
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  function confirmarExclusao() {
    if (!resenha) return;
    Alert.alert("Excluir resenha", "Tem certeza?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await api(`/api/resenhas/${resenha.id}`, { method: "DELETE" });
            setResenha(null);
            setNota(0);
            setComentario("");
            setAviso("Resenha excluída.");
          } catch (e) {
            setErro((e as Error).message);
          }
        },
      },
    ]);
  }

  if (carregando) return <Text style={{ marginTop: 20, fontFamily: fontes.texto }}>Carregando resenha...</Text>;

  return (
    <View style={estilos.caixa}>
      <Text style={estilos.titulo}>Minha resenha</Text>
      {erro !== "" && <Text style={estilos.erro}>{erro}</Text>}
      {aviso !== "" && <Text style={estilos.aviso}>{aviso}</Text>}

      {!leitura ? (
        <>
          <Text style={estilos.texto}>Para avaliar, primeiro adicione este livro à sua estante.</Text>
          <Pressable style={estilos.botao} onPress={adicionarNaEstante}>
            <Text style={estilos.botaoTexto}>Adicionar à minha estante</Text>
          </Pressable>
        </>
      ) : leitura.status !== "LIDO" && !resenha ? (
        <>
          <Text style={estilos.texto}>Você só pode fazer a resenha depois de terminar de ler o livro.</Text>
          <Pressable style={estilos.botao} onPress={marcarComoLido}>
            <Text style={estilos.botaoTexto}>Marcar como lido</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Estrelas valor={nota} aoMudar={setNota} />
          <TextInput
            style={estilos.campo}
            placeholder="O que você achou do livro?"
            multiline
            onFocus={aoFocarCampo}
            value={comentario}
            onChangeText={setComentario}
          />
          <Pressable style={estilos.botao} onPress={salvar}>
            <Text style={estilos.botaoTexto}>{resenha ? "Atualizar resenha" : "Salvar resenha"}</Text>
          </Pressable>
          {resenha && (
            <Pressable style={[estilos.botao, estilos.suave]} onPress={confirmarExclusao}>
              <Text style={[estilos.botaoTexto, { color: cores.texto }]}>Excluir resenha</Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: {
    marginTop: 28, padding: 18, backgroundColor: cores.superficie, borderRadius: 14,
    borderWidth: 1, borderColor: cores.borda, borderLeftWidth: 8, borderLeftColor: cores.destaque, ...sombra,
  },
  titulo: { fontFamily: fontes.titulo, fontSize: 28, color: cores.destaque, marginBottom: 10 },
  texto: { fontFamily: fontes.texto, color: cores.texto, marginBottom: 12 },
  erro: { fontFamily: fontes.textoMedio, color: cores.erro, marginBottom: 8 },
  aviso: { fontFamily: fontes.textoForte, color: cores.destaque, marginBottom: 8 },
  campo: {
    backgroundColor: "#fff", borderColor: cores.borda, borderWidth: 1, borderRadius: 12,
    padding: 12, minHeight: 110, textAlignVertical: "top", marginBottom: 14,
    fontFamily: fontes.texto, fontSize: 15, color: cores.texto,
  },
  botao: { backgroundColor: cores.destaque, borderRadius: 24, paddingVertical: 13, alignItems: "center", marginBottom: 8 },
  botaoTexto: { color: cores.textoNoDestaque, fontFamily: fontes.textoForte, fontSize: 15 },
  suave: { backgroundColor: cores.botaoSuave, borderWidth: 1, borderColor: cores.borda },
});
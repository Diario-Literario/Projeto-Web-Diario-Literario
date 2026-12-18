import { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "./api";
import { cores, fontes, sombra } from "./tema";

interface Genero {
  id: number;
  nome: string;
}

export default function GenerosScreen() {
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [erro, setErro] = useState("");
  const [nomeNovo, setNomeNovo] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nomeEditado, setNomeEditado] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const carregar = useCallback(async () => {
    setGeneros(await api<Genero[]>("/api/generos"));
  }, []);

  useEffect(() => {
    carregar().catch((e) => setErro((e as Error).message));
  }, [carregar]);

  // Roda uma ação, recarrega a lista e mostra o erro do servidor, se houver
  async function executar(acao: () => Promise<unknown>) {
    setErro("");
    setOcupado(true);
    try {
      await acao();
      await carregar();
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setOcupado(false);
    }
  }

  function criar() {
    if (!nomeNovo.trim()) return setErro("Digite o nome do gênero.");
    executar(async () => {
      await api("/api/generos", { method: "POST", body: JSON.stringify({ nome: nomeNovo.trim() }) });
      setNomeNovo("");
    });
  }

  function salvar(g: Genero) {
    if (!nomeEditado.trim()) return setErro("O nome não pode ficar vazio.");
    executar(async () => {
      await api(`/api/generos/${g.id}`, { method: "PUT", body: JSON.stringify({ nome: nomeEditado.trim() }) });
      setEditandoId(null);
    });
  }

  function excluir(g: Genero) {
    Alert.alert("Excluir gênero", `Excluir "${g.nome}"? Os livros ficarão sem gênero.`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => executar(() => api<void>(`/api/generos/${g.id}`, { method: "DELETE" })) },
    ]);
  }

  return (
    <FlatList
      data={generos}
      keyExtractor={(g) => String(g.id)}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 20, gap: 12 }}
      ListHeaderComponent={
        <View style={{ marginBottom: 8 }}>
          <Text style={estilos.rotulo}>Novo gênero</Text>
          <TextInput style={estilos.campo} placeholder="Ex.: Fantasia" maxLength={80}
            value={nomeNovo} onChangeText={setNomeNovo} />
          <Pressable style={estilos.botao} onPress={criar} disabled={ocupado}>
            <Text style={estilos.botaoTexto}>Criar gênero</Text>
          </Pressable>
          {erro !== "" && <Text style={estilos.erro}>{erro}</Text>}
        </View>
      }
      ListEmptyComponent={<Text style={estilos.vazio}>Nenhum gênero cadastrado ainda.</Text>}
      renderItem={({ item }) => (
        <View style={estilos.cartao}>
          {editandoId === item.id ? (
            <>
              <TextInput style={estilos.campo} maxLength={80} value={nomeEditado} onChangeText={setNomeEditado} />
              <View style={estilos.acoes}>
                <Pressable style={estilos.botao} onPress={() => salvar(item)} disabled={ocupado}>
                  <Text style={estilos.botaoTexto}>Salvar</Text>
                </Pressable>
                <Pressable style={estilos.botaoSuave} onPress={() => setEditandoId(null)}>
                  <Text style={estilos.botaoSuaveTexto}>Cancelar</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Text style={estilos.nome}>{item.nome}</Text>
              <View style={estilos.acoes}>
                <Pressable style={estilos.botaoSuave} onPress={() => { setErro(""); setEditandoId(item.id); setNomeEditado(item.nome); }}>
                  <Text style={estilos.botaoSuaveTexto}>Editar</Text>
                </Pressable>
                <Pressable style={estilos.botaoSuave} onPress={() => excluir(item)} disabled={ocupado}>
                  <Text style={estilos.botaoSuaveTexto}>Excluir</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      )}
    />
  );
}

const estilos = StyleSheet.create({
  rotulo: { fontFamily: fontes.textoForte, marginBottom: 6, color: cores.texto },
  campo: {
    backgroundColor: cores.superficie, borderColor: cores.borda, borderWidth: 1, fontFamily: fontes.texto,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 12, fontSize: 15,
  },
  botao: { backgroundColor: cores.destaque, borderRadius: 24, paddingVertical: 12, paddingHorizontal: 20, alignItems: "center" },
  botaoTexto: { color: cores.textoNoDestaque, fontFamily: fontes.textoForte },
  botaoSuave: { backgroundColor: cores.botaoSuave, borderColor: cores.borda, borderWidth: 1, borderRadius: 24, paddingVertical: 10, paddingHorizontal: 18 },
  botaoSuaveTexto: { color: cores.destaque, fontFamily: fontes.textoForte },
  cartao: { backgroundColor: cores.superficie, borderColor: cores.borda, borderWidth: 1, borderRadius: 16, padding: 16, ...sombra },
  nome: { fontFamily: fontes.titulo, fontSize: 24, color: cores.destaque, marginBottom: 10 },
  acoes: { flexDirection: "row", gap: 10 },
  erro: { fontFamily: fontes.textoMedio, color: cores.erro, marginTop: 10 },
  vazio: { fontFamily: fontes.texto, color: cores.texto, textAlign: "center", marginTop: 20 },
});
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { api } from "./api";
import { cores, fontes, sombra } from "./tema";
import type { Genero, Livro } from "./tipos";
import type { RootStackParamList } from "../App";

type Props = NativeStackScreenProps<RootStackParamList, "NovoLivro">;

export default function LivroFormScreen({ navigation }: Props) {
  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [paginas, setPaginas] = useState("");
  const [capaUrl, setCapaUrl] = useState("");
  const [generoId, setGeneroId] = useState<number | null>(null);
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api<Genero[]>("/api/generos").then(setGeneros).catch(() => setGeneros([]));
  }, []);

  async function salvar() {
    setErro("");
    if (!titulo.trim() || !autor.trim()) return setErro("Preencha título e autor.");
    const total = Number(paginas);
    if (!Number.isInteger(total) || total < 1) return setErro("Informe o total de páginas (número maior que zero).");

    setEnviando(true);
    try {
      const resposta = await api<{ livro: Livro }>("/api/livros", {
        method: "POST",
        body: JSON.stringify({
          titulo: titulo.trim(),
          autor: autor.trim(),
          totalPaginas: total,
          generoId,
          capaUrl: capaUrl.trim() || undefined,
        }),
      });
      // troca esta tela pela do livro novo (o "voltar" leva ao catálogo)
      navigation.replace("Detalhe", { id: resposta.livro.id });
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <Text style={estilos.titulo}>Cadastrar livro</Text>
        <Text style={estilos.subtitulo}>Adicione um novo livro ao catálogo</Text>

        <Text style={estilos.rotulo}>Título</Text>
        <TextInput style={estilos.campo} value={titulo} onChangeText={setTitulo} placeholder="Ex.: Dom Casmurro" />

        <Text style={estilos.rotulo}>Autor</Text>
        <TextInput style={estilos.campo} value={autor} onChangeText={setAutor} placeholder="Ex.: Machado de Assis" />

        <Text style={estilos.rotulo}>Total de páginas</Text>
        <TextInput
          style={estilos.campo}
          value={paginas}
          onChangeText={setPaginas}
          placeholder="Ex.: 256"
          keyboardType="number-pad"
        />

        <Text style={estilos.rotulo}>Gênero</Text>
        <View style={estilos.generos}>
          {generos.map((g) => {
            const ativo = g.id === generoId;
            return (
              <Pressable
                key={g.id}
                onPress={() => setGeneroId(ativo ? null : g.id)} // tocar de novo desmarca
                style={[estilos.chip, ativo && estilos.chipAtivo]}
              >
                <Text style={[estilos.chipTexto, ativo && { color: cores.textoNoDestaque }]}>{g.nome}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={estilos.rotulo}>Link da capa (opcional)</Text>
        <TextInput
          style={estilos.campo}
          value={capaUrl}
          onChangeText={setCapaUrl}
          placeholder="https://..."
          autoCapitalize="none"
          keyboardType="url"
        />

        {erro !== "" && <Text style={estilos.erro}>{erro}</Text>}

        <Pressable style={estilos.botao} onPress={salvar} disabled={enviando}>
          <Text style={estilos.botaoTexto}>{enviando ? "Salvando..." : "Cadastrar livro"}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontFamily: fontes.titulo, fontSize: 36, color: cores.destaque },
  subtitulo: { fontFamily: fontes.tituloLeve, fontSize: 19, color: cores.texto, marginBottom: 20 },
  rotulo: { fontFamily: fontes.textoForte, color: cores.texto, marginBottom: 6 },
  campo: {
    backgroundColor: cores.superficie, borderColor: cores.borda, borderWidth: 1, borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 12, marginBottom: 16, fontFamily: fontes.texto, fontSize: 15,
    color: cores.texto,
  },
  generos: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  chip: {
    backgroundColor: cores.botaoSuave, borderColor: cores.borda, borderWidth: 1, borderRadius: 18,
    paddingHorizontal: 14, paddingVertical: 7,
  },
  chipAtivo: { backgroundColor: cores.destaque, borderColor: cores.destaque },
  chipTexto: { fontFamily: fontes.textoMedio, color: cores.destaque, fontSize: 14 },
  erro: { fontFamily: fontes.textoMedio, color: cores.erro, marginBottom: 12 },
  botao: { backgroundColor: cores.destaque, borderRadius: 26, paddingVertical: 15, alignItems: "center", ...sombra },
  botaoTexto: { color: cores.textoNoDestaque, fontFamily: fontes.textoForte, fontSize: 16 },
});
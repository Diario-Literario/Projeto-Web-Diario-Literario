import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { API_URL, api } from "./api";
import { cores, fontes, sombra } from "./tema";
import type { Livro } from "./tipos";
import type { RootStackParamList } from "../App";

type Props = NativeStackScreenProps<RootStackParamList, "Catalogo">;

export function urlDaCapa(capa: string | null) {
  if (!capa) return null;
  return capa.startsWith("/") ? `${API_URL}${capa}` : capa;
}

export default function CatalogoScreen({ navigation }: Props) {
  const [livros, setLivros] = useState<Livro[]>([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);

  // Quando a tela volta a ficar visível (ex.: depois de cadastrar), recarrega a lista
  useEffect(() => navigation.addListener("focus", () => setVersao((v) => v + 1)), [navigation]);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro("");
    api<Livro[]>(`/api/livros?busca=${encodeURIComponent(busca)}`)
      .then((d) => ativo && setLivros(d))
      .catch((e: Error) => ativo && setErro(e.message))
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, [busca, versao]);

  // Tudo que fica acima da lista (faixa verde + busca) rola junto com os livros
  const topo = (
    <View>
      <View style={estilos.faixa}>
        <Text style={estilos.oi}>OLÁ, LEITORA!</Text>
        <Text style={estilos.titulo}>Catálogo de livros</Text>
        <Text style={estilos.subtitulo}>Cada página abre um novo mundo</Text>
        <TextInput
          style={estilos.campo}
          placeholder="Buscar por título ou autor"
          placeholderTextColor="#8a7458"
          value={busca}
          onChangeText={setBusca}
        />
        <Pressable style={estilos.botaoNovo} onPress={() => navigation.navigate("NovoLivro")}>
          <Text style={estilos.botaoNovoTexto}>+ Cadastrar livro</Text>
        </Pressable>
      </View>
      {carregando && <ActivityIndicator style={{ marginVertical: 16 }} color={cores.destaque} />}
      {erro !== "" && <Text style={estilos.erro}>{erro}</Text>}
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: cores.fundo }}
      data={livros}
      keyExtractor={(l) => String(l.id)}
      numColumns={2}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={topo}
      columnWrapperStyle={{ gap: 14, paddingHorizontal: 16 }}
      contentContainerStyle={{ gap: 14, paddingBottom: 32 }}
      ListEmptyComponent={
        !carregando && !erro ? <Text style={estilos.vazio}>Nenhum livro encontrado.</Text> : undefined
      }
      renderItem={({ item }) => {
        const capa = urlDaCapa(item.capa_url);
        return (
          <Pressable
            style={({ pressed }) => [estilos.cartao, pressed && { opacity: 0.85 }]}
            onPress={() => navigation.navigate("Detalhe", { id: item.id })}
          >
            {capa ? (
              <Image source={{ uri: capa }} style={estilos.capa} />
            ) : (
              <View style={[estilos.capa, estilos.semCapa]}>
                <Text style={{ fontSize: 36 }}>📖</Text>
              </View>
            )}
            <View style={estilos.info}>
              <Text style={estilos.nome} numberOfLines={2}>{item.titulo}</Text>
              <Text style={estilos.autor} numberOfLines={1}>{item.autor}</Text>
              <Text style={estilos.detalhes} numberOfLines={1}>
                {item.total_paginas} págs{item.genero_nome ? ` · ${item.genero_nome}` : ""}
              </Text>
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const estilos = StyleSheet.create({
  faixa: {
    backgroundColor: cores.destaque, padding: 20, paddingTop: 24, marginBottom: 18,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28, ...sombra,
  },
  oi: { color: cores.textoNoDestaque, fontFamily: fontes.textoForte, fontSize: 12, letterSpacing: 1.5, opacity: 0.85 },
  titulo: { color: cores.textoNoDestaque, fontFamily: fontes.titulo, fontSize: 38, lineHeight: 42 },
  subtitulo: { color: cores.textoNoDestaque, fontFamily: fontes.tituloLeve, fontSize: 19, marginBottom: 16 },
  campo: {
    backgroundColor: cores.superficie, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 12,
    fontFamily: fontes.texto, fontSize: 15, color: cores.texto,
  },
  botaoNovo: {
    backgroundColor: cores.textoNoDestaque, borderRadius: 24, paddingVertical: 11, alignItems: "center", marginTop: 12,
  },
  botaoNovoTexto: { color: cores.destaque, fontFamily: fontes.textoForte, fontSize: 15 },
  erro: { color: cores.erro, fontFamily: fontes.textoMedio, marginHorizontal: 16, marginBottom: 8 },
  vazio: { fontFamily: fontes.texto, color: cores.texto, textAlign: "center", marginTop: 24 },
  cartao: {
    flex: 1, backgroundColor: cores.superficie, borderColor: cores.borda, borderWidth: 1,
    borderRadius: 14, overflow: "hidden", ...sombra,
  },
  capa: { width: "100%", aspectRatio: 2 / 3, backgroundColor: cores.botaoSuave },
  semCapa: { alignItems: "center", justifyContent: "center" },
  info: { padding: 10, gap: 2 },
  nome: { fontFamily: fontes.titulo, fontSize: 19, lineHeight: 21, color: cores.destaque },
  autor: { fontFamily: fontes.textoMedio, fontSize: 13, color: cores.texto },
  detalhes: { fontFamily: fontes.texto, fontSize: 12, color: "#6b5a46", marginTop: 4 },
});
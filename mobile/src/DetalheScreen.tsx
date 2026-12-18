import { type ComponentRef, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { api } from "./api";
import { urlDaCapa } from "./CatalogoScreen";
import ResenhaLivro from "./ResenhaLivro";
import { cores, fontes, sombra } from "./tema";
import type { Livro } from "./tipos";
import type { RootStackParamList } from "../App";

type Props = NativeStackScreenProps<RootStackParamList, "Detalhe">;

export default function DetalheScreen({ route }: Props) {
  const { id } = route.params;
  const [livro, setLivro] = useState<Livro | null>(null);
  const [erro, setErro] = useState("");
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    api<Livro>(`/api/livros/${id}`).then(setLivro).catch((e: Error) => setErro(e.message));
  }, [id]);

  if (erro) return <Text style={estilos.erro}>{erro}</Text>;
  if (!livro) return <ActivityIndicator style={{ marginTop: 40 }} color={cores.destaque} />;

  const capa = urlDaCapa(livro.capa_url);

  return (
    // KeyboardAvoidingView empurra a tela para cima quando o teclado abre,
    // assim o campo de resenha continua visível.
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}>
      <ScrollView
        ref={rolagem}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Topo: a própria capa, desfocada, vira o fundo atrás da capa nítida */}
        <View style={estilos.topo}>
          {capa && <Image source={{ uri: capa }} style={StyleSheet.absoluteFill} blurRadius={25} />}
          <View style={[StyleSheet.absoluteFill, { backgroundColor: capa ? "rgba(35,49,38,0.45)" : cores.destaque }]} />
          {capa ? (
            <Image source={{ uri: capa }} style={estilos.capa} />
          ) : (
            <View style={[estilos.capa, { alignItems: "center", justifyContent: "center" }]}>
              <Text style={{ fontSize: 56 }}>📖</Text>
            </View>
          )}
        </View>

        <View style={{ padding: 20 }}>
          <Text style={estilos.titulo}>{livro.titulo}</Text>
          <Text style={estilos.autor}>{livro.autor}</Text>

          <View style={estilos.etiquetas}>
            <Text style={estilos.etiqueta}>{livro.total_paginas} páginas</Text>
            {livro.genero_nome && <Text style={estilos.etiqueta}>{livro.genero_nome}</Text>}
          </View>

          <ResenhaLivro
            livroId={livro.id}
            totalPaginas={livro.total_paginas}
            aoFocarCampo={() => setTimeout(() => rolagem.current?.scrollToEnd({ animated: true }), 300)}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  topo: {
    overflow: "hidden", alignItems: "center", paddingVertical: 28,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28, ...sombra,
  },
  capa: {
    width: 200, aspectRatio: 2 / 3, borderRadius: 12, borderWidth: 1,
    borderColor: cores.borda, backgroundColor: cores.botaoSuave, ...sombra,
  },
  titulo: { fontFamily: fontes.titulo, fontSize: 36, lineHeight: 38, color: cores.destaque, textAlign: "center" },
  autor: { fontFamily: fontes.tituloLeve, fontSize: 21, color: cores.texto, textAlign: "center", marginTop: 4 },
  etiquetas: { flexDirection: "row", justifyContent: "center", gap: 8, marginTop: 14 },
  etiqueta: {
    fontFamily: fontes.textoMedio, fontSize: 13, color: cores.destaque, backgroundColor: cores.botaoSuave,
    borderColor: cores.borda, borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 5,
    overflow: "hidden",
  },
  erro: { color: cores.erro, fontFamily: fontes.textoMedio, padding: 16 },
});
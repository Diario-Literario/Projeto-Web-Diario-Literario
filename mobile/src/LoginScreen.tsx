import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, ScrollView } from "react-native";
import FundoImagem from "./CabecalhoImagem";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "./api";
import { cores, fontes } from "./tema";

export default function LoginScreen({
  aoLogar, aoCadastrar, aviso,
}: { aoLogar: () => void; aoCadastrar: () => void; aviso?: string }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar() {
    setErro("");
    if (!email || !senha) return setErro("Preencha e-mail e senha.");
    setEnviando(true);
    try {
      const dados = await api<{ token: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password: senha }),
      });
      await AsyncStorage.setItem("token", dados.token); // o api.ts lê este token
      aoLogar();
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <FundoImagem>
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={estilos.tela}>
      <Text style={estilos.titulo}>Diário Literário</Text>
      <Text style={estilos.subtitulo}>Cada página abre um novo mundo</Text>

      <Text style={estilos.rotulo}>E-mail</Text>
      <TextInput
        style={estilos.campo}
        placeholder="leitora@email.com"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={estilos.rotulo}>Senha</Text>
      <TextInput
        style={estilos.campo}
        placeholder="Sua senha"
        secureTextEntry
        value={senha}
        onChangeText={setSenha}
      />

      {aviso ? <Text style={estilos.aviso}>{aviso}</Text> : null}

      {erro !== "" && <Text style={estilos.erro}>{erro}</Text>}

      <Pressable style={estilos.botao} onPress={entrar} disabled={enviando}>
        <Text style={estilos.botaoTexto}>{enviando ? "Entrando..." : "Entrar na biblioteca"}</Text>
      </Pressable>

      <Pressable onPress={aoCadastrar} style={{ alignItems: "center", marginTop: 20 }}>
        <Text style={estilos.link}>Criar conta</Text>
      </Pressable>
      </View>
    </ScrollView>
    </FundoImagem>
  );
}

const estilos = StyleSheet.create({
  tela: { padding: 28 },
  titulo: { fontFamily: fontes.titulo, fontSize: 48, lineHeight: 50, color: cores.textoNoDestaque },
  subtitulo: { fontFamily: fontes.tituloLeve, fontSize: 21, marginBottom: 32, color: cores.textoNoDestaque },
  rotulo: { fontFamily: fontes.textoForte, marginBottom: 6, color: cores.textoNoDestaque },
  campo: {
    backgroundColor: cores.superficie, borderColor: cores.borda, borderWidth: 1, fontFamily: fontes.texto,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, marginBottom: 18, fontSize: 15,
  },
  erro: { fontFamily: fontes.textoMedio, color: "#ffb4a9", marginBottom: 12 },
  botao: { backgroundColor: cores.botaoSuave, borderRadius: 26, paddingVertical: 15, alignItems: "center", marginTop: 4 },
  botaoTexto: { color: cores.destaque, fontFamily: fontes.textoForte, fontSize: 16 },
    aviso: { fontFamily: fontes.textoForte, color: cores.destaque, backgroundColor: cores.botaoSuave, borderRadius: 12, padding: 12, marginBottom: 14 },
  link: { fontFamily: fontes.textoForte, color: cores.textoNoDestaque, textDecorationLine: "underline" },
});
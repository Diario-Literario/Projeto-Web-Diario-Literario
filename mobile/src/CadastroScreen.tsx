import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import FundoImagem from "./CabecalhoImagem";
import { api } from "./api";
import { cores, fontes } from "./tema";

export default function CadastroScreen({ aoCriar, aoVoltar }: { aoCriar: () => void; aoVoltar: () => void }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function cadastrar() {
    setErro("");
    if (!nome.trim() || !email.trim() || !senha) return setErro("Preencha todos os campos.");
    if (senha.length < 6) return setErro("A senha deve ter pelo menos 6 caracteres.");
    if (senha !== confirmar) return setErro("As senhas não são iguais.");
    setEnviando(true);
    try {
      await api("/api/users", {
        method: "POST",
        body: JSON.stringify({ name: nome.trim(), email: email.trim(), password: senha }),
      });
      aoCriar();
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
      <Text style={estilos.titulo}>Criar conta</Text>
      <Text style={estilos.subtitulo}>Comece o seu diário de leituras</Text>

      <Text style={estilos.rotulo}>Nome</Text>
      <TextInput style={estilos.campo} value={nome} onChangeText={setNome} />

      <Text style={estilos.rotulo}>E-mail</Text>
      <TextInput style={estilos.campo} autoCapitalize="none" keyboardType="email-address"
        value={email} onChangeText={setEmail} />

      <Text style={estilos.rotulo}>Senha (mínimo de 6 caracteres)</Text>
      <TextInput style={estilos.campo} secureTextEntry value={senha} onChangeText={setSenha} />

      <Text style={estilos.rotulo}>Confirmar senha</Text>
      <TextInput style={estilos.campo} secureTextEntry value={confirmar} onChangeText={setConfirmar} />

      {erro !== "" && <Text style={estilos.erro}>{erro}</Text>}

      <Pressable style={estilos.botao} onPress={cadastrar} disabled={enviando}>
        <Text style={estilos.botaoTexto}>{enviando ? "Criando..." : "Criar conta"}</Text>
      </Pressable>
      <Pressable onPress={aoVoltar} style={{ alignItems: "center", marginTop: 20 }}>
        <Text style={estilos.link}>Já tenho conta</Text>
      </Pressable>
      </View>
    </ScrollView>
    </FundoImagem>
  );
}

const estilos = StyleSheet.create({
  tela: { padding: 28 },
  titulo: { fontFamily: fontes.titulo, fontSize: 44, lineHeight: 48, color: cores.textoNoDestaque },
  subtitulo: { fontFamily: fontes.tituloLeve, fontSize: 21, marginBottom: 28, color: cores.textoNoDestaque },
  rotulo: { fontFamily: fontes.textoForte, marginBottom: 6, color: cores.textoNoDestaque },
  campo: {
    backgroundColor: cores.superficie, borderColor: cores.borda, borderWidth: 1, fontFamily: fontes.texto,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, marginBottom: 16, fontSize: 15,
  },
  erro: { fontFamily: fontes.textoMedio, color: "#ffb4a9", marginBottom: 12 },
  botao: { backgroundColor: cores.botaoSuave, borderRadius: 26, paddingVertical: 15, alignItems: "center", marginTop: 4 },
  botaoTexto: { color: cores.destaque, fontFamily: fontes.textoForte, fontSize: 16 },
  link: { fontFamily: fontes.textoForte, color: cores.textoNoDestaque, textDecorationLine: "underline" },
});
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { api } from "./api";
import { cores, fontes, sombra } from "./tema";

interface Usuario {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export default function PerfilScreen() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api<Usuario>("/api/users/me")
      .then(setUsuario)
      .catch((e) => setErro((e as Error).message));
  }, []);

  if (erro) return <Text style={estilos.erro}>{erro}</Text>;
  if (!usuario) return <ActivityIndicator style={{ flex: 1 }} color={cores.destaque} />;

  const desde = new Date(usuario.createdAt).toLocaleDateString("pt-BR");

  return (
    <View style={estilos.tela}>
      <View style={estilos.cartao}>
        <View style={estilos.avatar}>
          <Text style={estilos.avatarLetra}>{usuario.name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={estilos.rotulo}>NOME</Text>
        <Text style={estilos.valor}>{usuario.name}</Text>
        <Text style={estilos.rotulo}>E-MAIL</Text>
        <Text style={estilos.valor}>{usuario.email}</Text>
        <Text style={estilos.rotulo}>LEITORA DESDE</Text>
        <Text style={estilos.valor}>{desde}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, padding: 20 },
  cartao: { backgroundColor: cores.superficie, borderColor: cores.borda, borderWidth: 1, borderRadius: 16, padding: 24, ...sombra },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: cores.destaque, alignItems: "center", justifyContent: "center", alignSelf: "center", marginBottom: 12 },
  avatarLetra: { fontFamily: fontes.titulo, fontSize: 38, color: cores.textoNoDestaque },
  rotulo: { fontFamily: fontes.textoForte, fontSize: 12, color: cores.borda, marginTop: 14 },
  valor: { fontFamily: fontes.texto, fontSize: 17, color: cores.texto, marginTop: 2 },
  erro: { fontFamily: fontes.textoMedio, color: cores.erro, padding: 20 },
});
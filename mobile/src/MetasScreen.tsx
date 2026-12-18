import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { api } from "./api";
import { cores, fontes, sombra } from "./tema";
import type { Meta } from "./tipos";
import type { RootStackParamList } from "../App";

type Props = NativeStackScreenProps<RootStackParamList, "Metas">;

export default function MetasScreen({ navigation }: Props) {
  const anoAtual = new Date().getFullYear();

  const [metas, setMetas] = useState<Meta[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizandoLista, setAtualizandoLista] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const [anoNovo, setAnoNovo] = useState(String(anoAtual));
  const [metaNova, setMetaNova] = useState("12");
  const [criando, setCriando] = useState(false);

  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [metaEditada, setMetaEditada] = useState("");
  const [ocupadoId, setOcupadoId] = useState<number | null>(null);

  const carregarMetas = useCallback(async () => {
    const dados = await api<Meta[]>("/api/metas");
    setMetas(dados);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      setCarregando(true);
      setErro("");

      api<Meta[]>("/api/metas")
        .then((dados) => {
          if (ativo) setMetas(dados);
        })
        .catch((e: unknown) => {
          if (ativo) setErro(e instanceof Error ? e.message : "Erro ao carregar metas.");
        })
        .finally(() => {
          if (ativo) setCarregando(false);
        });

      return () => {
        ativo = false;
      };
    }, [])
  );

  async function puxarParaAtualizar() {
    setAtualizandoLista(true);
    setErro("");
    try {
      await carregarMetas();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao atualizar metas.");
    } finally {
      setAtualizandoLista(false);
    }
  }

  async function criarMeta() {
    Keyboard.dismiss();
    setErro("");
    setAviso("");

    const ano = Number(anoNovo.trim());
    const metaLivros = Number(metaNova.trim());

    if (!Number.isInteger(ano) || ano < 2000 || ano > anoAtual + 1) {
      setErro(`Informe um ano inteiro entre 2000 e ${anoAtual + 1}.`);
      return;
    }

    if (!Number.isInteger(metaLivros) || metaLivros < 1) {
      setErro("A meta de livros deve ser um número inteiro maior que zero.");
      return;
    }

    setCriando(true);
    try {
      await api("/api/metas", {
        method: "POST",
        body: JSON.stringify({ ano, metaLivros }),
      });
      await carregarMetas();
      setAviso(`Meta de ${ano} criada com sucesso!`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao criar meta.");
    } finally {
      setCriando(false);
    }
  }

  function iniciarEdicao(meta: Meta) {
    setErro("");
    setAviso("");
    setEditandoId(meta.id);
    setMetaEditada(String(meta.metaLivros));
  }

  async function salvarEdicao(meta: Meta) {
    Keyboard.dismiss();
    setErro("");
    setAviso("");

    const metaLivros = Number(metaEditada.trim());
    if (!Number.isInteger(metaLivros) || metaLivros < 1) {
      setErro("A meta de livros deve ser um número inteiro maior que zero.");
      return;
    }

    setOcupadoId(meta.id);
    try {
      await api(`/api/metas/${meta.id}`, {
        method: "PUT",
        body: JSON.stringify({ metaLivros }),
      });
      await carregarMetas();
      setEditandoId(null);
      setAviso(`Meta de ${meta.ano} atualizada!`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao atualizar meta.");
    } finally {
      setOcupadoId(null);
    }
  }

  function removerMeta(meta: Meta) {
    Alert.alert("Excluir meta", `Excluir a meta de leitura de ${meta.ano}?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          setErro("");
          setAviso("");
          setOcupadoId(meta.id);
          try {
            await api<void>(`/api/metas/${meta.id}`, { method: "DELETE" });
            await carregarMetas();
            if (editandoId === meta.id) setEditandoId(null);
            setAviso(`Meta de ${meta.ano} removida.`);
          } catch (e) {
            setErro(e instanceof Error ? e.message : "Erro ao excluir meta.");
          } finally {
            setOcupadoId(null);
          }
        },
      },
    ]);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView
        style={{ backgroundColor: cores.fundo }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={estilos.conteudo}
        refreshControl={
          <RefreshControl
            refreshing={atualizandoLista}
            onRefresh={() => void puxarParaAtualizar()}
            tintColor={cores.destaque}
          />
        }
      >
        <View style={estilos.topo}>
          <View style={{ flex: 1 }}>
            <Text style={estilos.titulo}>Metas anuais</Text>
            <Text style={estilos.subtitulo}>Defina quantos livros quer concluir e acompanhe seu ritmo</Text>
          </View>
          <Pressable style={estilos.botaoSuave} onPress={() => navigation.navigate("Estante")}>
            <Text style={estilos.botaoSuaveTexto}>Ir para estante</Text>
          </Pressable>
        </View>

        <View style={estilos.painel}>
          <Text style={estilos.painelTitulo}>Nova meta anual</Text>

          <View style={estilos.camposLinha}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={estilos.rotulo}>Ano</Text>
              <TextInput
                style={estilos.campo}
                keyboardType="number-pad"
                value={anoNovo}
                onChangeText={setAnoNovo}
              />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={estilos.rotulo}>Quantidade de livros</Text>
              <TextInput
                style={estilos.campo}
                keyboardType="number-pad"
                value={metaNova}
                onChangeText={setMetaNova}
              />
            </View>
          </View>

          <Pressable
            style={[estilos.botao, criando && estilos.botaoDesabilitado]}
            onPress={() => void criarMeta()}
            disabled={criando}
          >
            <Text style={estilos.botaoTexto}>{criando ? "Criando..." : "Criar meta"}</Text>
          </Pressable>
        </View>

        {aviso !== "" && <Text style={estilos.aviso}>{aviso}</Text>}
        {erro !== "" && <Text style={estilos.erro}>{erro}</Text>}

        {carregando && <ActivityIndicator style={{ marginVertical: 20 }} color={cores.destaque} />}

        {!carregando && metas.length === 0 && (
          <View style={estilos.painel}>
            <Text style={estilos.textoSuave}>
              Você ainda não definiu nenhuma meta anual. Crie a primeira acima!
            </Text>
          </View>
        )}

        {metas.map((meta) => {
          const editando = editandoId === meta.id;
          const ocupado = ocupadoId === meta.id;
          const largura = `${Math.min(100, Math.max(0, meta.porcentagem))}%` as const;

          return (
            <View key={meta.id} style={estilos.painel}>
              <View style={estilos.cartaoTopo}>
                <Text style={estilos.painelTitulo}>Meta de {meta.ano}</Text>
                <View style={[estilos.selo, meta.concluida && estilos.seloDestaque]}>
                  <Text style={[estilos.seloTexto, meta.concluida && { color: cores.textoNoDestaque }]}>
                    {meta.concluida ? "Concluída" : "Em andamento"}
                  </Text>
                </View>
              </View>

              <View style={estilos.progressoLinha}>
                <Text style={estilos.progressoTexto}>
                  <Text style={{ fontFamily: fontes.textoForte }}>{meta.livrosLidos}</Text> de{" "}
                  {meta.metaLivros} livros lidos
                </Text>
                <Text style={estilos.progressoPct}>{meta.porcentagem}%</Text>
              </View>

              <View style={estilos.barraFundo}>
                <View style={[estilos.barraPreenchimento, { width: largura }]} />
              </View>

              <Text style={estilos.detalhes}>
                {meta.concluida
                  ? "Parabéns! Você atingiu sua meta deste ano."
                  : meta.faltam === 1
                    ? "Falta 1 livro para concluir a meta."
                    : `Faltam ${meta.faltam} livros para concluir a meta.`}
              </Text>

              {editando ? (
                <View style={estilos.acoesLinha}>
                  <TextInput
                    style={[estilos.campo, { width: 96 }]}
                    keyboardType="number-pad"
                    value={metaEditada}
                    onChangeText={setMetaEditada}
                  />
                  <Pressable
                    style={[estilos.botaoCompacto, ocupado && estilos.botaoDesabilitado]}
                    disabled={ocupado}
                    onPress={() => void salvarEdicao(meta)}
                  >
                    <Text style={estilos.botaoTexto}>{ocupado ? "Salvando..." : "Salvar"}</Text>
                  </Pressable>
                  <Pressable
                    style={[estilos.botaoSuave, ocupado && estilos.botaoDesabilitado]}
                    disabled={ocupado}
                    onPress={() => setEditandoId(null)}
                  >
                    <Text style={estilos.botaoSuaveTexto}>Cancelar</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={estilos.acoesLinha}>
                  <Pressable
                    style={[estilos.botaoSuave, ocupado && estilos.botaoDesabilitado]}
                    disabled={ocupado}
                    onPress={() => iniciarEdicao(meta)}
                  >
                    <Text style={estilos.botaoSuaveTexto}>Editar</Text>
                  </Pressable>
                  <Pressable
                    style={[estilos.botaoSuave, ocupado && estilos.botaoDesabilitado]}
                    disabled={ocupado}
                    onPress={() => removerMeta(meta)}
                  >
                    <Text style={estilos.botaoSuaveTexto}>
                      {ocupado ? "Excluindo..." : "Excluir"}
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 16, paddingBottom: 48, gap: 14 },
  topo: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  titulo: { fontFamily: fontes.titulo, fontSize: 36, lineHeight: 38, color: cores.destaque },
  subtitulo: { fontFamily: fontes.tituloLeve, fontSize: 18, color: cores.texto, marginTop: 2 },
  painel: {
    backgroundColor: cores.superficie,
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 10,
    ...sombra,
  },
  painelTitulo: { fontFamily: fontes.titulo, fontSize: 24, color: cores.destaque },
  textoSuave: { fontFamily: fontes.texto, fontSize: 14, color: cores.texto, opacity: 0.85 },
  camposLinha: { flexDirection: "row", gap: 10 },
  rotulo: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.texto },
  campo: {
    backgroundColor: "#fff",
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fontes.textoMedio,
    fontSize: 14,
    color: cores.texto,
  },
  aviso: {
    backgroundColor: cores.superficie,
    borderColor: cores.borda,
    borderWidth: 1,
    borderLeftWidth: 6,
    borderLeftColor: cores.destaque,
    borderRadius: 12,
    padding: 12,
    fontFamily: fontes.textoForte,
    fontSize: 14,
    color: cores.destaque,
  },
  erro: {
    backgroundColor: "#fdecea",
    borderLeftWidth: 6,
    borderLeftColor: cores.erro,
    borderRadius: 12,
    padding: 12,
    fontFamily: fontes.textoMedio,
    fontSize: 14,
    color: cores.erro,
  },
  cartaoTopo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  selo: {
    backgroundColor: cores.botaoSuave,
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  seloDestaque: { backgroundColor: cores.destaque, borderColor: cores.destaque },
  seloTexto: { fontFamily: fontes.textoForte, fontSize: 12, color: cores.texto },
  progressoLinha: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  progressoTexto: { fontFamily: fontes.texto, fontSize: 14, color: cores.texto },
  progressoPct: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.destaque },
  barraFundo: {
    width: "100%",
    height: 12,
    backgroundColor: cores.botaoSuave,
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  barraPreenchimento: { height: "100%", backgroundColor: cores.destaque, borderRadius: 12 },
  detalhes: { fontFamily: fontes.texto, fontSize: 13, color: "#6b5a46" },
  acoesLinha: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  botao: { backgroundColor: cores.destaque, borderRadius: 24, paddingVertical: 12, alignItems: "center" },
  botaoCompacto: {
    backgroundColor: cores.destaque,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 10,
    alignItems: "center",
  },
  botaoDesabilitado: { opacity: 0.6 },
  botaoTexto: { color: cores.textoNoDestaque, fontFamily: fontes.textoForte, fontSize: 14 },
  botaoSuave: {
    backgroundColor: cores.botaoSuave,
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 9,
    alignItems: "center",
  },
  botaoSuaveTexto: { color: cores.texto, fontFamily: fontes.textoForte, fontSize: 13 },
});

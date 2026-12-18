import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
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
import { OPCOES_STATUS, formatarData, resolverCapa, rotuloStatus } from "./estanteUtils";
import { cores, fontes, sombra } from "./tema";
import type { LeituraEstante, Livro, StatusLeitura } from "./tipos";
import type { RootStackParamList } from "../App";

type Props = NativeStackScreenProps<RootStackParamList, "Estante">;
type FiltroStatus = "TODOS" | StatusLeitura;

function CapaLivro({ uri }: { uri: string | null }) {
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    setFalhou(false);
  }, [uri]);

  if (!uri || falhou) {
    return (
      <View style={[estilos.capa, estilos.semCapa]}>
        <Text style={{ fontSize: 28 }}>📖</Text>
      </View>
    );
  }

  return <Image source={{ uri }} style={estilos.capa} onError={() => setFalhou(true)} />;
}

export default function EstanteScreen({ navigation }: Props) {
  const [leituras, setLeituras] = useState<LeituraEstante[]>([]);
  const [livros, setLivros] = useState<Livro[]>([]);
  const [filtro, setFiltro] = useState<FiltroStatus>("TODOS");
  const [carregando, setCarregando] = useState(true);
  const [atualizandoLista, setAtualizandoLista] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const [livroSelecionadoId, setLivroSelecionadoId] = useState<number | null>(null);
  const [statusNovo, setStatusNovo] = useState<StatusLeitura>("QUERO_LER");
  const [seletorAberto, setSeletorAberto] = useState(false);
  const [adicionando, setAdicionando] = useState(false);

  const [paginasRascunho, setPaginasRascunho] = useState<Record<number, string>>({});
  const [salvandoId, setSalvandoId] = useState<number | null>(null);
  const [removendoId, setRemovendoId] = useState<number | null>(null);

  const aplicarLeituras = useCallback((dados: LeituraEstante[]) => {
    setLeituras(dados);
    const mapa: Record<number, string> = {};
    for (const item of dados) {
      mapa[item.id] = String(item.paginasLidas);
    }
    setPaginasRascunho(mapa);
  }, []);

  const carregarEstante = useCallback(async () => {
    const dados = await api<LeituraEstante[]>("/api/leituras");
    aplicarLeituras(dados);
  }, [aplicarLeituras]);

  const carregarTudo = useCallback(async () => {
    const [dadosLeituras, dadosLivros] = await Promise.all([
      api<LeituraEstante[]>("/api/leituras"),
      api<Livro[]>("/api/livros"),
    ]);
    aplicarLeituras(dadosLeituras);
    setLivros(dadosLivros);
  }, [aplicarLeituras]);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      setCarregando(true);
      setErro("");

      Promise.all([api<LeituraEstante[]>("/api/leituras"), api<Livro[]>("/api/livros")])
        .then(([dadosLeituras, dadosLivros]) => {
          if (!ativo) return;
          aplicarLeituras(dadosLeituras);
          setLivros(dadosLivros);
        })
        .catch((e: unknown) => {
          if (ativo) setErro(e instanceof Error ? e.message : "Erro ao carregar a estante.");
        })
        .finally(() => {
          if (ativo) setCarregando(false);
        });

      return () => {
        ativo = false;
      };
    }, [aplicarLeituras])
  );

  async function puxarParaAtualizar() {
    setAtualizandoLista(true);
    setErro("");
    try {
      await carregarTudo();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao atualizar a estante.");
    } finally {
      setAtualizandoLista(false);
    }
  }

  async function adicionarLivro() {
    Keyboard.dismiss();
    setErro("");
    setAviso("");

    if (!livroSelecionadoId) {
      setErro("Escolha um livro do catálogo para adicionar à estante.");
      return;
    }

    setAdicionando(true);
    try {
      await api("/api/leituras", {
        method: "POST",
        body: JSON.stringify({ livroId: livroSelecionadoId, status: statusNovo }),
      });
      await carregarEstante();
      setLivroSelecionadoId(null);
      setStatusNovo("QUERO_LER");
      setAviso("Livro adicionado à sua estante!");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao adicionar livro.");
    } finally {
      setAdicionando(false);
    }
  }

  async function salvarProgresso(leitura: LeituraEstante, valorFixo?: number) {
    Keyboard.dismiss();
    setErro("");
    setAviso("");

    const texto = paginasRascunho[leitura.id] ?? "";
    if (valorFixo === undefined && texto.trim() === "") {
      setErro("Informe o número de páginas lidas.");
      return;
    }

    const paginasLidas = valorFixo !== undefined ? valorFixo : Number(texto.trim());
    if (!Number.isInteger(paginasLidas) || paginasLidas < 0 || paginasLidas > leitura.totalPaginas) {
      setErro(`Informe um número inteiro entre 0 e ${leitura.totalPaginas}.`);
      return;
    }

    setSalvandoId(leitura.id);
    try {
      await api(`/api/leituras/${leitura.id}/progresso`, {
        method: "PATCH",
        body: JSON.stringify({ paginasLidas }),
      });
      await carregarEstante();
      setAviso(
        paginasLidas === leitura.totalPaginas
          ? `Leitura concluída! "${leitura.titulo}" foi movido para Lido.`
          : `Progresso de "${leitura.titulo}" atualizado!`
      );
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao salvar progresso.");
    } finally {
      setSalvandoId(null);
    }
  }

  function removerLeitura(leitura: LeituraEstante) {
    Alert.alert("Remover livro", `Remover "${leitura.titulo}" da sua estante?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: async () => {
          setErro("");
          setAviso("");
          setRemovendoId(leitura.id);
          try {
            await api<void>(`/api/leituras/${leitura.id}`, { method: "DELETE" });
            await carregarEstante();
            setAviso(`"${leitura.titulo}" foi removido da estante.`);
          } catch (e) {
            setErro(e instanceof Error ? e.message : "Erro ao remover livro.");
          } finally {
            setRemovendoId(null);
          }
        },
      },
    ]);
  }

  const idsNaEstante = new Set(leituras.map((item) => item.livroId));
  const livrosDisponiveis = livros.filter((livro) => !idsNaEstante.has(livro.id));
  const livroSelecionado = livrosDisponiveis.find((l) => l.id === livroSelecionadoId) ?? null;

  const filtradas = filtro === "TODOS" ? leituras : leituras.filter((item) => item.status === filtro);

  const contagem = (status: FiltroStatus) =>
    status === "TODOS" ? leituras.length : leituras.filter((item) => item.status === status).length;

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
            <Text style={estilos.titulo}>Minha estante</Text>
            <Text style={estilos.subtitulo}>Acompanhe suas leituras e o progresso página por página</Text>
          </View>
          <Pressable style={estilos.botaoSuave} onPress={() => navigation.navigate("Metas")}>
            <Text style={estilos.botaoSuaveTexto}>Ver metas</Text>
          </Pressable>
        </View>

        <View style={estilos.painel}>
          <Text style={estilos.painelTitulo}>Adicionar livro à estante</Text>
          {livrosDisponiveis.length === 0 ? (
            <View style={{ gap: 10 }}>
              <Text style={estilos.textoSuave}>
                {livros.length === 0
                  ? "Nenhum livro cadastrado no catálogo ainda."
                  : "Todos os livros do catálogo já estão na sua estante."}
              </Text>
              <Pressable style={estilos.botaoSuave} onPress={() => navigation.navigate("NovoLivro")}>
                <Text style={estilos.botaoSuaveTexto}>Cadastrar novo livro</Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              <Text style={estilos.rotulo}>Livro</Text>
              <Pressable style={estilos.seletor} onPress={() => setSeletorAberto(true)}>
                <Text
                  style={[estilos.seletorTexto, !livroSelecionado && { color: "#8a7458" }]}
                  numberOfLines={1}
                >
                  {livroSelecionado
                    ? `${livroSelecionado.titulo} — ${livroSelecionado.autor} (${livroSelecionado.total_paginas} pág.)`
                    : "Selecione um livro..."}
                </Text>
                <Text style={{ color: cores.destaque }}>▾</Text>
              </Pressable>

              <Text style={estilos.rotulo}>Status inicial</Text>
              <View style={estilos.chipsLinha}>
                {OPCOES_STATUS.map((opcao) => {
                  const ativo = statusNovo === opcao.valor;
                  return (
                    <Pressable
                      key={opcao.valor}
                      style={[estilos.aba, ativo && estilos.abaAtiva]}
                      onPress={() => setStatusNovo(opcao.valor)}
                    >
                      <Text style={[estilos.abaTexto, ativo && estilos.abaTextoAtivo]}>{opcao.rotulo}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                style={[estilos.botao, adicionando && estilos.botaoDesabilitado]}
                onPress={() => void adicionarLivro()}
                disabled={adicionando}
              >
                <Text style={estilos.botaoTexto}>{adicionando ? "Adicionando..." : "Adicionar"}</Text>
              </Pressable>
            </View>
          )}
        </View>

        {aviso !== "" && <Text style={estilos.aviso}>{aviso}</Text>}
        {erro !== "" && <Text style={estilos.erro}>{erro}</Text>}

        <View style={estilos.chipsLinha}>
          <Pressable
            style={[estilos.aba, filtro === "TODOS" && estilos.abaAtiva]}
            onPress={() => setFiltro("TODOS")}
          >
            <Text style={[estilos.abaTexto, filtro === "TODOS" && estilos.abaTextoAtivo]}>
              Todos ({contagem("TODOS")})
            </Text>
          </Pressable>
          {OPCOES_STATUS.map((opcao) => {
            const ativo = filtro === opcao.valor;
            return (
              <Pressable
                key={opcao.valor}
                style={[estilos.aba, ativo && estilos.abaAtiva]}
                onPress={() => setFiltro(opcao.valor)}
              >
                <Text style={[estilos.abaTexto, ativo && estilos.abaTextoAtivo]}>
                  {opcao.rotulo} ({contagem(opcao.valor)})
                </Text>
              </Pressable>
            );
          })}
        </View>

        {carregando && <ActivityIndicator style={{ marginVertical: 20 }} color={cores.destaque} />}

        {!carregando && filtradas.length === 0 && (
          <View style={estilos.painel}>
            <Text style={estilos.textoSuave}>
              {filtro === "TODOS"
                ? "Sua estante ainda está vazia. Escolha um livro acima para começar!"
                : `Nenhum livro em "${rotuloStatus(filtro)}" por enquanto.`}
            </Text>
          </View>
        )}

        {filtradas.map((leitura) => {
          const capa = resolverCapa(leitura.capaUrl);
          const dataInicio = formatarData(leitura.dataInicio);
          const dataFim = formatarData(leitura.dataFim);
          const ocupado = salvandoId === leitura.id || removendoId === leitura.id;
          const largura = `${Math.min(100, Math.max(0, leitura.porcentagem))}%` as const;

          return (
            <View key={leitura.id} style={estilos.painel}>
              <View style={estilos.cartaoLinha}>
                <Pressable onPress={() => navigation.navigate("Detalhe", { id: leitura.livroId })}>
                  <CapaLivro uri={capa} />
                </Pressable>

                <View style={{ flex: 1, gap: 6 }}>
                  <View style={estilos.cartaoTopo}>
                    <Pressable
                      style={{ flex: 1 }}
                      onPress={() => navigation.navigate("Detalhe", { id: leitura.livroId })}
                    >
                      <Text style={estilos.livroTitulo}>{leitura.titulo}</Text>
                      <Text style={estilos.livroAutor}>{leitura.autor}</Text>
                    </Pressable>
                    <View style={[estilos.selo, leitura.status === "LIDO" && estilos.seloDestaque]}>
                      <Text
                        style={[
                          estilos.seloTexto,
                          leitura.status === "LIDO" && { color: cores.textoNoDestaque },
                        ]}
                      >
                        {rotuloStatus(leitura.status)}
                      </Text>
                    </View>
                  </View>

                  <View style={estilos.progressoLinha}>
                    <Text style={estilos.progressoTexto}>
                      {leitura.paginasLidas} de {leitura.totalPaginas} páginas
                    </Text>
                    <Text style={estilos.progressoPct}>{leitura.porcentagem}%</Text>
                  </View>

                  <View style={estilos.barraFundo}>
                    <View style={[estilos.barraPreenchimento, { width: largura }]} />
                  </View>

                  {(dataInicio || dataFim) && (
                    <Text style={estilos.detalhes}>
                      {dataInicio ? `Início: ${dataInicio}` : ""}
                      {dataInicio && dataFim ? " · " : ""}
                      {dataFim ? `Conclusão: ${dataFim}` : ""}
                    </Text>
                  )}
                </View>
              </View>

              <View style={estilos.acoesLinha}>
                <View style={{ gap: 4 }}>
                  <Text style={estilos.rotuloPequeno}>Página atual</Text>
                  <TextInput
                    style={estilos.inputPagina}
                    keyboardType="number-pad"
                    value={paginasRascunho[leitura.id] ?? String(leitura.paginasLidas)}
                    onChangeText={(texto) =>
                      setPaginasRascunho((prev) => ({
                        ...prev,
                        [leitura.id]: texto,
                      }))
                    }
                  />
                </View>

                <Pressable
                  style={[estilos.botaoCompacto, ocupado && estilos.botaoDesabilitado]}
                  disabled={ocupado}
                  onPress={() => void salvarProgresso(leitura)}
                >
                  <Text style={estilos.botaoTexto}>
                    {salvandoId === leitura.id ? "Salvando..." : "Salvar progresso"}
                  </Text>
                </Pressable>

                {leitura.status !== "LIDO" && (
                  <Pressable
                    style={[estilos.botaoSuave, ocupado && estilos.botaoDesabilitado]}
                    disabled={ocupado}
                    onPress={() => void salvarProgresso(leitura, leitura.totalPaginas)}
                  >
                    <Text style={estilos.botaoSuaveTexto}>Marcar como lido</Text>
                  </Pressable>
                )}

                <Pressable
                  style={[estilos.botaoSuave, ocupado && estilos.botaoDesabilitado]}
                  disabled={ocupado}
                  onPress={() => removerLeitura(leitura)}
                >
                  <Text style={estilos.botaoSuaveTexto}>
                    {removendoId === leitura.id ? "Removendo..." : "Remover"}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}

        <Text style={estilos.nota}>
          Dica: atualizar para 1 ou mais páginas move o livro para “Lendo”; chegar ao total de páginas conclui
          automaticamente como “Lido”.
        </Text>
      </ScrollView>

      <Modal
        visible={seletorAberto}
        transparent
        animationType="fade"
        onRequestClose={() => setSeletorAberto(false)}
      >
        <Pressable style={estilos.modalFundo} onPress={() => setSeletorAberto(false)}>
          <Pressable style={estilos.modalCartao} onPress={() => {}}>
            <Text style={estilos.painelTitulo}>Escolha um livro</Text>
            <ScrollView style={{ maxHeight: 340 }}>
              {livrosDisponiveis.map((livro) => {
                const selecionado = livro.id === livroSelecionadoId;
                return (
                  <Pressable
                    key={livro.id}
                    style={[estilos.modalItem, selecionado && estilos.modalItemAtivo]}
                    onPress={() => {
                      setLivroSelecionadoId(livro.id);
                      setSeletorAberto(false);
                    }}
                  >
                    <Text style={estilos.modalItemTitulo}>{livro.titulo}</Text>
                    <Text style={estilos.livroAutor}>
                      {livro.autor} · {livro.total_paginas} páginas
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <Pressable style={estilos.botaoSuave} onPress={() => setSeletorAberto(false)}>
              <Text style={estilos.botaoSuaveTexto}>Fechar</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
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
  rotulo: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.texto },
  rotuloPequeno: { fontFamily: fontes.textoForte, fontSize: 12, color: cores.texto },
  seletor: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  seletorTexto: { flex: 1, fontFamily: fontes.texto, fontSize: 14, color: cores.texto },
  chipsLinha: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  aba: {
    backgroundColor: cores.superficie,
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  abaAtiva: { backgroundColor: cores.destaque, borderColor: cores.destaque },
  abaTexto: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.texto },
  abaTextoAtivo: { color: cores.textoNoDestaque },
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
  cartaoLinha: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  capa: {
    width: 82,
    height: 124,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.botaoSuave,
  },
  semCapa: { alignItems: "center", justifyContent: "center" },
  cartaoTopo: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  livroTitulo: { fontFamily: fontes.titulo, fontSize: 22, lineHeight: 24, color: cores.destaque },
  livroAutor: { fontFamily: fontes.texto, fontSize: 13, color: cores.texto, marginTop: 2 },
  selo: {
    backgroundColor: cores.botaoSuave,
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  seloDestaque: { backgroundColor: cores.destaque, borderColor: cores.destaque },
  seloTexto: { fontFamily: fontes.textoForte, fontSize: 11, color: cores.texto },
  progressoLinha: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 2 },
  progressoTexto: { fontFamily: fontes.texto, fontSize: 13, color: cores.texto },
  progressoPct: { fontFamily: fontes.textoForte, fontSize: 13, color: cores.destaque },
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
  detalhes: { fontFamily: fontes.texto, fontSize: 12, color: "#6b5a46" },
  acoesLinha: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "flex-end", marginTop: 2 },
  inputPagina: {
    width: 82,
    backgroundColor: "#fff",
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontFamily: fontes.textoMedio,
    fontSize: 14,
    color: cores.texto,
  },
  botao: { backgroundColor: cores.destaque, borderRadius: 24, paddingVertical: 12, alignItems: "center" },
  botaoCompacto: {
    backgroundColor: cores.destaque,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: "center",
  },
  botaoDesabilitado: { opacity: 0.6 },
  botaoTexto: { color: cores.textoNoDestaque, fontFamily: fontes.textoForte, fontSize: 13 },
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
  nota: { fontFamily: fontes.texto, fontSize: 12, color: "#6b5a46", marginTop: 4 },
  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(20, 32, 24, 0.55)",
    justifyContent: "center",
    padding: 20,
  },
  modalCartao: {
    backgroundColor: cores.superficie,
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    ...sombra,
  },
  modalItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e6d4b7",
    borderRadius: 8,
  },
  modalItemAtivo: { backgroundColor: cores.botaoSuave },
  modalItemTitulo: { fontFamily: fontes.titulo, fontSize: 20, color: cores.destaque },
});

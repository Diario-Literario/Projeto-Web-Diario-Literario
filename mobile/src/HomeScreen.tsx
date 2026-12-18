import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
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
import { resolverCapa } from "./estanteUtils";
import { cores, fontes, sombra } from "./tema";
import type { LeituraEstante, Meta } from "./tipos";
import type { RootStackParamList } from "../App";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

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

export default function HomeScreen({ navigation }: Props) {
  const anoAtual = new Date().getFullYear();

  const [leituras, setLeituras] = useState<LeituraEstante[]>([]);
  const [metas, setMetas] = useState<Meta[]>([]);
  const [paginasRascunho, setPaginasRascunho] = useState<Record<number, string>>({});
  const [salvandoId, setSalvandoId] = useState<number | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizandoLista, setAtualizandoLista] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const aplicarResumo = useCallback((dadosLeituras: LeituraEstante[], dadosMetas: Meta[]) => {
    setLeituras(dadosLeituras);
    setMetas(dadosMetas);
    const mapa: Record<number, string> = {};
    for (const item of dadosLeituras) {
      mapa[item.id] = String(item.paginasLidas);
    }
    setPaginasRascunho(mapa);
  }, []);

  const carregarResumo = useCallback(async () => {
    const [dadosLeituras, dadosMetas] = await Promise.all([
      api<LeituraEstante[]>("/api/leituras"),
      api<Meta[]>("/api/metas"),
    ]);
    aplicarResumo(dadosLeituras, dadosMetas);
  }, [aplicarResumo]);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      setCarregando(true);
      setErro("");

      Promise.all([api<LeituraEstante[]>("/api/leituras"), api<Meta[]>("/api/metas")])
        .then(([dadosLeituras, dadosMetas]) => {
          if (!ativo) return;
          aplicarResumo(dadosLeituras, dadosMetas);
        })
        .catch((e: unknown) => {
          if (ativo) setErro(e instanceof Error ? e.message : "Erro ao carregar o resumo.");
        })
        .finally(() => {
          if (ativo) setCarregando(false);
        });

      return () => {
        ativo = false;
      };
    }, [aplicarResumo])
  );

  async function puxarParaAtualizar() {
    setAtualizandoLista(true);
    setErro("");
    try {
      await carregarResumo();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao atualizar o resumo.");
    } finally {
      setAtualizandoLista(false);
    }
  }

  async function atualizarProgresso(leitura: LeituraEstante) {
    Keyboard.dismiss();
    setErro("");
    setAviso("");

    const texto = paginasRascunho[leitura.id] ?? "";
    if (texto.trim() === "") {
      setErro("Informe o número de páginas lidas.");
      return;
    }

    const paginasLidas = Number(texto.trim());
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
      await carregarResumo();
      setAviso(
        paginasLidas === leitura.totalPaginas
          ? `Parabéns! "${leitura.titulo}" foi concluído e somado à sua meta.`
          : `Progresso de "${leitura.titulo}" atualizado!`
      );
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao atualizar progresso.");
    } finally {
      setSalvandoId(null);
    }
  }

  const lendoAgora = leituras.filter((item) => item.status === "LENDO");
  const totalQueroLer = leituras.filter((item) => item.status === "QUERO_LER").length;
  const totalLendo = lendoAgora.length;
  const totalLido = leituras.filter((item) => item.status === "LIDO").length;
  const totalAbandonado = leituras.filter((item) => item.status === "ABANDONADO").length;
  const metaAtual = metas.find((meta) => meta.ano === anoAtual) ?? null;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView
        style={{ backgroundColor: cores.fundo }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 48 }}
        refreshControl={
          <RefreshControl
            refreshing={atualizandoLista}
            onRefresh={() => void puxarParaAtualizar()}
            tintColor={cores.destaque}
          />
        }
      >
        <View style={estilos.faixa}>
          <Text style={estilos.oi}>OLÁ, LEITORA!</Text>
          <Text style={estilos.titulo}>Resumo de leitura</Text>
          <Text style={estilos.subtitulo}>Seu panorama de estante, progresso e metas</Text>
          <View style={estilos.heroAcoes}>
            <Pressable style={estilos.botaoHero} onPress={() => navigation.navigate("Estante")}>
              <Text style={estilos.botaoHeroTexto}>Abrir minha estante</Text>
            </Pressable>
            <Pressable style={estilos.botaoHeroSuave} onPress={() => navigation.navigate("Catalogo")}>
              <Text style={estilos.botaoHeroSuaveTexto}>Explorar catálogo</Text>
            </Pressable>
          </View>
        </View>

        <View style={estilos.corpo}>
          {aviso !== "" && <Text style={estilos.aviso}>{aviso}</Text>}
          {erro !== "" && <Text style={estilos.erro}>{erro}</Text>}

          {carregando ? (
            <ActivityIndicator style={{ marginVertical: 24 }} color={cores.destaque} />
          ) : (
            <>
              <View style={estilos.gradeLinha}>
                <Pressable style={estilos.resumoCartao} onPress={() => navigation.navigate("Estante")}>
                  <Text style={estilos.resumoNumero}>{totalQueroLer}</Text>
                  <Text style={estilos.resumoRotulo}>Quero ler</Text>
                </Pressable>
                <Pressable style={estilos.resumoCartao} onPress={() => navigation.navigate("Estante")}>
                  <Text style={estilos.resumoNumero}>{totalLendo}</Text>
                  <Text style={estilos.resumoRotulo}>Lendo</Text>
                </Pressable>
              </View>

              <View style={estilos.gradeLinha}>
                <Pressable style={estilos.resumoCartao} onPress={() => navigation.navigate("Estante")}>
                  <Text style={estilos.resumoNumero}>{totalLido}</Text>
                  <Text style={estilos.resumoRotulo}>Lidos</Text>
                </Pressable>
                <Pressable style={estilos.resumoCartao} onPress={() => navigation.navigate("Estante")}>
                  <Text style={estilos.resumoNumero}>{totalAbandonado}</Text>
                  <Text style={estilos.resumoRotulo}>Abandonados</Text>
                </Pressable>
              </View>

              <View style={estilos.painel}>
                <View style={estilos.secaoTopo}>
                  <Text style={estilos.painelTitulo}>Meta de {anoAtual}</Text>
                  <Pressable style={estilos.botaoSuave} onPress={() => navigation.navigate("Metas")}>
                    <Text style={estilos.botaoSuaveTexto}>
                      {metaAtual ? "Gerenciar metas" : "Definir meta"}
                    </Text>
                  </Pressable>
                </View>

                {metaAtual ? (
                  <>
                    <View style={estilos.progressoLinha}>
                      <Text style={estilos.progressoTexto}>
                        <Text style={{ fontFamily: fontes.textoForte }}>{metaAtual.livrosLidos}</Text> de{" "}
                        {metaAtual.metaLivros} livros concluídos
                      </Text>
                      <Text style={estilos.progressoPct}>{metaAtual.porcentagem}%</Text>
                    </View>
                    <View style={estilos.barraFundo}>
                      <View
                        style={[
                          estilos.barraPreenchimento,
                          { width: `${Math.min(100, Math.max(0, metaAtual.porcentagem))}%` as const },
                        ]}
                      />
                    </View>
                    <Text style={estilos.detalhes}>
                      {metaAtual.concluida
                        ? "Meta concluída!"
                        : metaAtual.faltam === 1
                          ? "Falta 1 livro para bater a meta."
                          : `Faltam ${metaAtual.faltam} livros para bater a meta.`}
                    </Text>
                  </>
                ) : (
                  <Text style={estilos.textoSuave}>
                    Você ainda não definiu uma meta para {anoAtual}. Que tal escolher quantos livros deseja
                    ler este ano?
                  </Text>
                )}
              </View>

              <View style={estilos.secaoTopo}>
                <Text style={estilos.painelTitulo}>Lendo agora</Text>
                <Pressable style={estilos.botaoSuave} onPress={() => navigation.navigate("Estante")}>
                  <Text style={estilos.botaoSuaveTexto}>Ver estante</Text>
                </Pressable>
              </View>

              {lendoAgora.length === 0 ? (
                <View style={estilos.painel}>
                  <Text style={estilos.textoSuave}>
                    Nenhum livro em leitura no momento. Adicione um livro na sua estante e atualize a página
                    atual!
                  </Text>
                </View>
              ) : (
                lendoAgora.map((leitura) => {
                  const capa = resolverCapa(leitura.capaUrl);
                  const ocupado = salvandoId === leitura.id;
                  const largura = `${Math.min(100, Math.max(0, leitura.porcentagem))}%` as const;

                  return (
                    <View key={leitura.id} style={estilos.painel}>
                      <View style={estilos.cartaoLinha}>
                        <Pressable onPress={() => navigation.navigate("Detalhe", { id: leitura.livroId })}>
                          <CapaLivro uri={capa} />
                        </Pressable>

                        <View style={{ flex: 1, gap: 6 }}>
                          <Pressable onPress={() => navigation.navigate("Detalhe", { id: leitura.livroId })}>
                            <Text style={estilos.livroTitulo}>{leitura.titulo}</Text>
                            <Text style={estilos.livroAutor}>{leitura.autor}</Text>
                          </Pressable>

                          <View style={estilos.progressoLinha}>
                            <Text style={estilos.progressoTexto}>
                              {leitura.paginasLidas} de {leitura.totalPaginas} págs.
                            </Text>
                            <Text style={estilos.progressoPct}>{leitura.porcentagem}%</Text>
                          </View>

                          <View style={estilos.barraFundo}>
                            <View style={[estilos.barraPreenchimento, { width: largura }]} />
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
                              onPress={() => void atualizarProgresso(leitura)}
                            >
                              <Text style={estilos.botaoTexto}>
                                {ocupado ? "Salvando..." : "Atualizar"}
                              </Text>
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  faixa: {
    backgroundColor: cores.destaque,
    padding: 20,
    paddingTop: 24,
    marginBottom: 16,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    ...sombra,
  },
  oi: {
    color: cores.textoNoDestaque,
    fontFamily: fontes.textoForte,
    fontSize: 12,
    letterSpacing: 1.5,
    opacity: 0.85,
  },
  titulo: { color: cores.textoNoDestaque, fontFamily: fontes.titulo, fontSize: 38, lineHeight: 42 },
  subtitulo: { color: cores.textoNoDestaque, fontFamily: fontes.tituloLeve, fontSize: 19, marginBottom: 16 },
  heroAcoes: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  botaoHero: {
    backgroundColor: cores.textoNoDestaque,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  botaoHeroTexto: { color: cores.destaque, fontFamily: fontes.textoForte, fontSize: 14 },
  botaoHeroSuave: {
    borderColor: cores.textoNoDestaque,
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  botaoHeroSuaveTexto: { color: cores.textoNoDestaque, fontFamily: fontes.textoForte, fontSize: 14 },
  corpo: { paddingHorizontal: 16, gap: 12 },
  gradeLinha: { flexDirection: "row", gap: 12 },
  resumoCartao: {
    flex: 1,
    backgroundColor: cores.superficie,
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 2,
    ...sombra,
  },
  resumoNumero: { fontFamily: fontes.titulo, fontSize: 38, lineHeight: 40, color: cores.destaque },
  resumoRotulo: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.texto },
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
  secaoTopo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  textoSuave: { fontFamily: fontes.texto, fontSize: 14, color: cores.texto, opacity: 0.85 },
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
  progressoLinha: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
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
  detalhes: { fontFamily: fontes.texto, fontSize: 13, color: "#6b5a46" },
  cartaoLinha: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  capa: {
    width: 78,
    height: 118,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.botaoSuave,
  },
  semCapa: { alignItems: "center", justifyContent: "center" },
  livroTitulo: { fontFamily: fontes.titulo, fontSize: 22, lineHeight: 24, color: cores.destaque },
  livroAutor: { fontFamily: fontes.texto, fontSize: 13, color: cores.texto, marginTop: 2 },
  acoesLinha: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "flex-end", marginTop: 2 },
  rotuloPequeno: { fontFamily: fontes.textoForte, fontSize: 12, color: cores.texto },
  inputPagina: {
    width: 78,
    backgroundColor: "#fff",
    borderColor: cores.borda,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontFamily: fontes.textoMedio,
    fontSize: 14,
    color: cores.texto,
  },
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
    paddingVertical: 8,
    alignItems: "center",
  },
  botaoSuaveTexto: { color: cores.texto, fontFamily: fontes.textoForte, fontSize: 13 },
});

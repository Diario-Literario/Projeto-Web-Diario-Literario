import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { cores, fontes, sombra } from "./tema";

export interface ItemMenu<T extends string = string> {
  rota: T;
  rotulo: string;
  icone: string;
}

export function BotaoMenu({ aoAbrir }: { aoAbrir: () => void }) {
  return (
    <Pressable
      onPress={aoAbrir}
      hitSlop={12}
      accessibilityLabel="Abrir menu"
      style={({ pressed }) => [estilos.botaoMenu, pressed && { opacity: 0.7 }]}
    >
      <View style={estilos.traco} />
      <View style={estilos.traco} />
      <View style={estilos.traco} />
    </Pressable>
  );
}

interface Props<T extends string> {
  aberto: boolean;
  rotaAtual: string;
  itens: ItemMenu<T>[];
  aoFechar: () => void;
  aoNavegar: (rota: T) => void;
  aoSair: () => void;
}

export default function MenuModal<T extends string>({
  aberto,
  rotaAtual,
  itens,
  aoFechar,
  aoNavegar,
  aoSair,
}: Props<T>) {
  return (
    <Modal
      visible={aberto}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={aoFechar}
    >
      <View style={estilos.fundo}>
        {/* Tocar fora do painel fecha o menu */}
        <Pressable style={StyleSheet.absoluteFill} onPress={aoFechar} />

        <View style={estilos.painel}>
          <View style={estilos.topo}>
            <Text style={estilos.marca}>Diário Literário</Text>
            <Pressable
              onPress={aoFechar}
              hitSlop={12}
              accessibilityLabel="Fechar menu"
              style={({ pressed }) => [estilos.fechar, pressed && { opacity: 0.7 }]}
            >
              <Text style={estilos.fecharTexto}>✕</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={estilos.lista}>
            {itens.map((item) => {
              const ativa = rotaAtual === item.rota;
              return (
                <Pressable
                  key={item.rota}
                  onPress={() => aoNavegar(item.rota)}
                  style={({ pressed }) => [
                    estilos.item,
                    ativa && estilos.itemAtivo,
                    pressed && !ativa && { backgroundColor: "rgba(246, 223, 180, 0.14)" },
                  ]}
                >
                  <Text style={estilos.itemIcone}>{item.icone}</Text>
                  <Text style={[estilos.itemTexto, ativa && estilos.itemTextoAtivo]}>
                    {item.rotulo}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable
            onPress={aoSair}
            style={({ pressed }) => [
              estilos.botaoSair,
              pressed && { backgroundColor: "rgba(246, 223, 180, 0.15)" },
            ]}
          >
            <Text style={estilos.botaoSairTexto}>Sair</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  botaoMenu: {
    padding: 6,
    gap: 5,
    justifyContent: "center",
    alignItems: "center",
  },
  traco: {
    width: 22,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: cores.textoNoDestaque,
  },
  fundo: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
    backgroundColor: "rgba(20, 32, 24, 0.55)",
  },
  painel: {
    width: "76%",
    maxWidth: 320,
    height: "100%",
    backgroundColor: cores.destaque,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 58 : 44,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
    ...sombra,
  },
  topo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(246, 223, 180, 0.2)",
  },
  marca: {
    fontFamily: fontes.titulo,
    fontSize: 28,
    color: cores.textoNoDestaque,
  },
  fechar: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  fecharTexto: {
    fontSize: 20,
    color: cores.textoNoDestaque,
  },
  lista: {
    gap: 8,
    paddingBottom: 20,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  itemAtivo: {
    backgroundColor: cores.textoNoDestaque,
  },
  itemIcone: {
    fontSize: 18,
  },
  itemTexto: {
    fontFamily: fontes.textoForte,
    fontSize: 16,
    color: cores.textoNoDestaque,
  },
  itemTextoAtivo: {
    color: cores.destaque,
  },
  botaoSair: {
    marginTop: "auto",
    borderWidth: 1,
    borderColor: "rgba(246, 223, 180, 0.45)",
    borderRadius: 23,
    paddingVertical: 12,
    alignItems: "center",
  },
  botaoSairTexto: {
    fontFamily: fontes.textoForte,
    fontSize: 15,
    color: cores.textoNoDestaque,
  },
});

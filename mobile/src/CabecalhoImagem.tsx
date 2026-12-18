import type { ReactNode } from "react";
import { ImageBackground, StyleSheet, View } from "react-native";

export default function FundoImagem({ children }: { children: ReactNode }) {
  return (
    <ImageBackground
      source={require("../assets/lateral.jpg")}
      style={estilos.fundo}
      imageStyle={{ resizeMode: "cover", alignSelf: "flex-start" }}
    >
      <View style={estilos.camada}>{children}</View>
    </ImageBackground>
  );
}

const estilos = StyleSheet.create({
  fundo: { flex: 1 },
  // Quanto maior o último número, mais escura a imagem (0 a 1)
  camada: { flex: 1, backgroundColor: "rgba(20, 30, 22, 0.30)" },
});
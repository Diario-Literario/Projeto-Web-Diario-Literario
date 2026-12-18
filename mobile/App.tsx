import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import {
  CormorantGaramond_600SemiBold_Italic,
  CormorantGaramond_700Bold,
  useFonts as useCormorant,
} from "@expo-google-fonts/cormorant-garamond";
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  useFonts as useNunito,
} from "@expo-google-fonts/nunito";
import CatalogoScreen from "./src/CatalogoScreen";
import DetalheScreen from "./src/DetalheScreen";
import EstanteScreen from "./src/EstanteScreen";
import HomeScreen from "./src/HomeScreen";
import LivroFormScreen from "./src/LivroFormScreen";
import LoginScreen from "./src/LoginScreen";
import MetasScreen from "./src/MetasScreen";
import { cores, fontes } from "./src/tema";

// Lista de telas e o que cada uma recebe. Ellen e Mallu: adicionem as de vocês aqui.
export type RootStackParamList = {
  Home: undefined;
  Catalogo: undefined;
  Detalhe: { id: number };
  NovoLivro: undefined;
  Estante: undefined;
  Metas: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  // null = ainda verificando se existe token guardado no celular
  const [logado, setLogado] = useState<boolean | null>(null);

  // Carrega as fontes do site (Cormorant Garamond e Nunito)
  const [fonteTitulo] = useCormorant({ CormorantGaramond_700Bold, CormorantGaramond_600SemiBold_Italic });
  const [fonteTexto] = useNunito({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold });

  useEffect(() => {
    AsyncStorage.getItem("token").then((t) => setLogado(!!t));
  }, []);

  async function sair() {
    await AsyncStorage.removeItem("token");
    setLogado(false);
  }

  if (logado === null || !fonteTitulo || !fonteTexto) {
    return <ActivityIndicator style={{ flex: 1 }} color={cores.destaque} />;
  }

  if (!logado) {
    return (
      <>
        <StatusBar style="dark" />
        <LoginScreen aoLogar={() => setLogado(true)} />
      </>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: cores.destaque },
          headerTintColor: cores.textoNoDestaque,
          headerTitleStyle: { fontFamily: fontes.titulo, fontSize: 24 },
          contentStyle: { backgroundColor: cores.fundo },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: "Diário Literário",
            headerRight: () => (
              <Pressable onPress={sair}>
                <Text style={{ color: cores.textoNoDestaque, fontFamily: fontes.textoForte }}>Sair</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen name="Catalogo" component={CatalogoScreen} options={{ title: "Catálogo" }} />
        <Stack.Screen name="Detalhe" component={DetalheScreen} options={{ title: "Livro" }} />
        <Stack.Screen name="NovoLivro" component={LivroFormScreen} options={{ title: "Novo livro" }} />
        <Stack.Screen name="Estante" component={EstanteScreen} options={{ title: "Minha estante" }} />
        <Stack.Screen name="Metas" component={MetasScreen} options={{ title: "Metas anuais" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
import { useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  NavigationContainer,
  createNavigationContainerRef,
} from "@react-navigation/native";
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
import { definirAoExpirar } from "./src/api";
import CadastroScreen from "./src/CadastroScreen";
import CatalogoScreen from "./src/CatalogoScreen";
import DetalheScreen from "./src/DetalheScreen";
import EstanteScreen from "./src/EstanteScreen";
import GenerosScreen from "./src/GenerosScreen";
import HomeScreen from "./src/HomeScreen";
import LivroFormScreen from "./src/LivroFormScreen";
import LoginScreen from "./src/LoginScreen";
import MenuModal, { BotaoMenu, type ItemMenu } from "./src/MenuModal";
import MetasScreen from "./src/MetasScreen";
import PerfilScreen from "./src/PerfilScreen";
import { cores, fontes } from "./src/tema";

// Lista de telas e o que cada uma recebe.
export type RootStackParamList = {
  Home: undefined;
  Catalogo: undefined;
  Detalhe: { id: number };
  NovoLivro: undefined;
  Estante: undefined;
  Metas: undefined;
  Perfil: undefined;
  Generos: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();

type RotaMenu =
  | "Home"
  | "Catalogo"
  | "Estante"
  | "Metas"
  | "Generos"
  | "Perfil"
  | "NovoLivro";

const ITENS_MENU: ItemMenu<RotaMenu>[] = [
  { rota: "Home", rotulo: "Início", icone: "🏠" },
  { rota: "Catalogo", rotulo: "Catálogo", icone: "📚" },
  { rota: "Estante", rotulo: "Minha estante", icone: "🔖" },
  { rota: "Metas", rotulo: "Metas anuais", icone: "🎯" },
  { rota: "Generos", rotulo: "Gêneros", icone: "🏷️" },
  { rota: "Perfil", rotulo: "Perfil", icone: "👤" },
  { rota: "NovoLivro", rotulo: "Novo livro", icone: "➕" },
];

export default function App() {
  // null = ainda verificando se existe token guardado no celular
  const [logado, setLogado] = useState<boolean | null>(null);
  // Antes do login: mostra a tela de login ou a de cadastro
  const [telaAuth, setTelaAuth] = useState<"login" | "cadastro">("login");
  const [aviso, setAviso] = useState("");
  const [menuAberto, setMenuAberto] = useState(false);
  const [rotaAtual, setRotaAtual] = useState("Home");

  // Carrega as fontes do site (Cormorant Garamond e Nunito)
  const [fonteTitulo] = useCormorant({ CormorantGaramond_700Bold, CormorantGaramond_600SemiBold_Italic });
  const [fonteTexto] = useNunito({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold });

  useEffect(() => {
    AsyncStorage.getItem("token").then((t) => setLogado(!!t));
  }, []);

  // Se o servidor recusar o token (expirado), fecha o menu e volta pro login
  useEffect(() => {
    definirAoExpirar(() => {
      setMenuAberto(false);
      setRotaAtual("Home");
      setTelaAuth("login");
      setAviso("Sua sessão expirou. Entre novamente.");
      setLogado(false);
    });
    return () => definirAoExpirar(null);
  }, []);

  function irPara(rota: RotaMenu) {
    setMenuAberto(false);
    if (!navigationRef.isReady()) return;
    switch (rota) {
      case "Home":
        navigationRef.navigate("Home");
        break;
      case "Catalogo":
        navigationRef.navigate("Catalogo");
        break;
      case "Estante":
        navigationRef.navigate("Estante");
        break;
      case "Metas":
        navigationRef.navigate("Metas");
        break;
      case "Generos":
        navigationRef.navigate("Generos");
        break;
      case "Perfil":
        navigationRef.navigate("Perfil");
        break;
      case "NovoLivro":
        navigationRef.navigate("NovoLivro");
        break;
    }
  }

  async function sair() {
    setMenuAberto(false);
    setRotaAtual("Home");
    await AsyncStorage.removeItem("token");
    setAviso("");
    setTelaAuth("login");
    setLogado(false);
  }

  if (logado === null || !fonteTitulo || !fonteTexto) {
    return <ActivityIndicator style={{ flex: 1 }} color={cores.destaque} />;
  }

  if (!logado) {
    return (
      <>
        <StatusBar style="light" />
        {telaAuth === "login" ? (
          <LoginScreen
            aviso={aviso}
            aoLogar={() => { setAviso(""); setLogado(true); }}
            aoCadastrar={() => { setAviso(""); setTelaAuth("cadastro"); }}
          />
        ) : (
          <CadastroScreen
            aoCriar={() => { setAviso("Conta criada! Entre com seu e-mail e senha."); setTelaAuth("login"); }}
            aoVoltar={() => setTelaAuth("login")}
          />
        )}
      </>
    );
  }

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        const atual = navigationRef.getCurrentRoute()?.name;
        if (atual) setRotaAtual(atual);
      }}
      onStateChange={() => {
        const atual = navigationRef.getCurrentRoute()?.name;
        if (atual) setRotaAtual(atual);
      }}
    >
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: cores.destaque },
          headerTintColor: cores.textoNoDestaque,
          headerTitleStyle: { fontFamily: fontes.titulo, fontSize: 24 },
          contentStyle: { backgroundColor: cores.fundo },
          headerRight: () => <BotaoMenu aoAbrir={() => setMenuAberto(true)} />,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: "Diário Literário" }} />
        <Stack.Screen name="Catalogo" component={CatalogoScreen} options={{ title: "Catálogo" }} />
        <Stack.Screen name="Detalhe" component={DetalheScreen} options={{ title: "Livro" }} />
        <Stack.Screen name="NovoLivro" component={LivroFormScreen} options={{ title: "Novo livro" }} />
        <Stack.Screen name="Estante" component={EstanteScreen} options={{ title: "Minha estante" }} />
        <Stack.Screen name="Metas" component={MetasScreen} options={{ title: "Metas anuais" }} />
        <Stack.Screen name="Perfil" component={PerfilScreen} options={{ title: "Meu perfil" }} />
        <Stack.Screen name="Generos" component={GenerosScreen} options={{ title: "Gêneros" }} />
      </Stack.Navigator>

      <MenuModal
        aberto={menuAberto}
        rotaAtual={rotaAtual}
        itens={ITENS_MENU}
        aoFechar={() => setMenuAberto(false)}
        aoNavegar={irPara}
        aoSair={sair}
      />
    </NavigationContainer>
  );
}

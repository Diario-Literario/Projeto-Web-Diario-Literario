import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "./api";
import "./auth.css";

export default function LoginPage() {
  const navegar = useNavigate();
  const location = useLocation();
  const aviso = (location.state as { aviso?: string } | null)?.aviso;

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [verSenha, setVerSenha] = useState(false);

  async function entrar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");
    if (!email || !senha) return setErro("Preencha e-mail e senha.");
    setEnviando(true);
    try {
      const dados = await api<{ token: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password: senha }),
      });
      localStorage.setItem("token", dados.token);
      navegar("/", { replace: true });
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="auth">
      <div className="auth-imagem" />
      <div className="auth-painel">
        <form className="auth-form" onSubmit={entrar}>
          <h1>Diário Literário</h1>
          <p className="auth-sub">Cada página abre um novo mundo</p>

          {aviso && <p className="auth-aviso">{aviso}</p>}

          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" placeholder="leitora@email.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />

          <label htmlFor="senha">Senha</label>
          <div className="campo-senha">
            <input id="senha" type={verSenha ? "text" : "password"} placeholder="Sua senha"
              value={senha} onChange={(e) => setSenha(e.target.value)} />
            <button type="button" className="ver-senha" onClick={() => setVerSenha(!verSenha)}>
              {verSenha ? "Ocultar" : "Mostrar"}
            </button>
          </div>

          {erro && <p className="auth-erro">{erro}</p>}

          <button className="auth-botao" type="submit" disabled={enviando}>
            {enviando ? "Entrando..." : "Entrar na biblioteca"}
          </button>
          <Link className="auth-link" to="/cadastro">Criar conta</Link>
        </form>
      </div>
    </div>
  );
}
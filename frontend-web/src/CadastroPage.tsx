import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "./api";
import "./auth.css";

export default function CadastroPage() {
  const navegar = useNavigate();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [verSenha, setVerSenha] = useState(false);

  async function cadastrar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");
    if (!nome || !email || !senha) return setErro("Preencha todos os campos.");
    if (senha.length < 6) return setErro("A senha deve ter pelo menos 6 caracteres.");
    if (senha !== confirmar) return setErro("As senhas não são iguais.");
    setEnviando(true);
    try {
      await api("/api/users", {
        method: "POST",
        body: JSON.stringify({ name: nome.trim(), email: email.trim(), password: senha }),
      });
      navegar("/login", { state: { aviso: "Conta criada! Entre com seu e-mail e senha." } });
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
        <form className="auth-form" onSubmit={cadastrar}>
          <h1>Criar conta</h1>
          <p className="auth-sub">Comece o seu diário de leituras</p>

          <label htmlFor="nome">Nome</label>
          <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} />

          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

          <label htmlFor="senha">Senha</label>
          <div className="campo-senha">
            <input id="senha" type={verSenha ? "text" : "password"}
              value={senha} onChange={(e) => setSenha(e.target.value)} />
            <button type="button" className="ver-senha" onClick={() => setVerSenha(!verSenha)}>
              {verSenha ? "Ocultar" : "Mostrar"}
            </button>
          </div>
          <small className="auth-dica">Mínimo de 6 caracteres</small>

          <label htmlFor="confirmar">Confirmar senha</label>
          <input id="confirmar" type={verSenha ? "text" : "password"}
            value={confirmar} onChange={(e) => setConfirmar(e.target.value)} />

          {erro && <p className="auth-erro">{erro}</p>}

          <button className="auth-botao" type="submit" disabled={enviando}>
            {enviando ? "Criando..." : "Criar conta"}
          </button>
          <Link className="auth-link" to="/login">Já tenho conta</Link>
        </form>
      </div>
    </div>
  );
}
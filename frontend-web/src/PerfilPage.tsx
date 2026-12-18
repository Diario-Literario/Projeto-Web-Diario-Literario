import { useEffect, useState } from "react";
import { api } from "./api";
import "./perfil.css";

interface Usuario {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export default function PerfilPage() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    api<Usuario>("/api/users/me")
      .then(setUsuario)
      .catch((e) => setErro((e as Error).message));
  }, []);

    if (erro) return <main className="pagina"><p className="erro">{erro}</p></main>;
    if (!usuario) return <main className="pagina"><p>Carregando...</p></main>;

    const desde = new Date(usuario.createdAt).toLocaleDateString("pt-BR", {
      day: "2-digit", month: "long", year: "numeric",
  });

    return (
      <main className="pagina">
        <header className="topo">
          <div>
            <h1>Meu perfil</h1>
            <p className="subtitulo">Seus dados na biblioteca</p>
          </div>
        </header>

        <section className="painel perfil-cartao">
          <div className="perfil-avatar">{usuario.name.charAt(0).toUpperCase()}</div>
          <dl className="perfil-dados">
            <dt>Nome</dt>
            <dd>{usuario.name}</dd>
            <dt>E-mail</dt>
            <dd>{usuario.email}</dd>
            <dt>Leitora desde</dt>
            <dd>{desde}</dd>
          </dl>
        </section>
      </main>
    );
}
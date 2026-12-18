import { NavLink, Outlet } from "react-router-dom";

// Moldura do site: barra lateral verde + a tela da vez (<Outlet />)
export default function Layout() {
  function sair() {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  return (
    <div className="moldura">
      <aside className="lateral">
        <div className="marca">
          <span className="marca-icone">📖</span>
          <span>Diário<br />Literário</span>
        </div>

        <nav className="menu">
          <NavLink to="/" end>Início</NavLink>
          <NavLink to="/livros" end>Catálogo</NavLink>
          <NavLink to="/livros/novo">Cadastrar livro</NavLink>
          <NavLink to="/estante">Minha estante</NavLink>
          <NavLink to="/metas">Metas anuais</NavLink>
          <NavLink to="/perfil">Perfil</NavLink>
          <NavLink to="/generos">Gêneros</NavLink>
        </nav>

        <button className="sair" onClick={sair}>Sair</button>
      </aside>

      <div className="conteudo">
        <Outlet />
      </div>
    </div>
  );
}
import { NavLink } from "react-router-dom";
import { FaHome, FaUserPlus, FaTasks } from "react-icons/fa";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <h1>Portal</h1>
      <nav>
        <NavLink to="/" end
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaHome /> Home
        </NavLink>

        <NavLink to="/criar-agente"
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaUserPlus /> Criar Agente
        </NavLink>

        <NavLink to="/criar-demanda"
          className={({ isActive }) => isActive ? "active" : ""}
        >
          <FaTasks /> Criar Demanda
        </NavLink>
      </nav>
    </aside>
  );
}

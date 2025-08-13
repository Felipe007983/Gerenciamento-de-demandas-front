import React, { useState, useEffect } from "react";

export default function CriarAgente() {
  const [agentes, setAgentes] = useState([]);
  const [nome, setNome] = useState("");
  const [editId, setEditId] = useState(null);

  // Carrega agentes do backend
  useEffect(() => {
    fetch("http://localhost:5000/agentes")
      .then((res) => res.json())
      .then(setAgentes)
      .catch((err) => console.error("Erro ao carregar agentes:", err));
  }, []);

  function handleSalvar(e) {
    e.preventDefault();
    if (nome.trim() === "") return alert("Informe o nome do agente");

    const method = editId === null ? "POST" : "PUT";
    const url =
      editId === null
        ? "http://localhost:5000/agentes"
        : `http://localhost:5000/agentes/${editId}`;

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Erro ao salvar agente");
        return res.json();
      })
      .then((agenteSalvo) => {
        if (editId === null) {
          setAgentes((a) => [...a, agenteSalvo]);
        } else {
          setAgentes((a) =>
            a.map((agente) => (agente.Id === editId ? agenteSalvo : agente))
          );
          setEditId(null);
        }
        setNome("");
      })
      .catch((err) => alert(err.message));
  }

  function handleEditar(agente) {
    setNome(agente.Nome);
    setEditId(agente.Id);
  }

  function handleDeletar(id) {
    if (!window.confirm("Deseja realmente deletar este agente?")) return;

    fetch(`http://localhost:5000/agentes/${id}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Erro ao deletar agente");
        setAgentes((a) => a.filter((agente) => agente.Id !== id));
        if (editId === id) {
          setEditId(null);
          setNome("");
        }
      })
      .catch((err) => alert(err.message));
  }

  function handleCancelar() {
    setEditId(null);
    setNome("");
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Gerenciar Agentes</h2>

      <form onSubmit={handleSalvar} style={styles.form}>
        <input
          type="text"
          placeholder="Nome do agente"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          style={styles.input}
        />
        <button type="submit" style={{ ...styles.button, ...styles.saveButton }}>
          {editId === null ? "Adicionar" : "Salvar"}
        </button>
        {editId !== null && (
          <button
            type="button"
            onClick={handleCancelar}
            style={{ ...styles.button, ...styles.cancelButton }}
          >
            Cancelar
          </button>
        )}
      </form>

      {agentes.length === 0 ? (
        <p style={styles.emptyText}>Nenhum agente cadastrado.</p>
      ) : (
        <ul style={styles.list}>
          {agentes.map((agente) => (
            <li key={agente.Id} style={styles.listItem}>
              <span style={styles.agenteNome}>{agente.Nome}</span>
              <div>
                <button
                  onClick={() => handleEditar(agente)}
                  style={{ ...styles.button, ...styles.editButton }}
                >
                  Editar
                </button>
                <button
                  onClick={() => handleDeletar(agente.Id)}
                  style={{ ...styles.button, ...styles.deleteButton }}
                >
                  Deletar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "600px",
    margin: "0 auto",
    backgroundColor: "white",
    padding: "30px",
    borderRadius: "10px",
    boxShadow: "0 6px 15px rgba(0,0,0,0.1)",
  },
  title: {
    color: "#5a2d82",
    marginBottom: "25px",
    fontSize: "28px",
    fontWeight: "700",
    textAlign: "center",
  },
  form: {
    display: "flex",
    gap: "12px",
    marginBottom: "30px",
    justifyContent: "center",
  },
  input: {
    flexGrow: 1,
    padding: "12px 16px",
    borderRadius: "8px",
    border: "1.5px solid #ccc",
    fontSize: "16px",
    transition: "border-color 0.3s",
  },
  button: {
    cursor: "pointer",
    fontWeight: "600",
    borderRadius: "8px",
    border: "none",
    fontSize: "16px",
    padding: "12px 20px",
    transition: "background-color 0.3s",
  },
  saveButton: {
    backgroundColor: "#5a2d82",
    color: "white",
  },
  cancelButton: {
    backgroundColor: "#bbb",
    color: "#333",
  },
  list: {
    listStyle: "none",
    padding: 0,
    margin: 0,
  },
  listItem: {
    padding: "16px 20px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    marginBottom: "15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
  },
  agenteNome: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#333",
  },
  editButton: {
    backgroundColor: "#f0ad4e",
    color: "white",
    marginRight: "10px",
  },
  deleteButton: {
    backgroundColor: "#d9534f",
    color: "white",
  },
  emptyText: {
    textAlign: "center",
    color: "#999",
    fontStyle: "italic",
  },
};

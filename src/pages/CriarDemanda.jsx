import React, { useState, useEffect } from "react";

export default function CriarDemanda() {
  const [agentes, setAgentes] = useState([]);
  const [demandas, setDemandas] = useState([]);
  const [form, setForm] = useState({
    titulo: "",
    prazo: "",
    agenteId: "",
    prioridade: "Média",
    status: "Aberta",
  });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/agentes")
      .then((res) => res.json())
      .then(setAgentes)
      .catch((err) => console.error("Erro ao carregar agentes:", err));
  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/demandas")
      .then((res) => res.json())
      .then(setDemandas)
      .catch((err) => console.error("Erro ao carregar demandas:", err));
  }, []);

  function formatarDataHora(date) {
    if (!(date instanceof Date)) return "";
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function handleSalvar(e) {
    e.preventDefault();

    if (form.titulo.trim() === "") return alert("Informe o título da demanda.");
    if (!form.prazo) return alert("Informe o prazo para conclusão.");
    if (!form.agenteId) return alert("Selecione um agente.");

    const method = editId === null ? "POST" : "PUT";
    const url =
      editId === null
        ? "http://localhost:5000/demandas"
        : `http://localhost:5000/demandas/${editId}`;

    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titulo: form.titulo,
        prazo: form.prazo,
        agenteId: Number(form.agenteId),
        prioridade: form.prioridade,
        status: form.status,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Erro ao salvar demanda");
        return res.json();
      })
      .then((demandaSalva) => {
        if (editId === null) {
          setDemandas((d) => [demandaSalva, ...d]);
        } else {
          setDemandas((d) =>
            d.map((item) => (item.Id === editId ? demandaSalva : item))
          );
          setEditId(null);
        }
        setForm({
          titulo: "",
          prazo: "",
          agenteId: "",
          prioridade: "Média",
          status: "Aberta",
        });
      })
      .catch((err) => alert(err.message));
  }

  function handleEditar(demanda) {
    setForm({
      titulo: demanda.Titulo,
      prazo: demanda.Prazo,
      agenteId: demanda.AgenteId.toString(),
      prioridade: demanda.Prioridade,
      status: demanda.Status,
    });
    setEditId(demanda.Id);
  }

  function handleDeletar(id) {
    if (!window.confirm("Deseja realmente deletar esta demanda?")) return;

    fetch(`http://localhost:5000/demandas/${id}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Erro ao deletar demanda");
        setDemandas((d) => d.filter((demanda) => demanda.Id !== id));
        if (editId === id) {
          setEditId(null);
          setForm({
            titulo: "",
            prazo: "",
            agenteId: "",
            prioridade: "Média",
            status: "Aberta",
          });
        }
      })
      .catch((err) => alert(err.message));
  }

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Gerenciar Demandas</h2>

      <form onSubmit={handleSalvar} style={styles.form}>
        <div style={styles.formGroup}>
          <label style={styles.label} htmlFor="titulo">
            Título da demanda
          </label>
          <input
            id="titulo"
            type="text"
            name="titulo"
            placeholder="Título da demanda"
            value={form.titulo}
            onChange={handleChange}
            style={styles.input}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label} htmlFor="prazo">
            Prazo para conclusão
          </label>
          <input
            id="prazo"
            type="date"
            name="prazo"
            value={form.prazo}
            onChange={handleChange}
            style={styles.input}
            min={new Date().toISOString().split("T")[0]}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label} htmlFor="agenteId">
            Agente vinculado
          </label>
          <select
            id="agenteId"
            name="agenteId"
            value={form.agenteId}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="">Selecione um agente</option>
            {agentes.map((a) => (
              <option key={a.Id} value={a.Id}>
                {a.Nome}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label} htmlFor="prioridade">
            Prioridade
          </label>
          <select
            id="prioridade"
            name="prioridade"
            value={form.prioridade}
            onChange={handleChange}
            style={styles.input}
          >
            {["Baixa", "Média", "Alta"].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label} htmlFor="status">
            Status
          </label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
            style={styles.input}
          >
            {[
              "Aberta",
              "Em andamento",
              "Pendente",
              "Concluída",
              "Cancelada",
            ].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.buttonGroup}>
          <button
            type="submit"
            style={{ ...styles.button, ...styles.saveButton }}
          >
            {editId === null ? "Adicionar" : "Salvar"}
          </button>

          {editId !== null && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm({
                  titulo: "",
                  prazo: "",
                  agenteId: "",
                  prioridade: "Média",
                  status: "Aberta",
                });
              }}
              style={{ ...styles.button, ...styles.cancelButton }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {demandas.length === 0 ? (
        <p style={styles.emptyText}>Nenhuma demanda cadastrada.</p>
      ) : (
        <ul style={styles.list}>
          {demandas.map((demanda) => {
            const agente = agentes.find((a) => a.Id === demanda.AgenteId);
            return (
              <li key={demanda.Id} style={styles.listItem}>
                <div style={styles.demandaHeader}>
                  <h3 style={styles.demandaTitulo}>{demanda.Titulo}</h3>
                  <span
                    style={{
                      ...styles.statusBadge,
                      ...styles[
                        `status${demanda.Status.replace(/\s/g, "")}`
                      ],
                    }}
                  >
                    {demanda.Status}
                  </span>
                </div>
                <div style={styles.demandaInfo}>
                  <p>
                    <strong>Criada em:</strong>{" "}
                    {formatarDataHora(new Date(demanda.DataCriacao))}
                  </p>
                  <p>
                    <strong>Prazo:</strong> {demanda.Prazo}
                  </p>
                  <p>
                    <strong>Agente:</strong> {agente ? agente.Nome : "—"}
                  </p>
                  <p>
                    <strong>Prioridade:</strong>{" "}
                    <span
                      style={{
                        ...styles.priorityBadge,
                        ...styles[`priority${demanda.Prioridade}`],
                      }}
                    >
                      {demanda.Prioridade}
                    </span>
                  </p>
                </div>
                <div style={styles.actions}>
                  <button
                    onClick={() => handleEditar(demanda)}
                    style={{ ...styles.button, ...styles.editButton }}
                    title="Editar"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDeletar(demanda.Id)}
                    style={{ ...styles.button, ...styles.deleteButton }}
                    title="Deletar"
                  >
                    Deletar
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// Seu objeto styles permanece igual (do seu código anterior)



const styles = {
  container: {
    maxWidth: "900px",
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
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "30px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    marginBottom: "6px",
    fontWeight: "600",
    color: "#555",
    fontSize: "14px",
  },
  input: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1.5px solid #ccc",
    fontSize: "15px",
    outline: "none",
    transition: "border-color 0.3s",
  },
  buttonGroup: {
    gridColumn: "span 2",
    display: "flex",
    gap: "15px",
    justifyContent: "center",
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
    flex: 1,
  },
  cancelButton: {
    backgroundColor: "#bbb",
    color: "#333",
    flex: 1,
  },
  list: {
    listStyle: "none",
    padding: 0,
    margin: 0,
  },
  listItem: {
    padding: "20px 25px",
    borderRadius: "12px",
    border: "1px solid #ddd",
    marginBottom: "20px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    backgroundColor: "#fafafa",
    display: "grid",
    gridTemplateColumns: "1fr auto",
    gap: "20px",
  },
  demandaHeader: {
    gridColumn: "1 / -1",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  demandaTitulo: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#333",
  },
  demandaInfo: {
    color: "#444",
    lineHeight: "1.4",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px 40px",
  },
  statusBadge: {
    padding: "6px 14px",
    borderRadius: "14px",
    fontWeight: "700",
    fontSize: "14px",
    color: "white",
    display: "inline-block",
  },
  statusAberta: {
    backgroundColor: "#3498db",
  },
  statusEmandamento: {
    backgroundColor: "#f39c12",
  },
  statusPendente: {
    backgroundColor: "#e67e22",
  },
  statusConcluída: {
    backgroundColor: "#2ecc71",
  },
  statusCancelada: {
    backgroundColor: "#e74c3c",
  },
  priorityBadge: {
    padding: "4px 12px",
    borderRadius: "12px",
    fontWeight: "700",
    fontSize: "13px",
    color: "white",
    display: "inline-block",
  },
  priorityBaixa: {
    backgroundColor: "#2ecc71",
  },
  priorityMédia: {
    backgroundColor: "#f39c12",
  },
  priorityAlta: {
    backgroundColor: "#e74c3c",
  },
  actions: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    justifyContent: "start",
  },
  editButton: {
    backgroundColor: "#f0ad4e",
    color: "white",
    padding: "10px 18px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#d9534f",
    color: "white",
    padding: "10px 18px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontWeight: "600",
  },
  emptyText: {
    textAlign: "center",
    color: "#999",
    fontStyle: "italic",
  },
};

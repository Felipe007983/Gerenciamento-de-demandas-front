import React, { useState, useEffect } from "react";
import "./Home.css";

export default function Home() {
  const [demandas, setDemandas] = useState([]);
  const [agentes, setAgentes] = useState([]);
  const [agenteSelecionado, setAgenteSelecionado] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/agentes")
      .then((res) => res.json())
      .then(setAgentes)
      .catch(console.error);

    fetch("http://localhost:5000/demandas")
      .then((res) => res.json())
      .then(setDemandas)
      .catch(console.error);
  }, []);

  // Mapa para buscar nome do agente pelo Id
  const agentesMap = agentes.reduce((acc, agente) => {
    acc[agente.Id] = agente.Nome;
    return acc;
  }, {});

  // Agrupa demandas por status
  const statusList = [
    "Aberta",
    "Em andamento",
    "Pendente",
    "Concluída",
    "Cancelada",
  ];

  const demandasPorStatus = statusList.reduce((acc, status) => {
    acc[status] = demandas.filter((d) => d.Status === status);
    return acc;
  }, {});

  // Estatísticas por agente
  const agentesFiltrados = agenteSelecionado
    ? agentes.filter((a) => a.Id === Number(agenteSelecionado))
    : agentes;

  // Função para calcular estatísticas de um agente
  function calculaStats(agenteId) {
    const demandasDoAgente = demandas.filter((d) => d.AgenteId === agenteId);

    const total = demandasDoAgente.length;
    const entregues = demandasDoAgente.filter((d) => d.Status === "Concluída").length;
    const andamento = demandasDoAgente.filter((d) => d.Status === "Em andamento").length;
    const demais = total - entregues - andamento;

    // Eficiência: % entregues dentro do prazo (DataCriacao <= Prazo)
    const entreguesNoPrazo = demandasDoAgente.filter(
      (d) =>
        d.Status === "Concluída" &&
        new Date(d.DataCriacao) <= new Date(d.Prazo)
    ).length;

    const eficiencia = total > 0 ? Math.round((entreguesNoPrazo / total) * 100) : 0;

    return { total, entregues, andamento, demais, eficiencia };
  }

  // === NOVA SEÇÃO: Visão por Prioridade e prazo ===
  const prioridades = ["Alta", "Média", "Baixa"];
  const demandasPorPrioridade = prioridades.reduce((acc, prioridade) => {
    acc[prioridade] = demandas.filter((d) => d.Prioridade === prioridade);
    return acc;
  }, {});

  // Função para verificar se demanda está no prazo
  function estaNoPrazo(prazo) {
    return new Date(prazo) >= new Date();
  }

  return (
    <div className="container">
      <h1>Dashboard de Demandas</h1>

      {/* Demandas por Status */}
      <div className="status-grid">
        {statusList.map((status) => (
          <div key={status} className="status-column">
            <h2>{status} ({demandasPorStatus[status]?.length || 0})</h2>
            <ul>
              {(demandasPorStatus[status] || []).map((d) => (
                <li key={d.Id}>
                  <div className="demanda-titulo">{d.Titulo}</div>
                  <div className="demanda-agente">Agente: <strong>{agentesMap[d.AgenteId] || "—"}</strong></div>
                  <div className="demanda-datas">
                    Prazo: {new Date(d.Prazo).toLocaleDateString("pt-BR")} | 
                    Criada: {new Date(d.DataCriacao).toLocaleDateString("pt-BR")}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Filtro por agente */}
      <div className="filtro-agente">
        <label>Filtrar por agente:</label>
        <select
          value={agenteSelecionado}
          onChange={(e) => setAgenteSelecionado(e.target.value)}
        >
          <option value="">Todos</option>
          {agentes.map((a) => (
            <option key={a.Id} value={a.Id}>
              {a.Nome}
            </option>
          ))}
        </select>
      </div>

      {/* Estatísticas por agente */}
      <div className="stats-agentes">
        {agentesFiltrados.map((agente) => {
          const stats = calculaStats(agente.Id);
          return (
            <div key={agente.Id} className="agente-card">
              <h3>{agente.Nome}</h3>
              <div className="stats-row">
                <div>
                  <span className="stat-label">Total:</span> <span className="stat-number">{stats.total}</span>
                </div>
                <div>
                  <span className="stat-label entregues">Entregues:</span> <span className="stat-number">{stats.entregues}</span>
                </div>
                <div>
                  <span className="stat-label andamento">Em andamento:</span> <span className="stat-number">{stats.andamento}</span>
                </div>
                <div>
                  <span className="stat-label demais">Outros:</span> <span className="stat-number">{stats.demais}</span>
                </div>
              </div>

              <div className="eficiencia">
                <div className="eficiencia-label">Eficiência (entregues no prazo):</div>
                <div className="eficiencia-bar">
                  <div
                    className="eficiencia-fill"
                    style={{ width: `${stats.eficiencia}%` }}
                    title={`${stats.eficiencia}%`}
                  />
                </div>
                <div className="eficiencia-percent">{stats.eficiencia}%</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dashboard Prioridades */}
      <section className="prioridades-section">
        <h2>Visão por Prioridade</h2>
        <div className="prioridades-grid">
          {prioridades.map((prioridade) => (
            <div key={prioridade} className="prioridade-coluna">
              <h3>{prioridade} ({demandasPorPrioridade[prioridade]?.length || 0})</h3>
              <ul className="lista-demandas">
                {(demandasPorPrioridade[prioridade] || []).map((d) => {
                  const noPrazo = estaNoPrazo(d.Prazo);
                  return (
                    <li
                      key={d.Id}
                      className={`demanda-item ${noPrazo ? "no-prazo" : "atrasada"}`}
                    >
                      <div className="demanda-titulo">{d.Titulo}</div>
                      <div className="demanda-info">
                        <span><strong>Agente:</strong> {agentesMap[d.AgenteId] || "—"}</span>
                        <span><strong>Status:</strong> {d.Status}</span>
                        <span>
                          <strong>{noPrazo ? "No prazo" : "Atrasada"}</strong> até {new Date(d.Prazo).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

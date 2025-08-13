import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import CriarAgente from "./pages/CriarAgente";
import CriarDemanda from "./pages/CriarDemanda";
import "./index.css";

export default function App() {
  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/criar-agente" element={<CriarAgente />} />
            <Route path="/criar-demanda" element={<CriarDemanda />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

import React from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Outline from "./pages/Outline";
import Writing from "./pages/Writing";
import ExportPage from "./pages/Export";

function Nav() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    "px-3 py-2 rounded-md border " + (isActive ? "bg-indigo-600 border-indigo-500" : "bg-zinc-900 border-zinc-800 hover:bg-zinc-800");
  return (
    <div className="flex gap-2">
      <NavLink to="/" className={linkClass} end>Dashboard</NavLink>
      <NavLink to="/outline" className={linkClass}>Outline</NavLink>
      <NavLink to="/writing" className={linkClass}>Writing</NavLink>
      <NavLink to="/export" className={linkClass}>Export</NavLink>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-zinc-800 bg-zinc-950/60 sticky top-0 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <div className="font-bold">Temple Scriptorium</div>
            <div className="small">Book Forging Factory (MVP)</div>
          </div>
          <Nav />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/outline" element={<Outline />} />
          <Route path="/writing" element={<Writing />} />
          <Route path="/export" element={<ExportPage />} />
        </Routes>
      </main>
    </div>
  );
}

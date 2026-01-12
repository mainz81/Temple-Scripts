import { NavLink, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Outline from "./pages/Outline";
import Writing from "./pages/Writing";

const linkStyle = ({ isActive }: { isActive: boolean }) => ({
  padding: "8px 12px",
  borderRadius: 10,
  textDecoration: "none",
  color: "black",
  background: isActive ? "#eaeaea" : "transparent",
});

export default function App() {
  return (
    <div style={{ padding: 24, fontSize: 18 }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
        <NavLink to="/" style={linkStyle} end>
          Dashboard
        </NavLink>
        <NavLink to="/outline" style={linkStyle}>
          Outline
        </NavLink>
        <NavLink to="/writing" style={linkStyle}>
          Writing
        </NavLink>
      </div>

      <Routes>
      <Route path="/" element={<Dashboard />} />
<Route path="/outline" element={<Outline />} />
<Route path="/writing" element={<Writing />} />
      </Routes>
    </div>
  );
}

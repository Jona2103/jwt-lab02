import { useState } from "react";
import { useNavigate } from "react-router-dom";

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f4f6",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "sans-serif",
  },
  card: {
    background: "#fff",
    borderRadius: 10,
    boxShadow: "0 4px 16px rgba(0,0,0,0.10)",
    padding: "40px 36px",
    width: 340,
  },
  title: { margin: "0 0 4px", color: "#1a1a2e", fontSize: 24 },
  subtitle: { margin: "0 0 24px", color: "#6b7280", fontSize: 14 },
  label: { display: "block", fontSize: 13, color: "#374151", marginBottom: 4, fontWeight: 600 },
  input: {
    width: "100%",
    padding: "9px 12px",
    borderRadius: 6,
    border: "1px solid #d1d5db",
    marginBottom: 16,
    fontSize: 14,
    boxSizing: "border-box",
    outline: "none",
  },
  btn: {
    width: "100%",
    padding: "10px",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    marginTop: 4,
  },
  error: {
    marginTop: 12,
    color: "#dc2626",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: 6,
    padding: "8px 12px",
    fontSize: 13,
  },
};

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      setError("");
      const res = await fetch("http://localhost:4000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      console.log("STATUS:", res.status);
      const text = await res.text();
      console.log("RESPUESTA LOGIN:", text);

      if (!res.ok) {
        const errorData = JSON.parse(text);
        throw new Error(errorData.message || "Error en login");
      }

      const data = JSON.parse(text);
      console.log("DATA:", data);
      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    } catch (error) {
      setError(error.message || "No se pudo iniciar sesión");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Iniciar sesión</h2>
        <p style={styles.subtitle}>Usa: <strong>admin</strong> / <strong>1234</strong></p>

        <label style={styles.label}>Usuario</label>
        <input
          style={styles.input}
          placeholder="admin"
          onChange={(e) => setUsername(e.target.value)}
        />

        <label style={styles.label}>Contraseña</label>
        <input
          style={styles.input}
          type="password"
          placeholder="••••••••"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button style={styles.btn} onClick={handleLogin}>Entrar</button>

        {error && <div style={styles.error}>{error}</div>}
      </div>
    </div>
  );
}

export default Login;
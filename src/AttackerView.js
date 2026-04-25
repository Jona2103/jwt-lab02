import { useState, useEffect } from "react";

const styles = {
    page: {
        background: "#0d0d0d",
        minHeight: "100vh",
        color: "#00ff41",
        fontFamily: "'Courier New', monospace",
        padding: "24px",
    },
    header: {
        borderBottom: "1px solid #00ff41",
        paddingBottom: 12,
        marginBottom: 24,
    },
    title: {
        margin: 0,
        fontSize: 22,
        letterSpacing: 2,
    },
    subtitle: {
        color: "#888",
        fontSize: 13,
        margin: "4px 0 0",
    },
    badge: {
        display: "inline-block",
        background: "#00ff41",
        color: "#0d0d0d",
        fontWeight: "bold",
        borderRadius: 4,
        padding: "2px 10px",
        fontSize: 13,
        marginLeft: 12,
    },
    empty: {
        color: "#555",
        marginTop: 60,
        textAlign: "center",
        fontSize: 16,
    },
    card: {
        background: "#111",
        border: "1px solid #1a1a1a",
        borderLeft: "4px solid #00ff41",
        borderRadius: 6,
        padding: "16px 20px",
        marginBottom: 16,
    },
    cardHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    cardId: {
        color: "#00ff41",
        fontWeight: "bold",
        fontSize: 15,
    },
    cardTime: {
        color: "#555",
        fontSize: 12,
    },
    row: {
        marginBottom: 8,
        fontSize: 13,
        lineHeight: 1.6,
    },
    label: {
        color: "#888",
        marginRight: 8,
    },
    token: {
        color: "#ff6b35",
        wordBreak: "break-all",
        background: "#1a0a00",
        padding: "6px 10px",
        borderRadius: 4,
        display: "block",
        marginTop: 4,
        fontSize: 11,
    },
    decoded: {
        color: "#00cfff",
        background: "#001a22",
        padding: "8px 10px",
        borderRadius: 4,
        display: "block",
        marginTop: 4,
        fontSize: 11,
        whiteSpace: "pre-wrap",
    },
    indicator: {
        display: "inline-block",
        width: 8,
        height: 8,
        borderRadius: "50%",
        background: "#00ff41",
        marginRight: 8,
        animation: "blink 1s step-start infinite",
    },
};

export default function AttackerView() {
    const [tokens, setTokens] = useState([]);
    const [lastUpdate, setLastUpdate] = useState(null);

    useEffect(() => {
        const poll = () => {
            fetch("http://localhost:4000/stolen-tokens")
                .then(r => r.json())
                .then(data => {
                    setTokens(data.reverse()); // más recientes primero
                    setLastUpdate(new Date().toLocaleTimeString());
                })
                .catch(() => {});
        };

        poll();
        const interval = setInterval(poll, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div style={styles.page}>
            <style>{`
                @keyframes blink {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0; }
                }
            `}</style>

            <div style={styles.header}>
                <h1 style={styles.title}>
                    ATTACKER C2 — Token Harvester
                    <span style={styles.badge}>{tokens.length} capturados</span>
                </h1>
                <p style={styles.subtitle}>
                    <span style={styles.indicator} />
                    Escuchando en http://localhost:4000/steal
                    {lastUpdate && `  |  Última actualización: ${lastUpdate}`}
                </p>
            </div>

            {tokens.length === 0 ? (
                <p style={styles.empty}>
                    Esperando tokens robados...<br />
                    <span style={{ fontSize: 12, color: "#333" }}>
                        Inyecta el payload XSS en la víctima para ver resultados aquí.
                    </span>
                </p>
            ) : (
                tokens.map(entry => (
                    <div key={entry.id} style={styles.card}>
                        <div style={styles.cardHeader}>
                            <span style={styles.cardId}>TOKEN #{entry.id}</span>
                            <span style={styles.cardTime}>
                                {new Date(entry.timestamp).toLocaleString()}
                            </span>
                        </div>

                        <div style={styles.row}>
                            <span style={styles.label}>IP víctima:</span>
                            <strong>{entry.ip}</strong>
                        </div>

                        {entry.decoded && (
                            <div style={styles.row}>
                                <span style={styles.label}>Usuario:</span>
                                <strong style={{ color: "#ff6b35" }}>
                                    {entry.decoded.username || entry.decoded.sub || "—"}
                                </strong>
                                {entry.decoded.exp && (
                                    <span style={{ color: "#555", marginLeft: 12, fontSize: 12 }}>
                                        expira {new Date(entry.decoded.exp * 1000).toLocaleString()}
                                    </span>
                                )}
                            </div>
                        )}

                        <div style={styles.row}>
                            <span style={styles.label}>JWT robado:</span>
                            <code style={styles.token}>{entry.token}</code>
                        </div>

                        {entry.decoded && (
                            <div style={styles.row}>
                                <span style={styles.label}>Payload decodificado:</span>
                                <code style={styles.decoded}>
                                    {JSON.stringify(entry.decoded, null, 2)}
                                </code>
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    );
}

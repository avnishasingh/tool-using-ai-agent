"use client";
import { useState } from "react";

const STEPS = {
  user: { title: "You ask", icon: "💬", color: "#60a5fa" },
  tool_call: { title: "AI requests a tool", icon: "🛠️", color: "#fbbf24" },
  tool_result: { title: "Our code runs the tool", icon: "⚙️", color: "#34d399" },
  final: { title: "AI final answer", icon: "✨", color: "#c084fc" },
};

const SAMPLES = [
  "What is the price of the MacBook Air?",
  "How much is an iPhone 15?",
  "How much does a Pixel 9 cost?",
];

export default function Home() {
  const [q, setQ] = useState(SAMPLES[0]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  async function ask(question = q) {
    setLoading(true);
    setData(null);
    try {
      const r = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      setData(await r.json());
    } catch (e) {
      setData({ error: "Network error" });
    }
    setLoading(false);
  }

  return (
    <div className="page">
      <style>{css}</style>
      <main className="wrap">
        <span className="badge">Agentic AI · Quest 1</span>
        <h1>Tool-Using AI</h1>
        <p className="sub">
          Watch an AI decide to call a function, get the result from our code,
          and answer using real data instead of guessing.
        </p>

        <div className="chips">
          {SAMPLES.map((s) => (
            <button
              key={s}
              className="chip"
              onClick={() => {
                setQ(s);
                ask(s);
              }}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="inputRow">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ask()}
            placeholder="Ask about a product price..."
          />
          <button className="ask" onClick={() => ask()} disabled={loading}>
            {loading ? "Thinking..." : "Ask"}
          </button>
        </div>

        {loading && (
          <div className="loading">
            <span className="spinner" /> AI is deciding which tool to use...
          </div>
        )}

        {data?.trace && (
          <div className="timeline">
            {data.trace.map((t, i) => {
              const s = STEPS[t.step];
              const isFinal = t.step === "final";
              return (
                <div
                  key={i}
                  className={`item ${isFinal ? "final" : ""}`}
                  style={{ "--c": s.color, "--d": `${i * 0.12}s` }}
                >
                  <span className="dot">{s.icon}</span>
                  <div className="card">
                    <div className="label">
                      Step {i + 1} · {s.title}
                    </div>
                    <div className={isFinal ? "answer" : "code"}>
                      {t.text.replaceAll("**", "")}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {data?.error && <div className="error">Error: {data.error}</div>}
      </main>
    </div>
  );
}

const css = `
.page{min-height:100vh;background:radial-gradient(1000px 500px at 50% -100px,#2a1f4d 0%,#0b0b12 60%);color:#e8e8f0;font-family:system-ui,-apple-system,sans-serif;padding:48px 20px}
.wrap{max-width:720px;margin:0 auto}
.badge{display:inline-block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#c084fc;background:rgba(192,132,252,.12);border:1px solid rgba(192,132,252,.3);padding:5px 12px;border-radius:999px}
h1{font-size:40px;margin:14px 0 8px;background:linear-gradient(90deg,#fff,#c084fc);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{color:#a0a0b8;line-height:1.6;margin:0 0 24px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.chip{background:rgba(255,255,255,.05);color:#d0d0e0;border:1px solid rgba(255,255,255,.12);padding:8px 14px;border-radius:999px;font-size:13px;cursor:pointer;transition:.2s}
.chip:hover{background:rgba(192,132,252,.18);border-color:#c084fc}
.inputRow{display:flex;gap:10px}
.inputRow input{flex:1;padding:14px 16px;font-size:16px;color:#fff;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:12px;outline:none}
.inputRow input:focus{border-color:#c084fc}
.ask{padding:0 26px;font-size:16px;font-weight:600;color:#fff;background:linear-gradient(135deg,#8b5cf6,#c084fc);border:none;border-radius:12px;cursor:pointer}
.ask:disabled{opacity:.6;cursor:wait}
.loading{margin-top:24px;color:#a0a0b8;display:flex;align-items:center;gap:10px}
.spinner{width:16px;height:16px;border:2px solid rgba(255,255,255,.2);border-top-color:#c084fc;border-radius:50%;animation:spin .8s linear infinite}
.timeline{position:relative;margin-top:32px;padding-left:34px}
.timeline::before{content:"";position:absolute;left:14px;top:8px;bottom:8px;width:2px;background:linear-gradient(#60a5fa,#fbbf24,#34d399,#c084fc);opacity:.4}
.item{position:relative;margin-bottom:16px;animation:fade .45s ease both;animation-delay:var(--d)}
.dot{position:absolute;left:-34px;top:12px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:15px;background:#12121c;border:2px solid var(--c);border-radius:50%}
.card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-left:3px solid var(--c);border-radius:12px;padding:14px 18px}
.label{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--c);margin-bottom:8px;font-weight:600}
.code{font-family:ui-monospace,Menlo,monospace;font-size:14px;color:#d8d8e8;white-space:pre-wrap;word-break:break-word}
.final .card{background:rgba(192,132,252,.1);border-color:rgba(192,132,252,.4)}
.answer{font-size:22px;font-weight:600;color:#fff;line-height:1.4}
.error{margin-top:24px;padding:14px 18px;border-radius:12px;background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.4);color:#fca5a5;word-break:break-word}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes fade{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
`;
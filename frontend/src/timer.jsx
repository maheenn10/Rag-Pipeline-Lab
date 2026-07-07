import { useState, useEffect, useRef } from "react"

export default function Timer() {
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running])

  const format = (s) => {
    const h = Math.floor(s / 3600).toString().padStart(2, "0")
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, "0")
    const sec = (s % 60).toString().padStart(2, "0")
    return `${h}:${m}:${sec}`
  }

  const reset = () => { setRunning(false); setSeconds(0) }

  const btn = (label, onClick, active) => (
    <button onClick={onClick} style={{
      background: active ? "#FA855A" : "none",
      color: active ? "#F6FFEA" : "#C93638",
      border: active ? "none" : "1px solid #FA855A",
      borderRadius: "16px",
      padding: "5px 12px",
      fontSize: "11px",
      fontWeight: "600",
      cursor: "pointer"
    }}>{label}</button>
  )

  return (
    <div style={{
      background: "#FFDE96",
      borderRadius: "14px",
      padding: "12px",
      textAlign: "center"
    }}>
      <div style={{
        fontSize: "10px", color: "#C93638",
        fontWeight: "700", marginBottom: "4px",
        display: "flex", alignItems: "center",
        justifyContent: "center", gap: "5px"
      }}>
        <span style={{
          width: "6px", height: "6px",
          borderRadius: "50%",
          background: running ? "#C93638" : "#FA855A",
          display: "inline-block"
        }}></span>
        {running ? "studying" : "paused"}
      </div>
      <div style={{
        fontSize: "22px", fontWeight: "800",
        color: "#C93638", fontFamily: "monospace",
        letterSpacing: "3px", marginBottom: "10px"
      }}>
        {format(seconds)}
      </div>
      <div style={{ display: "flex", gap: "6px", justifyContent: "center" }}>
        {btn("▶ Start", () => setRunning(true), running)}
        {btn("⏸ Stop", () => setRunning(false), !running && seconds > 0)}
        {btn("↺", reset, false)}
      </div>
    </div>
  )
}
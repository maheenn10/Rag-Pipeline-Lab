import { useState } from "react"
import axios from "axios"
import Timer from "./timer"

const API = "http://127.0.0.1:8001"

export default function App() {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState(null)
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hey Maheen! Upload a PDF and ask me anything from your lecture notes." }
  ])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [notes, setNotes] = useState([
    "Network layer = decides route for packets",
    "TCP = reliable, UDP = fast"
  ])
  const [newNote, setNewNote] = useState("")
  const [addingNote, setAddingNote] = useState(false)

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setError("")
    const formData = new FormData()
    formData.append("file", file)
    try {
      const res = await axios.post(`${API}/upload`, formData)
      setUploadResult(res.data)
    } catch {
      setError("Upload failed. Make sure backend is running!")
    }
    setUploading(false)
  }

  const handleAsk = async (q) => {
    const query = q || question
    if (!query.trim()) return
    setMessages(prev => [...prev, { role: "user", text: query }])
    setQuestion("")
    setLoading(true)
    setError("")
    try {
      const res = await axios.post(`${API}/ask`, { question: query })
      setMessages(prev => [...prev, {
        role: "bot",
        text: res.data.answer,
        sources: res.data.sources
      }])
    } catch (e) {
      setError(e.response?.data?.detail || "Something went wrong!")
    }
    setLoading(false)
  }

  const addNote = () => {
    if (newNote.trim()) {
      setNotes(prev => [...prev, newNote.trim()])
      setNewNote("")
    }
    setAddingNote(false)
  }

  const quickQuestions = [
    "What is IPv4?", "What is routing?",
    "Explain datagrams", "What is IPv6?"
  ]

  return (
    <div style={{
      display: "flex",
      height: "100vh",
      background: "#C93638",
      padding: "16px",
      gap: "16px"
    }}>

      {/* Sidebar */}
      <div style={{
        width: "220px",
        background: "#F6FFEA",
        borderRadius: "20px",
        padding: "18px 14px",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        flexShrink: 0
      }}>

        {/* Avatar */}
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: "52px", height: "52px",
            borderRadius: "50%",
            background: "#FA855A",
            color: "#F6FFEA",
            fontSize: "20px", fontWeight: "800",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 8px"
          }}>M</div>
          <div style={{ fontWeight: "700", fontSize: "14px", color: "#C93638" }}>Maheen</div>
          <div style={{ fontSize: "11px", color: "#FA855A" }}>Study session</div>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid #FFDE96" }} />

        {/* Sticky notes */}
        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ fontSize: "10px", fontWeight: "700", color: "#C93638", letterSpacing: "0.8px", textTransform: "uppercase" }}>
            Sticky notes
          </div>

          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>
            {notes.map((note, i) => (
              <div key={i} style={{
                background: "#FFDE96",
                borderRadius: "10px",
                padding: "10px 12px",
                fontSize: "11px",
                color: "#1a1a1a",
                lineHeight: "1.5",
                position: "relative"
              }}>
                {note}
                <button
                  onClick={() => setNotes(prev => prev.filter((_, j) => j !== i))}
                  style={{
                    position: "absolute", top: "4px", right: "6px",
                    background: "none", border: "none",
                    color: "#C93638", cursor: "pointer", fontSize: "12px", fontWeight: "700"
                  }}
                >×</button>
              </div>
            ))}

            {addingNote ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <textarea
                  autoFocus
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  placeholder="Type your note..."
                  style={{
                    background: "#FFDE96", border: "none",
                    borderRadius: "10px", padding: "8px 10px",
                    fontSize: "11px", color: "#1a1a1a",
                    resize: "none", height: "60px", outline: "none",
                    fontFamily: "inherit"
                  }}
                />
                <div style={{ display: "flex", gap: "6px" }}>
                  <button onClick={addNote} style={{
                    flex: 1, background: "#FA855A", color: "#F6FFEA",
                    border: "none", borderRadius: "8px", padding: "5px",
                    fontSize: "11px", cursor: "pointer", fontWeight: "600"
                  }}>Save</button>
                  <button onClick={() => setAddingNote(false)} style={{
                    flex: 1, background: "none", border: "1px solid #FA855A",
                    borderRadius: "8px", padding: "5px",
                    fontSize: "11px", cursor: "pointer", color: "#C93638"
                  }}>Cancel</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setAddingNote(true)} style={{
                border: "1.5px dashed #FA855A",
                borderRadius: "10px", padding: "8px",
                background: "none", color: "#FA855A",
                fontSize: "11px", cursor: "pointer",
                display: "flex", alignItems: "center",
                justifyContent: "center", gap: "4px"
              }}>
                + Add note
              </button>
            )}
          </div>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid #FFDE96" }} />

        {/* Timer */}
        <Timer />
      </div>

      {/* Main */}
      <div style={{
        flex: 1,
        background: "#F6FFEA",
        borderRadius: "20px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}>

        {/* Topbar */}
        <div style={{
          background: "#C93638",
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderRadius: "20px 20px 0 0"
        }}>
          <div style={{ color: "#F6FFEA", fontSize: "16px", fontWeight: "800", display: "flex", alignItems: "center", gap: "8px" }}>
            Maheen's AI Tutor
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            {["Groq · Llama 3.3", "RAG"].map(t => (
              <span key={t} style={{
                background: "#FA855A", color: "#F6FFEA",
                fontSize: "10px", fontWeight: "600",
                padding: "3px 10px", borderRadius: "20px"
              }}>{t}</span>
            ))}
          </div>
        </div>

        {/* Upload bar */}
        <div style={{
          background: "#FFDE96",
          padding: "10px 18px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          flexWrap: "wrap"
        }}>
          <label style={{
            border: "1.5px dashed #FA855A",
            borderRadius: "20px",
            padding: "6px 14px",
            color: "#C93638",
            fontSize: "12px",
            cursor: "pointer",
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontWeight: "500"
          }}>
            {file ? `📄 ${file.name}` : "📁 Click to choose PDF"}
            <input type="file" accept=".pdf" style={{ display: "none" }}
              onChange={e => setFile(e.target.files[0])} />
          </label>

          <button onClick={handleUpload} disabled={!file || uploading} style={{
            background: uploading ? "#FA855A" : "#C93638",
            color: "#F6FFEA",
            border: "none",
            borderRadius: "20px",
            padding: "7px 16px",
            fontWeight: "700",
            fontSize: "12px",
            cursor: uploading ? "not-allowed" : "pointer",
            opacity: uploading ? 0.7 : 1
          }}>
            {uploading ? "⏳ Processing..." : "🚀 Upload"}
          </button>

          {uploadResult && (
            <div style={{
              background: "#F6FFEA",
              borderLeft: "3px solid #C93638",
              borderRadius: "0 8px 8px 0",
              padding: "5px 12px",
              fontSize: "11px",
              color: "#C93638",
              fontWeight: "600"
            }}>
              ✅ {uploadResult.filename} — {uploadResult.chunks} chunks
            </div>
          )}

          {error && (
            <div style={{ color: "#C93638", fontSize: "11px", fontWeight: "600" }}>
              ❌ {error}
            </div>
          )}
        </div>

        {/* Chat messages */}
        <div style={{
          flex: 1,
          padding: "16px 20px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "12px"
        }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: "flex",
              flexDirection: "column",
              alignItems: msg.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "78%",
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start"
            }}>
              <div style={{
                background: msg.role === "user" ? "#C93638" : "#FFDE96",
                color: msg.role === "user" ? "#F6FFEA" : "#1a1a1a",
                padding: "10px 14px",
                borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                fontSize: "13px",
                lineHeight: "1.6"
              }}>
                {msg.text}
              </div>

              {msg.sources && msg.sources.length > 0 && (
                <div style={{ display: "flex", gap: "6px", marginTop: "6px", flexWrap: "wrap" }}>
                  {msg.sources.map((s, j) => (
                    <div key={j} style={{
                      background: "#62C4DA",
                      borderRadius: "20px",
                      padding: "3px 10px",
                      fontSize: "10px",
                      color: "#F6FFEA",
                      fontWeight: "600",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px"
                    }}>
                      📄 Page {s.page}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div style={{
              alignSelf: "flex-start",
              background: "#FFDE96",
              padding: "10px 14px",
              borderRadius: "16px 16px 16px 4px",
              fontSize: "13px",
              color: "#C93638"
            }}>
              ⏳ Thinking...
            </div>
          )}
        </div>

        {/* Quick chips */}
        <div style={{
          padding: "0 18px 10px",
          display: "flex",
          gap: "6px",
          flexWrap: "wrap"
        }}>
          {quickQuestions.map(q => (
            <button key={q} onClick={() => handleAsk(q)} style={{
              background: "#FFDE96",
              border: "1px solid #FA855A",
              borderRadius: "20px",
              padding: "4px 12px",
              color: "#C93638",
              fontSize: "11px",
              fontWeight: "600",
              cursor: "pointer"
            }}>{q}</button>
          ))}
        </div>

        {/* Input */}
        <div style={{
          background: "#C93638",
          padding: "12px 18px",
          display: "flex",
          gap: "10px",
          alignItems: "center",
          borderRadius: "0 0 20px 20px"
        }}>
          <input
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAsk()}
            placeholder="Ask about your lecture notes..."
            style={{
              flex: 1,
              background: "#F6FFEA",
              border: "2px solid #FA855A",
              borderRadius: "22px",
              padding: "10px 18px",
              color: "#1a1a1a",
              fontSize: "13px",
              outline: "none",
              fontFamily: "inherit"
            }}
          />
          <button onClick={() => handleAsk()} style={{
            width: "38px", height: "38px",
            borderRadius: "50%",
            background: "#FA855A",
            border: "none",
            color: "#F6FFEA",
            fontSize: "16px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0
          }}>➤</button>
        </div>
      </div>
    </div>
  )
}
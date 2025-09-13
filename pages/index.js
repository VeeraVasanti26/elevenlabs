// pages/index.js
import { useEffect, useState, useRef } from "react";

export default function Home() {
  const [activeTab, setActiveTab] = useState("text-to-speech");
  const [audioDocs, setAudioDocs] = useState([]);
  const [selectedLang, setSelectedLang] = useState("english");
  const [loadingAudio, setLoadingAudio] = useState(false);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [editorText, setEditorText] = useState(`In the ancient land of Eldoria, where skies shimmered and forests whispered secrets to the wind, lived a dragon named Zephyros. ...`);

  useEffect(() => {
    // fetch audio URLs from backend
    async function fetchAudio() {
      try {
        const res = await fetch("/api/audio");
        const data = await res.json();
        if (data.success) setAudioDocs(data.data);
      } catch (err) {
        console.error("fetch audio error", err);
      }
    }
    fetchAudio();
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsPlaying(false);
    }
  }, [selectedLang]);

  function getUrlForLang(lang) {
    const doc = audioDocs.find(d => (d.language || "").toLowerCase() === (lang || "").toLowerCase());
    return doc ? doc.url : null;
  }

  async function handlePlayPause() {
  if (!audioRef.current) {
    setLoadingAudio(true);
    try {
      // 🔹 Call your TTS API
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: editorText,
          lang: selectedLang,
          voice: "Rachel" // or whichever voice
        })
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.error || "No audio returned");

      // 🔹 Create new Audio from base64 or URL returned
      const audio = new Audio(data.audio);
      audioRef.current = audio;

      audio.onended = () => setIsPlaying(false);
      audio.onplay = () => setIsPlaying(true);
      audio.onpause = () => setIsPlaying(false);

      await audio.play();
    } catch (err) {
      console.error("TTS play error:", err);
      alert("TTS failed: " + err.message);
    } finally {
      setLoadingAudio(false);
    }
  } else {
    if (isPlaying) audioRef.current.pause();
    else await audioRef.current.play();
  }
}



  function handleDownload() {
    const url = getUrlForLang(selectedLang);
    if (!url) {
      alert("No audio URL to download.");
      return;
    }
    // simple download by opening link (browser will download or open)
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedLang}-audio.mp3`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div>
      <div className="topbar">
        <div style={{maxWidth:900, margin:"0 auto"}}>
          <h2 style={{margin:0}}>AI voice models and products powering millions of developers, creators, and enterprises.</h2>
          <div className="top-actions" aria-hidden>
            <button className="btn primary">SIGN UP</button>
            <button className="btn">CONTACT SALES</button>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Tabs row */}
        <div className="tabs" role="tablist">
          <div className="tab">TEXT TO SPEECH</div>
          <div className="tab">AGENTS</div>
          <div className="tab">MUSIC</div>
          <div className="tab">SPEECH TO TEXT</div>
          <div className="tab">DUBBING</div>
          <div className="tab">VOICE CLONING</div>
          <div className="tab">ELEVENREADER</div>
        </div>

        {/* Only Text-to-Speech content is implemented */}
        <div className="card" style={{marginTop:12}}>
          <div className="card-inner">
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", gap:12}}>
              <div style={{display:"flex", gap:10, alignItems:"center"}}>
                <strong style={{fontSize:14}}>Text to Speech</strong>
                <span className="small">• English | Arabic demo</span>
              </div>
              <div style={{fontSize:13, color:"#888"}}>Powered by Eleven v3 (alpha)</div>
            </div>

            <textarea
              className="editor"
              value={editorText}
              onChange={(e)=>setEditorText(e.target.value)}
            />

            <div className="chips">
              <div className="chip">Samara | Narrate a story</div>
              <div className="chip">2 speakers | Create a dialogue</div>
              <div className="chip">Announcer</div>
              <div className="chip">Sergeant</div>
              <div className="chip">Spuds</div>
              <div className="chip">Jessica</div>
            </div>
          </div>

          <div className="controls">
            <div className="left-controls">
              <select className="select" value={selectedLang} onChange={(e)=>setSelectedLang(e.target.value)}>
                <option value="english">English</option>
                <option value="arabic">Arabic</option>
              </select>

              <div style={{fontSize:13, color:"#444"}} className="small">Select voice</div>
            </div>

            <div style={{display:"flex", gap:8, alignItems:"center"}}>
              <button className="play-btn" onClick={handlePlayPause} aria-label="Play">
                {loadingAudio ? "..." : (isPlaying ? "❚❚" : "▶")}
              </button>
              <button className="dl-btn" onClick={handleDownload} aria-label="Download">⬇</button>
            </div>
          </div>
        </div>

        <div className="footer-note">EXPERIENCE THE FULL AUDIO AI PLATFORM · SIGN UP</div>
      </div>
    </div>
  );
}

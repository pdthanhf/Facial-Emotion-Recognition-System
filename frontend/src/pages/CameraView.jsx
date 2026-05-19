import React, { useRef, useState, useEffect, useCallback } from "react";
import Webcam from "react-webcam";
import axios from "axios";
import CustomModal from "../components/CustomModal";

const API_BASE = "http://127.0.0.1:8000";

const CameraView = () => {
  const webcamRef = useRef(null);
  const [emotion, setEmotion]     = useState("STANDBY");
  const [color, setColor]         = useState("#00f5ff");
  const [backendOk, setBackendOk] = useState(false);

  const [dishes, setDishes]             = useState([]);
  const [selectedDish, setSelectedDish] = useState("");
  const dishRef = useRef("");

  const [loading, setLoading] = useState(false);
  const loadingRef            = useRef(false);

  const [historyLog, setHistoryLog] = useState([]);
  const lastLogTimeRef              = useRef(Date.now());

  const [modalConfig, setModalConfig] = useState({ isOpen: false, type: "info", title: "", message: "" });
  const closeModal = () => setModalConfig(c => ({ ...c, isOpen: false }));

  useEffect(() => {
    const fetchDishes = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/dishes`);
        setDishes(res.data);
        if (res.data.length > 0) {
          setSelectedDish(res.data[0].name);
          dishRef.current = res.data[0].name;
        }
      } catch (err) {
        console.error("Lỗi tải món ăn:", err.message);
      }
    };
    fetchDishes();
  }, []);

  const handleDishChange = (e) => {
    setSelectedDish(e.target.value);
    dishRef.current = e.target.value;
  };

  const dataURLtoFile = (dataurl, filename) => {
    const arr  = dataurl.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    return new File([u8arr], filename, { type: mime });
  };

  const captureAndPredict = useCallback(async () => {
    if (loadingRef.current || !webcamRef.current) return;
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    const formData = new FormData();
    formData.append("file", dataURLtoFile(imageSrc, "frame.jpg"));

    try {
      const res = await axios.post(`${API_BASE}/api/predict`, formData, { timeout: 15000 });
      setBackendOk(true);
      const currentEmotion = res.data.emotion;
      setEmotion(currentEmotion);
      setColor(res.data.color || "#00f5ff");

      if (currentEmotion !== "KHONG CO KHACH" && currentEmotion !== "...") {
        const now = Date.now();
        if (now - lastLogTimeRef.current >= 30000) {
          lastLogTimeRef.current = now;
          const timeString = new Date().toLocaleTimeString();
          setHistoryLog(prev => [`[${timeString}] ${currentEmotion}`, ...prev].slice(0, 8));
          const autoLogData = new FormData();
          autoLogData.append("emotion", currentEmotion);
          autoLogData.append("dish", dishRef.current || "Không rõ");
          axios.post(`${API_BASE}/api/log`, autoLogData).catch(console.error);
        }
      }
    } catch (err) {
      if (err.code === "ECONNABORTED") {
        // Timeout: bỏ qua frame này, không báo lỗi to
        console.warn("⏱ Timeout predict, bỏ qua frame này...");
        return;
      } else if (err.code === "ERR_NETWORK" || err.code === "ECONNREFUSED") {
        if (backendOk) {
          console.warn("⚠️ Backend chưa sẵn sàng, đang thử lại...");
          setBackendOk(false);
          setEmotion("OFFLINE");
          setColor("#e74c3c");
        }
      } else if (err.response?.status === 503) {
        console.warn("AI engine chưa load xong (503)");
        setEmotion("LOADING AI...");
        setColor("#f1c40f");
      } else {
        console.error("Lỗi AI:", err.message);
      }
    }
  }, [backendOk]);

  useEffect(() => {
    const interval = setInterval(captureAndPredict, backendOk ? 1000 : 3000);
    return () => clearInterval(interval);
  }, [captureAndPredict, backendOk]);

  const handleCaptureEvidence = async () => {
    if (!webcamRef.current) return;
    if (!backendOk) {
      setModalConfig({ isOpen: true, type: "error", title: "MẤT KẾT NỐI", message: "Không thể kết nối tới server. Hãy kiểm tra backend đã chạy chưa." });
      return;
    }
    setLoading(true);
    loadingRef.current = true;
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) {
      setModalConfig({ isOpen: true, type: "error", title: "LỖI", message: "Không bắt được khung hình!" });
      setLoading(false);
      loadingRef.current = false;
      return;
    }
    const formData = new FormData();
    formData.append("emotion", emotion);
    formData.append("dish", selectedDish || "Không rõ");
    formData.append("image", dataURLtoFile(imageSrc, "data_train_ai.jpg"));
    try {
      const response = await axios.post(`${API_BASE}/api/log`, formData);
      if (response.data?.status === "success") {
        setModalConfig({ isOpen: true, type: "success", title: "LƯU THÀNH CÔNG", message: "Bức ảnh và cảm xúc đã được lưu. Ảnh đang upload lên cloud, xem trong mục Duyệt Ảnh AI sau ít phút." });
      }
    } catch (err) {
      const exactError = err.response?.data?.detail || err.message || "Lỗi không xác định";
      setModalConfig({ isOpen: true, type: "error", title: "LƯU THẤT BẠI", message: `Hệ thống không thể kết nối máy chủ. Lý do: ${exactError}` });
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  };

  const glowColor = color || "#00f5ff";
  const glowSoft  = `${glowColor}40`;

  return (
    <div
      className="relative flex justify-center items-start min-h-[calc(100vh-70px)] p-8 gap-8 font-mono overflow-hidden transition-colors duration-300"
      style={{ background: "var(--bg-page)" }}
    >

      {/* Background grid */}
      <div
        className="fixed inset-0 z-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,245,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(0,245,255,1) 1px,transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* CAMERA PANEL */}
      <div className="relative z-10 flex flex-col gap-3">

        <div className="flex items-center justify-between text-[11px] tracking-[3px] uppercase font-orbitron"
          style={{ color: glowColor }}>
          <div className="flex items-center gap-2">
            <span
              className="inline-block w-2 h-2 rounded-full animate-blink-dot"
              style={{ background: glowColor, boxShadow: `0 0 8px ${glowColor}` }}
            />
            LIVE FEED — EMOTION RECOGNITION ENGINE
          </div>
          <span
            className="text-[9px] px-2 py-0.5 rounded-full border"
            style={{
              color: backendOk ? "#06ffa5" : "#e74c3c",
              borderColor: backendOk ? "#06ffa5" : "#e74c3c",
            }}
          >
            {backendOk ? "SERVER OK" : "SERVER OFF"}
          </span>
        </div>

        {/* Camera frame */}
        <div
          className="relative rounded-xl overflow-hidden animate-glow-border"
          style={{
            border: `2px solid ${glowColor}`,
            boxShadow: `0 0 30px ${glowSoft}, 0 0 60px ${glowSoft}20, inset 0 0 30px rgba(0,0,0,0.5)`,
          }}
        >
          <div
            className="absolute inset-0 z-[2] pointer-events-none"
            style={{
              background:
                "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,245,255,0.015) 2px,rgba(0,245,255,0.015) 4px)",
            }}
          />
          <div
            className="absolute w-full h-16 z-[3] pointer-events-none animate-scanline"
            style={{ background: "linear-gradient(transparent,rgba(0,245,255,0.04),transparent)" }}
          />
          {[
            "top-2 left-2 border-t-2 border-l-2",
            "top-2 right-2 border-t-2 border-r-2",
            "bottom-2 left-2 border-b-2 border-l-2",
            "bottom-2 right-2 border-b-2 border-r-2",
          ].map((cls, i) => (
            <div key={i} className={`absolute w-5 h-5 z-10 ${cls}`} style={{ borderColor: glowColor }} />
          ))}
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            width={800}
            height={600}
            videoConstraints={{ facingMode: "user" }}
            className="block"
          />
          <div className="absolute bottom-0 left-0 right-0 z-[5] flex justify-between items-end px-4 pb-3 pt-6"
            style={{ background: "linear-gradient(transparent,rgba(0,0,0,0.85))" }}>
            <span className="text-[10px] tracking-[2px]" style={{ color: "var(--text-dim)" }}>
              RES 800×600 · {backendOk ? "1FPS" : "3FPS RETRY"} ANALYSIS
            </span>
            <span className="text-[10px] tracking-[2px]" style={{ color: "var(--text-dim)" }}>
              {new Date().toLocaleDateString("vi-VN")}
            </span>
          </div>
        </div>
      </div>

      {/* CONTROL PANEL */}
      <div className="relative z-10 w-[360px] flex flex-col gap-4">

        {/* Panel 1 */}
        <div
          className="rounded-xl px-5 py-[18px] backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
          style={{ background: "var(--bg-panel)", border: "1px solid var(--border-panel)" }}
        >
          <p className="text-[9px] tracking-[4px] text-neon-cyan font-orbitron mb-1.5">◈ AI DATA COLLECTION TERMINAL</p>
          <p className="text-[10px] tracking-wide" style={{ color: "var(--text-soft)" }}>
            Công cụ thu thập dữ liệu &amp; kiểm thử mô hình AI
          </p>
        </div>

        {/* Panel 2: emotion display */}
        <div
          className="relative rounded-xl px-5 py-5 backdrop-blur-xl text-center overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
          style={{
            background: "var(--bg-panel)",
            border: `1px solid ${glowColor}50`,
            boxShadow: `0 8px 32px rgba(0,0,0,0.5), inset 0 0 40px ${glowSoft}`,
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-[2px]"
            style={{ background: `linear-gradient(90deg,transparent,${glowColor},transparent)` }} />
          <p className="text-[10px] tracking-[3px] font-orbitron mb-2.5" style={{ color: "var(--text-soft)" }}>
            DETECTED EMOTION
          </p>
          <div
            className="animate-flicker font-orbitron font-black tracking-widest text-[2.4rem] leading-none min-h-[3rem] flex items-center justify-center"
            style={{ color: glowColor, textShadow: `0 0 20px ${glowColor}, 0 0 40px ${glowSoft}` }}
          >
            {emotion}
          </div>
        </div>

        {/* Panel 3: chọn món */}
        <div
          className="rounded-xl px-5 py-[18px] backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
          style={{ background: "var(--bg-panel)", border: "1px solid var(--border-panel)" }}
        >
          <label className="block text-[10px] tracking-[3px] text-neon-cyan font-orbitron mb-3">◈ GIẢ LẬP MÓN ĂN</label>
          <div className="relative">
            <select
              value={selectedDish}
              onChange={handleDishChange}
              className="w-full px-3.5 py-3 pr-9 rounded-lg cursor-pointer text-[13px] font-mono appearance-none outline-none transition-all duration-200 focus:border-neon-cyan hover:border-neon-cyan"
              style={{
                background: "var(--bg-card)",
                color: "var(--text-main)",
                border: "1px solid var(--border-panel)",
              }}
            >
              {dishes.length === 0 && <option>-- Chưa có món ăn --</option>}
              {dishes.map((dish) => (
                <option key={dish.id} value={dish.name} style={{ background: "var(--bg-panel)" }}>
                  {dish.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2">
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                <path d="M0 0l5 6 5-6z" fill="#00f5ff" opacity="0.7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Panel 4: log */}
        <div
          className="rounded-xl px-5 py-[18px] backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
          style={{ background: "var(--bg-panel)", border: "1px solid var(--border-panel)" }}
        >
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] tracking-[3px] text-neon-cyan font-orbitron">◈ ANALYSIS LOG</span>
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block w-2 h-2 rounded-full animate-blink-dot"
                style={{
                  background: loading ? "#ffd60a" : "#06ffa5",
                  boxShadow: `0 0 8px ${loading ? "#ffd60a" : "#06ffa5"}`,
                  animationDuration: loading ? "0.5s" : "1.2s",
                }}
              />
              <span className="text-[10px] tracking-wide" style={{ color: loading ? "#ffd60a" : "#06ffa5" }}>
                {loading ? "PAUSED" : "ACTIVE"}
              </span>
            </div>
          </div>
          <div
            className="rounded-lg p-2.5 h-[152px] overflow-hidden"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border-dim)" }}
          >
            {historyLog.length === 0 ? (
              <p className="text-[11px] italic px-2 py-1" style={{ color: "var(--text-soft)" }}>
                Chưa có dữ liệu phân tích...
              </p>
            ) : (
              historyLog.map((log, idx) => (
                <div
                  key={idx}
                  className="animate-slide-in text-[12px] font-mono px-2 py-1 border-l-2 mb-1"
                  style={{
                    color: idx === 0 ? "#00f5ff" : `rgba(160,220,240,${Math.max(0.2, 1 - idx * 0.12)})`,
                    borderLeftColor: idx === 0 ? "#00f5ff" : "rgba(0,245,255,0.15)",
                  }}
                >
                  {log}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Nút lưu */}
        <button
          onClick={handleCaptureEvidence}
          disabled={loading}
          className={`relative overflow-hidden w-full py-4 rounded-xl font-orbitron font-bold tracking-[2px] text-[0.85rem] transition-all duration-300 ${
            loading
              ? "bg-[rgba(127,143,166,0.15)] text-[rgba(127,143,166,0.7)] border border-[rgba(127,143,166,0.3)] cursor-wait"
              : "text-white border border-[rgba(255,140,40,0.6)] cursor-pointer hover:-translate-y-px"
          }`}
          style={loading ? {} : {
            background: "linear-gradient(135deg,rgba(230,126,34,0.9),rgba(255,100,10,0.9))",
            boxShadow: "0 0 20px rgba(230,126,34,0.4), 0 4px 16px rgba(0,0,0,0.4)",
            textShadow: "0 0 8px rgba(255,200,100,0.5)",
          }}
        >
          {!loading && (
            <span
              className="absolute top-[-50%] left-[-60%] w-[40%] h-[200%] pointer-events-none"
              style={{ background: "rgba(255,255,255,0.08)", transform: "skewX(-20deg)" }}
            />
          )}
          {loading ? "⏳  ĐANG LƯU..." : "⬆  LƯU ẢNH HUẤN LUYỆN AI"}
        </button>

        <p className="text-[10px] text-center tracking-wide px-2" style={{ color: "var(--text-soft)" }}>
          Ảnh sẽ được upload lên cloud sau khi lưu thành công
        </p>
      </div>

      <CustomModal
        isOpen={modalConfig.isOpen}
        type={modalConfig.type}
        title={modalConfig.title}
        message={modalConfig.message}
        onConfirm={closeModal}
        onCancel={closeModal}
      />
    </div>
  );
};

export default CameraView;
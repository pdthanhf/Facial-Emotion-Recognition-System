import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../ThemeContext"; //  import context

const NAV_ITEMS = [
  { to: "/", label: "AI Camera" },
  { to: "/dishes", label: "Quản lý Món" },
  { to: "/review", label: "Duyệt Ảnh AI" },
  { to: "/history", label: "Lịch sử" },
  { to: "/dashboard", label: "Thống kê" },
];

const Navbar = () => {
  const location = useLocation();
  const [time, setTime] = useState(new Date());
  const { isDark, setIsDark } = useTheme(); // 👈 lấy từ context

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <nav
      className="sticky top-0 z-50 flex items-center justify-between h-[60px] px-8
                 backdrop-blur-xl border-b shadow-[0_4px_30px_rgba(0,0,0,0.7)]
                 transition-colors duration-300"
      style={{ background: "var(--bg-main)", borderColor: "var(--border-dim)" }}
    >

      {/* Left - Logo */}
      <div className="flex items-center gap-3">
        <div className="w-[3px] h-7 bg-gradient-to-b from-cyan-400 to-transparent rounded shadow-[0_0_8px_#00f5ff]" />
        <div>
          <div className="font-[Orbitron] font-black text-[15px] tracking-[3px] text-cyan-400 drop-shadow-[0_0_16px_rgba(0,245,255,0.5)] leading-none">
            PĐTVISION
          </div>
          <div className="font-mono text-[9px] tracking-[4px] text-cyan-400/40 mt-[2px]">
            PRO EDITION
          </div>
        </div>
      </div>

      {/* Center - Nav */}
      <div className="flex items-center gap-7">
        {NAV_ITEMS.map(({ to, label }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`relative text-[13px] tracking-[1.5px] font-mono whitespace-nowrap transition-all
                ${active ? "text-cyan-400" : "text-cyan-200/70 hover:text-cyan-400"}
                after:content-[''] after:absolute after:left-0 after:-bottom-[2px]
                after:h-[1px] after:bg-cyan-400 after:shadow-[0_0_6px_#00f5ff]
                after:transition-all after:duration-300
                ${active ? "after:w-full" : "after:w-0 hover:after:w-full"}
              `}
            >
              {label}
            </Link>
          );
        })}
      </div>

      {/* Right */}
      <div className="flex items-center gap-5">

        {/* Status + Clock */}
        <div className="flex flex-col items-end font-mono text-[11px] tracking-[1px] leading-[1.4]"
             style={{ color: "var(--text-dim)" }}>
          <div className="flex items-center gap-1">

            {/* Nút toggle sáng/tối */}
            <button
              onClick={() => setIsDark(!isDark)}
              title="Chuyển sáng/tối"
              className="w-[18px] h-[18px] rounded-full border border-cyan-400/30
                         hover:border-cyan-400 hover:bg-cyan-400/10
                         flex items-center justify-center text-[10px]
                         transition-all duration-200 mr-1"
            >
              {isDark ? "🌙" : "☀️"}
            </button>

            <span className="w-[6px] h-[6px] rounded-full bg-emerald-400 shadow-[0_0_6px_#06ffa5] animate-pulse"></span>
            <span className="text-emerald-300/70">ONLINE</span>
          </div>
          <div>{time.toLocaleTimeString("vi-VN")}</div>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
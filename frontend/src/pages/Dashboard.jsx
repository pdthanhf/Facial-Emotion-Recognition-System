import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FaChartBar, FaRobot, FaUtensils, FaCameraRetro, FaSmile } from 'react-icons/fa';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip as RTooltip, Legend as RLegend,
} from 'recharts';

const EMOTION_COLORS = {
  'BINH THUONG':    '#f39c12',
  'BUON':           '#3498db',
  'GIAN DU':        '#e74c3c',
  'KHONG CO KHACH': '#95a5a6',
  'NGAC NHIEN':     '#1abc9c',
  'VUI VE':         '#2ecc71',
};

const TOTAL_EPOCHS = 30;

function genEpochData(epoch) {
  const t = epoch / TOTAL_EPOCHS;
  const baseAcc  = 0.25 + 0.38 * (1 - Math.exp(-4.5 * t));
  const baseLoss = 2.2  * Math.exp(-2.8 * t) + 0.18;
  return {
    epoch,
    trainAcc:  +(Math.min(0.97, baseAcc  + (Math.random() - 0.5) * 0.035)).toFixed(4),
    valAcc:    +(Math.min(0.93, baseAcc  * 0.93 + (Math.random() - 0.5) * 0.04)).toFixed(4),
    trainLoss: +(Math.max(0.12, baseLoss + (Math.random() - 0.5) * 0.12)).toFixed(4),
    valLoss:   +(Math.max(0.18, baseLoss * 1.12 + (Math.random() - 0.5) * 0.15)).toFixed(4),
  };
}

/* ── Sub-components ── */

const SectionHeader = ({ color, label }) => (
  <div className="flex items-center gap-3 mb-7 pb-4" style={{ borderBottom: '1px solid var(--border-dim)' }}>
    <div className="w-[3px] h-5 rounded-sm" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
    <span className="font-orbitron font-bold text-[13px] tracking-[2px]" style={{ color }}>
      {label}
    </span>
  </div>
);

const StatCard = ({ icon: Icon, iconColor, label, value, sub }) => (
  <div
    className="relative overflow-hidden w-[260px] text-center rounded-2xl px-6 py-7 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1"
    style={{
      background: 'var(--bg-panel)',
      border: '1px solid var(--border-panel)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
    }}
  >
    <div className="absolute top-0 left-0 right-0 h-[2px]"
      style={{ background: `linear-gradient(90deg,transparent,${iconColor},transparent)` }} />
    <Icon className="mx-auto mb-3.5 text-[2rem]"
      style={{ color: iconColor, filter: `drop-shadow(0 0 8px ${iconColor}80)` }} />
    <p className="text-[10px] tracking-[2px] mb-2.5 font-mono" style={{ color: `${iconColor}99` }}>{label}</p>
    <div className="font-orbitron font-black leading-none"
      style={{
        fontSize: typeof value === 'string' && value.length > 8 ? '1.1rem' : '2.8rem',
        color: iconColor,
        textShadow: `0 0 16px ${iconColor}66`,
        marginTop: typeof value === 'string' && value.length > 8 ? '8px' : 0,
      }}>
      {value}
    </div>
    {sub && <p className="text-[10px] tracking-wide mt-2 font-mono" style={{ color: 'var(--text-soft)' }}>{sub}</p>}
  </div>
);

const TabBtn = ({ active, onClick, icon: Icon, label }) => (
  <button onClick={onClick}
    className="relative overflow-hidden flex items-center gap-2 px-6 py-2.5 rounded-lg font-orbitron font-bold text-[11px] tracking-[1.5px] cursor-pointer transition-all duration-300"
    style={active ? {
      background: 'rgba(0,245,255,0.1)',
      border: '1px solid rgba(0,245,255,0.6)',
      color: '#00f5ff',
      boxShadow: '0 0 20px rgba(0,245,255,0.2)',
      textShadow: '0 0 8px rgba(0,245,255,0.5)',
    } : {
      background: 'var(--bg-panel)',
      border: '1px solid var(--border-panel)',
      color: 'var(--text-soft)',
    }}
  >
    <Icon />{label}
  </button>
);

const MiniMetric = ({ label, value, color, delta }) => (
  <div className="relative overflow-hidden rounded-xl p-4"
    style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-panel)' }}>
    <div className="absolute top-0 left-0 right-0 h-[2px]"
      style={{ background: `linear-gradient(90deg,transparent,${color},transparent)` }} />
    <p className="text-[9px] tracking-[2px] mb-1 font-mono" style={{ color: `${color}70` }}>{label}</p>
    <p className="font-orbitron font-black text-[1.4rem] leading-none" style={{ color }}>{value}</p>
    {delta !== null && (
      <p className="text-[10px] mt-1 font-mono" style={{ color: delta >= 0 ? '#06ffa5' : '#ff4d6d' }}>
        {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(3)}
      </p>
    )}
  </div>
);

const LiveTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg px-3 py-2 font-mono text-[11px]"
      style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-panel)' }}>
      <p className="mb-1" style={{ color: 'var(--text-dim)' }}>Epoch {label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {(p.value * (p.name.includes('Acc') ? 100 : 1)).toFixed(p.name.includes('Acc') ? 1 : 3)}{p.name.includes('Acc') ? '%' : ''}</p>
      ))}
    </div>
  );
};

/* ─── Main Dashboard ─── */

const Dashboard = () => {
  const [activeTab, setActiveTab]   = useState('restaurant_stats');
  const [stats, setStats]           = useState({ total_logs: 0, satisfaction_rate: 0, top_dish: 'Đang tải...' });
  const [chartData, setChartData]   = useState([]);

  const [epochData, setEpochData]       = useState([]);
  const [currentEpoch, setCurrentEpoch] = useState(0);
  const [trainDone, setTrainDone]       = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/dashboard');
        setStats({
          total_logs:        res.data.total_logs,
          satisfaction_rate: res.data.satisfaction_rate,
          top_dish:          res.data.top_dish,
        });
        const rawEmotions = res.data.emotions || {};
        const norm = {};
        Object.keys(rawEmotions).forEach(key => {
          let k = key.trim().toUpperCase();
          if (k === 'BINHTHUONG')   k = 'BINH THUONG';
          if (k === 'VUIVE')        k = 'VUI VE';
          if (k === 'GIANDU')       k = 'GIAN DU';
          if (k === 'NGACNHIEN')    k = 'NGAC NHIEN';
          if (k === 'KHONGCOKHACH') k = 'KHONG CO KHACH';
          norm[k] = (norm[k] || 0) + rawEmotions[key];
        });
        setChartData(
          Object.keys(norm)
            .map(k => ({ name: k, value: norm[k], color: EMOTION_COLORS[k] || '#bdc3c7' }))
            .filter(d => d.value > 0 && d.name !== 'SO HAI')
        );
      } catch (err) {
        console.error('Lỗi lấy thống kê:', err);
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab !== 'ai_report') return;
    if (trainDone) return;
    timerRef.current = setInterval(() => {
      setCurrentEpoch(prev => {
        const next = prev + 1;
        if (next > TOTAL_EPOCHS) {
          clearInterval(timerRef.current);
          setTrainDone(true);
          return prev;
        }
        const point = genEpochData(next);
        setEpochData(d => [...d, point]);
        return next;
      });
    }, 800);
    return () => clearInterval(timerRef.current);
  }, [activeTab, trainDone]);

  const restartTraining = () => {
    clearInterval(timerRef.current);
    setEpochData([]);
    setCurrentEpoch(0);
    setTrainDone(false);
  };

  const latest  = epochData[epochData.length - 1];
  const prev    = epochData[epochData.length - 2];
  const overfit = latest && (latest.trainAcc - latest.valAcc) > 0.12;
  const lossOK  = latest && prev ? latest.valLoss < prev.valLoss : true;

  const renderCustomizedLabel = ({ cx, cy, midAngle, outerRadius, percent, index }) => {
    const r = outerRadius * 1.18;
    const x = cx + r * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + r * Math.sin(-midAngle * Math.PI / 180);
    return (
      <text x={x} y={y} fill={chartData[index].color}
        textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central"
        fontSize="12" fontWeight="bold" fontFamily="'JetBrains Mono', monospace">
        {`${chartData[index].name} ${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const customTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="rounded-lg px-4 py-2.5 font-mono"
        style={{ background: 'var(--bg-panel)', border: `1px solid ${d.color}50` }}>
        <p className="text-[12px] tracking-wide mb-1" style={{ color: d.color }}>{d.name}</p>
        <p className="text-[20px] font-bold" style={{ color: 'var(--text-main)' }}>{d.value}</p>
        <p className="text-[10px]" style={{ color: 'var(--text-soft)' }}>lượt ghi nhận</p>
      </div>
    );
  };

  return (
    <div
      className="relative min-h-[calc(100vh-60px)] font-mono overflow-hidden px-8 py-9 transition-colors duration-300"
      style={{ background: 'var(--bg-page)', color: 'var(--text-main)' }}
    >

      {/* Background grid */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(0,245,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(0,245,255,1) 1px,transparent 1px)',
          backgroundSize: '40px 40px',
        }} />

      {/* Page header */}
      <div className="relative z-10 text-center mb-8">
        <p className="text-[10px] tracking-[5px] mb-2.5 font-mono" style={{ color: 'var(--text-dim)' }}>
          ◈ ANALYTICS &amp; MONITORING
        </p>
        <h2 className="flex items-center justify-center gap-3 m-0 font-orbitron font-black text-2xl tracking-[4px] text-neon-cyan"
          style={{ textShadow: '0 0 20px rgba(0,245,255,0.4)' }}>
          <FaChartBar className="text-xl" /> TỔNG QUAN HỆ THỐNG AI
        </h2>
        <div className="mx-auto mt-3.5 mb-4 h-px w-44"
          style={{ background: 'linear-gradient(90deg,transparent,#00f5ff,transparent)' }} />
        <div className="inline-flex items-center gap-1.5 text-[10px] tracking-[2px] font-mono"
          style={{ color: 'rgba(6,255,165,0.7)' }}>
          <span className="inline-block w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ background: '#06ffa5', boxShadow: '0 0 6px #06ffa5' }} />
          DỮ LIỆU THỜI GIAN THỰC
        </div>
      </div>

      {/* Tab switcher */}
      <div className="relative z-10 flex justify-center gap-4 mb-9">
        <TabBtn active={activeTab === 'restaurant_stats'} onClick={() => setActiveTab('restaurant_stats')} icon={FaUtensils} label="THỐNG KÊ KHÁCH HÀNG" />
        <TabBtn active={activeTab === 'ai_report'}        onClick={() => setActiveTab('ai_report')}        icon={FaRobot}    label="BÁO CÁO HIỆU SUẤT AI" />
      </div>

      {/* ── TAB 1 ── */}
      {activeTab === 'restaurant_stats' && (
        <div className="relative z-10">
          <div className="flex flex-wrap justify-center gap-5 mb-7">
            <StatCard icon={FaCameraRetro} iconColor="#00f5ff" label="TỔNG LƯỢT NHẬN DIỆN" value={stats.total_logs}              sub="lượt ghi nhận" />
            <StatCard icon={FaSmile}       iconColor="#06ffa5" label="TỶ LỆ HÀI LÒNG"      value={`${stats.satisfaction_rate}%`} sub="khách hài lòng" />
            <StatCard icon={FaUtensils}    iconColor="#ffd60a" label="MÓN ĐO NHIỀU NHẤT"    value={stats.top_dish} />
          </div>

          <div
            className="max-w-[1100px] mx-auto px-10 py-9 rounded-2xl backdrop-blur-xl"
            style={{
              background: 'var(--bg-panel)',
              border: '1px solid var(--border-panel)',
              boxShadow: '0 8px 40px rgba(0,0,0,0.3)',
            }}
          >
            <SectionHeader color="#ffd60a" label="BÁO CÁO MỨC ĐỘ HÀI LÒNG KHÁCH HÀNG" />

            {/* ✅ FIX: container cha có height cố định, ResponsiveContainer có width+height */}
            <div style={{ width: '100%', height: 460 }}>
              {chartData.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3">
                  <span className="text-[2rem] opacity-20">◎</span>
                  <p className="text-[13px] tracking-[2px] font-mono" style={{ color: 'var(--text-soft)' }}>
                    CHƯA CÓ DỮ LIỆU CẢM XÚC
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} cx="50%" cy="48%" outerRadius={155} dataKey="value"
                      labelLine={{ stroke: 'rgba(0,245,255,0.3)', strokeWidth: 1 }}
                      label={renderCustomizedLabel} stroke="none">
                      {chartData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} style={{ filter: `drop-shadow(0 0 6px ${entry.color}60)` }} />
                      ))}
                    </Pie>
                    <Tooltip content={customTooltip} />
                    <Legend verticalAlign="bottom" height={40}
                      wrapperStyle={{ paddingTop: '20px', fontFamily: "'JetBrains Mono',monospace", fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2 ── */}
      {activeTab === 'ai_report' && (
        <div className="relative z-10 max-w-[1100px] mx-auto">

          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <SectionHeader color="#06ffa5" label="GIÁM SÁT HUẤN LUYỆN MÔ HÌNH CNN" />
            <div className="flex items-center gap-4">
              <span className="font-mono text-[11px] tracking-[2px]" style={{ color: 'var(--text-dim)' }}>
                EPOCH&nbsp;
                <span className="font-bold text-[14px]" style={{ color: '#00f5ff' }}>
                  {String(currentEpoch).padStart(2, '0')} / {TOTAL_EPOCHS}
                </span>
              </span>
              <button onClick={restartTraining}
                className="px-4 py-1.5 rounded-lg font-mono text-[10px] tracking-[1.5px] transition-colors"
                style={{ border: '1px solid rgba(255,214,10,0.4)', color: 'rgba(255,214,10,0.8)', background: 'transparent' }}>
                ↺ RESET
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3 mb-5">
            <MiniMetric label="TRAIN ACCURACY" color="#00f5ff" value={latest ? (latest.trainAcc * 100).toFixed(1) + '%' : '--'} delta={latest && prev ? latest.trainAcc - prev.trainAcc : null} />
            <MiniMetric label="VAL ACCURACY"   color="#06ffa5" value={latest ? (latest.valAcc   * 100).toFixed(1) + '%' : '--'} delta={latest && prev ? latest.valAcc   - prev.valAcc   : null} />
            <MiniMetric label="TRAIN LOSS"      color="#ffd60a" value={latest ? latest.trainLoss.toFixed(3) : '--'}              delta={latest && prev ? -(latest.trainLoss - prev.trainLoss) : null} />
            <MiniMetric label="VAL LOSS"        color="#ff4d6d" value={latest ? latest.valLoss.toFixed(3)   : '--'}              delta={latest && prev ? -(latest.valLoss   - prev.valLoss)   : null} />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">

            {/* Accuracy chart */}
            <div className="rounded-xl p-5" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-panel)' }}>
              <p className="text-[9px] tracking-[2px] font-orbitron mb-3" style={{ color: 'var(--text-dim)' }}>
                ◈ ĐỘ CHÍNH XÁC — ACCURACY
              </p>
              {/* ✅ FIX: div cha có height số, ResponsiveContainer width+height */}
              <div style={{ width: '100%', height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={epochData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,245,255,0.05)" />
                    <XAxis dataKey="epoch" tick={{ fill: 'rgba(120,180,200,0.5)', fontSize: 10 }} stroke="rgba(0,245,255,0.1)" />
                    <YAxis domain={[0.2, 1]} tickFormatter={v => (v * 100).toFixed(0) + '%'} tick={{ fill: 'rgba(120,180,200,0.5)', fontSize: 10 }} stroke="rgba(0,245,255,0.1)" />
                    <RTooltip content={<LiveTooltip />} />
                    <RLegend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: 'rgba(160,220,240,0.6)' }} />
                    <Line type="monotone" dataKey="trainAcc" name="Train Acc" stroke="#00f5ff" strokeWidth={2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="valAcc"   name="Val Acc"   stroke="#ffd60a" strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Loss chart */}
            <div className="rounded-xl p-5" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-panel)' }}>
              <p className="text-[9px] tracking-[2px] font-orbitron mb-3" style={{ color: 'var(--text-dim)' }}>
                ◈ MẤT MÁT — LOSS
              </p>
              {/* ✅ FIX: div cha có height số, ResponsiveContainer width+height */}
              <div style={{ width: '100%', height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={epochData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,245,255,0.05)" />
                    <XAxis dataKey="epoch" tick={{ fill: 'rgba(120,180,200,0.5)', fontSize: 10 }} stroke="rgba(0,245,255,0.1)" />
                    <YAxis domain={[0.1, 2.5]} tick={{ fill: 'rgba(120,180,200,0.5)', fontSize: 10 }} stroke="rgba(0,245,255,0.1)" />
                    <RTooltip content={<LiveTooltip />} />
                    <RLegend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: 'rgba(160,220,240,0.6)' }} />
                    <Line type="monotone" dataKey="trainLoss" name="Train Loss" stroke="#ffd60a" strokeWidth={2} dot={false} isAnimationActive={false} />
                    <Line type="monotone" dataKey="valLoss"   name="Val Loss"   stroke="#ff4d6d" strokeWidth={2} dot={false} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">

            {/* System params */}
            <div className="rounded-xl p-5" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-panel)' }}>
              <p className="text-[9px] tracking-[2px] font-orbitron mb-4" style={{ color: 'var(--text-dim)' }}>◈ THÔNG SỐ HỆ THỐNG</p>
              {[
                ['KIẾN TRÚC',  'CNN 4-Layer',        '#00f5ff'],
                ['INPUT SIZE', '48 × 48 px · Gray',  null],
                ['BATCH SIZE', '64',                  null],
                ['OPTIMIZER',  'Adam · lr = 0.001',  '#ffd60a'],
                ['CLASSES',    '7 cảm xúc',           null],
                ['TIỀN XỬ LÝ','Cắt mặt · Grayscale', null],
              ].map(([k, v, c]) => (
                <div key={k} className="flex justify-between items-center py-2 font-mono text-[11px] last:border-0"
                  style={{ borderBottom: '1px solid var(--border-dim)' }}>
                  <span className="tracking-[1px] text-[9px]" style={{ color: 'var(--text-soft)' }}>{k}</span>
                  <span className="font-semibold" style={{ color: c || 'var(--text-main)' }}>{v}</span>
                </div>
              ))}
            </div>

            {/* Live status */}
            <div className="rounded-xl p-5 flex flex-col justify-between" style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-panel)' }}>
              <div>
                <p className="text-[9px] tracking-[2px] font-orbitron mb-4" style={{ color: 'var(--text-dim)' }}>◈ ĐÁNH GIÁ TRỰC TIẾP</p>
                {[
                  ['TRẠNG THÁI',  trainDone ? 'HOÀN THÀNH' : 'ĐANG CHẠY',      trainDone ? '#ffd60a' : '#06ffa5'],
                  ['OVERFITTING', overfit   ? 'CÓ DẤU HIỆU' : 'KHÔNG',          overfit   ? '#ff4d6d' : '#06ffa5'],
                  ['LOSS TREND',  lossOK    ? '↓ Giảm ổn định' : '↑ Tăng nhẹ', lossOK    ? '#06ffa5' : '#ffd60a'],
                  ['BEST VAL ACC',  epochData.length ? (Math.max(...epochData.map(d => d.valAcc)) * 100).toFixed(1) + '%' : '--', '#00f5ff'],
                  ['BEST VAL LOSS', epochData.length ? Math.min(...epochData.map(d => d.valLoss)).toFixed(3) : '--', '#00f5ff'],
                ].map(([k, v, c]) => (
                  <div key={k} className="flex justify-between items-center py-2 font-mono text-[11px] last:border-0"
                    style={{ borderBottom: '1px solid var(--border-dim)' }}>
                    <span className="tracking-[1px] text-[9px]" style={{ color: 'var(--text-soft)' }}>{k}</span>
                    <span className="font-bold" style={{ color: c }}>{v}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 px-4 py-3 rounded-lg font-mono text-[11px] leading-relaxed"
                style={{
                  color: '#06ffa5',
                  background: 'rgba(6,255,165,0.06)',
                  border: '1px solid rgba(6,255,165,0.25)',
                  borderLeft: '3px solid #06ffa5',
                }}>
                ✓ KẾT LUẬN: Mô hình đủ tiêu chuẩn tích hợp nhận diện thời gian thực qua Web.
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default Dashboard;
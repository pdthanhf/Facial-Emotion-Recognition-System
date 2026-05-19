import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaTrash, FaUtensils, FaCrown } from 'react-icons/fa';

const LiveDot = () => (
  <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 animate-blink-dot"
    style={{ background: '#06ffa5', boxShadow: '0 0 6px #06ffa5' }} />
);

const ManageDishes = () => {
  const [dishes, setDishes]   = useState([]);
  const [newDish, setNewDish] = useState('');
  const [notify, setNotify]   = useState({ show: false, message: '', type: '' });

  const showNotification = (msg, type) => {
    setNotify({ show: true, message: msg, type });
    setTimeout(() => setNotify({ show: false, message: '', type: '' }), 3000);
  };

  const fetchDishes = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/api/dishes');
      setDishes(res.data);
    } catch {
      showNotification('Lỗi kết nối cơ sở dữ liệu!', 'error');
    }
  };

  useEffect(() => { fetchDishes(); }, []);

  const handleAddDish = async (e) => {
    e.preventDefault();
    if (!newDish.trim()) return;
    try {
      await axios.post('http://127.0.0.1:8000/api/dishes', { name: newDish });
      setNewDish('');
      showNotification('Đã thêm món ăn vào thực đơn!', 'success');
      fetchDishes();
    } catch {
      showNotification('Lỗi khi thêm món ăn', 'error');
    }
  };

  const handleDeleteDish = async (id, name) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa món "${name}" khỏi thực đơn?`)) {
      try {
        await axios.delete(`http://127.0.0.1:8000/api/dishes/${id}`);
        showNotification('Đã xóa món ăn thành công!', 'success');
        fetchDishes();
      } catch {
        showNotification('Lỗi khi xóa món ăn', 'error');
      }
    }
  };

  const isSuccess = notify.type === 'success';

  return (
    <div
      className="relative min-h-[calc(100vh-60px)] font-mono overflow-hidden px-6 py-9 transition-colors duration-300"
      style={{ background: 'var(--bg-page)' }}
    >

      {/* Background grid */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(0,245,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(0,245,255,1) 1px,transparent 1px)',
          backgroundSize: '40px 40px',
        }} />

      {/* Toast */}
      {notify.show && (
        <div className="fixed top-20 left-1/2 z-[1000] px-7 py-3 rounded-lg backdrop-blur-xl font-mono text-[13px] tracking-wide whitespace-nowrap animate-toast-in"
          style={{
            transform:  'translateX(-50%)',
            background: isSuccess ? 'rgba(6,255,165,0.1)'  : 'rgba(255,50,50,0.1)',
            border:     `1px solid ${isSuccess ? 'rgba(6,255,165,0.5)' : 'rgba(255,80,80,0.5)'}`,
            color:      isSuccess ? '#06ffa5' : '#ff6b6b',
            boxShadow:  `0 0 20px ${isSuccess ? 'rgba(6,255,165,0.2)' : 'rgba(255,50,50,0.2)'}`,
          }}>
          {isSuccess ? '✓ ' : '✕ '}{notify.message}
        </div>
      )}

      {/* Main card */}
      <div
        className="relative z-10 max-w-[680px] mx-auto rounded-2xl overflow-hidden backdrop-blur-2xl"
        style={{
          background: 'var(--bg-panel)',
          border: '1px solid var(--border-panel)',
          boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
        }}
      >
        {/* Top accent bar */}
        <div className="h-[2px]"
          style={{ background: 'linear-gradient(90deg,transparent,#00f5ff 40%,#ffd60a 60%,transparent)' }} />

        <div className="px-9 pt-9 pb-10">

          {/* Header */}
          <div className="text-center mb-9">
            <FaCrown className="mx-auto mb-3.5 text-[2rem] text-neon-gold"
              style={{ filter: 'drop-shadow(0 0 10px rgba(255,214,10,0.6))' }} />
            <h2 className="font-orbitron font-black text-[1.35rem] tracking-[4px] text-neon-cyan mb-2"
              style={{ textShadow: '0 0 20px rgba(0,245,255,0.4)' }}>
              QUẢN LÝ THỰC ĐƠN
            </h2>
            <p className="text-[11px] tracking-[2px] font-mono" style={{ color: 'var(--text-soft)' }}>
              Danh sách món ăn dùng để gắn nhãn cảm xúc AI
            </p>
            <div className="mx-auto mt-4 h-px w-24"
              style={{ background: 'linear-gradient(90deg,transparent,rgba(0,245,255,0.4),transparent)' }} />
          </div>

          {/* Add form */}
          <form onSubmit={handleAddDish} className="flex gap-3 mb-7">
            <div className="relative flex-1">
              <FaUtensils className="absolute top-1/2 left-[15px] -translate-y-1/2 text-[13px] pointer-events-none"
                style={{ color: 'var(--text-dim)' }} />
              <input
                type="text"
                placeholder="Nhập tên món ăn..."
                value={newDish}
                onChange={(e) => setNewDish(e.target.value)}
                className="w-full pl-[44px] pr-3.5 py-3.5 rounded-lg font-mono text-[13px] tracking-[0.5px] outline-none transition-all duration-200"
                style={{
                  background: 'var(--bg-card)',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-panel)',
                }}
              />
            </div>

            <button type="submit"
              className="relative overflow-hidden h-[46px] px-6 font-orbitron font-bold text-[11px] tracking-[2px] whitespace-nowrap rounded-lg cursor-pointer transition-all duration-300 hover:brightness-125"
              style={{
                background: 'rgba(0,245,255,0.1)',
                color: '#00f5ff',
                border: '1px solid rgba(0,245,255,0.45)',
                textShadow: '0 0 8px rgba(0,245,255,0.4)',
              }}>
              <span className="absolute top-[-50%] left-[-60%] w-[40%] h-[200%] pointer-events-none"
                style={{ background: 'rgba(255,255,255,0.05)', transform: 'skewX(-20deg)' }} />
              + THÊM
            </button>
          </form>

          {/* List label */}
          <div className="flex justify-between items-center mb-3 text-[10px] tracking-[3px] font-orbitron"
            style={{ color: 'var(--text-dim)' }}>
            <span>◈ DANH SÁCH MÓN ĂN</span>
            {dishes.length > 0 && (
              <span className="flex items-center">
                <LiveDot />
                <span style={{ color: 'rgba(6,255,165,0.6)' }}>{dishes.length} MÓN</span>
              </span>
            )}
          </div>

          {/* Dish list */}
          <div className="rounded-xl p-2 min-h-[80px]"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)' }}>
            {dishes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-9 gap-2.5">
                <span className="text-[1.8rem] opacity-20">◎</span>
                <p className="text-[12px] tracking-[2px] font-mono text-center" style={{ color: 'var(--text-soft)' }}>
                  CHƯA CÓ MÓN ĂN — HÃY THÊM MÓN MỚI
                </p>
              </div>
            ) : (
              dishes.map((dish, index) => (
                <div key={dish.id}
                  className="flex justify-between items-center px-3.5 py-3 rounded-md transition-colors duration-200 hover:bg-[rgba(0,245,255,0.04)] animate-dish-row-in last:border-b-0"
                  style={{
                    borderBottom: '1px solid var(--border-dim)',
                    animationDelay: `${index * 0.04}s`,
                  }}>
                  <div className="flex items-center gap-3">
                    <span className="font-orbitron text-[10px] min-w-[32px]"
                      style={{ color: 'rgba(255,214,10,0.6)' }}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="font-mono text-[14px] tracking-[0.5px]" style={{ color: 'var(--text-main)' }}>
                      {dish.name}
                    </span>
                  </div>

                  <button onClick={() => handleDeleteDish(dish.id, dish.name)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-mono text-[11px] tracking-wide whitespace-nowrap cursor-pointer transition-all duration-200 hover:brightness-125"
                    style={{
                      color: 'rgba(255,107,107,0.7)',
                      border: '1px solid rgba(255,60,60,0.3)',
                      background: 'transparent',
                    }}>
                    <FaTrash className="text-[11px]" /> XÓA
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer note */}
          {dishes.length > 0 && (
            <p className="mt-4 text-[10px] tracking-wide text-center font-mono" style={{ color: 'var(--text-soft)' }}>
              Món ăn sẽ xuất hiện trong danh sách chọn tại màn hình AI Camera
            </p>
          )}

        </div>
      </div>
    </div>
  );
};

export default ManageDishes;
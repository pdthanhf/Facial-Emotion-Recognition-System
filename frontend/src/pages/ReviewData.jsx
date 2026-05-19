import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CustomModal from '../components/CustomModal';
import { toast } from 'react-toastify';

const EMOTIONS = [
  { value: 'VUI VE',        label: '😄 VUI VE (Happy)'       },
  { value: 'BUON',          label: '😢 BUON (Sad)'            },
  { value: 'GIAN DU',       label: '😡 GIAN DU (Angry)'       },
  { value: 'NGAC NHIEN',    label: '😮 NGAC NHIEN (Surprise)' },
  { value: 'BINH THUONG',   label: '😐 BINH THUONG (Neutral)' },
  { value: 'KHONG CO KHACH',label: '❌ KHONG CO KHACH'        },
];

const Shine = () => (
  <span className="absolute top-[-50%] left-[-60%] w-[40%] h-[200%] pointer-events-none"
    style={{ background: 'rgba(255,255,255,0.05)', transform: 'skewX(-20deg)' }} />
);

const ActionBtn = ({ variant, onClick, children }) => {
  const styles = {
    approve: { color: '#06ffa5', background: 'rgba(6,255,165,0.07)', border: '1px solid rgba(6,255,165,0.4)' },
    delete:  { color: '#ff6b6b', background: 'rgba(255,50,50,0.07)',  border: '1px solid rgba(255,60,60,0.4)' },
  };
  return (
    <button onClick={onClick}
      className="relative overflow-hidden flex-1 py-[11px] font-orbitron font-bold text-[10px] tracking-[1.5px] rounded-lg cursor-pointer transition-all duration-300 hover:brightness-125"
      style={styles[variant]}>
      <Shine />{children}
    </button>
  );
};

const ReviewData = () => {
  const [reviews, setReviews]                   = useState([]);
  const [dropdownModal, setDropdownModal]       = useState({ isOpen: false, id: null });
  const [selectedEmotion, setSelectedEmotion]   = useState('');
  const [deleteModal, setDeleteModal]           = useState({ isOpen: false, id: null });

  const fetchReviews = async () => {
    try { const res = await axios.get('http://127.0.0.1:8000/api/review'); setReviews(res.data); }
    catch { toast.error('Lỗi tải danh sách chờ duyệt!'); }
  };

  useEffect(() => { fetchReviews(); }, []);

  const openEditModal = (id, currentEmotion) => {
    setDropdownModal({ isOpen: true, id });
    setSelectedEmotion(currentEmotion ? currentEmotion.toUpperCase() : '');
  };

  const handleConfirmEdit = async () => {
    if (!selectedEmotion) { toast.warning('Vui lòng chọn một cảm xúc!'); return; }
    try {
      await axios.put(`http://127.0.0.1:8000/api/review/${dropdownModal.id}`, { emotion: selectedEmotion });
      toast.success('Đã duyệt và cập nhật cảm xúc!');
      fetchReviews();
    } catch { toast.error('Lỗi khi duyệt ảnh!'); }
    setDropdownModal({ isOpen: false, id: null });
    setSelectedEmotion('');
  };

  const openDeleteModal     = (id) => setDeleteModal({ isOpen: true, id });
  const handleConfirmDelete = async () => {
    try {
      await axios.delete(`http://127.0.0.1:8000/api/review/${deleteModal.id}`);
      toast.success('Đã xóa ảnh không đạt yêu cầu!');
      fetchReviews();
    } catch { toast.error('Lỗi khi xóa ảnh!'); }
    setDeleteModal({ isOpen: false, id: null });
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
      <div className="relative z-10 text-center mb-9">
        <p className="text-[10px] tracking-[5px] font-mono mb-2.5" style={{ color: 'var(--text-dim)' }}>
          ◈ AI TRAINING PIPELINE
        </p>
        <h2 className="m-0 font-orbitron font-black text-[1.6rem] tracking-[4px] text-neon-cyan"
          style={{ textShadow: '0 0 20px rgba(0,245,255,0.4)' }}>
          DUYỆT ẢNH HUẤN LUYỆN AI
        </h2>
        <div className="mx-auto mt-3.5 mb-4 h-px w-40"
          style={{ background: 'linear-gradient(90deg,transparent,#00f5ff,transparent)' }} />
        {reviews.length > 0 && (
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-mono text-[10px] tracking-[2px] text-neon-gold"
              style={{ background: 'rgba(255,214,10,0.08)', border: '1px solid rgba(255,214,10,0.3)' }}>
              <span className="w-1.5 h-1.5 rounded-full animate-blink-dot"
                style={{ background: '#ffd60a', boxShadow: '0 0 6px #ffd60a' }} />
              {reviews.length} ẢNH ĐANG CHỜ DUYỆT
            </div>
          </div>
        )}
      </div>

      {/* Empty state */}
      {reviews.length === 0 ? (
        <div className="relative z-10 flex flex-col items-center justify-center mt-20 text-center gap-2.5">
          <span className="text-[3rem] block mb-4 animate-empty-float">✦</span>
          <p className="font-orbitron text-[14px] tracking-[3px] mb-2.5" style={{ color: 'var(--text-dim)' }}>
            HÀNG ĐỢI TRỐNG
          </p>
          <p className="text-[12px] tracking-wide font-mono" style={{ color: 'var(--text-soft)' }}>
            Tuyệt vời — không có ảnh nào đang chờ duyệt.
          </p>
        </div>
      ) : (
        /* Card grid */
        <div className="relative z-10 flex flex-wrap gap-6 justify-center">
          {reviews.map((item) => (
            <div key={item.id}
              className="w-[300px] rounded-2xl overflow-hidden backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 group"
              style={{
                background: 'var(--bg-panel)',
                border: '1px solid var(--border-panel)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              }}>

              {/* Image */}
              <div className="relative">
                <img src={item.url} alt="Bằng chứng"
                  className="w-full h-[200px] object-cover block transition-[filter] duration-300 group-hover:brightness-105"
                  style={{ borderBottom: '1px solid var(--border-dim)' }} />
                <div className="absolute top-2.5 right-2.5 font-mono text-[10px] tracking-wide rounded px-1.5 py-0.5 backdrop-blur-md"
                  style={{ color: 'rgba(0,245,255,0.7)', background: 'rgba(0,0,0,0.65)', border: '1px solid rgba(0,245,255,0.2)' }}>
                  #{String(item.id).padStart(4, '0')}
                </div>
              </div>

              {/* Card body */}
              <div className="p-4">

                {/* Dish + time */}
                <div className="rounded-lg px-3 py-2.5 mb-3"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)' }}>
                  <p className="text-[11px] tracking-[2px] mb-1 font-mono" style={{ color: 'var(--text-soft)' }}>MÓN ĂN</p>
                  <p className="text-[14px] font-semibold tracking-wide mb-1" style={{ color: 'var(--text-main)' }}>
                    {item.dish}
                  </p>
                  <p className="text-[10px] tracking-wide font-mono" style={{ color: 'var(--text-soft)' }}>
                    {item.time}
                  </p>
                </div>

                {/* Emotion readout */}
                <div className="flex items-center justify-between rounded-lg px-3 py-2.5 mb-4"
                  style={{ background: 'rgba(255,50,50,0.06)', border: '1px solid rgba(255,60,60,0.2)' }}>
                  <div>
                    <p className="text-[10px] tracking-[2px] mb-0.5 font-mono" style={{ color: 'rgba(255,120,120,0.7)' }}>AI ĐOÁN</p>
                    <p className="font-orbitron font-bold text-[14px] tracking-wide" style={{ color: '#ff6b6b', textShadow: '0 0 10px rgba(255,50,50,0.4)' }}>
                      {item.emotion}
                    </p>
                  </div>
                  <span className="text-[20px] opacity-50">◎</span>
                </div>

                {/* Action buttons */}
                <div className="flex gap-2.5">
                  <ActionBtn variant="approve" onClick={() => openEditModal(item.id, item.emotion)}>✓ DUYỆT</ActionBtn>
                  <ActionBtn variant="delete"  onClick={() => openDeleteModal(item.id)}>✕ XÓA</ActionBtn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dropdown Emotion Modal */}
      {dropdownModal.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center backdrop-blur-[8px]"
          style={{ background: 'rgba(2,8,16,0.85)' }}>
          <div className="w-[400px] max-w-[90%] rounded-xl px-8 py-8 text-center"
            style={{
              background: 'var(--bg-panel)',
              border: '1px solid var(--border-panel)',
              boxShadow: '0 10px 40px rgba(0,245,255,0.15)',
            }}>
            <h3 className="font-orbitron tracking-[2px] mt-0 mb-2 text-[15px] text-neon-cyan">
              ĐIỀU CHỈNH CẢM XÚC
            </h3>
            <p className="text-[12px] font-mono mb-0" style={{ color: 'var(--text-soft)' }}>
              Chọn cảm xúc chuẩn xác để AI học hỏi:
            </p>

            {/* Dropdown */}
            <div className="relative my-5">
              <select
                value={selectedEmotion}
                onChange={(e) => setSelectedEmotion(e.target.value)}
                className="w-full px-4 py-3.5 rounded-lg appearance-none font-mono font-bold text-[15px] outline-none cursor-pointer transition-all duration-300"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-panel)',
                  color: '#ffd60a',
                }}>
                <option value="" disabled style={{ background: 'var(--bg-panel)', color: 'var(--text-main)' }}>
                  -- Chọn Cảm Xúc Chuẩn --
                </option>
                {EMOTIONS.map(({ value, label }) => (
                  <option key={value} value={value} style={{ background: 'var(--bg-panel)', color: 'var(--text-main)' }}>
                    {label}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2">
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                  <path d="M0 0l5 6 5-6z" fill="#00f5ff" />
                </svg>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-center gap-3.5 mt-2.5">
              <button onClick={() => setDropdownModal({ isOpen: false, id: null })}
                className="px-5 py-2.5 rounded-md cursor-pointer font-orbitron font-bold text-[11px] tracking-wide transition-all duration-300 hover:brightness-125"
                style={{ background: 'transparent', border: '1px solid var(--border-panel)', color: 'var(--text-soft)' }}>
                HỦY BỎ
              </button>
              <button onClick={handleConfirmEdit}
                className="px-6 py-2.5 rounded-md cursor-pointer font-orbitron font-bold text-[11px] tracking-wide transition-all duration-300 hover:brightness-125"
                style={{ background: 'transparent', border: '1px solid rgba(0,245,255,0.4)', color: '#00f5ff' }}>
                CẬP NHẬT
              </button>
            </div>
          </div>
        </div>
      )}

      <CustomModal
        isOpen={deleteModal.isOpen}
        type="confirm"
        title="XÓA ẢNH NÀY?"
        message="Bức ảnh này sẽ bị xóa vĩnh viễn khỏi hệ thống và không được dùng để huấn luyện AI nữa. Bạn có chắc chắn không?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, id: null })}
      />
    </div>
  );
};

export default ReviewData;
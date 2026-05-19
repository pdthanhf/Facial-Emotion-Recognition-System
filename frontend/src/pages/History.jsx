import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaTrash, FaHistory, FaImages, FaListAlt, FaEye, FaTimes } from 'react-icons/fa';
import CustomModal from '../components/CustomModal';

/* ─── Sub-components ── */

const TabBtn = ({ active, onClick, icon: Icon, label }) => (
  <button
    onClick={onClick}
    className="relative overflow-hidden flex items-center gap-2 px-6 py-2.5 rounded-lg font-orbitron font-bold text-[10px] tracking-[1.5px] cursor-pointer transition-all duration-300"
    style={active ? {
      background: 'rgba(0,245,255,0.1)',
      border: '1px solid rgba(0,245,255,0.6)',
      color: '#00f5ff',
      boxShadow: '0 0 18px rgba(0,245,255,0.2)',
      textShadow: '0 0 8px rgba(0,245,255,0.5)',
    } : {
      background: 'var(--bg-panel)',
      border: '1px solid var(--border-panel)',
      color: 'var(--text-soft)',
    }}
  >
    <span className="absolute top-[-50%] left-[-60%] w-[40%] h-[200%] pointer-events-none"
      style={{ background: 'rgba(255,255,255,0.05)', transform: 'skewX(-20deg)' }} />
    <Icon />{label}
  </button>
);

const IconBtn = ({ onClick, title, variant, children }) => {
  const styles = {
    preview: { color: 'rgba(0,245,255,0.7)', border: '1px solid rgba(0,245,255,0.3)', marginRight: '8px' },
    delete:  { color: 'rgba(255,107,107,0.7)', border: '1px solid rgba(255,60,60,0.3)' },
  };
  return (
    <button onClick={onClick} title={title}
      className="bg-transparent w-8 h-8 rounded-md inline-flex items-center justify-center text-[12px] cursor-pointer transition-all duration-200 hover:brightness-125"
      style={styles[variant]}>
      {children}
    </button>
  );
};

const DeleteFullBtn = ({ onClick }) => (
  <button onClick={onClick}
    className="w-full py-2.5 mt-3 rounded-lg flex items-center justify-center gap-1.5 font-mono text-[11px] tracking-wide cursor-pointer transition-all duration-200 hover:brightness-125"
    style={{ color: 'rgba(255,107,107,0.7)', border: '1px solid rgba(255,60,60,0.3)', background: 'transparent' }}>
    <FaTrash className="text-[11px]" /> XÓA ẢNH
  </button>
);

const LiveDot = () => (
  <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 animate-blink-dot"
    style={{ background: '#06ffa5', boxShadow: '0 0 6px #06ffa5' }} />
);

/* ─── Main component ── */

const History = () => {
  const [activeTab, setActiveTab]       = useState('logs');
  const [logs, setLogs]                 = useState([]);
  const [images, setImages]             = useState([]);
  const [notify, setNotify]             = useState({ show: false, message: '', type: '' });
  const [deleteModal, setDeleteModal]   = useState({ isOpen: false, id: null, type: '' });
  const [previewModal, setPreviewModal] = useState({ isOpen: false, data: null });

  const showNotification = (msg, type) => {
    setNotify({ show: true, message: msg, type });
    setTimeout(() => setNotify({ show: false, message: '', type: '' }), 3000);
  };

  const fetchLogs   = async () => { try { const res = await axios.get('http://127.0.0.1:8000/api/history/logs');   setLogs(res.data);   } catch (err) { console.error(err); } };
  const fetchImages = async () => { try { const res = await axios.get('http://127.0.0.1:8000/api/history/images'); setImages(res.data); } catch (err) { console.error(err); } };

  useEffect(() => { if (activeTab === 'logs') fetchLogs(); else fetchImages(); }, [activeTab]);

  const confirmDelete = (id, type) => setDeleteModal({ isOpen: true, id, type });

  const executeDelete = async () => {
    try {
      await axios.delete(`http://127.0.0.1:8000/api/history/${deleteModal.id}`);
      showNotification('Đã xóa dữ liệu thành công!', 'success');
      if (deleteModal.type === 'logs') fetchLogs(); else fetchImages();
    } catch { showNotification('Lỗi khi xóa dữ liệu!', 'error'); }
    setDeleteModal({ isOpen: false, id: null, type: '' });
  };

  const isSuccess  = notify.type === 'success';
  const closePreview = () => setPreviewModal({ isOpen: false, data: null });

  const previewMeta = previewModal.data ? [
    { label: 'MÓN ĂN',    value: previewModal.data.dish,    color: 'var(--text-main)' },
    { label: 'CẢM XÚC',   value: previewModal.data.emotion, color: '#00f5ff' },
    { label: 'THỜI GIAN', value: `${previewModal.data.time} · ${previewModal.data.date}`, color: 'var(--text-soft)' },
  ] : [];

  const TH_COLS = ['THỜI GIAN', 'MÓN ĂN', 'CẢM XÚC', 'LOẠI LƯU', 'HÀNH ĐỘNG'];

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

      {/* Toast */}
      {notify.show && (
        <div className="fixed top-20 left-1/2 z-[1000] px-6 py-2.5 rounded-lg backdrop-blur-xl font-mono text-[12px] tracking-wide whitespace-nowrap animate-toast-in"
          style={{
            transform:  'translateX(-50%)',
            background: isSuccess ? 'rgba(6,255,165,0.1)'  : 'rgba(255,50,50,0.1)',
            border:     `1px solid ${isSuccess ? 'rgba(6,255,165,0.5)' : 'rgba(255,80,80,0.5)'}`,
            color:      isSuccess ? '#06ffa5' : '#ff6b6b',
            boxShadow:  `0 0 18px ${isSuccess ? 'rgba(6,255,165,0.2)' : 'rgba(255,50,50,0.2)'}`,
          }}>
          {isSuccess ? '✓ ' : '✕ '}{notify.message}
        </div>
      )}

      {/* Page header */}
      <div className="relative z-10 text-center mb-8">
        <p className="text-[10px] tracking-[5px] mb-2.5 font-mono" style={{ color: 'var(--text-dim)' }}>
          ◈ DATA MANAGEMENT
        </p>
        <h2 className="flex items-center justify-center gap-3 m-0 font-orbitron font-black text-[1.45rem] tracking-[4px] text-neon-cyan"
          style={{ textShadow: '0 0 20px rgba(0,245,255,0.4)' }}>
          <FaHistory className="text-[1.2rem]" /> QUẢN LÝ LỊCH SỬ HỆ THỐNG
        </h2>
        <div className="mx-auto mt-3.5 h-px w-40"
          style={{ background: 'linear-gradient(90deg,transparent,#00f5ff,transparent)' }} />
      </div>

      {/* Tab switcher */}
      <div className="relative z-10 flex justify-center gap-3.5 mb-7">
        <TabBtn active={activeTab === 'logs'}   onClick={() => setActiveTab('logs')}   icon={FaListAlt} label="NHẬT KÝ VĂN BẢN" />
        <TabBtn active={activeTab === 'images'} onClick={() => setActiveTab('images')} icon={FaImages}  label="KHO ẢNH TRAIN AI" />
      </div>

      {/* ── TAB 1: LOGS ── */}
      {activeTab === 'logs' && (
        <div className="relative z-10 rounded-2xl overflow-hidden backdrop-blur-xl"
          style={{
            background: 'var(--bg-panel)',
            border: '1px solid var(--border-panel)',
            boxShadow: '0 8px 40px rgba(0,0,0,0.3)',
          }}>

          {/* Header bar */}
          <div className="flex justify-between items-center px-5 py-3.5"
            style={{ borderBottom: '1px solid var(--border-dim)' }}>
            <span className="text-[9px] tracking-[3px] font-orbitron" style={{ color: 'var(--text-dim)' }}>
              ◈ AUTO LOG — NHẬT KÝ NHẬN DIỆN
            </span>
            {logs.length > 0 && (
              <span className="flex items-center text-[10px] font-mono">
                <LiveDot />
                <span style={{ color: 'rgba(6,255,165,0.6)' }}>{logs.length} BẢN GHI</span>
              </span>
            )}
          </div>

          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <span className="text-[2rem] opacity-[0.15]">◎</span>
              <p className="text-[12px] tracking-[2px] font-mono" style={{ color: 'var(--text-soft)' }}>CHƯA CÓ NHẬT KÝ NÀO</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    {TH_COLS.map((col, i) => (
                      <th key={col}
                        className={`px-4 py-3.5 font-orbitron font-bold text-[9px] tracking-[2px] whitespace-nowrap ${i === TH_COLS.length - 1 ? 'text-center' : 'text-left'}`}
                        style={{ color: 'var(--text-dim)', borderBottom: '1px solid var(--border-panel)' }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}
                      className="transition-colors duration-200 hover:bg-[rgba(0,245,255,0.03)] last:border-b-0"
                      style={{ borderBottom: '1px solid var(--border-dim)' }}>
                      <td className="px-4 py-3.5 font-mono text-[12px] whitespace-nowrap align-middle" style={{ color: 'var(--text-soft)' }}>
                        {log.time} · {log.date}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[12px] align-middle" style={{ color: 'var(--text-main)' }}>
                        {log.dish}
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <span className="font-orbitron font-bold text-[11px] tracking-wide text-neon-cyan"
                          style={{ textShadow: '0 0 8px rgba(0,245,255,0.4)' }}>
                          {log.emotion}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        {log.type === 'auto' ? (
                          <span className="text-[10px] tracking-wide px-2 py-0.5 rounded font-mono"
                            style={{ color: 'var(--text-soft)', background: 'var(--bg-card)', border: '1px solid var(--border-dim)' }}>
                            AUTO
                          </span>
                        ) : (
                          <span className="text-[10px] tracking-wide px-2 py-0.5 rounded font-mono"
                            style={{ color: '#06ffa5', background: 'rgba(6,255,165,0.07)', border: '1px solid rgba(6,255,165,0.25)' }}>
                            MANUAL
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap align-middle">
                        {log.url && (
                          <IconBtn variant="preview" title="Xem ảnh chụp" onClick={() => setPreviewModal({ isOpen: true, data: log })}>
                            <FaEye />
                          </IconBtn>
                        )}
                        <IconBtn variant="delete" title="Xóa dữ liệu" onClick={() => confirmDelete(log.id, 'logs')}>
                          <FaTrash />
                        </IconBtn>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: IMAGES ── */}
      {activeTab === 'images' && (
        <div className="relative z-10">
          {images.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3.5">
              <span className="text-[2.5rem] opacity-[0.15]">◎</span>
              <p className="text-[12px] tracking-[2px] font-mono" style={{ color: 'var(--text-soft)' }}>
                CHƯA CÓ ẢNH NÀO ĐƯỢC DUYỆT
              </p>
            </div>
          ) : (
            <>
              <p className="text-center mb-5 text-[10px] tracking-[3px] font-orbitron" style={{ color: 'var(--text-dim)' }}>
                <LiveDot />
                <span style={{ color: 'rgba(6,255,165,0.55)' }}>{images.length} ẢNH TRONG KHO</span>
              </p>
              <div className="flex flex-wrap gap-5 justify-center">
                {images.map((img) => (
                  <div key={img.id}
                    className="w-[240px] rounded-[13px] overflow-hidden backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 group"
                    style={{
                      background: 'var(--bg-panel)',
                      border: '1px solid var(--border-panel)',
                      boxShadow: '0 8px 28px rgba(0,0,0,0.3)',
                    }}>
                    <img src={img.url} alt="Train Data"
                      className="w-full h-[175px] object-cover block cursor-pointer transition-[filter] duration-300 group-hover:brightness-105"
                      style={{ borderBottom: '1px solid var(--border-dim)' }}
                      onClick={() => setPreviewModal({ isOpen: true, data: img })} />
                    <div className="p-3.5">
                      <p className="font-orbitron font-bold text-[12px] tracking-wide mb-1.5 text-neon-green"
                        style={{ textShadow: '0 0 8px rgba(6,255,165,0.4)' }}>
                        {img.emotion}
                      </p>
                      <p className="font-mono text-[12px] mb-1" style={{ color: 'var(--text-main)' }}>{img.dish}</p>
                      <p className="font-mono text-[10px] tracking-wide" style={{ color: 'var(--text-soft)' }}>
                        {img.time} · {img.date}
                      </p>
                      <DeleteFullBtn onClick={() => confirmDelete(img.id, 'images')} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* ── Preview Modal ── */}
      {previewModal.isOpen && previewModal.data && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-[10px] animate-overlay-in"
          onClick={closePreview}>
          <div className="relative w-[500px] max-w-[92%] rounded-2xl overflow-hidden animate-modal-in"
            style={{
              background: 'var(--bg-panel)',
              border: '1px solid var(--border-panel)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
            }}
            onClick={(e) => e.stopPropagation()}>
            <div className="h-[2px]"
              style={{ background: 'linear-gradient(90deg,transparent,#00f5ff 40%,#ffd60a 60%,transparent)' }} />
            <div className="px-7 pt-7 pb-8">
              <div className="flex justify-between items-center mb-5">
                <span className="font-orbitron text-[11px] tracking-[3px] text-neon-gold">◈ ẢNH BẰNG CHỨNG</span>
                <button onClick={closePreview}
                  className="bg-transparent border-none text-[18px] cursor-pointer p-1 transition-colors duration-200"
                  style={{ color: 'rgba(255,107,107,0.7)' }}>
                  <FaTimes />
                </button>
              </div>
              <div className="rounded-xl overflow-hidden mb-5"
                style={{ border: '1px solid var(--border-panel)' }}>
                <img src={previewModal.data.url} alt="Bằng chứng" className="w-full block" />
              </div>
              <div className="rounded-xl px-4 py-4 flex flex-col gap-2.5"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)' }}>
                {previewMeta.map(({ label, value, color }) => (
                  <div key={label} className="flex gap-3 items-baseline">
                    <span className="font-orbitron text-[9px] tracking-[2px] min-w-[90px]" style={{ color: 'var(--text-dim)' }}>
                      {label}
                    </span>
                    <span className="font-mono font-semibold text-[13px]" style={{ color }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <CustomModal
        isOpen={deleteModal.isOpen}
        type="confirm"
        title="XÁC NHẬN XÓA"
        message="Bạn có chắc chắn muốn xóa dữ liệu này vĩnh viễn không? Hành động này không thể hoàn tác."
        onConfirm={executeDelete}
        onCancel={() => setDeleteModal({ isOpen: false, id: null, type: '' })}
      />
    </div>
  );
};

export default History;
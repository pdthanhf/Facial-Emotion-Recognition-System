import React, { useState, useEffect } from 'react';

const CustomModal = ({ isOpen, type, title, message, defaultValue, onConfirm, onCancel }) => {
  const [inputValue, setInputValue] = useState('');

  // Cập nhật giá trị ô nhập chữ nếu có
  useEffect(() => {
    if (isOpen) setInputValue(defaultValue || '');
  }, [isOpen, defaultValue]);

  if (!isOpen) return null;

  // Tự động đổi màu Tiêu đề và Nút bấm dựa theo loại thông báo
  let titleColor = '#f1c40f'; // Vàng mặc định
  let btnConfirmColor = '#f1c40f'; 
  let btnConfirmText = 'Xác nhận';

  if (type === 'error') {
    titleColor = '#e74c3c'; // Đỏ
    btnConfirmColor = '#e74c3c';
    btnConfirmText = 'ĐÓNG';
  } else if (type === 'success') {
    titleColor = '#2ecc71'; // Xanh lá
    btnConfirmColor = '#2ecc71';
    btnConfirmText = 'TUYỆT VỜI';
  } else if (type === 'warning') {
    titleColor = '#e67e22'; // Cam
    btnConfirmColor = '#e67e22';
    btnConfirmText = 'ĐÃ HIỂU';
  } else if (type === 'prompt') {
    btnConfirmColor = '#3498db'; // Xanh dương
    btnConfirmText = 'CẬP NHẬT';
  } else if (type === 'confirm') {
    btnConfirmColor = '#e74c3c'; // Đỏ
    btnConfirmText = 'XÁC NHẬN XÓA';
  }

  // Các loại thông báo chỉ cần nút Đóng (Không cần nút Hủy)
  const isAlertMode = ['error', 'success', 'warning'].includes(type);

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <h3 style={{ ...titleStyle, color: titleColor }}>{title}</h3>
        <p style={messageStyle}>{message}</p>
        
        {/* Nếu là dạng yêu cầu nhập chữ (Prompt) thì hiện ô input */}
        {type === 'prompt' && (
          <input 
            type="text" 
            value={inputValue} 
            onChange={(e) => setInputValue(e.target.value)}
            style={inputStyle}
            autoFocus
          />
        )}

        <div style={btnContainer}>
          {/* Ẩn nút Hủy bỏ nếu chỉ là thông báo (Alert) */}
          {!isAlertMode && (
            <button onClick={onCancel} style={btnCancel}>Hủy bỏ</button>
          )}
          
          <button 
            onClick={() => onConfirm(type === 'prompt' ? inputValue : null)} 
            style={{ ...btnConfirm, background: btnConfirmColor, color: (type === 'warning' || type === 'prompt') ? 'white' : '#1e272e' }}
          >
            {btnConfirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- CSS Thiết kế sang trọng ---
const overlayStyle = { 
  position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
  background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', 
  display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 99999 
};
const modalStyle = { 
  background: 'linear-gradient(135deg, #1e272e 0%, #2c3e50 100%)', 
  padding: '40px', borderRadius: '20px', width: '450px', 
  border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 50px rgba(0,0,0,0.8)', 
  color: 'white', textAlign: 'center' 
};
const titleStyle = { margin: '0 0 15px 0', fontSize: '24px', textTransform: 'uppercase', letterSpacing: '1px' };
const messageStyle = { color: '#bdc3c7', marginBottom: '30px', fontSize: '17px', lineHeight: '1.6' };
const inputStyle = { 
  width: '100%', padding: '15px', marginBottom: '25px', borderRadius: '10px', 
  border: '1px solid #7f8fa6', background: '#00000050', color: '#f1c40f', 
  fontSize: '18px', boxSizing: 'border-box', textAlign: 'center', fontWeight: 'bold', outline: 'none'
};
const btnContainer = { display: 'flex', justifyContent: 'center', gap: '20px' };
const btnCancel = { padding: '12px 30px', background: 'transparent', color: '#bdc3c7', border: '1px solid #bdc3c7', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', transition: '0.3s', fontSize: '15px' };
const btnConfirm = { padding: '12px 30px', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', transition: '0.3s', fontSize: '15px' };

export default CustomModal;
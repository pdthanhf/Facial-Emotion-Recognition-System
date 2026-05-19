import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaEye, FaEyeSlash } from 'react-icons/fa'; // Import Icon con mắt

const Login = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // Bước 1: Nhập Pass | Bước 2: Nhập OTP
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Xử lý gửi tài khoản mật khẩu để lấy mã OTP
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/login/request-otp', { username, password });
      if (res.data.success) {
        alert("Mã xác minh đã được gửi vào Email của bạn!");
        setStep(2); // Chuyển sang màn hình nhập mã OTP
      } else {
        alert(res.data.message);
      }
    } catch (error) {
      alert('Lỗi kết nối đến máy chủ Backend!');
    } finally {
      setLoading(false);
    }
  };

  // Xử lý kiểm tra mã OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/login/verify-otp', { username, otp });
      if (res.data.success) {
        localStorage.setItem('adminToken', res.data.token);
        navigate('/'); // Đăng nhập thành công, vào trang chủ
      } else {
        alert(res.data.message);
      }
    } catch (error) {
      alert('Lỗi xác minh mã OTP!');
    } finally {
      setLoading(false);
    }
  };

  // Nút Thoát
  const handleExit = () => {
    if (window.confirm("Bạn có chắc chắn muốn thoát khỏi hệ thống?")) {
      window.location.href = "https://google.com";
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#2c3e50', fontFamily: 'Arial' }}>
      <div style={{ background: '#ecf0f1', padding: '40px', borderRadius: '15px', width: '380px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
        
        <h2 style={{ color: '#2c3e50', textAlign: 'center', marginBottom: '30px', fontWeight: 'bold' }}>
          {step === 1 ? "ĐĂNG NHẬP QUẢN TRỊ" : "XÁC MINH BẢO MẬT"}
        </h2>
        
        {/* ================= BƯỚC 1: NHẬP MẬT KHẨU ================= */}
        {step === 1 && (
          <form onSubmit={handleRequestOTP}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ fontWeight: 'bold', color: '#34495e' }}>Tài khoản:</label>
              <input 
                type="text" value={username} onChange={(e) => setUsername(e.target.value)} 
                style={{ width: '100%', padding: '12px', marginTop: '5px', borderRadius: '5px', border: '1px solid #bdc3c7', boxSizing: 'border-box', fontSize: '16px' }}
                required 
              />
            </div>
            
            <div style={{ marginBottom: '25px', position: 'relative' }}>
              <label style={{ fontWeight: 'bold', color: '#34495e' }}>Mật khẩu:</label>
              <input 
                type={showPassword ? "text" : "password"} 
                value={password} onChange={(e) => setPassword(e.target.value)} 
                style={{ width: '100%', padding: '12px', marginTop: '5px', borderRadius: '5px', border: '1px solid #bdc3c7', boxSizing: 'border-box', fontSize: '16px' }}
                required 
              />
              {/* Nút con mắt */}
              <span 
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '15px', top: '38px', cursor: 'pointer', color: '#7f8c8d', fontSize: '18px' }}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>

            <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', background: '#2980b9', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', marginBottom: '15px' }}>
              {loading ? "ĐANG GỬI MÃ..." : "ĐĂNG NHẬP"}
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
              <span style={{ color: '#e74c3c', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }} onClick={() => alert('Vui lòng liên hệ Kỹ thuật viên (Thành) để cấp lại mật khẩu mới.')}>
                Quên mật khẩu?
              </span>
              <span style={{ color: '#7f8c8d', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }} onClick={handleExit}>
                Thoát ra
              </span>
            </div>
          </form>
        )}

        {/* ================= BƯỚC 2: NHẬP MÃ OTP ================= */}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP}>
            <p style={{ textAlign: 'center', color: '#7f8c8d', marginBottom: '20px' }}>
              Hệ thống đã gửi mã OTP gồm 6 chữ số vào Email của bạn. Vui lòng kiểm tra hộp thư.
            </p>

            <div style={{ marginBottom: '25px' }}>
              <input 
                type="text" placeholder="Nhập mã OTP 6 số..." 
                value={otp} onChange={(e) => setOtp(e.target.value)} 
                style={{ width: '100%', padding: '15px', borderRadius: '5px', border: '2px solid #2980b9', boxSizing: 'border-box', fontSize: '20px', textAlign: 'center', letterSpacing: '5px', fontWeight: 'bold' }}
                required maxLength={6}
              />
            </div>

            <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', background: '#27ae60', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer', marginBottom: '15px' }}>
              {loading ? "ĐANG XÁC MINH..." : "XÁC NHẬN VÀ VÀO HỆ THỐNG"}
            </button>

            <p style={{ textAlign: 'center', color: '#3498db', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setStep(1)}>
              Quay lại đăng nhập
            </p>
          </form>
        )}

      </div>
    </div>
  );
};

export default Login;
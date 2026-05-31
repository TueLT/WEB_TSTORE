import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import apiClient from '../services/api';

// 1. Tạo luật validate bằng Yup
const schema = yup.object({
  email: yup.string().email('Email không đúng định dạng').required('Vui lòng nhập email'),
  password: yup.string().min(6, 'Mật khẩu phải từ 6 ký tự').required('Vui lòng nhập mật khẩu'),
}).required();

export default function LoginPage() {
  const navigate = useNavigate();
  
  // 2. Móc hàm login từ kho Zustand ra xài
  const { login } = useAuthStore();

  // 3. Khởi tạo Form
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  });

  // 4. Hàm chạy khi bấm nút Submit và không có lỗi validation
  const onSubmit = async (data) => {
    try {
      console.log('Dữ liệu form:', data);
      
      // Đoạn này gọi API thật bằng Axios (tạm thời comment lại vì chưa có API thật)
      // const response = await apiClient.post('/auth/login', data);
      
      // Giả lập API trả về thông tin user thành công sau 1 giây
      const fakeResponse = { name: 'Admin', email: data.email, token: 'xyz123' };
      localStorage.setItem('token', fakeResponse.token); // Lưu token vào trình duyệt
      
      // Cập nhật State toàn cục
      login({ name: fakeResponse.name, email: fakeResponse.email });

      alert('Đăng nhập thành công!');
      navigate('/'); // Chuyển hướng về trang chủ
      
    } catch (error) {
      alert('Đăng nhập thất bại!');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
      <h2>🔐 Đăng Nhập Hệ Thống</h2>
      
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        
        {/* Ô Email */}
        <div>
          <label>Email:</label>
          <input 
            type="email" 
            {...register('email')} 
            style={{ width: '100%', padding: '8px', marginTop: '5px' }} 
          />
          {/* Hiện lỗi nếu có */}
          <p style={{ color: 'red', margin: '5px 0 0' }}>{errors.email?.message}</p>
        </div>

        {/* Ô Password */}
        <div>
          <label>Mật khẩu:</label>
          <input 
            type="password" 
            {...register('password')} 
            style={{ width: '100%', padding: '8px', marginTop: '5px' }} 
          />
          <p style={{ color: 'red', margin: '5px 0 0' }}>{errors.password?.message}</p>
        </div>
    
        {/* Nút Submit */}
        <button type="submit" style={{ padding: '10px', background: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer' }}>
          Đăng Nhập
        </button>
      </form>
    </div>
  );
}
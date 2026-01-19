import { useState } from 'react';
import { useRouter } from 'next/router';
import { api } from '@/lib/api';
import { saveAuth } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const next = typeof router.query.next === 'string' ? router.query.next : '/';
  const [role, setRole] = useState<string>(typeof router.query.role === 'string' ? router.query.role : 'staff');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.auth.login(role, password);
      saveAuth(result.token, result.role);
      router.replace(next);
    } catch (err: any) {
      setError('로그인 실패: 비밀번호를 확인하세요');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-2">로그인</h1>
        <p className="text-sm text-gray-500 mb-6">접수/진료실은 스태프, 설정은 관리자 권한이 필요합니다.</p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">역할</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full border rounded px-3 py-2"
            >
              <option value="staff">스태프(접수/진료실)</option>
              <option value="admin">관리자</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded px-3 py-2"
              placeholder="비밀번호 입력"
            />
          </div>
          {error && <div className="text-sm text-red-600">{error}</div>}
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300"
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </div>
      </div>
    </div>
  );
}

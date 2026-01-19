import { useAuth, clearAuth } from '@/lib/auth';

export default function Home() {
  const { auth } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Clinic Queue Console</h1>
            <p className="text-gray-500">접수, 진료실, 관리자 화면으로 이동하세요.</p>
          </div>
          <div className="flex items-center space-x-3">
            {auth ? (
              <>
                <span className="text-sm text-gray-600">권한: {auth.role}</span>
                <button
                  onClick={() => {
                    clearAuth();
                    window.location.reload();
                  }}
                  className="px-3 py-2 rounded bg-gray-200"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <a className="px-4 py-2 bg-blue-600 text-white rounded" href="/login">
                로그인
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-semibold">접수</h2>
            <p className="text-sm text-gray-500 mb-4">대기열 관리, 보류, 메모</p>
            <a className="px-4 py-2 bg-blue-600 text-white rounded" href="/desk">/desk 이동</a>
          </div>
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-semibold">진료실</h2>
            <p className="text-sm text-gray-500 mb-4">다음 호출, 재호출, 상태 전환</p>
            <a className="px-4 py-2 bg-blue-600 text-white rounded" href="/doctor">/doctor 이동</a>
          </div>
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-semibold">관리자</h2>
            <p className="text-sm text-gray-500 mb-4">멘트/테마/미디어 관리</p>
            <a className="px-4 py-2 bg-gray-800 text-white rounded" href="/admin">/admin 이동</a>
          </div>
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-semibold">DID</h2>
            <p className="text-sm text-gray-500 mb-4">별도 디스플레이 앱</p>
            <div className="text-sm text-gray-600">http://localhost:3001</div>
          </div>
        </div>
      </div>
    </div>
  );
}

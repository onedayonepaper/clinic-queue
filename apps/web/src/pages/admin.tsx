import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useRequireRole } from '@/lib/auth';

export default function AdminPage() {
  const CLINIC_ID = process.env.NEXT_PUBLIC_CLINIC_ID || '00000000-0000-4000-8000-000000000001';
  useRequireRole(['admin']);

  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [ttsTemplate, setTtsTemplate] = useState('{name}님 {room}으로 들어와 주세요');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [mediaItems, setMediaItems] = useState<any[]>([]);
  const [playlist, setPlaylist] = useState<any[]>([]);
  const [newMedia, setNewMedia] = useState({
    kind: 'IMAGE',
    title: '',
    src: '',
    durationS: 10,
  });

  useEffect(() => {
    fetchSettings();
    fetchMedia();
    fetchPlaylist();
  }, []);

  const fetchSettings = async () => {
    try {
      const settings = await api.settings.get(CLINIC_ID);
      setTtsEnabled(settings.ttsEnabled);
      setTtsTemplate(settings.ttsTemplate);
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMedia = async () => {
    try {
      const items = await api.media.list(CLINIC_ID);
      setMediaItems(items);
    } catch (error) {
      console.error('Failed to fetch media:', error);
    }
  };

  const fetchPlaylist = async () => {
    try {
      const items = await api.media.playlist(CLINIC_ID);
      setPlaylist(items);
    } catch (error) {
      console.error('Failed to fetch playlist:', error);
    }
  };

  const handleSaveSettings = async () => {
    try {
      await api.settings.update(CLINIC_ID, {
        ttsEnabled,
        ttsTemplate,
      });
      setMessage('설정이 저장되었습니다');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setMessage('저장 실패');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleTestTTS = () => {
    const utterance = new SpeechSynthesisUtterance(
      ttsTemplate.replace('{name}', '홍길동').replace('{room}', '1진료실')
    );
    utterance.lang = 'ko-KR';
    window.speechSynthesis.speak(utterance);
  };

  const handleCreateMedia = async () => {
    if (!newMedia.src.trim()) {
      setMessage('소스를 입력해주세요');
      setTimeout(() => setMessage(''), 2000);
      return;
    }
    try {
      await api.media.create({
        clinicId: CLINIC_ID,
        kind: newMedia.kind,
        title: newMedia.title || undefined,
        src: newMedia.src,
        durationS: newMedia.durationS || undefined,
      });
      setNewMedia({ kind: 'IMAGE', title: '', src: '', durationS: 10 });
      fetchMedia();
    } catch (error) {
      console.error('Failed to create media:', error);
      setMessage('미디어 등록 실패');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  const handleAddToPlaylist = async (mediaId: string) => {
    try {
      await api.media.playlistAdd({ clinicId: CLINIC_ID, mediaId });
      fetchPlaylist();
    } catch (error) {
      console.error('Failed to add playlist:', error);
      setMessage('플레이리스트 추가 실패');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  const handleRemoveFromPlaylist = async (mediaId: string) => {
    try {
      await api.media.playlistRemove(CLINIC_ID, mediaId);
      fetchPlaylist();
    } catch (error) {
      console.error('Failed to remove playlist:', error);
      setMessage('플레이리스트 제거 실패');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  const handleDeleteMedia = async (mediaId: string) => {
    if (!confirm('미디어를 삭제하시겠습니까?')) return;
    try {
      await api.media.remove(mediaId);
      fetchMedia();
      fetchPlaylist();
    } catch (error) {
      console.error('Failed to delete media:', error);
      setMessage('미디어 삭제 실패');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">관리자</h1>

        {message && (
          <div
            className={`mb-4 p-4 rounded ${
              message.includes('저장') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {message}
          </div>
        )}

        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">호출 멘트 설정</h2>
            <div className="space-y-4">
              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={ttsEnabled}
                    onChange={(e) => setTtsEnabled(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-gray-700">음성 안내 활성화</span>
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">멘트 템플릿</label>
                <input
                  type="text"
                  value={ttsTemplate}
                  onChange={(e) => setTtsTemplate(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                  placeholder="{name}님 {room}으로 들어와 주세요"
                />
                <div className="mt-2 text-sm text-gray-500">
                  사용 가능한 변수: {'{name}'} (환자 이름), {'{room}'} (진료실명)
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleSaveSettings}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  저장
                </button>
                <button
                  onClick={handleTestTTS}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  테스트 재생
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">미디어 라이브러리</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">종류</label>
                <select
                  value={newMedia.kind}
                  onChange={(e) => setNewMedia({ ...newMedia, kind: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="IMAGE">이미지</option>
                  <option value="VIDEO">비디오</option>
                  <option value="YOUTUBE">유튜브</option>
                  <option value="URL">웹 URL</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">제목</label>
                <input
                  type="text"
                  value={newMedia.title}
                  onChange={(e) => setNewMedia({ ...newMedia, title: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  placeholder="홍보 영상"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">소스 URL</label>
                <input
                  type="text"
                  value={newMedia.src}
                  onChange={(e) => setNewMedia({ ...newMedia, src: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">표시 시간(초)</label>
                <input
                  type="number"
                  value={newMedia.durationS}
                  onChange={(e) => setNewMedia({ ...newMedia, durationS: Number(e.target.value) })}
                  className="w-full border rounded px-3 py-2"
                  min={5}
                />
              </div>
            </div>
            <button
              onClick={handleCreateMedia}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              미디어 등록
            </button>

            <div className="mt-6 space-y-2">
              {mediaItems.length === 0 ? (
                <div className="text-sm text-gray-500">등록된 미디어가 없습니다</div>
              ) : (
                mediaItems.map((item) => (
                  <div key={item.id} className="border rounded px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{item.title || item.src}</div>
                      <div className="text-xs text-gray-500">{item.kind} · {item.durationS || 0}s</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleAddToPlaylist(item.id)}
                        className="px-3 py-1 bg-green-600 text-white rounded"
                      >
                        플레이리스트 추가
                      </button>
                      <button
                        onClick={() => handleDeleteMedia(item.id)}
                        className="px-3 py-1 bg-red-500 text-white rounded"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">대기실 플레이리스트</h2>
            <div className="space-y-2">
              {playlist.length === 0 ? (
                <div className="text-sm text-gray-500">플레이리스트가 비어 있습니다</div>
              ) : (
                playlist.map((item, index) => (
                  <div key={`${item.id}-${index}`} className="border rounded px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{item.title || item.src}</div>
                      <div className="text-xs text-gray-500">{item.kind}</div>
                    </div>
                    <button
                      onClick={() => handleRemoveFromPlaylist(item.id)}
                      className="px-3 py-1 bg-gray-200 rounded"
                    >
                      제거
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">시스템 정보</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">병원 ID</span>
                <span className="font-mono text-sm">{CLINIC_ID}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">API URL</span>
                <span className="font-mono text-sm">{process.env.NEXT_PUBLIC_API_URL}</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
            <h2 className="text-xl font-semibold text-blue-900 mb-4">설치 가이드</h2>
            <div className="text-blue-800 space-y-2">
              <p>1. 접수 PC: 웹 브라우저로 접수 페이지 접속</p>
              <p>2. 진료실 PC: 웹 브라우저로 진료실 페이지 접속</p>
              <p>3. 대기실 DID: 대기실 TV/모니터로 대기실 DID 페이지 전체화면 표시</p>
              <p>4. 같은 네트워크(Wi-Fi) 내에서 사용해야 합니다</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

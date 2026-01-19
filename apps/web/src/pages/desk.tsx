import { useState, useEffect } from 'react';
import { useTickets, useRooms, useWebSocket } from '@/lib';
import { useRequireRole } from '@/lib/auth';
import { Ticket, Room, TicketStatus } from '@shared';
import { api } from '@/lib/api';
import { formatTime, formatTimeElapsed } from '@shared';

export default function DeskPage() {
  const CLINIC_ID = process.env.NEXT_PUBLIC_CLINIC_ID || '00000000-0000-4000-8000-000000000001';
  useRequireRole(['staff', 'admin']);

  const { rooms, loading: roomsLoading } = useRooms(CLINIC_ID);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | TicketStatus>('all');
  const { tickets, loading: ticketsLoading, refetch } = useTickets(
    selectedRoom?.id || '',
    filterStatus === 'all' ? undefined : filterStatus
  );
  const [newTicket, setNewTicket] = useState({ maskedName: '', fullName: '', memoPrivate: '', priority: 0 });
  const [memoTicketId, setMemoTicketId] = useState<string | null>(null);

  useWebSocket(CLINIC_ID, selectedRoom?.id, (message) => {
    if (['ticket.created', 'ticket.called', 'ticket.updated'].includes(message.type)) {
      refetch();
    }
  });

  useEffect(() => {
    if (rooms.length > 0 && !selectedRoom) {
      setSelectedRoom(rooms[0]);
    }
  }, [rooms]);

  const handleAddTicket = async () => {
    if (!selectedRoom || !newTicket.maskedName.trim()) return;

    try {
      await api.tickets.create({
        clinicId: CLINIC_ID,
        roomId: selectedRoom.id,
        maskedName: newTicket.maskedName,
        fullName: newTicket.fullName || undefined,
        memoPrivate: newTicket.memoPrivate || undefined,
        priority: newTicket.priority,
      });

      setNewTicket({ maskedName: '', fullName: '', memoPrivate: '', priority: 0 });
      refetch();
    } catch (error) {
      console.error('Failed to create ticket:', error);
      alert('대기표 생성 실패');
    }
  };

  const handleUpdateTicket = async (ticketId: string, data: any) => {
    try {
      await api.tickets.update(ticketId, data);
      refetch();
    } catch (error) {
      console.error('Failed to update ticket:', error);
      alert('업데이트 실패');
    }
  };

  const handleHoldTicket = async (ticketId: string) => {
    try {
      await api.tickets.hold(ticketId);
      refetch();
    } catch (error) {
      console.error('Failed to hold ticket:', error);
      alert('보류 실패');
    }
  };

  const handleResumeTicket = async (ticketId: string) => {
    try {
      await api.tickets.resume(ticketId);
      refetch();
    } catch (error) {
      console.error('Failed to resume ticket:', error);
      alert('복귀 실패');
    }
  };

  const handleCancelTicket = async (ticketId: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      await api.tickets.cancel(ticketId);
      refetch();
    } catch (error) {
      console.error('Failed to cancel ticket:', error);
      alert('삭제 실패');
    }
  };

  if (roomsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">로딩 중...</div>
      </div>
    );
  }

  const waitingTickets = tickets.filter((t) => t.status === 'WAITING');
  const holdTickets = tickets.filter((t) => t.status === 'HOLD');
  const displayTickets = filterStatus === 'all' ? waitingTickets : tickets;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">접수 (원무과)</h1>
          <div className="space-x-2">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-4 py-2 rounded ${filterStatus === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            >
              전체
            </button>
            <button
              onClick={() => setFilterStatus('WAITING')}
              className={`px-4 py-2 rounded ${filterStatus === 'WAITING' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            >
              대기
            </button>
            <button
              onClick={() => setFilterStatus('HOLD')}
              className={`px-4 py-2 rounded ${filterStatus === 'HOLD' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            >
              보류
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">
                  {filterStatus === 'all' ? '대기열' : filterStatus === 'WAITING' ? '대기' : '보류'}
                </h2>
                <select
                  value={selectedRoom?.id || ''}
                  onChange={(e) => setSelectedRoom(rooms.find((r) => r.id === e.target.value) || null)}
                  className="border rounded px-3 py-2"
                >
                  {rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name}
                    </option>
                  ))}
                </select>
              </div>

              {ticketsLoading ? (
                <div className="text-center py-8">로딩 중...</div>
              ) : displayTickets.length === 0 ? (
                <div className="text-center py-8 text-gray-500">대기자가 없습니다</div>
              ) : (
                <div className="space-y-2">
                  {displayTickets.map((ticket) => (
                    <div key={ticket.id} className="border rounded p-4 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="text-2xl font-bold text-blue-600 w-16">{ticket.ticketCode}</div>
                          <div>
                            <div className="font-semibold text-lg">{ticket.maskedName}</div>
                            <div className="text-sm text-gray-500">
                              {formatTime(ticket.createdAt)} · 경과 {formatTimeElapsed(ticket.createdAt)}
                            </div>
                          </div>
                          {ticket.memoPrivate && (
                            <button
                              onClick={() => setMemoTicketId(memoTicketId === ticket.id ? null : ticket.id)}
                              className="text-yellow-500 hover:text-yellow-600"
                              title="메모 보기"
                            >
                              📝
                            </button>
                          )}
                        </div>

                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={ticket.priority > 0}
                            onChange={(e) => handleUpdateTicket(ticket.id, { priority: e.target.checked ? 1 : 0 })}
                            className="w-4 h-4"
                          />
                          {ticket.status === 'WAITING' && (
                            <>
                              <button
                                onClick={() => handleHoldTicket(ticket.id)}
                                className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                              >
                                보류
                              </button>
                              <button
                                onClick={() => handleCancelTicket(ticket.id)}
                                className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                              >
                                삭제
                              </button>
                            </>
                          )}
                          {ticket.status === 'HOLD' && (
                            <button
                              onClick={() => handleResumeTicket(ticket.id)}
                              className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                            >
                              복귀
                            </button>
                          )}
                        </div>
                      </div>
                      {ticket.memoPrivate && memoTicketId === ticket.id && (
                        <div className="mt-3 rounded bg-yellow-50 border border-yellow-200 px-3 py-2 text-sm text-yellow-800">
                          {ticket.memoPrivate}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">대기자 추가</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">이름 (마스킹)</label>
                  <input
                    type="text"
                    value={newTicket.maskedName}
                    onChange={(e) => setNewTicket({ ...newTicket, maskedName: e.target.value })}
                    className="w-full border rounded px-3 py-2"
                    placeholder="홍*동"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">이름 (전체 - 음성용)</label>
                  <input
                    type="text"
                    value={newTicket.fullName}
                    onChange={(e) => setNewTicket({ ...newTicket, fullName: e.target.value })}
                    className="w-full border rounded px-3 py-2"
                    placeholder="홍길동 (선택)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">메모 (내부용)</label>
                  <textarea
                    value={newTicket.memoPrivate}
                    onChange={(e) => setNewTicket({ ...newTicket, memoPrivate: e.target.value })}
                    className="w-full border rounded px-3 py-2 h-20"
                    placeholder="초진, 알레르기 등 (DID에 노출되지 않음)"
                  />
                </div>
                <button
                  onClick={handleAddTicket}
                  className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  추가
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">요약</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">대기</span>
                  <span className="font-semibold">{waitingTickets.length}명</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">보류</span>
                  <span className="font-semibold">{holdTickets.length}명</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">총합</span>
                  <span className="font-semibold">{waitingTickets.length + holdTickets.length}명</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

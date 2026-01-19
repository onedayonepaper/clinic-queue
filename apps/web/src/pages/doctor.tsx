import { useState, useEffect } from 'react';
import { useTickets, useRooms, useWebSocket } from '@/lib';
import { useRequireRole } from '@/lib/auth';
import { Ticket, Room, TicketStatus } from '@shared';
import { api } from '@/lib/api';
import { formatTime, formatTimeElapsed } from '@shared';

export default function DoctorPage() {
  const CLINIC_ID = process.env.NEXT_PUBLIC_CLINIC_ID || '00000000-0000-4000-8000-000000000001';
  useRequireRole(['staff', 'admin']);

  const { rooms, loading: roomsLoading } = useRooms(CLINIC_ID);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [presence, setPresence] = useState('AVAILABLE');
  const [presenceNote, setPresenceNote] = useState('');
  const { tickets, loading: ticketsLoading, refetch } = useTickets(selectedRoom?.id || '');

  const currentTicket = tickets.find((t) => t.status === 'CALLED' || t.status === 'IN_SERVICE');
  const nextTickets = tickets
    .filter((t) => t.status === 'WAITING')
    .sort((a, b) => b.priority - a.priority || a.ticketNo - b.ticketNo)
    .slice(0, 3);

  useWebSocket(CLINIC_ID, selectedRoom?.id, (message) => {
    if (['ticket.created', 'ticket.called', 'ticket.updated', 'room.presence.updated'].includes(message.type)) {
      refetch();
    }
  });

  useEffect(() => {
    if (rooms.length > 0 && !selectedRoom) {
      setSelectedRoom(rooms[0]);
      setPresence(rooms[0].presence);
      setPresenceNote(rooms[0].presenceNote || '');
    }
  }, [rooms]);

  useEffect(() => {
    if (selectedRoom) {
      setPresence(selectedRoom.presence);
      setPresenceNote(selectedRoom.presenceNote || '');
    }
  }, [selectedRoom]);

  const handleUpdatePresence = async () => {
    if (!selectedRoom) return;

    try {
      await api.rooms.updatePresence(selectedRoom.id, { presence: presence as any, note: presenceNote });
      refetch();
      alert('상태가 변경되었습니다');
    } catch (error) {
      console.error('Failed to update presence:', error);
      alert('상태 변경 실패');
    }
  };

  const handleCallNext = async () => {
    if (!selectedRoom || nextTickets.length === 0) return;

    const nextTicket = nextTickets[0];
    try {
      await api.tickets.call(nextTicket.id, { mode: 'NORMAL' });
      refetch();
    } catch (error) {
      console.error('Failed to call ticket:', error);
      alert('호출 실패');
    }
  };

  const handleRecall = async () => {
    if (!currentTicket) return;

    try {
      await api.tickets.call(currentTicket.id, { mode: 'RECALL' });
      refetch();
    } catch (error) {
      console.error('Failed to recall ticket:', error);
      alert('재호출 실패');
    }
  };

  const handleSetInService = async () => {
    if (!currentTicket) return;

    try {
      await api.tickets.update(currentTicket.id, { status: 'IN_SERVICE' });
      refetch();
    } catch (error) {
      console.error('Failed to set in service:', error);
      alert('진료중 상태 변경 실패');
    }
  };

  const handleDone = async () => {
    if (!currentTicket) return;

    try {
      await api.tickets.done(currentTicket.id);
      refetch();
    } catch (error) {
      console.error('Failed to complete ticket:', error);
      alert('완료 실패');
    }
  };

  if (roomsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">진료실</h1>
          <div className="flex items-center space-x-4">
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
            <select
              value={presence}
              onChange={(e) => setPresence(e.target.value)}
              className={`border rounded px-3 py-2 font-semibold ${
                presence === 'AVAILABLE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}
            >
              <option value="AVAILABLE">진료중</option>
              <option value="AWAY">부재</option>
            </select>
            {presence === 'AWAY' && (
              <input
                type="text"
                value={presenceNote}
                onChange={(e) => setPresenceNote(e.target.value)}
                className="border rounded px-3 py-2 w-32"
                placeholder="식사중, 휴게중..."
              />
            )}
            <button
              onClick={handleUpdatePresence}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              상태 변경
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">현재 호출</h2>
              {currentTicket ? (
                <div className="text-center">
                  <div className="text-6xl font-bold text-blue-600 mb-4">{currentTicket.ticketCode}</div>
                  <div className="text-3xl font-semibold mb-2">{currentTicket.maskedName}</div>
                  <div className="text-gray-500 mb-6">
                    {currentTicket.calledAt && `호출 ${formatTime(currentTicket.calledAt)}`}
                  </div>
                  <div className="flex justify-center space-x-3">
                    <button
                      onClick={handleRecall}
                      className="px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
                    >
                      재호출
                    </button>
                    {currentTicket.status !== 'IN_SERVICE' && (
                      <button
                        onClick={handleSetInService}
                        className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                      >
                        진료중
                      </button>
                    )}
                    <button
                      onClick={handleDone}
                      className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600"
                    >
                      완료
                    </button>
                  </div>
                  {currentTicket.memoPrivate && (
                    <div className="mt-6 p-3 bg-yellow-50 rounded border border-yellow-200">
                      <div className="text-sm font-semibold text-yellow-800 mb-1">메모</div>
                      <div className="text-sm text-yellow-700">{currentTicket.memoPrivate}</div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">호출된 대기자가 없습니다</div>
              )}
            </div>
          </div>

          <div>
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">다음 대기</h2>
              {ticketsLoading ? (
                <div className="text-center py-8">로딩 중...</div>
              ) : nextTickets.length === 0 ? (
                <div className="text-center py-12 text-gray-500">대기자가 없습니다</div>
              ) : (
                <div className="space-y-4">
                  {nextTickets.map((ticket, index) => (
                    <div
                      key={ticket.id}
                      className={`border rounded-lg p-4 ${index === 0 ? 'border-blue-500 bg-blue-50' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`text-3xl font-bold ${index === 0 ? 'text-blue-600' : 'text-gray-600'}`}>
                            {ticket.ticketCode}
                          </div>
                          <div>
                            <div className="font-semibold text-lg">{ticket.maskedName}</div>
                            <div className="text-sm text-gray-500">
                              {formatTime(ticket.createdAt)} · 경과 {formatTimeElapsed(ticket.createdAt)}
                            </div>
                          </div>
                          {ticket.priority > 0 && <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">우선</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6">
                <button
                  onClick={handleCallNext}
                  disabled={nextTickets.length === 0 || presence === 'AWAY'}
                  className="w-full py-4 bg-green-600 text-white text-xl font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  다음 호출
                </button>
                {presence === 'AWAY' && (
                  <div className="mt-2 text-center text-sm text-red-600">부재 상태에서는 호출할 수 없습니다</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

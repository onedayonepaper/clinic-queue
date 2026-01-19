# Real-time Events (WebSocket)

```json
// event: ticket.created
{
  "type": "ticket.created",
  "roomId": "uuid",
  "ticket": {
    "id": "uuid",
    "ticketCode": "001",
    "maskedName": "홍*동",
    "status": "WAITING",
    "createdAt": "2026-01-19T10:12:00+09:00"
  }
}

// event: ticket.called (호출 팝업 + 음성 트리거)
{
  "type": "ticket.called",
  "roomId": "uuid",
  "ticket": {
    "id": "uuid",
    "ticketCode": "001",
    "maskedName": "홍*동",
    "fullName": "홍길동",
    "status": "CALLED",
    "calledAt": "2026-01-19T10:21:03+09:00"
  },
  "tts": {
    "enabled": true,
    "text": "홍길동님 1진료실로 들어와 주세요"
  }
}

// event: ticket.updated (상태/메모/우선순위 변경)
{
  "type": "ticket.updated",
  "roomId": "uuid",
  "ticket": {
    "id": "uuid",
    "ticketCode": "001",
    "maskedName": "홍*동",
    "status": "HOLD"
  }
}

// event: room.presence.updated
{
  "type": "room.presence.updated",
  "roomId": "uuid",
  "presence": "AWAY",
  "note": "식사중"
}

// event: display.playlist.updated
{
  "type": "display.playlist.updated",
  "clinicId": "uuid",
  "roomId": null,
  "items": [
    { "kind": "VIDEO", "src": "file-or-url", "durationS": null }
  ]
}
```

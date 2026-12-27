'use client'

import { useEffect, useState } from 'react'

// Сервер UTC цагтай тул огноог хэрэглэгчийн хөтчийн цагаар үзүүлнэ
export default function LocalTime({ iso }: { iso: string }) {
  const [text, setText] = useState('')
  useEffect(() => setText(new Date(iso).toLocaleString()), [iso])
  return <time dateTime={iso}>{text}</time>
}

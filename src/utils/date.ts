export function formatKoreanDateTime(time: string) {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${time}:00`;
  // "HH:mm" 형태의 time을 그대로 붙임
}

/**
 * 서버가 내려주는 시각을 Date로 변환한다.
 * 서버는 UTC 시각을 시간대 표기 없이("2026-12-08T13:41:57") 보내는데,
 * 그대로 new Date()에 넣으면 기기 현지 시각으로 해석되어 한국에서는 9시간 어긋난다.
 * 시간대 표기가 없으면 UTC로 간주한다.
 */
export function parseServerDate(value: string): Date {
  const hasTimezone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value);
  return new Date(hasTimezone ? value : `${value}Z`);
}

/** 기기 현지 기준 오늘 날짜 (yyyy-MM-dd). 일기 날짜는 서버 시간이 아닌 이 값을 쓴다. */
export function localDateString(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

export function parseMealTime(isoString: string): Date {
  const parsed = dayjs(isoString);
  if (parsed.isValid()) {
    return parsed.toDate();
  }

  throw new Error(`Invalid date string: ${isoString}`);
}
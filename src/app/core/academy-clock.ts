import { Injectable, computed } from '@angular/core';
import { formatDate } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, timer } from 'rxjs';

// Academy schedules use India Standard Time even on devices in other zones.
export const IST = '+0530';

@Injectable({ providedIn: 'root' })
export class AcademyClock {
  readonly now = toSignal(timer(1000, 1000).pipe(map(() => Date.now())), { initialValue: Date.now() });
  readonly today = computed(() => formatDate(this.now(), 'yyyy-MM-dd', 'en-US', IST));
  readonly year = computed(() => this.today().slice(0, 4));
  readonly display = computed(() => formatDate(this.now(), 'dd MMM yyyy, h:mm:ss a', 'en-US', IST) + ' IST');
}

export function academyDate(daysAhead = 0, now = Date.now()): string {
  return formatDate(now + daysAhead * 86400000, 'yyyy-MM-dd', 'en-US', IST);
}

// A datetime-local input has no offset. Never interpret it in the browser's local zone.
export function academyInstant(local: string): string {
  return new Date(local + '+05:30').toISOString();
}

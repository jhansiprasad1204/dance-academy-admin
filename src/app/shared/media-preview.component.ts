import { Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { environment } from '../../environments/environment';

export function youtubeId(key: string): string | null {
  try {
    const url = new URL(key);
    if (!['https:', 'http:'].includes(url.protocol)) return null;
    const host = url.hostname.replace(/^(www|m|music)\./, '');
    const [kind, value] = url.pathname.slice(1).split('/');
    const id = host === 'youtu.be' ? kind :
      ['youtube.com', 'youtube-nocookie.com'].includes(host) ?
        (kind === 'watch' ? url.searchParams.get('v') : ['embed', 'shorts', 'live'].includes(kind) ? value : null) : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

@Component({
  selector: 'app-media-preview',
  standalone: true,
  template: `
    @if (!src() || failed() === src()) {
      <span role="status">Media unavailable</span>
    } @else if (embed() && !thumbnail()) {
      <iframe [src]="embed()" [title]="alt()" loading="lazy" allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin"></iframe>
    } @else if (video() && !embed()) {
      <video [src]="src()" [controls]="!thumbnail()" preload="metadata" playsinline
        [attr.aria-label]="alt()" (error)="failed.set(src())"></video>
    } @else {
      <img [src]="src()" [alt]="alt()" [class.crop]="thumbnail()" loading="lazy" (error)="failed.set(src())">
    }
    @if (thumbnail() && video()) { <span class="play" aria-hidden="true">&#9654;</span> }
  `,
  styles: [`
    :host { display:grid; place-items:center; position:relative; width:100%; height:100%; background:#210c12; color:#fff }
    video,iframe,img { position:absolute; inset:0; width:100%; height:100%; border:0; object-fit:contain }
    .crop { object-fit:cover }
    .play { position:absolute; border-radius:50%; background:#000a; padding:1rem 1.3rem; font-size:1.2rem }
  `]
})
export class MediaPreviewComponent {
  readonly mediaKey = input.required<string>();
  readonly video = input(false);
  readonly thumbnail = input(false);
  readonly alt = input.required<string>();
  readonly failed = signal('');
  private readonly sanitizer = inject(DomSanitizer);
  private readonly id = computed(() => this.video() && youtubeId(this.mediaKey()));
  readonly embed = computed(() => this.id() ? this.sanitizer.bypassSecurityTrustResourceUrl(
    'https://www.youtube-nocookie.com/embed/' + this.id()) : null);
  readonly src = computed(() => {
    if (this.id()) return 'https://i.ytimg.com/vi/' + this.id() + '/hqdefault.jpg';
    const key = this.mediaKey()?.trim();
    if (/^https:\/\//i.test(key) || /^\/(?!\/)/.test(key)) return key;
    return /^[\w.-]+$/.test(key) && !key.includes('..') ? environment.apiBaseUrl + '/public/files/' + key : '';
  });
}

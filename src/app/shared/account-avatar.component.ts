import { Component, inject, input, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { showDialog } from './dialog';

type Response = { data: { jpeg: string } | null };

@Component({
  selector: 'app-account-avatar',
  template: `
    <input hidden type="file" #picker accept="image/jpeg,image/png,image/webp" (change)="upload(picker)">
    <button type="button" aria-label="Upload profile photo" title="Upload profile photo"
            [disabled]="saving()" (click)="picker.click()">
      @if (photo()) { <img [src]="photo()" alt=""> } @else { {{ initials() }} }
      <span aria-hidden="true">{{ saving() ? '...' : '+' }}</span>
    </button>
  `,
  styles: [`
    :host { flex:none; }
    button { position:relative; width:44px; height:44px; border-radius:50%; padding:0;
      color:#ffc045; background:#501723; border:1px solid #d58428; cursor:pointer; font:inherit; }
    img { display:block; width:100%; height:100%; border-radius:50%; }
    span { position:absolute; bottom:-2px; right:-4px; background:#ffc045; color:#43121b;
      border-radius:50%; width:18px; height:18px; line-height:18px; font-weight:bold; }
  `]
})
export class AccountAvatarComponent {
  private readonly http = inject(HttpClient);
  private readonly endpoint = environment.apiBaseUrl + '/auth/avatar';
  readonly initials = input.required<string>();
  readonly saving = signal(false);
  readonly photo = signal('');

  constructor() {
    this.http.post<Response>(this.endpoint + '/read', null).subscribe({
      next: res => { if (res.data && !this.photo()) this.photo.set('data:image/jpeg;base64,' + res.data.jpeg); },
      error: () => this.photo.set('')
    });
  }

  async upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.saving()) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5242880) {
      return void showDialog('Choose a photo', 'Use a JPG, PNG or WebP image up to 5 MB.');
    }
    this.saving.set(true);
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 256;
      const ctx = canvas.getContext('2d')!;
      const size = Math.min(bitmap.width, bitmap.height);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, 256, 256);
      ctx.drawImage(bitmap, (bitmap.width-size)/2, (bitmap.height-size)/2, size, size, 0, 0, 256, 256);
      bitmap.close();
      const jpeg = canvas.toDataURL('image/jpeg', .82).split(',')[1];
      const response = await firstValueFrom(this.http.post<Response>(this.endpoint, {jpeg}));
      if (response.data) this.photo.set('data:image/jpeg;base64,' + response.data.jpeg);
    } catch {
      void showDialog('Upload failed', 'Check your photo and connection, then try again.');
    } finally {
      this.saving.set(false);
    }
  }
}

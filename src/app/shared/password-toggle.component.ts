import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-password-toggle',
  template: `
    <button type="button" [attr.aria-label]="visible() ? 'Hide password' : 'Show password'"
            [attr.aria-pressed]="visible()" (click)="toggle()">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>
        @if (visible()) { <path d="M3 3L21 21"/> }
      </svg>
    </button>
  `,
  styles: [`
    :host { position:absolute; right:.2rem; top:50%; transform:translateY(-50%); }
    button { border:0; background:transparent; cursor:pointer; padding:.5rem; display:flex; color:#68172a; }
  `]
})
export class PasswordToggleComponent {
  readonly field = input.required<HTMLInputElement>();
  readonly visible = signal(false);

  toggle() {
    this.visible.update(value => !value);
    this.field().type = this.visible() ? 'text' : 'password';
  }
}

import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="container">
      <div class="header">
        <h1>🎙️ Multilingual Voice to Text</h1>
        <p>Convert your speech to text in multiple Indian languages</p>
      </div>
      <app-voice></app-voice>
      <div class="footer">
        <p>Powered by Web Speech API • No API key required</p>
      </div>
    </div>
  `,
  styles: []
})
export class AppComponent {
  title = 'multilingual-voice-to-text';
}





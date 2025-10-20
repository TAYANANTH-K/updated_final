import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { VoiceComponent } from './components/voice/voice.component';
import { SpeechService } from './services/speech.service';

@NgModule({
  declarations: [
    AppComponent,
    VoiceComponent
  ],
  imports: [
    BrowserModule,
    FormsModule
  ],
  providers: [SpeechService],
  bootstrap: [AppComponent]
})
export class AppModule { }





import {Component} from '@angular/core';
import {IonContent, IonHeader, IonTitle, IonToolbar} from '@ionic/angular/standalone';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  standalone: true,
  imports: [IonContent, IonHeader, IonTitle, IonToolbar]
})
export class SettingsComponent {
  constructor() {}
} 
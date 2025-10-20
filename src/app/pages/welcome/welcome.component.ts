import {Component, inject} from '@angular/core';
import {Router} from '@angular/router';
import {IonButton, IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonIcon} from '@ionic/angular/standalone';
import {addIcons} from 'ionicons';
import {language, text} from 'ionicons/icons';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.scss'],
  imports: [IonButton, IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonIcon],
})
export class WelcomeComponent {
  private router = inject(Router);

  constructor() {
    addIcons({language, text});
  }

  navigateToSignToText() {
    // Navigate to the new Sign to Text functionality
    this.router.navigate(['/sign-to-text']);
  }

  navigateToTextToSign() {
    // Back to the original Text to Sign screen (translate component)
    this.router.navigate(['/']);
  }
}

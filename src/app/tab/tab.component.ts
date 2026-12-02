import {Component, inject, input, signal} from '@angular/core';
import {Tab} from '../models/tab';
import { ElementComponent } from '../element/element.component';
import { CommonModule } from '@angular/common';
import { UserSettingsService } from '../services/user-settings.service';

@Component({
  selector: 'app-tab',
  templateUrl: './tab.component.html',
  styleUrls: ['./tab.component.scss'],
  standalone: true,
  imports: [CommonModule, ElementComponent]
})
export class TabComponent {
  private userSettingsService = inject(UserSettingsService);
  protected userSettings = this.userSettingsService.getSettings();
  data = input.required<Tab>() ;
  show = signal(false);

  /**
   * shows/hides tab content on click
   */
  toggleShow() {
    this.show.set(!this.show());
  }
}

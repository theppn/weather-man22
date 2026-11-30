import {Component, input, signal} from '@angular/core';
import {Tab} from '../models/tab';
import { ElementComponent } from '../element/element.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tab',
  templateUrl: './tab.component.html',
  styleUrls: ['./tab.component.scss'],
  standalone: true,
  imports: [CommonModule, ElementComponent]
})
export class TabComponent {
  data = input<Tab>() ;
  show = signal(false);

  /**
   * shows/hides tab content on click
   */
  toggleShow() {
    this.show.set(!this.show());
  }
}

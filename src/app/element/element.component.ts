import {Component, input} from '@angular/core';
import {Element} from '../models/element';
import {environment} from '../../environments/environment';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-element',
  templateUrl: './element.component.html',
  styleUrls: ['./element.component.scss'],
  standalone: true,
  imports: [CommonModule]
})
export class ElementComponent {
  data = input<Element>();
  readonly iconUrl = environment.iconUrl;
  readonly iconFormat = environment.iconFormat;
}

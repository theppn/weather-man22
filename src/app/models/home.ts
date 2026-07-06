import { Signal } from '@angular/core';
import {Tab} from './tab';

export interface HomeForm {
  city: string;
  countryCode: string;
}

export interface Home {
  form: Signal<HomeForm>;
  lastUpdated: Signal<number>;
  tabs: Signal<Array<Tab>>;
  error: Signal<string>;
}

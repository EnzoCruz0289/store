import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BUSINESS } from '../../../core/config/business/business';

@Component({
  selector: 'app-privacy',
  imports: [RouterLink],
  templateUrl: './privacy.html',
})
export class Privacy {
  readonly business = BUSINESS;
}
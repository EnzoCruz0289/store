import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BUSINESS, LEGAL } from '../../../core/config/business/business';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-returns',
  imports: [RouterLink],
  templateUrl: './returns.html',
})
export class Returns {
  readonly business = BUSINESS;
  readonly legal = LEGAL;
  readonly whatsapp = 'https://wa.me/' + environment.whatsappNumber;
}
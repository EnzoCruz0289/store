import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUSINESS } from '../../../core/config/business/business';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-terms',
  imports: [RouterLink],
  templateUrl: './terms.html',
})
export class Terms {
  readonly business = BUSINESS;
  readonly whatsapp = 'https://wa.me/' + environment.whatsappNumber;
}
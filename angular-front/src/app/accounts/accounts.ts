import {Component, inject} from '@angular/core';
import {HttpClient} from '@angular/common/http';

@Component({
  imports: [],
  selector: 'app-accounts',
  styleUrl: './accounts.css',
  templateUrl: './accounts.html',
})
export class Accounts {
  private http = inject(HttpClient)
}

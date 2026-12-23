import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {AsyncPipe} from '@angular/common';

@Component({
  imports: [
    FormsModule,
    AsyncPipe
  ],
  selector: 'app-bot-ui',
  styleUrl: './bot-ui.css',
  templateUrl: './bot-ui.html',
})
export class BotUi {
  query : any;
  http = inject(HttpClient);
  response$! : Observable<any>
  askAgent(){
     this.response$ = this.http
       .get("http://localhost:9999/EBANK-BOT/chat?query=la%20liste%20des%20comptes%20bancaires" + this.query, {responseType:'text'});

  }
}

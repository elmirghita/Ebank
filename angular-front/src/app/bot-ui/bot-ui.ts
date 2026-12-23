import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import { HttpClient, HttpDownloadProgressEvent, HttpEventType } from '@angular/common/http';
import {map, Observable, pipe} from 'rxjs';
import {AsyncPipe} from '@angular/common';
import {MarkdownComponent} from 'ngx-markdown';
import {LoadingService} from '../services/loading';

@Component({
  imports: [
    FormsModule,
    AsyncPipe,
    MarkdownComponent
  ],
  selector: 'app-bot-ui',
  styleUrl: './bot-ui.css',
  templateUrl: './bot-ui.html',
})
export class BotUi {
  query : any;
  http = inject(HttpClient);
  response$! : Observable<any>
  public loadService = inject(LoadingService)
  askAgent(){
     this.response$ = this.http
       .get("http://localhost:9999/EBANK-BOT/chat?query=la%20liste%20des%20comptes%20bancaires" + this.query, {responseType:'text'});

  }

  askAgentStream(){
    this.response$ = this.http
      .get("http://localhost:9999/EBANK-BOT/chatStream?query=la%20liste%20des%20comptes%20bancaires" + this.query,
        {responseType: 'text' , observe : "events", reportDownloadProgress : true})
      .pipe(
        map(event => {
          switch (event.type) {
            case HttpEventType.Sent:
              return { type: 'Sent', content: '' };
            case HttpEventType.DownloadProgress:
              return { type: 'Response', content: (event as HttpDownloadProgressEvent).partialText ?? '' };
            case HttpEventType.Response:
              return { type: 'Response', content: event.body ?? '' };
            default:
              return { type: 'Other', content: '' };
          }
        })
      );
  }
}

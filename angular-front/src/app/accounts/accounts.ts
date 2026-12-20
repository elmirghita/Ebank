import {Component, inject} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {AsyncPipe} from '@angular/common';
import {AccountList, RequestStatus} from '../models/account.model';
import {catchError, map, Observable, of} from 'rxjs';
import {LoadingService} from '../services/loading';

@Component({
  imports: [
    AsyncPipe
  ],
  selector: 'app-accounts',
  styleUrl: './accounts.css',
  templateUrl: './accounts.html',
})
export class Account {
  private http = inject(HttpClient)
  public loadService = inject(LoadingService)
  accounts$ : Observable<AccountList> = this.http.get<Account[]>
  ("http://localhost:9999/EBANK-SERVICE/accounts").pipe(
    map(resp => {
      return{accounts:resp, status:RequestStatus.SUCCESS}
    }),
    catchError((err,caught)=>{
      return of({status : RequestStatus.ERROR, errorMessage: err.statusText})
      }
    )
  )
  protected readonly RequestStatus = RequestStatus;
}

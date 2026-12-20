interface Account{
  id? :string;
  balance? : number;
  createdAt? : string;
  type? : string ;
  customerId? :number;

}
export enum RequestStatus{
  SUCCESS, ERROR
}

export interface AccountList{
  account? : Account[],
  status? : RequestStatus,
  errorMMessage? : string
}

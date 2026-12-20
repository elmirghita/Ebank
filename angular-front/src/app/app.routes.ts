import { Routes } from '@angular/router';
import {Account} from './accounts/accounts';
import {BotUi} from './bot-ui/bot-ui';

export const routes: Routes = [
  {path: "accounts", component: Account},
  {path: "bot", component: BotUi}
];

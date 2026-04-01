import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { TasksComponent } from './tasks/tasks.component';
import { UsersComponent } from './users/users.component';
import { ProjectsComponent } from './projects/projects.component';
import { SessionsComponent } from './sessions/sessions.component';

export const routes: Routes = [

{ path: '', component: LoginComponent },

{ path: 'dashboard', component: DashboardComponent },

{ path: 'tasks', component: TasksComponent },

{ path: 'users', component: UsersComponent },

{ path: 'projects', component: ProjectsComponent },
{ path: 'sessions', component: SessionsComponent }

];
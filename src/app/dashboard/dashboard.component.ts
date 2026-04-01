import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NavbarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  total = 0;
  todo = 0;
  progress = 0;
  completed = 0;
  totalUsers = 0;
  totalProjects = 0;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<any>('http://localhost:8020/api/dashboard').subscribe({
      next: (res) => {
        this.total = res.totalTasks;
        this.todo = res.pendingTasks;
        this.completed = res.completedTasks;
        this.progress = res.inProgressTasks;
        this.totalUsers = res.totalUsers;
        this.totalProjects = res.totalProjects;
      },
      error: (err) => console.log(err)
    });
  }
}
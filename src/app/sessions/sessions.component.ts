import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-sessions',
  standalone: true,
  imports: [CommonModule, NavbarComponent],
  templateUrl: './sessions.component.html',
  styleUrls: ['./sessions.component.css']
})
export class SessionsComponent implements OnInit {

  baseUrl = 'http://localhost:8020/api';
  sessions: any[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadSessions();
  }

  loadSessions() {
    this.http.get<any[]>(this.baseUrl + '/auth/sessions').subscribe({
      next: (res) => this.sessions = res,
      error: (err) => console.log(err)
    });
  }
}
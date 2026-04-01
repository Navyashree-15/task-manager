import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {

  userName = '';
  isAdmin = false;
  isManager = false;
  baseUrl = 'http://localhost:8020/api';

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit() {
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    this.userName = user.userName || 'Guest';
    this.isAdmin = user.role === 'ADMIN';
    this.isManager = user.role === 'MANAGER';
  }

  navigate(path: string) {
    this.router.navigate([path]);
  }

  logout() {
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    const sessionId = user.sessionId;

    if (sessionId) {
      this.http.post(this.baseUrl + '/auth/logout/' + sessionId, {}).subscribe({
        next: () => {
          sessionStorage.clear();
          this.router.navigate(['']);
        },
        error: () => {
          sessionStorage.clear();
          this.router.navigate(['']);
        }
      });
    } else {
      sessionStorage.clear();
      this.router.navigate(['']);
    }
  }
}
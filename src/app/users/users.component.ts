import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {

  baseUrl = 'http://localhost:8020/api';
  users: any[] = [];
  roles: any[] = [];
  editMode = false;
  editUserId: number | null = null;
  showForm = false;
  isAdmin = false;
  isManager = false;
  loggedInRole = '';
  errors: any = {};

  form = {
    userName: '',
    email: '',
    password: '',
    roleId: ''
  };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    this.loggedInRole = user.role;
    this.isAdmin = user.role === 'ADMIN';
    this.isManager = user.role === 'MANAGER';
    this.loadUsers();
    this.loadRoles();
  }

  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) this.resetForm();
  }

  closeDialog(event: any) {
    if (event.target.classList.contains('overlay')) {
      this.toggleForm();
    }
  }

  clearError(field: string) {
    this.errors[field] = '';
  }

  validate(): boolean {
    let valid = true;
    const missing: string[] = [];

    if (!this.form.userName || this.form.userName.trim() === '') {
      missing.push('Username');
      valid = false;
    } else if (this.form.userName.length < 3) {
      missing.push('Username (min 3 characters)');
      valid = false;
    }

    if (!this.form.email || this.form.email.trim() === '') {
      missing.push('Email');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) {
      missing.push('Email (invalid format)');
      valid = false;
    }

    if (!this.editMode) {
      if (!this.form.password || this.form.password.trim() === '') {
        missing.push('Password');
        valid = false;
      } else if (this.form.password.length < 6) {
        missing.push('Password (min 6 characters)');
        valid = false;
      }
    } else {
      if (this.form.password && this.form.password.length < 6) {
        missing.push('Password (min 6 characters)');
        valid = false;
      }
    }

    if (!this.form.roleId) {
      missing.push('Role');
      valid = false;
    }

    if (!valid) {
      alert('Please fix the following:\n\n' + missing.map(m => '• ' + m).join('\n'));
    }

    return valid;
  }

  loadUsers() {
    this.http.get<any[]>(this.baseUrl + '/users').subscribe({
      next: (res) => {
          this.users = res; 
      },
      error: (err) => console.log(err)
    });
  }

  loadRoles() {
    this.http.get<any[]>(this.baseUrl + '/roles').subscribe({
      next: (res) => {
          this.roles = res;
      },
      error: (err) => console.log(err)
    });
  }

page = 0;
pageSize = 3;

get pagedUsers() {
  const start = this.page * this.pageSize;
  const end = start + this.pageSize;
  return this.users.slice(start, end);
}

get totalPages() {
  return Math.ceil(this.users.length / this.pageSize);
}

nextPage() {
  if (this.page < this.totalPages - 1) {
    this.page++;
  }
}

prevPage() {
  if (this.page > 0) {
    this.page--;
  }
}
save() {
  if (!this.validate()) return;

  const payload = {
    userName: this.form.userName,
    email: this.form.email,
    password: this.form.password,
    role: { roleId: Number(this.form.roleId) }
  };

  if (this.editMode && this.editUserId) {
    this.http.put(this.baseUrl + '/users/' + this.editUserId, payload).subscribe({
      next: () => { alert('User updated!'); this.resetForm(); this.loadUsers(); },
      error: (err) => {
        if (err.status === 400) {
          alert(err.error);  
        } else {
          console.log(err);
        }
      }
    });
  } else {
    this.http.post(this.baseUrl + '/users', payload).subscribe({
      next: () => { alert('User added!'); this.resetForm(); this.loadUsers(); },
      error: (err) => {
        if (err.status === 400) {
          alert(err.error);  
        } else {
          console.log(err);
        }
      }
    });
  }
}

  edit(user: any) {
    this.showForm = true;
    this.editMode = true;
    this.editUserId = user.userId;
    this.errors = {};
    this.form = {
      userName: user.userName,
      email: user.email,
      password: '',
      roleId: user.role?.roleId
    };
  }

  delete(id: number) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.http.delete(this.baseUrl + '/users/' + id).subscribe({
        next: () => { alert('User deleted!'); this.loadUsers(); },
        error: (err) => console.log(err)
      });
    }
  }

  resetForm() {
    this.editMode = false;
    this.editUserId = null;
    this.showForm = false;
    this.errors = {};
    this.form = { userName: '', email: '', password: '', roleId: '' };
  }
}
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './tasks.component.html',
  styleUrls: ['./tasks.component.css']
})
export class TasksComponent implements OnInit {

  baseUrl = 'http://localhost:8020/api';
  tasks: any[] = [];
  users: any[] = [];
  projects: any[] = [];
  editMode = false;
  editTaskId: number | null = null;
  showForm = false;
  isAdmin = false;
  isManager = false;
  loggedInUserId: number | null = null;
  loggedInRole = '';
  originalTask: any = null;
  errors: any = {};

  form = {
    title: '',
    status: '',
    priority: '',
    taskDescription: '',
    userId: '',
    projectId: ''
  };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    this.isAdmin = user.role === 'ADMIN';
    this.isManager = user.role === 'MANAGER';
    this.loggedInUserId = user.userId;
    this.loggedInRole = user.role;
    this.loadTasks();
    this.loadProjects();
    this.loadUsers();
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

    if (!this.form.title || this.form.title.trim() === '') {
      missing.push('Task Title');
      valid = false;
    } else if (this.form.title.length < 3) {
      missing.push('Task Title (min 3 characters)');
      valid = false;
    }

    if (!this.form.status) {
      missing.push('Status');
      valid = false;
    }

    if (!this.form.priority) {
      missing.push('Priority');
      valid = false;
    }

    if ((this.isAdmin || this.isManager) && !this.editMode && !this.form.userId) {
      missing.push('Assign To');
      valid = false;
    }

    if (!valid) {
      alert('Please fill the following required fields:\n\n' + missing.map(m => '• ' + m).join('\n'));
    }

    return valid;
  }
loadTasks() {
  this.http.get<any[]>(this.baseUrl + '/tasks').subscribe({
    next: (res) => {
      if (this.isAdmin) {
        this.tasks = res;
      } else if (this.isManager) {
        // manager sees all tasks
        this.tasks = res;
      } else {
        this.tasks = res.filter(t => t.user?.userId === this.loggedInUserId);
      }
    },
    error: (err) => console.log(err)
  });
}

  loadUsers() {
    this.http.get<any[]>(this.baseUrl + '/users').subscribe({
      next: (res) => {
        if (this.isAdmin) {
          this.users = res;
        } else if (this.isManager) {
          this.users = res.filter(u => u.role?.roleName === 'ADMIN');
        } else {
          this.users = [];
        }
      },
      error: (err) => console.log(err)
    });
  }

  loadProjects() {
    this.http.get<any[]>(this.baseUrl + '/projects').subscribe({
      next: (res) => this.projects = res,
      error: (err) => console.log(err)
    });
  }

  save() {
  if (!this.validate()) return;

  const payload: any = {};

  if (this.editMode && !this.isAdmin && !this.isManager) {
    // USER can only change status
    payload.title = this.originalTask.title;
    payload.taskDescription = this.originalTask.taskDescription;
    payload.status = this.form.status;
    payload.priority = this.originalTask.priority;
    payload.user = { userId: this.originalTask.user?.userId };
    payload.project = this.originalTask.project
      ? { projectId: this.originalTask.project?.projectId }
      : null;
  } else if (this.editMode && this.isManager) {
    // MANAGER editing — keep all values, allow assign to change
    payload.title = this.form.title;
    payload.taskDescription = this.form.taskDescription;
    payload.status = this.form.status;
    payload.priority = this.form.priority;
    payload.user = this.form.userId
      ? { userId: Number(this.form.userId) }
      : { userId: this.originalTask.user?.userId };
    payload.project = this.form.projectId
      ? { projectId: Number(this.form.projectId) }
      : (this.originalTask.project ? { projectId: this.originalTask.project?.projectId } : null);
  } else {
    // ADMIN — full control
    payload.title = this.form.title;
    payload.taskDescription = this.form.taskDescription;
    payload.status = this.form.status;
    payload.priority = this.form.priority;

    if (this.form.userId) {
      payload.user = { userId: Number(this.form.userId) };
    } else {
      payload.user = { userId: this.loggedInUserId };
    }

    if (this.form.projectId) {
      payload.project = { projectId: Number(this.form.projectId) };
    }
  }

  if (this.editMode && this.editTaskId) {
    this.http.put(this.baseUrl + '/tasks/' + this.editTaskId, payload).subscribe({
      next: () => { alert('Task updated!'); this.resetForm(); this.loadTasks(); },
      error: (err) => console.log(err)
    });
  } else {
    if (!this.form.title) {
      alert('Title is required');
      return;
    }
    this.http.post(this.baseUrl + '/tasks', payload).subscribe({
      next: () => { alert('Task added!'); this.resetForm(); this.loadTasks(); },
      error: (err) => console.log(err)
    });
  }
}

  edit(task: any) {
  this.showForm = true;
  this.editMode = true;
  this.editTaskId = task.taskId;
  this.originalTask = task;
  this.errors = {};
  this.form = {
    title: task.title || '',
    taskDescription: task.taskDescription || '',
    status: task.status || '',
    priority: task.priority || '',
    userId: task.user?.userId || '',
    projectId: task.project?.projectId || ''
  };
}

  delete(id: number) {
    if (confirm('Delete this task?')) {
      this.http.delete(this.baseUrl + '/tasks/' + id).subscribe({
        next: () => { alert('Task deleted!'); this.loadTasks(); },
        error: (err) => console.log(err)
      });
    }
  }

 resetForm() {
  this.editMode = false;
  this.editTaskId = null;
  this.showForm = false;
  this.originalTask = null;
  this.errors = {};
  this.form = {
    title: '', taskDescription: '', status: '',
    priority: '', userId: '', projectId: ''
  };
}
}
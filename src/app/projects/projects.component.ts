import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, FormsModule, NavbarComponent],
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.css']
})
export class ProjectsComponent implements OnInit {

  baseUrl = 'http://localhost:8020/api';
  projects: any[] = [];
  showForm = false;
  editMode = false;
  editProjectId: number | null = null;
  errors: any = {};

  form = {
    projectName: '',
    projectDescription: ''
  };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadProjects();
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

    if (!this.form.projectName || this.form.projectName.trim() === '') {
      missing.push('Project Name');
      valid = false;
    } else if (this.form.projectName.length < 3) {
      missing.push('Project Name (min 3 characters)');
      valid = false;
    }

    if (!valid) {
      alert('Please fill the following required fields:\n\n' + missing.map(m => '• ' + m).join('\n'));
    }

    return valid;
  }

  loadProjects() {
    this.http.get<any[]>(this.baseUrl + '/projects').subscribe({
      next: (res) => this.projects = res,
      error: (err) => console.log(err)
    });
  }

  save() {
    if (!this.validate()) return;

    const payload = {
      projectName: this.form.projectName,
      projectDescription: this.form.projectDescription
    };

    if (this.editMode && this.editProjectId) {
      this.http.put(this.baseUrl + '/projects/' + this.editProjectId, payload).subscribe({
        next: () => { alert('Project updated!'); this.resetForm(); this.loadProjects(); },
        error: (err) => console.log(err)
      });
    } else {
      this.http.post(this.baseUrl + '/projects', payload).subscribe({
        next: () => { alert('Project added!'); this.resetForm(); this.loadProjects(); },
        error: (err) => console.log(err)
      });
    }
  }

  edit(project: any) {
    this.showForm = true;
    this.editMode = true;
    this.editProjectId = project.projectId;
    this.errors = {};
    this.form = {
      projectName: project.projectName,
      projectDescription: project.projectDescription
    };
  }

  delete(id: number) {
    if (confirm('Delete this project? All tasks under it will also be deleted.')) {
      this.http.delete(this.baseUrl + '/projects/' + id).subscribe({
        next: () => { alert('Project deleted!'); this.loadProjects(); },
        error: (err) => console.log(err)
      });
    }
  }

  resetForm() {
    this.editMode = false;
    this.editProjectId = null;
    this.showForm = false;
    this.errors = {};
    this.form = { projectName: '', projectDescription: '' };
  }
}
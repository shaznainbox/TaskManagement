import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task, TaskFilter } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { AuthService } from '../../services/auth.service';
import { TaskFormComponent } from '../task-form/task-form.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskFormComponent],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css']
})
export class TaskListComponent implements OnInit {
  private taskService = inject(TaskService);
  auth                = inject(AuthService);

  tasks:    Task[]   = [];
  editTask: Task | null = null;
  loading  = false;
  error    = '';
  toast    = '';

  filter: TaskFilter = { sortBy: 'createdAt', sortDir: 'desc' };
  filterPriority   = '';
  filterCompleted  = '';
  sortBy           = 'createdAt';
  sortDir          = 'desc';

  ngOnInit(): void { this.loadTasks(); }

  loadTasks(): void {
    this.loading = true;
    this.error   = '';

    const f: TaskFilter = {
      sortBy:  this.sortBy,
      sortDir: this.sortDir
    };
    if (this.filterPriority)  f.priority    = this.filterPriority;
    if (this.filterCompleted !== '') f.isCompleted = this.filterCompleted === 'true';

    this.taskService.getAll(f).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) this.tasks = res.data ?? [];
        else this.error = res.message ?? 'Failed to load tasks.';
      },
      error: err => { this.loading = false; this.error = err.error?.message ?? 'Failed to load tasks.'; }
    });
  }

  onTaskSaved(task: Task): void {
    if (this.editTask) {
      const idx = this.tasks.findIndex(t => t.id === task.id);
      if (idx >= 0) this.tasks[idx] = task;
      this.editTask = null;
    } else {
      this.tasks.unshift(task);
    }
    this.showToast(this.editTask ? 'Task updated!' : 'Task added!');
  }

  onEdit(task: Task): void { this.editTask = { ...task }; }

  onCancelEdit(): void { this.editTask = null; }

  onDelete(task: Task): void {
    if (!confirm(`Delete "${task.title}"?`)) return;
    this.taskService.delete(task.id).subscribe({
      next: res => {
        if (res.success) {
          this.tasks = this.tasks.filter(t => t.id !== task.id);
          if (this.editTask?.id === task.id) this.editTask = null;
          this.showToast('Task deleted.');
        }
      },
      error: () => this.showToast('Delete failed.', true)
    });
  }

  onToggle(task: Task): void {
    this.taskService.toggleComplete(task.id).subscribe({
      next: res => {
        if (res.success && res.data) {
          const idx = this.tasks.findIndex(t => t.id === task.id);
          if (idx >= 0) this.tasks[idx] = res.data!;
          this.showToast(res.data.isCompleted ? 'Marked complete!' : 'Marked incomplete.');
        }
      }
    });
  }

  applyFilters(): void { this.loadTasks(); }

  resetFilters(): void {
    this.filterPriority  = '';
    this.filterCompleted = '';
    this.sortBy          = 'createdAt';
    this.sortDir         = 'desc';
    this.loadTasks();
  }

  setSort(field: string): void {
    if (this.sortBy === field) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    else { this.sortBy = field; this.sortDir = 'asc'; }
    this.loadTasks();
  }

  sortIcon(field: string): string {
    if (this.sortBy !== field) return '↕';
    return this.sortDir === 'asc' ? '↑' : '↓';
  }

  priorityClass(p: string): string {
    return { Low: 'low', Medium: 'medium', High: 'high' }[p] ?? '';
  }

  isOverdue(task: Task): boolean {
    if (!task.dueDate || task.isCompleted) return false;
    return new Date(task.dueDate) < new Date();
  }

  get completedCount(): number { return this.tasks.filter(t => t.isCompleted).length; }
  get pendingCount():   number { return this.tasks.filter(t => !t.isCompleted).length; }

  private toastTimer: any;
  private showToast(msg: string, isError = false): void {
    this.toast = msg;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toast = '', 3000);
  }
}

import { Component, Input, Output, EventEmitter, OnChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Task, CreateTaskRequest, UpdateTaskRequest } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css']
})
export class TaskFormComponent implements OnChanges {
  @Input()  editTask: Task | null = null;
  @Output() saved    = new EventEmitter<Task>();
  @Output() cancelled = new EventEmitter<void>();

  private fb          = inject(FormBuilder);
  private taskService = inject(TaskService);

  loading = false;
  error   = '';
  success = '';

  form = this.fb.group({
    title:       ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', Validators.maxLength(1000)],
    priority:    ['Medium' as 'Low'|'Medium'|'High', Validators.required],
    dueDate:     [''],
    isCompleted: [false]
  });

  get isEdit(): boolean { return !!this.editTask; }
  get f() { return this.form.controls; }

  ngOnChanges(): void {
    this.error   = '';
    this.success = '';
    if (this.editTask) {
      this.form.patchValue({
        title:       this.editTask.title,
        description: this.editTask.description ?? '',
        priority:    this.editTask.priority,
        dueDate:     this.editTask.dueDate ? this.editTask.dueDate.substring(0, 10) : '',
        isCompleted: this.editTask.isCompleted
      });
    } else {
      this.form.reset({ priority: 'Medium', isCompleted: false });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.error   = '';
    this.success = '';

    const val = this.form.value;
    const payload = {
      title:       val.title!,
      description: val.description || undefined,
      priority:    val.priority as 'Low'|'Medium'|'High',
      dueDate:     val.dueDate || undefined
    };

    if (this.isEdit) {
      const req: UpdateTaskRequest = { ...payload, isCompleted: val.isCompleted! };
      this.taskService.update(this.editTask!.id, req).subscribe({
        next: res => {
          this.loading = false;
          if (res.success && res.data) {
            this.success = 'Task updated successfully!';
            this.saved.emit(res.data);
          } else this.error = res.message ?? 'Update failed.';
        },
        error: err => { this.loading = false; this.error = err.error?.message ?? 'Update failed.'; }
      });
    } else {
      const req: CreateTaskRequest = payload;
      this.taskService.create(req).subscribe({
        next: res => {
          this.loading = false;
          if (res.success && res.data) {
            this.success = 'Task created successfully!';
            this.form.reset({ priority: 'Medium', isCompleted: false });
            this.saved.emit(res.data);
          } else this.error = res.message ?? 'Create failed.';
        },
        error: err => { this.loading = false; this.error = err.error?.message ?? 'Create failed.'; }
      });
    }
  }

  onCancel(): void {
    this.form.reset({ priority: 'Medium', isCompleted: false });
    this.error = ''; this.success = '';
    this.cancelled.emit();
  }
}

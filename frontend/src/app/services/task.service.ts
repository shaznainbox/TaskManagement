import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ApiResponse, Task, CreateTaskRequest, UpdateTaskRequest, TaskFilter
} from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/tasks`;

  getAll(filter: TaskFilter = {}): Observable<ApiResponse<Task[]>> {
    let params = new HttpParams();
    if (filter.priority)               params = params.set('priority',    filter.priority);
    if (filter.isCompleted !== undefined && filter.isCompleted !== null)
                                       params = params.set('isCompleted', String(filter.isCompleted));
    if (filter.sortBy)                 params = params.set('sortBy',      filter.sortBy);
    if (filter.sortDir)                params = params.set('sortDir',     filter.sortDir);
    return this.http.get<ApiResponse<Task[]>>(this.base, { params });
  }

  getById(id: number): Observable<ApiResponse<Task>> {
    return this.http.get<ApiResponse<Task>>(`${this.base}/${id}`);
  }

  create(request: CreateTaskRequest): Observable<ApiResponse<Task>> {
    return this.http.post<ApiResponse<Task>>(this.base, request);
  }

  update(id: number, request: UpdateTaskRequest): Observable<ApiResponse<Task>> {
    return this.http.put<ApiResponse<Task>>(`${this.base}/${id}`, request);
  }

  delete(id: number): Observable<ApiResponse<object>> {
    return this.http.delete<ApiResponse<object>>(`${this.base}/${id}`);
  }

  toggleComplete(id: number): Observable<ApiResponse<Task>> {
    return this.http.patch<ApiResponse<Task>>(`${this.base}/${id}/toggle`, {});
  }
}

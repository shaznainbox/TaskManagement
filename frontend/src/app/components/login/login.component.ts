import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(2)]],
    password: ['', [Validators.required, Validators.minLength(4)]]
  });

  loading = false;
  error   = '';

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error   = '';

    this.auth.login({
      username: this.f['username'].value!,
      password: this.f['password'].value!
    }).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) this.router.navigate(['/tasks']);
        else this.error = res.message ?? 'Login failed.';
      },
      error: err => {
        this.loading = false;
        this.error = err.error?.message ?? 'Invalid username or password.';
      }
    });
  }
}

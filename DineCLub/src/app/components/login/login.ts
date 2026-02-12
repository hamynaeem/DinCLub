import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserRole } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  // State signals
  showLoginForm = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');
  loginFormTitle = signal<string>('Login');
  showRoleSelector = signal<boolean>(false);
  selectedRole = signal<UserRole | null>(null);

  // Form group
  loginFormGroup: FormGroup;

  constructor() {
    this.loginFormGroup = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
      role: ['waiter']
    });
  }

  quickLogin(role: UserRole): void {
    this.isLoading.set(true);
    this.clearError();

    this.authService.quickLogin(role).subscribe({
      next: (user) => {
        this.isLoading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set('Quick login failed. Please try again.');
      }
    });
  }

  showTraditionalLogin(): void {
    this.showLoginForm.set(true);
    this.showRoleSelector.set(true);
    this.loginFormTitle.set('Traditional Login');
  }

  showRoleSelection(): void {
    this.showLoginForm.set(false);
    this.clearError();
    this.loginFormGroup.reset();
  }

  handleLogin(): void {
    if (this.loginFormGroup.invalid) {
      this.markFormGroupTouched(this.loginFormGroup);
      return;
    }

    this.isLoading.set(true);
    this.clearError();

    const { username, password, role } = this.loginFormGroup.value;

    this.authService.login(username, password, role).subscribe({
      next: (user) => {
        this.isLoading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error || 'Login failed. Please check your credentials.');
      }
    });
  }

  clearError(): void {
    this.errorMessage.set('');
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}

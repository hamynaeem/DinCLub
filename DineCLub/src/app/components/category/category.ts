import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-category',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './category.html',
  styleUrl: './category.scss'
})
export class Category {
  categoryForm: FormGroup;
  categories: { id: number; name: string; createdAt: Date }[] = [];
  isSubmitting = false;
  nextId = 1;

  constructor(private fb: FormBuilder) {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  onSave() {
    if (this.categoryForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      
      // Simulate API call delay
      setTimeout(() => {
        const newCategory = {
          id: this.nextId++,
          name: this.categoryForm.get('name')?.value,
          createdAt: new Date()
        };
        
        this.categories.push(newCategory);
        this.categoryForm.reset();
        this.isSubmitting = false;
        
        console.log('Category saved:', newCategory);
      }, 500);
    }
  }

  onDelete(id: number) {
    this.categories = this.categories.filter(category => category.id !== id);
  }

  get nameControl() {
    return this.categoryForm.get('name');
  }

  get isNameInvalid() {
    return this.nameControl?.invalid && (this.nameControl?.dirty || this.nameControl?.touched);
  }
}

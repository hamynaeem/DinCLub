import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

export interface HallData {
  id: number;
  name: string;
  capacity?: number;
  location?: string;
  description?: string;
  createdAt: Date;
}

@Component({
  selector: 'app-hall',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './hall.html',
  styleUrl: './hall.scss'
})
export class Hall {
  hallForm: FormGroup;
  halls: HallData[] = [];
  isSubmitting = false;
  nextId = 1;

  constructor(private fb: FormBuilder) {
    this.hallForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      capacity: ['', [Validators.min(1), Validators.max(10000)]],
      location: [''],
      description: ['']
    });
  }

  onSave() {
    if (this.hallForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      
      // Simulate API call delay
      setTimeout(() => {
        const formValue = this.hallForm.value;
        const newHall: HallData = {
          id: this.nextId++,
          name: formValue.name,
          capacity: formValue.capacity ? parseInt(formValue.capacity) : undefined,
          location: formValue.location || undefined,
          description: formValue.description || undefined,
          createdAt: new Date()
        };
        
        this.halls.push(newHall);
        this.hallForm.reset();
        this.isSubmitting = false;
        
        console.log('Hall saved:', newHall);
      }, 500);
    }
  }

  onDelete(id: number) {
    this.halls = this.halls.filter(hall => hall.id !== id);
  }

  onEdit(hall: HallData) {
    this.hallForm.patchValue({
      name: hall.name,
      capacity: hall.capacity || '',
      location: hall.location || '',
      description: hall.description || ''
    });
    
    // Remove the hall being edited
    this.onDelete(hall.id);
  }

  get nameControl() {
    return this.hallForm.get('name');
  }

  get capacityControl() {
    return this.hallForm.get('capacity');
  }

  get isNameInvalid() {
    return this.nameControl?.invalid && (this.nameControl?.dirty || this.nameControl?.touched);
  }

  get isCapacityInvalid() {
    return this.capacityControl?.invalid && (this.capacityControl?.dirty || this.capacityControl?.touched);
  }
}

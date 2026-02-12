import { CommonModule } from '@angular/common';
import { Component, computed, OnInit, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { MenuItem } from '../../models/menu.model';
import { MenuService } from '../../services/menu.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatBadgeModule,
    MatChipsModule,
    MatDialogModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    MatTabsModule
  ],
  templateUrl: './menu.html',
  styleUrl: './menu.scss'
})
export class MenuComponent implements OnInit {
  menuItems = signal<MenuItem[]>([]);
  loading = signal(false);
  selectedCategory = signal<string>('all');
  showForm = signal(false);
  editingItem = signal<MenuItem | null>(null);
  
  // Form-related properties
  menuForm!: FormGroup;
  availableCategories = ['Appetizer', 'Main Course', 'Dessert', 'Beverage', 'Salad', 'Side Dish'];
  availableAllergens = ['Gluten', 'Dairy', 'Nuts', 'Shellfish', 'Eggs', 'Soy', 'Fish'];
  emojiOptions = ['🍔', '🍕', '🥗', '🍰', '🥤', '🐟', '🍗', '🥙', '🍜', '🍲', '🥘', '🍱', '🌮', '🌯', '🥞', '🧀', '🍖'];
  isSubmitting = signal(false);

  // Computed properties for filtering menu items
  categories = computed(() => {
    const items = this.menuItems();
    const categorySet = new Set(items.map(item => item.category));
    return ['all', ...Array.from(categorySet)];
  });

  filteredItems = computed(() => {
    const items = this.menuItems();
    const category = this.selectedCategory();
    return category === 'all' ? items : items.filter(item => item.category === category);
  });

  availableItems = computed(() =>
    this.filteredItems().filter(item => item.isActive)
  );

  unavailableItems = computed(() =>
    this.filteredItems().filter(item => !item.isActive)
  );

  constructor(
    private menuService: MenuService,
    private router: Router,
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    private dialog: MatDialog
  ) {
    this.initializeForm();
  }

  ngOnInit() {
    this.loadMenuItems();
  }

  initializeForm() {
    this.menuForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      price: ['', [Validators.required, Validators.min(0)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      category: ['', Validators.required],
      image: ['🍔', Validators.required],
      preparationTime: ['', [Validators.min(1), Validators.max(120)]],
      allergens: [[]],
      isActive: [true]
    });
  }

  loadMenuItems() {
    this.loading.set(true);
    this.menuService.getAllMenuItems().subscribe({
      next: (items: MenuItem[]) => {
        this.menuItems.set(items);
        this.loading.set(false);
      },
      error: (error: any) => {
        console.error('Error loading menu items:', error);
        this.loading.set(false);
      }
    });
  }

  toggleItemAvailability(itemId: number) {
    this.menuService.toggleMenuItemStatus(itemId).subscribe({
      next: (updatedItem: MenuItem) => {
        this.loadMenuItems();
        const status = updatedItem.isActive ? 'available' : 'unavailable';
        this.showSnackBar(`${updatedItem.name} marked as ${status}`);
      },
      error: (error: any) => {
        console.error('Error toggling item status:', error);
        this.showSnackBar('Error updating item status');
      }
    });
  }

  selectCategory(category: string) {
    this.selectedCategory.set(category);
  }

  getCategoryDisplayName(category: string): string {
    return category === 'all' ? 'All Items' :
           category.split('-').map(word =>
             word.charAt(0).toUpperCase() + word.slice(1)
           ).join(' ');
  }

  getCategoryIcon(category: string): string {
    switch (category) {
      case 'all':
        return 'restaurant_menu';
      case 'appetizers':
        return 'local_dining';
      case 'main-course':
        return 'dinner_dining';
      case 'desserts':
        return 'cake';
      case 'beverages':
        return 'local_cafe';
      case 'salads':
        return 'eco';
      default:
        return 'fastfood';
    }
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  goToNewOrder() {
    this.router.navigate(['/new-order']);
  }

  editItem(item: MenuItem) {
    this.editingItem.set(item);
    this.menuForm.patchValue({
      name: item.name,
      price: item.price,
      description: item.description,
      category: item.category,
      image: item.image,
      preparationTime: item.preparationTime || '',
      allergens: item.allergens || [],
      isActive: item.isActive
    });
    this.showForm.set(true);
  }

  addNewItem() {
    this.editingItem.set(null);
    this.menuForm.reset();
    this.menuForm.patchValue({
      image: '🍔',
      isActive: true,
      allergens: []
    });
    this.showForm.set(true);
  }

  onSubmit() {
    if (this.menuForm.valid && !this.isSubmitting()) {
      this.isSubmitting.set(true);
      const formValue = this.menuForm.value;
      
      const menuItemData = {
        name: formValue.name,
        price: parseFloat(formValue.price),
        description: formValue.description,
        category: formValue.category,
        image: formValue.image,
        preparationTime: formValue.preparationTime ? parseInt(formValue.preparationTime) : undefined,
        allergens: formValue.allergens,
        isActive: formValue.isActive
      };

      const editingItem = this.editingItem();
      if (editingItem) {
        // Update existing item
        this.menuService.updateMenuItem(editingItem.id, menuItemData).subscribe({
          next: (updatedItem: MenuItem) => {
            this.loadMenuItems();
            this.showSnackBar(`${updatedItem.name} updated successfully`);
            this.cancelForm();
            this.isSubmitting.set(false);
          },
          error: (error: any) => {
            console.error('Error updating menu item:', error);
            this.showSnackBar('Error updating menu item');
            this.isSubmitting.set(false);
          }
        });
      } else {
        // Add new item
        this.menuService.addMenuItem(menuItemData).subscribe({
          next: (newItem: MenuItem) => {
            this.loadMenuItems();
            this.showSnackBar(`${newItem.name} added successfully`);
            this.cancelForm();
            this.isSubmitting.set(false);
          },
          error: (error: any) => {
            console.error('Error adding menu item:', error);
            this.showSnackBar('Error adding menu item');
            this.isSubmitting.set(false);
          }
        });
      }
    }
  }

  deleteItem(item: MenuItem) {
    if (confirm(`Are you sure you want to delete "${item.name}"? This action cannot be undone.`)) {
      this.menuService.deleteMenuItem(item.id).subscribe({
        next: () => {
          this.loadMenuItems();
          this.showSnackBar(`${item.name} deleted successfully`);
        },
        error: (error: any) => {
          console.error('Error deleting menu item:', error);
          this.showSnackBar('Error deleting menu item');
        }
      });
    }
  }

  cancelForm() {
    this.showForm.set(false);
    this.editingItem.set(null);
    this.menuForm.reset();
    this.isSubmitting.set(false);
  }

  toggleAllergen(allergen: string) {
    const currentAllergens = this.menuForm.get('allergens')?.value || [];
    const index = currentAllergens.indexOf(allergen);
    
    if (index > -1) {
      currentAllergens.splice(index, 1);
    } else {
      currentAllergens.push(allergen);
    }
    
    this.menuForm.patchValue({ allergens: currentAllergens });
  }

  isAllergenSelected(allergen: string): boolean {
    const currentAllergens = this.menuForm.get('allergens')?.value || [];
    return currentAllergens.includes(allergen);
  }

  // Form validation helpers
  get nameControl() { return this.menuForm.get('name'); }
  get priceControl() { return this.menuForm.get('price'); }
  get descriptionControl() { return this.menuForm.get('description'); }
  get categoryControl() { return this.menuForm.get('category'); }
  get preparationTimeControl() { return this.menuForm.get('preparationTime'); }

  showSnackBar(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }

  getItemStatusIcon(isActive: boolean): string {
    return isActive ? 'check_circle' : 'cancel';
  }

  getItemStatusColor(isActive: boolean): string {
    return isActive ? 'primary' : 'warn';
  }
}

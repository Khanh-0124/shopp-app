import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../header/header';
import { FooterComponent } from '../footer/footer';
import { OrderListService } from '../service/order-list.service';
import { OrdersService } from '../service/orders.service';
import { UserService } from '../service/user.service';
import { ToastService } from '../service/toast.service';
import { environment } from '../../environments/environment';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-order',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, CommonModule, ReactiveFormsModule],
  templateUrl: './order.html',
  styleUrl: './order.scss',
})
export class OrderComponent {
  private orderListService = inject(OrderListService);
  private ordersService = inject(OrdersService);
  private userService = inject(UserService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  orderForm: FormGroup;
  orderItems = this.orderListService.orderItems;
  totalQuantity = this.orderListService.totalQuantity;

  totalPrice = computed(() => 
    this.orderItems().reduce((total: number, item: any) => total + (item.price * item.quantity), 0)
  );

  constructor() {
    this.orderForm = this.fb.group({
      fullname: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone_number: ['', [Validators.required, Validators.minLength(5)]],
      address: ['', [Validators.required, Validators.minLength(5)]],
      note: ['']
    });

    // Điền sẵn thông tin nếu đã đăng nhập (Giả sử UserService có thông tin này)
    const token = localStorage.getItem('token');
    if (token) {
      this.userService.getUserDetails(token).subscribe({
        next: (user) => {
          this.orderForm.patchValue({
            fullname: user.fullName,
            phone_number: user.phoneNumber,
            address: user.address
          });
        }
      });
    }
  }

  placeOrder() {
    const token = localStorage.getItem('token');
    if (!token) {
      this.toastService.error('Vui lòng đăng nhập để đặt hàng');
      this.router.navigate(['/login']);
      return;
    }

    if (this.orderForm.invalid) {
      this.toastService.error('Vui lòng điền đầy đủ thông tin giao hàng');
      return;
    }

    const userId = this.getUserIdFromToken();
    if (userId === 0) {
      this.toastService.error('Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.');
      this.router.navigate(['/login']);
      return;
    }

    const orderData = {
      ...this.orderForm.value,
      user_id: userId,
      total_money: this.totalPrice(),
      shipping_method: 'express',
      shipping_address: this.orderForm.value.address,
      payment_method: 'cod',
      cart_items: this.orderItems().map(item => ({
        product_id: item.id,
        quantity: item.quantity
      }))
    };

    this.ordersService.placeOrder(orderData).subscribe({
      next: (response) => {
        this.toastService.success('Đặt hàng thành công! Đơn hàng đã được gửi cho shop.');
        this.orderListService.clearOrder();
        this.router.navigate(['/order-confirm']);
      },
      error: (err) => {
        // In lỗi chi tiết từ Server ra console để debug
        if (err.error && Array.isArray(err.error)) {
          this.toastService.error('Lỗi: ' + err.error.join(', '));
        } else if (err.error && typeof err.error === 'string') {
           this.toastService.error(err.error);
        } else {
          this.toastService.error('Có lỗi xảy ra khi đặt hàng. Vui lòng kiểm tra lại thông tin.');
        }
        console.error('Chi tiết lỗi đặt hàng từ Server:', err.error);
      }
    });
  }

  private getUserIdFromToken(): number {
    const token = localStorage.getItem('token');
    if (!token) return 0;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userId || 0;
    } catch (e) {
      return 0;
    }
  }

  removeFromOrder(id: number) {
    this.orderListService.removeFromOrder(id);
  }

  getImageUrl(imageName: string | null): string {
    if (!imageName || imageName === "") return 'https://via.placeholder.com/150x150?text=No+Image';
    if (imageName.startsWith('http://') || imageName.startsWith('https://')) return imageName;
    return `${environment.apiBaseUrl}/products/images/${imageName}`;
  }
}

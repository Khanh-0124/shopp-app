import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { OrdersService } from '../../service/orders.service';
import { ToastService } from '../../service/toast.service';
import { environment } from '../../../environments/environment';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-order-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="row mb-5 align-items-center">
      <div class="col-md-8">
        <div class="d-flex align-items-center mb-1">
          <button class="btn btn-icon-sm me-3" routerLink="/admin/orders">
            <i class="fa-solid fa-arrow-left"></i>
          </button>
          <h2 class="fw-800 text-dark mb-0">Chi Tiết Đơn Hàng #{{ orderId }}</h2>
        </div>
        <p class="text-muted small mb-0 ms-5">Xem và quản lý thông tin giao hàng của đơn khách hàng</p>
      </div>
      <div class="col-md-4 d-flex justify-content-md-end mt-3 mt-md-0">
         <div class="status-selector-wrapper">
           <select class="form-select rounded-pill shadow-sm" [(ngModel)]="selectedStatus" (change)="updateStatus()">
             <option value="pending">PENDING</option>
             <option value="done">DONE</option>
           </select>
         </div>
      </div>
    </div>

    <div class="row g-4">
      <!-- Order Info -->
      <div class="col-lg-4">
        <div class="card border-0 shadow-sm rounded-4 h-100 p-4">
          <h4 class="fw-800 mb-4 text-indigo">Thông Tin Khách Hàng</h4>
          <div class="info-list">
             <div class="info-item mb-3">
               <label class="text-muted smaller fw-700 text-uppercase d-block mb-1">Họ và Tên</label>
               <span class="fw-600 text-dark">{{ order()?.full_name }}</span>
             </div>
             <div class="info-item mb-3">
               <label class="text-muted smaller fw-700 text-uppercase d-block mb-1">Số Điện Thoại</label>
               <span class="fw-600 text-dark">{{ order()?.phone_number }}</span>
             </div>
             <div class="info-item mb-3">
               <label class="text-muted smaller fw-700 text-uppercase d-block mb-1">Email</label>
               <span class="fw-600 text-dark">{{ order()?.email || 'N/A' }}</span>
             </div>
             <div class="info-item mb-3">
               <label class="text-muted smaller fw-700 text-uppercase d-block mb-1">Địa Chỉ Nhận Hàng</label>
               <span class="fw-600 text-dark">{{ order()?.address }}</span>
             </div>
             <div class="info-item mb-3">
               <label class="text-muted smaller fw-700 text-uppercase d-block mb-1">Ngày Đặt</label>
               <span class="fw-600 text-dark">{{ order()?.order_date | date:'dd/MM/yyyy HH:mm' }}</span>
             </div>
             <div class="info-item">
               <label class="text-muted smaller fw-700 text-uppercase d-block mb-1">Ghi Chú</label>
               <p class="text-muted small fw-500">{{ order()?.note || 'Không có ghi chú' }}</p>
             </div>
          </div>
        </div>
      </div>

      <!-- Order Items -->
      <div class="col-lg-8">
        <div class="card border-0 shadow-sm rounded-4 h-100 p-4">
          <div class="d-flex justify-content-between align-items-center mb-4">
             <h4 class="fw-800 mb-0 text-indigo">Danh Sách Sản Phẩm</h4>
             <span class="badge bg-light text-indigo px-3 py-2 rounded-pill fw-700">
               {{ orderItems().length }} sản phẩm
             </span>
          </div>
          
          <div class="table-responsive">
            <table class="table table-borderless align-middle mb-0">
              <thead class="bg-light rounded-3">
                <tr>
                  <th scope="col" class="smaller fw-700 text-uppercase py-3">Sản phẩm</th>
                  <th scope="col" class="smaller fw-700 text-uppercase py-3 text-center">Số lượng</th>
                  <th scope="col" class="smaller fw-700 text-uppercase py-3 text-end">Đơn giá</th>
                  <th scope="col" class="smaller fw-700 text-uppercase py-3 text-end pe-3">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                @for (item of orderItems(); track item.id) {
                <tr>
                  <td>
                    <div class="d-flex align-items-center">
                      <img [src]="getImageUrl(item.product_thumbnail)" class="rounded-3 me-3 border shadow-sm" style="width: 50px; height: 50px; object-fit: cover;">
                      <div class="d-flex flex-column">
                        <span class="fw-700 text-dark small text-truncate" style="max-width: 250px;">{{ item.product_name }}</span>
                        <span class="text-muted smaller">ID: #{{ item.product_id }}</span>
                      </div>
                    </div>
                  </td>
                  <td class="text-center fw-700 text-dark">{{ item.number_of_products }}</td>
                  <td class="text-end fw-600">{{ item.price | number:'1.0-0' }}đ</td>
                  <td class="text-end fw-800 text-indigo pe-3">{{ item.total_money | number:'1.0-0' }}đ</td>
                </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="mt-auto pt-4 border-top">
            <div class="d-flex justify-content-end mb-2">
              <span class="text-muted me-3">Thành tiền:</span>
              <span class="fw-700 text-dark">{{ order()?.total_money | number:'1.0-0' }}đ</span>
            </div>
            <div class="d-flex justify-content-end mb-2">
              <span class="text-muted me-3">Phí giao hàng:</span>
              <span class="fw-700 text-dark">0đ</span>
            </div>
            <div class="d-flex justify-content-end mt-3">
              <span class="h5 fw-800 text-dark me-4">Tổng cộng:</span>
              <span class="h4 fw-900 text-danger">{{ order()?.total_money | number:'1.0-0' }}đ</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .fw-800 { font-weight: 800; }
    .fw-900 { font-weight: 900; }
    .fw-700 { font-weight: 700; }
    .fw-600 { font-weight: 600; }
    .fw-500 { font-weight: 500; }
    .smaller { font-size: 0.7rem; }
    .text-indigo { color: #6366f1; }
    .bg-light { background-color: #f8fafc !important; }

    .btn-icon-sm {
       width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;
       border-radius: 12px; border: 1px solid #e2e8f0; background: white; color: #64748b; transition: all 0.2s;
    }
    .btn-icon-sm:hover {
       background: #6366f1; color: white; border-color: #6366f1;
    }

    .info-item label { letter-spacing: 0.5px; margin-bottom: 4px; }
    
    .status-selector-wrapper { min-width: 180px; }
    .form-select { padding: 12px 20px; font-weight: 700; font-size: 0.85rem; border: 1px solid #e2e8f0; }

    .table thead th { border-bottom: none; }
    .table tbody td { padding: 1rem 0.5rem; }
  `]
})
export class AdminOrderDetailComponent implements OnInit {
  orderId: number = 0;
  order = signal<any>(null);
  orderItems = signal<any[]>([]);
  selectedStatus: string = 'pending';

  private route = inject(ActivatedRoute);
  private ordersService = inject(OrdersService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  ngOnInit() {
    this.orderId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadData();
  }

  loadData() {
    this.ordersService.getOrderDetails(this.orderId).subscribe({
      next: (response) => {
        this.order.set(response);
        this.selectedStatus = response.status.toLowerCase();
      },
      error: (err) => {
        this.toastService.error('Không thể tải thông tin đơn hàng');
        this.router.navigate(['/admin/orders']);
      }
    });

    this.ordersService.getOrderItems(this.orderId).subscribe({
      next: (response) => {
        this.orderItems.set(response);
      },
      error: (err) => {
        this.toastService.error('Không thể tải danh sách sản phẩm');
      }
    });
  }

  updateStatus() {
    const currentOrder = this.order();
    if (!currentOrder) return;

    // Map chính xác các trường theo OrderDTO ở Backend
    const orderData = {
      user_id: currentOrder.user_id, // Lấy ID trực tiếp vì Backend trả về number
      fullname: currentOrder.full_name, // Backend dùng 'fullname'
      email: currentOrder.email,
      phone_number: currentOrder.phone_number, // Backend dùng 'phone_number'
      address: currentOrder.address,
      note: currentOrder.note,
      total_money: currentOrder.total_money,
      shipping_method: currentOrder.shipping_method,
      shipping_address: currentOrder.shipping_address,
      payment_method: currentOrder.payment_method,
      status: this.selectedStatus
    };
    
    this.ordersService.updateOrderStatus(this.orderId, orderData).subscribe({
      next: (response) => {
        this.toastService.success('Cập nhật trạng thái thành công');
        this.order.set(response);
        this.selectedStatus = response.status.toLowerCase();
        this.ordersService.refreshPendingCount(); // Cập nhật badge Real-time
      },
      error: (err) => {        this.toastService.error('Lỗi khi cập nhật trạng thái: ' + (err.error || 'Lỗi hệ thống'));
        // Trả lại trạng thái cũ nếu lỗi
        setTimeout(() => {
          this.selectedStatus = currentOrder.status.toLowerCase();
        }, 0);
      }
    });
  }

  getImageUrl(imageName: string | null): string {
    if (!imageName || imageName === "") return 'https://placehold.co/150x150?text=No+Image';
    if (imageName.startsWith('http://') || imageName.startsWith('https://')) return imageName;
    return `${environment.apiBaseUrl}/products/images/${imageName}`;
  }
}

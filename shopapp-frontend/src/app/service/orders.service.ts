import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrdersService {
  private http = inject(HttpClient);
  private apiBaseUrl = environment.apiBaseUrl;

  // Signal dùng chung cho toàn bộ app để cập nhật Real-time
  pendingOrdersCount = signal<number>(0);

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAllOrders(keyword: string, page: number, limit: number): Observable<any> {
    const params = new HttpParams()
      .set('keyword', keyword)
      .set('page', page.toString())
      .set('limit', limit.toString());
    
    return this.http.get(`${this.apiBaseUrl}/orders/get-orders-by-keyword`, { 
      params,
      headers: this.getHeaders()
    });
  }

  getOrderDetails(orderId: number): Observable<any> {
    return this.http.get(`${this.apiBaseUrl}/orders/${orderId}`, {
      headers: this.getHeaders()
    });
  }

  getOrderItems(orderId: number): Observable<any> {
    return this.http.get(`${this.apiBaseUrl}/order_details/order/${orderId}`, {
      headers: this.getHeaders()
    });
  }

  updateOrderStatus(orderId: number, orderData: any): Observable<any> {
    return this.http.put(`${this.apiBaseUrl}/orders/${orderId}`, orderData, {
      headers: this.getHeaders()
    });
  }

  deleteOrder(orderId: number): Observable<any> {
    return this.http.delete(`${this.apiBaseUrl}/orders/${orderId}`, {
      headers: this.getHeaders()
    });
  }

  placeOrder(orderData: any): Observable<any> {
    return this.http.post(`${this.apiBaseUrl}/orders`, orderData, {
      headers: this.getHeaders()
    });
  }

  countPendingOrders(): Observable<number> {
    return this.http.get<number>(`${this.apiBaseUrl}/orders/count-pending`, {
      headers: this.getHeaders()
    });
  }

  // Cập nhật lại số lượng badge ngay lập tức
  refreshPendingCount() {
    this.countPendingOrders().subscribe({
      next: (count) => this.pendingOrdersCount.set(count),
      error: (err) => console.error('Lỗi khi cập nhật số lượng đơn hàng:', err)
    });
  }
}

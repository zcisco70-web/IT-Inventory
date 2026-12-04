import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Ticket {
  _id?: string;
  title: string;
  description?: string;
  status?: 'open' | 'in_progress' | 'closed';
  priority?: 'low' | 'medium' | 'high';
  assignedTo?: string;
}

@Injectable({ providedIn: 'root' })
export class TicketService {
  private http = inject(HttpClient);
  private api = 'http://localhost:3000/api';

  list(): Observable<Ticket[]> { return this.http.get<Ticket[]>(`${this.api}/tickets`); }
  create(t: Ticket): Observable<Ticket> { return this.http.post<Ticket>(`${this.api}/tickets`, t); }
  close(id: string): Observable<Ticket> { return this.http.post<Ticket>(`${this.api}/tickets/${id}/close`, {}); }
  remove(id: string): Observable<void> { return this.http.delete<void>(`${this.api}/tickets/${id}`); }
  csvUrl(collection: string): string { return `${this.api}/export/${collection}.csv`; }
}

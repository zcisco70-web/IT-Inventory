import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Ticket, TicketService } from './ticket.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  template: `
    <h1>IT Inventory — Incidencias</h1>

    <form (ngSubmit)="add()">
      <input [(ngModel)]="newTicket.title" name="title" placeholder="Título de la incidencia" required />
      <select [(ngModel)]="newTicket.priority" name="priority">
        <option value="low">Baja</option>
        <option value="medium">Media</option>
        <option value="high">Alta</option>
      </select>
      <button type="submit">Crear</button>
    </form>

    <ul>
      @for (t of tickets(); track t._id) {
        <li>
          [{{ t.priority }}] {{ t.title }} — <b>{{ t.status }}</b>
          @if (t.status !== 'closed') { <button (click)="close(t._id!)">Cerrar</button> }
          <button (click)="remove(t._id!)">Eliminar</button>
        </li>
      }
    </ul>

    <h3>Descargar datos</h3>
    <a [href]="svc.csvUrl('devices')">Equipos (CSV)</a> |
    <a [href]="svc.csvUrl('tickets')">Incidencias (CSV)</a>
  `,
})
export class AppComponent implements OnInit {
  svc = inject(TicketService);
  tickets = signal<Ticket[]>([]);
  newTicket: Ticket = { title: '', priority: 'medium' };

  ngOnInit() { this.load(); }
  load() { this.svc.list().subscribe(d => this.tickets.set(d)); }
  add() {
    this.svc.create(this.newTicket).subscribe(() => { this.newTicket = { title: '', priority: 'medium' }; this.load(); });
  }
  close(id: string) { this.svc.close(id).subscribe(() => this.load()); }
  remove(id: string) { this.svc.remove(id).subscribe(() => this.load()); }
}

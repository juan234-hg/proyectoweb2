import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.css']
})
export class DialogComponent {
  @Input() texto: string = '¿Está seguro del proceso?';
  @Output() confirm = new EventEmitter<boolean>();

  onYes() {
    this.confirm.emit(true);
  }

  onNo() {
    this.confirm.emit(false);
  }
}

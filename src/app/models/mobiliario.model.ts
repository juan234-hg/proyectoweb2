export interface MobiliarioModel {
  id?: string;
  tipo: 'mesa' | 'silla';
  codigo: string;
  estado: 'disponible' | 'ocupado' | 'mantenimiento';
  color: string;
  material: string;
  capacidad?: number; // Para mesas
  cantidad: number;
}
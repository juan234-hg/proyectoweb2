export interface MantelModel {
  id?: string;
  codigo: string;
  color: string;
  material: string;
  tamanio: string;
  estado: 'disponible' | 'ocupado' | 'lavanderia';
  cantidad: number;
  tipo: string; // Redondo, rectangular, etc.
}
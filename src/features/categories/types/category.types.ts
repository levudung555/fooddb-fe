export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface CategoryPayload {
  id?: number;
  name: string;
  description?: string;
}

export interface MenuReview {
  id: number;
  orderId?: number;
  menuId?: number;
  rating: number;
  comment?: string;
  createdAt?: string;
  username?: string;
  menuName?: string;
}

export interface Menu {
  id: number;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  categoryId: number;
}

export interface ReviewPayload {
  orderId: number;
  menuId: number;
  rating: number;
  comment?: string;
}

export interface RecommendationRequest {
  prompt: string;
  sharePrompt: boolean;
}

export interface MenuFilterParams {
  categoryId?: number;
  search?: string;
}

export interface MenuMutationPayload {
  name: string;
  description?: string;
  price: number;
  categoryId: number;
  imageUrl?: string;
}

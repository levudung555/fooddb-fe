import type { Menu } from "@/features/menu/types/menu.types";

export interface CartItem {
  id: number;
  menu: Menu;
  quantity: number;
  pricePerUnit: number;
  subtotal: number;
}

export interface Cart {
  id: number;
  cartItems: CartItem[];
  quantity: number;
  totalAmount: number;
}

export interface AddCartItemRequest {
  menuId: number;
  quantity: number;
}

import type { User } from "@/features/auth/types/auth.types";
import type { Cart } from "@/features/cart/types/cart.types";
import type { Category } from "@/features/categories/types/category.types";
import type { Menu } from "@/features/menu/types/menu.types";
import type { Order } from "@/features/orders/types/order.types";
import type { Role } from "@/features/roles/types/role.types";
import { DEMO_DISH_IMAGES } from "./foodArt";

export interface DemoAccountRecord {
  user: User;
  password: string;
  token: string;
}

export const DEMO_ROLES: Role[] = [
  { id: 1, role: "USER" },
  { id: 2, role: "ADMIN" },
  { id: 3, role: "STAFF" },
];

export const DEMO_ACCOUNTS: DemoAccountRecord[] = [
  {
    token: "demo-jwt-user-01",
    password: "DemoUser123!",
    user: {
      id: 1,
      name: "Nguyễn Minh Anh",
      email: "khachhang@bepngon.demo",
      phoneNumber: "0912345678",
      address: "125 Cầu Giấy, Quận Cầu Giấy, Hà Nội",
      isActive: true,
      roles: ["USER"],
    },
  },
  {
    token: "demo-jwt-admin-01",
    password: "DemoAdmin123!",
    user: {
      id: 2,
      name: "Trần Quốc Bảo",
      email: "admin@bepngon.demo",
      phoneNumber: "0987654321",
      address: "298 Xuân Thủy, Quận Cầu Giấy, Hà Nội",
      isActive: true,
      roles: ["USER", "ADMIN"],
    },
  },
];

export const DEMO_CATEGORIES: Category[] = [
  {
    id: 1,
    name: "Món nước",
    description: "Phở, bún nóng hổi đậm đà hương vị truyền thống.",
  },
  {
    id: 2,
    name: "Cơm & Món mặn",
    description: "Cơm tấm, cơm phần văn phòng đầy đủ dinh dưỡng.",
  },
  {
    id: 3,
    name: "Bánh mì & Khai vị",
    description: "Bánh mì giòn rụm và các món cuốn thanh mát.",
  },
  {
    id: 4,
    name: "Đồ uống",
    description: "Trà trái cây tươi mát và cà phê pha máy/phin.",
  },
  {
    id: 5,
    name: "Tráng miệng",
    description: "Chè mát lạnh, ngọt dịu dùng sau bữa ăn.",
  },
];

export const DEMO_MENUS: Menu[] = [
  {
    id: 1,
    name: "Phở bò tái chín đặc biệt",
    description:
      "Nước dùng ninh xương bò 12 giờ cùng thảo mộc, thịt bò tái mềm và nạm gầu thơm béo.",
    price: 55000,
    imageUrl: DEMO_DISH_IMAGES.pho,
    categoryId: 1,
  },
  {
    id: 2,
    name: "Bún chả Hà Nội than hoa",
    description:
      "Chả viên và ba chỉ nướng thơm lừng ăn kèm nước mắm chua ngọt, đu đủ giòn và rau sống.",
    price: 50000,
    imageUrl: DEMO_DISH_IMAGES.buncha,
    categoryId: 1,
  },
  {
    id: 3,
    name: "Cơm tấm sườn bì chả",
    description:
      "Hạt gạo tấm dẻo thơm ăn cùng sườn cốt lết nướng mật ong, bì thính, chả trứng và mỡ hành.",
    price: 58000,
    imageUrl: DEMO_DISH_IMAGES.comtam,
    categoryId: 2,
  },
  {
    id: 4,
    name: "Bánh mì thịt nướng xá xíu",
    description:
      "Ổ bánh mì giòn rụm kẹp thịt nướng xá xíu, pate gan béo ngậy, đồ chua và ngò rí.",
    price: 32000,
    imageUrl: DEMO_DISH_IMAGES.banhmi,
    categoryId: 3,
  },
  {
    id: 5,
    name: "Gỏi cuốn tôm thịt (3 cuốn)",
    description:
      "Tôm tươi, thịt ba chỉ luộc, bún và rau thơm cuốn bánh tráng mỏng, chấm tương đậu phộng.",
    price: 38000,
    imageUrl: DEMO_DISH_IMAGES.goicuon,
    categoryId: 3,
  },
  {
    id: 6,
    name: "Trà đào cam sả",
    description:
      "Trà đen ủ lạnh kết hợp đào miếng giòn ngọt, cam vàng tươi và hương sả thanh mát.",
    price: 35000,
    imageUrl: DEMO_DISH_IMAGES.tradao,
    categoryId: 4,
  },
  {
    id: 7,
    name: "Cà phê sữa đá Sài Gòn",
    description:
      "Cà phê rang mộc pha phin đậm vị hòa quyện cùng sữa đặc thơm béo.",
    price: 29000,
    imageUrl: DEMO_DISH_IMAGES.caphe,
    categoryId: 4,
  },
  {
    id: 8,
    name: "Chè khúc bạch hạnh nhân",
    description:
      "Khúc bạch phô mai béo mịn ăn kèm nhãn nhục, nước đường phèn thanh mát và hạnh nhân lát.",
    price: 36000,
    imageUrl: DEMO_DISH_IMAGES.chekhucbach,
    categoryId: 5,
  },
];

export const DEMO_INITIAL_CART: Cart = {
  id: 101,
  quantity: 2,
  totalAmount: 90000,
  cartItems: [
    {
      id: 501,
      quantity: 1,
      pricePerUnit: 55000,
      subtotal: 55000,
      menu: DEMO_MENUS[0],
    },
    {
      id: 502,
      quantity: 1,
      pricePerUnit: 35000,
      subtotal: 35000,
      menu: DEMO_MENUS[5],
    },
  ],
};

export const DEMO_INITIAL_ORDERS: Order[] = [
  {
    id: 1003,
    orderDate: "2026-12-20T11:25:00",
    totalAmount: 108000,
    orderStatus: "INITIALIZED",
    paymentStatus: "PENDING",
    user: DEMO_ACCOUNTS[0].user,
    orderItems: [
      {
        id: 2004,
        menuId: 3,
        quantity: 1,
        pricePerUnit: 58000,
        subtotal: 58000,
        menu: DEMO_MENUS[2],
      },
      {
        id: 2005,
        menuId: 2,
        quantity: 1,
        pricePerUnit: 50000,
        subtotal: 50000,
        menu: DEMO_MENUS[1],
      },
    ],
  },
  {
    id: 1002,
    orderDate: "2026-12-19T18:40:00",
    totalAmount: 93000,
    orderStatus: "ON_THE_WAY",
    paymentStatus: "PENDING",
    user: DEMO_ACCOUNTS[0].user,
    orderItems: [
      {
        id: 2002,
        menuId: 1,
        quantity: 1,
        pricePerUnit: 55000,
        subtotal: 55000,
        menu: DEMO_MENUS[0],
      },
      {
        id: 2003,
        menuId: 5,
        quantity: 1,
        pricePerUnit: 38000,
        subtotal: 38000,
        menu: DEMO_MENUS[4],
      },
    ],
  },
  {
    id: 1001,
    orderDate: "2026-12-18T12:10:00",
    totalAmount: 64000,
    orderStatus: "DELIVERED",
    paymentStatus: "COMPLETED",
    user: DEMO_ACCOUNTS[0].user,
    orderItems: [
      {
        id: 2001,
        menuId: 4,
        quantity: 2,
        pricePerUnit: 32000,
        subtotal: 64000,
        menu: DEMO_MENUS[3],
      },
    ],
  },
];

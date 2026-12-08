export type CategoryItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
};

export type CategoryDetail = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

export type CategoryInput = {
  name: string;
  slug: string;
  description: string | null;
};

export type ProductSpecItem = {
  id: string;
  label: string;
  value: string;
};

export type ProductSpecInput = {
  label: string;
  value: string;
};

export type ProductListItem = {
  id: string;
  slug: string;
  name: string;
  price: string;
  stock: number;
  rating: number;
  createdAt: string;
  category: { name: string };
  images: string[];
};

export type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: string;
  rating: number;
  reviewsCount: number;
  stock: number;
  images: string[];
  categoryId: string;
  specs: ProductSpecItem[];
};

export type ProductInput = {
  slug: string;
  name: string;
  description: string;
  price: string;
  categoryId: string;
  stock: number;
  rating: number;
  reviewsCount: number;
  images: string[];
  specs: ProductSpecInput[];
};

export type FeaturedTextColor = "light" | "dark";

export type FeaturedListItem = {
  id: string;
  title: string;
  textColor: string;
  createdAt: string;
  bannerDesktop: string;
  product: { name: string; slug: string };
};

export type FeaturedDetail = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  textColor: FeaturedTextColor;
  aspectRatio: number | null;
  bannerDesktop: string;
  bannerMobile: string;
  productId: string;
};

export type FeaturedInput = {
  productId: string;
  title: string;
  subtitle: string;
  description: string;
  textColor: FeaturedTextColor;
  aspectRatio: number | null;
  bannerDesktop: string;
  bannerMobile: string;
};

export type DeleteRecordResponse = {
  deleted: boolean;
  id: string;
};

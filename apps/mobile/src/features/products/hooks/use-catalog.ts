import { ApiClientError } from "@/shared/lib/api-client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  getAllCategories,
  getAllFeatured,
  getAllProducts,
  getProductById,
} from "../queries/catalog.queries";
import type {
  CategoryItem,
  FeaturedListItem,
  ProductDetail,
  ProductListItem,
} from "../types/catalog.types";

export function toErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.fields.length > 0) {
      const detail = error.fields
        .map((f) => `${f.field}: ${f.messages.join(", ")}`)
        .join(" · ");
      return `${error.message} (${detail})`;
    }
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Ocorreu um erro inesperado ao comunicar com a API.";
}

type AsyncResourceState<T> = {
  data: T;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  reload: (silent?: boolean) => Promise<void>;
};

function useAsyncResource<T>(
  fetcher: () => Promise<T>,
  initialValue: T,
): AsyncResourceState<T> {
  const [data, setData] = useState<T>(initialValue);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const load = useCallback(
    async (silent = false) => {
      const id = ++requestId.current;
      if (silent) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);

      try {
        const result = await fetcher();
        if (id === requestId.current) setData(result);
      } catch (err) {
        if (id === requestId.current) setError(toErrorMessage(err));
      } finally {
        if (id === requestId.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [fetcher],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return { data, isLoading, isRefreshing, error, reload: load };
}

export function useCategoriesList() {
  return useAsyncResource<CategoryItem[]>(getAllCategories, []);
}

export function useProductsList() {
  return useAsyncResource<ProductListItem[]>(getAllProducts, []);
}

export function useFeaturedList() {
  return useAsyncResource<FeaturedListItem[]>(getAllFeatured, []);
}

export function useProductDetail(id?: string) {
  const fetcher = useCallback(async () => {
    if (!id) {
      throw new Error("ID do produto não informado.");
    }
    return getProductById(id);
  }, [id]);

  return useAsyncResource<ProductDetail | null>(fetcher, null);
}

export function useCatalogOverview() {
  const fetchOverview = useCallback(async () => {
    const [products, categories, featured] = await Promise.all([
      getAllProducts(),
      getAllCategories(),
      getAllFeatured(),
    ]);
    return { products, categories, featured };
  }, []);

  return useAsyncResource(fetchOverview, {
    products: [] as ProductListItem[],
    categories: [] as CategoryItem[],
    featured: [] as FeaturedListItem[],
  });
}

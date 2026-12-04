import { useCallback, useEffect, useState } from "react";
import { ApiClientError } from "@/shared/lib/api-client";
import {
  getAllCategories,
  getAllFeatured,
  getAllProducts,
} from "../queries/catalog.queries";
import type {
  CategoryItem,
  FeaturedListItem,
  ProductListItem,
} from "../types/catalog.types";

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.fields.length > 0) {
      const detail = error.fields
        .map((f) => `${f.field}: ${f.messages.join(", ")}`)
        .join(" · ");
      return `${error.message} (${detail})`;
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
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

  const load = useCallback(
    async (silent = false) => {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const result = await fetcher();
        setData(result);
      } catch (err) {
        setError(toErrorMessage(err));
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [fetcher],
  );

  useEffect(() => {
    void load(false);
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

export { toErrorMessage };

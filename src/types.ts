export interface Blog {
  id: string;
  title: string;
  slug: string;
  description?: string;
  image?: {
    url?: string | null;
  } | null;
  readTime?: number;
  publishedAt?: string;
  author: {
    name: string;
  };
  categories?: {
    name: string;
  };
  tags?: {
    name: string;
  }[];
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
}

export interface BlogTag {
  id: string;
  name: string;
  slug: string;
}

export interface BlogClientOptions {
  apiKey: string;
}

export interface PaginationOptions {
  page?: number; // 1-indexed, defaults to 1
  limit?: number; // items per page, defaults to 10
  query?: string; // search query, optional
  category?: string; // category name or slug, optional
  tag?: string; // tag name or slug, optional
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

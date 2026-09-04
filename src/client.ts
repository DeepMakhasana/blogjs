import {
  Blog,
  BlogCategory,
  BlogClientOptions,
  BlogTag,
  PaginationOptions,
  PaginatedResult
} from "./types";
import { GET_BLOG_BY_SLUG, GET_CATEGORIES, GET_TAGS, SEARCH_BLOGS } from "./queries";

type SearchBlogsQueryResult = {
  blogs: Blog[];
  blogsCount: number;
};

type BlogBySlugQueryResult = {
  blogs: Array<Blog & { content?: string }>;
};

type TaxonomyBlogQueryResult = {
  blogs: Array<{
    categories?: BlogCategory | BlogCategory[] | null;
    tags?: BlogTag[] | null;
  }>;
};

export class BlogClient {
  private endpoint: string = "https://graphql.blogjs.space/api/graphql";
  private apiKey: string;

  constructor(options: BlogClientOptions) {
    this.apiKey = options.apiKey;
  }

  private async request<T>(
    query: string,
    variables?: Record<string, unknown>
  ): Promise<T> {
    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        Authorization: this.apiKey
      },
      body: JSON.stringify({ query, variables })
    });

    if (!response.ok) {
      const details = await response.text();
      const suffix = details ? `: ${details}` : "";
      throw new Error(
        `GraphQL request failed with ${response.status} ${response.statusText}${suffix}`
      );
    }

    const payload = (await response.json()) as {
      data?: T;
      errors?: Array<{ message: string }>;
    };

    if (payload.errors?.length) {
      const message = payload.errors.map((error) => error.message).join("; ");
      throw new Error(`GraphQL errors: ${message}`);
    }

    if (!payload.data) {
      throw new Error("GraphQL response missing data.");
    }

    return payload.data;
  }

  async getBlogs(
    pagination: PaginationOptions = {}
  ): Promise<PaginatedResult<Blog>> {
    const page = Math.max(pagination.page ?? 1, 1);
    const limit = Math.max(Math.min(pagination.limit ?? 10, 100), 1);
    const skip = (page - 1) * limit;
    const searchQuery = (pagination.query ?? "").trim().replace(/\s+/g, " ");
    const category = (pagination.category ?? "").trim();
    const tag = (pagination.tag ?? "").trim();

    const variables: Record<string, unknown> = {
      query: searchQuery,
      skip,
      take: limit
    };

    if (category) variables.category = category;
    if (tag) variables.tag = tag;

    const data = await this.request<SearchBlogsQueryResult>(
      SEARCH_BLOGS({ category: Boolean(category), tag: Boolean(tag) }),
      variables
    );

    const blogs = data?.blogs ?? [];
    const total = data?.blogsCount ?? 0;
    const totalPages = Math.ceil(total / limit);
    const hasMore = page < totalPages;

    return {
      data: blogs,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore
      }
    };
  }

  async getCategories(): Promise<BlogCategory[]> {
    const data = await this.request<TaxonomyBlogQueryResult>(GET_CATEGORIES);
    const categories: BlogCategory[] = [];

    for (const blog of data?.blogs ?? []) {
      categories.push(...this.toTaxonomyArray(blog.categories));
    }

    return this.uniqueTaxonomyItems(categories);
  }

  async getTags(): Promise<BlogTag[]> {
    const data = await this.request<TaxonomyBlogQueryResult>(GET_TAGS);
    const tags: BlogTag[] = [];

    for (const blog of data?.blogs ?? []) {
      tags.push(...this.toTaxonomyArray(blog.tags));
    }

    return this.uniqueTaxonomyItems(tags);
  }

  private toTaxonomyArray<T>(items?: T | T[] | null): T[] {
    if (!items) return [];
    return Array.isArray(items) ? items : [items];
  }

  private uniqueTaxonomyItems<T extends { name: string; slug: string }>(items: T[]): T[] {
    const unique = new Map<string, T>();

    for (const item of items) {
      const key = (item.slug || item.name).trim().toLowerCase();
      if (!unique.has(key)) unique.set(key, item);
    }

    return [...unique.values()];
  }


  async getBlogBySlug(slug: string): Promise<(Blog & { content?: string }) | null> {

    const data = await this.request<BlogBySlugQueryResult>(GET_BLOG_BY_SLUG, {
      slug
    });

    return data?.blogs?.[0] || null;
  }
}

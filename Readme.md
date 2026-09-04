# blogjs-space

A lightweight, type-safe JavaScript/TypeScript SDK for fetching blog content from [blogjs.space](https://blogjs.space) and easily retrieve blogs, search content, and paginate results using a simple API.

## Features

* 🚀 Simple setup with an API key
* 🔍 Search blogs by title, description, or slug
* 📄 Built-in pagination
* 🏷️ Fetch blogs by slug
* 📦 Fully typed with TypeScript
* ⚡ Powered by GraphQL & Apollo Client

---

## Installation

```bash
npm install blogjs-space
```

---

## Quick Start

```ts
import { BlogClient } from "blogjs-space";

const client = new BlogClient({
  apiKey: "YOUR_API_KEY",
});
```

---

## Usage

### Get Latest Blogs

```ts
const blogs = await client.getBlogs();

console.log(blogs.data);
console.log(blogs.pagination);
```

---

### Search Blogs

```ts
const blogs = await client.getBlogs({
  query: "react",
  page: 1,
  limit: 10,
});

console.log(blogs.data);
```

Search is case-insensitive and matches:

* Title
* Description
* Slug

### Filter Blogs by Category and Tag

Use `category` and `tag` with `getBlogs()` to filter published blogs. Values can be either the taxonomy name or slug, and matching is case-insensitive.

```ts
const blogs = await client.getBlogs({
  category: "technology",
  tag: "typescript",
  page: 1,
  limit: 10,
});
```

Both filters can be used together. When both are provided, a blog must match the selected category and tag. The returned pagination totals are calculated using the same filters.

### Get Project Categories and Tags

Use `getCategories()` and `getTags()` to populate filter controls in your UI.

```ts
const categories = await client.getCategories();
const tags = await client.getTags();
```

These methods return only unique categories and tags used by accessible published blogs in the project associated with the API key.

Each item contains:

```ts
{
  id: string;
  name: string;
  slug: string;
}
```

Example UI options:

```ts
const categoryOptions = categories.map((category) => ({
  label: category.name,
  value: category.slug,
}));

const tagOptions = tags.map((tag) => ({
  label: tag.name,
  value: tag.slug,
}));
```

---

### Get a Blog by Slug

```ts
const blog = await client.getBlogBySlug("my-first-blog");

if (blog) {
  console.log(blog.title);
  console.log(blog.content);
}
```

---

## Pagination

```ts
const result = await client.getBlogs({
  page: 2,
  limit: 20,
});
```

Example response:

```ts
{
  data: [...],
  pagination: {
    page: 2,
    limit: 20,
    total: 125,
    totalPages: 7,
    hasMore: true
  }
}
```

---

# API

## `getBlogs(options?)`

Fetch blogs with optional pagination, search, category, and tag filters.

```ts
await client.getBlogs({
  query?: string,
  category?: string,
  tag?: string,
  page?: number,
  limit?: number
});
```

| Option  | Type     | Default | Description                           |
| ------- | -------- | ------- | ------------------------------------- |
| `query` | `string` | -       | Search by title, description, or slug |
| `category` | `string` | -       | Filter by category name or slug |
| `tag` | `string` | -       | Filter by tag name or slug |
| `page`  | `number` | `1`     | Page number                           |
| `limit` | `number` | `10`    | Blogs per page (max `100`)            |

Returns:

```ts
PaginatedResult<Blog>
```

---

## `getBlogBySlug(slug)`

Fetch a single blog including its full content.

```ts
await client.getBlogBySlug("my-blog");
```

Returns:

```ts
Blog | null
```

---

## `getCategories()` and `getTags()`

Fetch unique categories and tags used by accessible published blogs in the API key's project.

```ts
const categories = await client.getCategories();
const tags = await client.getTags();
```

Both methods return items with `id`, `name`, and `slug`.

---

# Types

```ts
interface PaginationOptions {
  page?: number;
  limit?: number;
  query?: string;
  category?: string;
  tag?: string;
}

interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

interface Blog {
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
```

---

## Examples

### Latest 5 Blogs

```ts
const blogs = await client.getBlogs({
  limit: 5,
});
```

### Search with Pagination

```ts
const blogs = await client.getBlogs({
  query: "nodejs",
  page: 1,
  limit: 15,
});

console.log(blogs.pagination.total);
console.log(blogs.pagination.hasMore);
```

---

## Search Behavior

* Case-insensitive
* Partial matching
* Searches title, description, and slug
* Automatically trims extra whitespace

---

## Error Handling

```ts
try {
  const blogs = await client.getBlogs({
    query: "react",
  });
} catch (error) {
  console.error(error);
}
```

---

## License

MIT

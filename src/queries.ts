export interface SearchBlogsQueryOptions {
  category?: boolean;
  tag?: boolean;
}

const BLOG_FIELDS = `
    id
    title
    slug
    image {
      url
    }
    description
    readTime
    publishedAt
    author {
      name
    }
    categories {
      name
    }
    tags {
      name
    }
`;

export const SEARCH_BLOGS = ({ category = false, tag = false }: SearchBlogsQueryOptions = {}) => {
  const conditions = [
    `{ OR: [
        { title: { contains: $query, mode: insensitive } }
        { description: { contains: $query, mode: insensitive } }
        { slug: { contains: $query, mode: insensitive } }
      ] }`,
  ];

  if (category) {
    conditions.push(`{ categories: {
      slug: {
        equals: $category
        mode: insensitive
      }
    } }`);
  }

  if (tag) {
    conditions.push(`{ tags: {
      some: {
        slug: {
          equals: $tag
          mode: insensitive
        }
      }
    } }`);
  }

  const variables = ["$query: String", "$skip: Int!", "$take: Int!"];
  if (category) variables.push("$category: String!");
  if (tag) variables.push("$tag: String!");

  const where = `{ AND: [${conditions.join("\n")}] }`;

  return `
query SearchBlogs(${variables.join(", ")}) {
  blogs(
    where: ${where}
    orderBy: { createdAt: desc }
    skip: $skip
    take: $take
  ) {
${BLOG_FIELDS}  }
  blogsCount(where: ${where})
}
`;
};

export const GET_BLOGS = `
query GetBlogs {
  blogs(orderBy: { createdAt: desc }) {
    id
    title
    slug
    image {
      url
    }
    description
    readTime
    publishedAt
    author {
      name
    }
    categories {
      name
    }
    tags {
      name
    }
  }
}
`;

export const GET_CATEGORIES = `
query GetUsedCategories {
  blogs {
    categories {
      id
      name
      slug
    }
  }
}
`;

export const GET_TAGS = `
query GetUsedTags {
  blogs {
    tags {
      id
      name
      slug
    }
  }
}
`;

export const GET_BLOG_BY_SLUG = `
query GetBlog($slug: String!) {
  blogs(where: { slug: { equals: $slug } }) {
    id
    title
    slug
    image {
      url
    }
    description
    content
    readTime
    publishedAt
    author {
      name
    }
    categories {
      name
    }
    tags {
      name
    }
  }
}
`;

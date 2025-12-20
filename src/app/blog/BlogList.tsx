'use client';

import { useState, useMemo } from 'react';
import { Card } from '@/components/Card';
import { Tag } from '@/components/Tag';
import { SearchInput } from '@/components/SearchInput';
import type { BlogPost } from '@/lib/content';

interface BlogListProps {
  posts: BlogPost[];
  allTags: string[];
}

export function BlogList({ posts, allTags }: BlogListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        searchQuery === '' ||
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesTag = selectedTag === null || post.tags.includes(selectedTag);
      
      return matchesSearch && matchesTag;
    });
  }, [posts, searchQuery, selectedTag]);

  return (
    <>
      {/* Search */}
      <SearchInput
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search posts..."
        className="mb-6"
      />

      {/* Tag Filter */}
      {allTags.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <Tag
            name="All"
            active={selectedTag === null}
            onClick={() => setSelectedTag(null)}
          />
          {allTags.map((tag) => (
            <Tag
              key={tag}
              name={tag}
              active={selectedTag === tag}
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
            />
          ))}
        </div>
      )}

      {/* Posts List */}
      <div className="grid gap-4">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => (
            <Card
              key={post.slug}
              href={`/blog/${post.slug}`}
              title={post.title}
              description={post.description}
              tags={post.tags}
              meta={`${post.date} · ${post.readingTime}`}
            />
          ))
        ) : (
          <p className="text-neutral-500 dark:text-neutral-400">
            No posts found.
          </p>
        )}
      </div>
    </>
  );
}


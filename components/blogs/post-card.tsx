import { PostArt } from "@/components/blogs/post-art";
import type { Post } from "@/data/posts";

export function PostCard({ post, wide }: { post: Post; wide: boolean }) {
  return (
    <a
      className="post rv"
      href={post.href}
      data-tags={post.tags.join(" ")}
      style={{ gridColumn: wide ? "span 7" : "span 5" }}
    >
      <div data-ground="light" className={wide ? "pic gr" : "pic gr gx"}>
        <PostArt slug={post.slug} />
        <div className="grain" />
      </div>
      <h2>{post.title}</h2>
      <p>{post.excerpt}</p>
      <p>{post.meta}</p>
    </a>
  );
}

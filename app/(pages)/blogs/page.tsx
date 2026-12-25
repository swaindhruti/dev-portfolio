import type { Metadata } from "next";
import { BlogsMotion } from "@/components/blogs/blogs-motion";
import { PostCard } from "@/components/blogs/post-card";
import { FilterButton, FilterScope, FilterText } from "@/components/filter";
import { Arrow } from "@/components/icons";
import { PageTop } from "@/components/layout/page-top";
import { X_URL } from "@/data/links";
import { postFilters, posts } from "@/data/posts";
import { pageMeta } from "@/lib/seo";

const lead = "I write when something finally makes sense to me. Published as articles on X.";

export const metadata: Metadata = pageMeta({
  title: "Blogs",
  description: `Backend, explained without the fog. ${lead}`,
  path: "/blogs",
});

export default function BlogsPage() {
  return (
    <BlogsMotion>
      <FilterScope>
        <PageTop title={["Backend, explained", "without the fog"]} lead={lead}>
          <div className="counts" role="group" aria-label="Filter posts">
            {postFilters.map(({ id, label }) => (
              <FilterButton key={id} id={id} onClass="on">
                {label}
                <sup>{id === "all" ? posts.length : posts.filter((p) => p.tags.includes(id)).length}</sup>
              </FilterButton>
            ))}
          </div>
        </PageTop>
        <main className="wrap" data-ground="dark" style={{ paddingBottom: 170 }}>
          <div className="posts">
            {posts.map((post, i) => (
              <PostCard key={post.slug} post={post} wide={i % 2 === 0} />
            ))}
            <div className="rv more">
              <h2 className="st">
                <FilterText when="ai" text="First one is on its way" otherwise="More on the way" />
              </h2>
              <a className="btn" href={X_URL}>
                <b>Follow @D_SwainX</b>
                <i>
                  <Arrow />
                </i>
              </a>
            </div>
          </div>
        </main>
      </FilterScope>
    </BlogsMotion>
  );
}

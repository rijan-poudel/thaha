import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { PostItem } from "@/components/social/post";
import { PersonAvatar } from "@/components/social/avatar";
import {
  collegeBySlug,
  postsByAuthor,
  studentByUsername,
} from "@/lib/social/data";

export async function generateMetadata({
  params,
}: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  const student = studentByUsername(username);
  if (!student) return { title: "Profile" };
  return {
    title: `${student.name} (@${student.username})`,
    description: student.bio,
  };
}

export default async function ProfilePage({
  params,
}: PageProps<"/u/[username]">) {
  const { username } = await params;
  const student = studentByUsername(username);
  if (!student) notFound();

  const college = collegeBySlug(student.college);
  const posts = postsByAuthor(username);

  return (
    <section className="feedSurface">
      <div className="padTop">
        <div className="profileHead">
          <PersonAvatar
            seed={student.username}
            src={student.avatar}
            size={52}
            className="profileAvatar"
          />
          <div style={{ minWidth: 0 }}>
            <div className="collegeHeroName">
              {student.name}
              {student.verified && (
                <span className="verified" title="Verified student" style={{ marginLeft: 6 }}>
                  <Check size={7} strokeWidth={3.5} />
                </span>
              )}
            </div>
            <div className="collegeHeroMeta">
              <span>@{student.username}</span>
              <span className="dot">·</span>
              <span>{student.program}</span>
              <span className="dot">·</span>
              <span>Joined {student.joined}</span>
            </div>
            <p className="profileBio">{student.bio}</p>
          </div>
        </div>
      </div>
      <div className="postsList">
        {posts.length === 0 ? (
          <div className="emptyState">
            <strong>No posts yet</strong>
            <span>When they share a review or advice, it lands here.</span>
          </div>
        ) : (
          posts.map((post) => <PostItem key={post.id} post={post} />)
        )}
      </div>
      <div className="padBottom">
        <span className="sideFooter">
          {college ? `${college.name} · ${college.city}` : "Campus Nepal"}
        </span>
      </div>
    </section>
  );
}

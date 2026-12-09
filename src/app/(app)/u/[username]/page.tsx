import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { PersonAvatar } from "@/components/social/avatar";
import { StudentPosts } from "@/components/social/screens";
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
    description: "Fictional sample profile in the Campus Nepal portfolio demo.",
  };
}

export default async function ProfilePage({
  params,
}: PageProps<"/u/[username]">) {
  const { username } = await params;
  const student = studentByUsername(username);
  if (!student) notFound();

  const college = collegeBySlug(student.college);
  const seedPosts = postsByAuthor(username);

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
      <StudentPosts username={username} seedPosts={seedPosts} />
      <div className="padBottom">
        <span className="sideFooter">
          {college ? `${college.name} · ${college.city}` : "Campus Nepal"}
        </span>
      </div>
    </section>
  );
}

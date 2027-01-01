import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { PostEditor } from "@/components/posts/post-editor";

interface PostDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function PostDetailPage({ params }: PostDetailPageProps) {
  const { id } = await params;

  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      topic: true,
      generation_logs: {
        orderBy: { created_at: "desc" },
        take: 5,
      },
      review_logs: {
        orderBy: { created_at: "desc" },
      },
      publishing_logs: {
        orderBy: { attempt_at: "desc" },
        take: 5,
      },
    },
  });

  if (!post) {
    redirect("/posts");
  }

  return (
    <div className="px-4 py-6">
      <PostEditor post={post} />
    </div>
  );
}

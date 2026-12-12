import { Suspense } from "react";
import { ParticipantProfile } from "@/components/participant-profile";

async function ProfileContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ParticipantProfile id={id} />;
}

export default function ParticipantProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading profile…</p>}>
      <ProfileContent params={params} />
    </Suspense>
  );
}
import { Suspense } from "react";
import { EventView } from "@/components/event-view";

async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EventView id={id} />;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense>
      <EventPage params={params} />
    </Suspense>
  );
}

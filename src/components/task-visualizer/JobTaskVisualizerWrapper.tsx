"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import JobTaskVisualizer from "./JobTaskVisualizer";

type Props = Omit<React.ComponentProps<typeof JobTaskVisualizer>, "initialJobId">;

function Inner(props: Props) {
  const searchParams = useSearchParams();
  const initialJobId = searchParams.get("job") || undefined;
  return <JobTaskVisualizer initialJobId={initialJobId} {...props} />;
}

export default function JobTaskVisualizerWrapper(props: Props) {
  return (
    <Suspense fallback={<div className="h-[200px]" />}>
      <Inner {...props} />
    </Suspense>
  );
}

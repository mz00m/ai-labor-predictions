import { projectUpdates } from "@/lib/project-updates";

export const revalidate = 300;

export async function GET() {
  return Response.json(await projectUpdates());
}

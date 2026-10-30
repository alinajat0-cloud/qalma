import {
  getGiveHomeModel,
  getGivePlaceModel,
  getGiveProjectModel,
} from "../../../../../packages/giving/maturity/service";
export const dynamic = "force-dynamic";
/** Public, read-only projection. No editorial mutation or private review records. */
export function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const model = q.has("project")
    ? getGiveProjectModel(q.get("project")!)
    : q.has("place")
      ? getGivePlaceModel(q.get("place")!)
      : getGiveHomeModel();
  return Response.json(
    { version: 2, mode: "staged", model },
    { status: model ? 200 : 404, headers: { "Cache-Control": "no-store" } },
  );
}

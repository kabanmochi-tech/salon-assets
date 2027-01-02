import { POST } from "../../../../src/app/api/admin/applications/[id]/route";
import { handle, type PagesContext } from "../../../_shared";

export function onRequestPost(context: PagesContext) {
  return handle(context, () => POST(context.request, { params: Promise.resolve({ id: context.params.id ?? "" }) }));
}

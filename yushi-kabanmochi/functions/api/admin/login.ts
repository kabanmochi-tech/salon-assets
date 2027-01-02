import { POST } from "../../../src/app/api/admin/login/route";
import { handle, type PagesContext } from "../../_shared";

export function onRequestPost(context: PagesContext) {
  return handle(context, () => POST(context.request));
}

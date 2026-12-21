import { GET } from "../../../src/app/api/admin/backup/route";
import { handle, type PagesContext } from "../../_shared";

export function onRequestGet(context: PagesContext) {
  return handle(context, () => GET(context.request));
}

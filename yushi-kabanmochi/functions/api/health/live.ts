import { GET } from "../../../src/app/api/health/live/route";
import { handle, type PagesContext } from "../../_shared";

export function onRequestGet(context: PagesContext) {
  return handle(context, () => GET());
}

export function onRequestHead(context: PagesContext) {
  return handle(context, () => GET());
}

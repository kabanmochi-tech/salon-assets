import { localSql } from "@/lib/db-node";

(globalThis as unknown as { kabanLocalSql?: typeof localSql }).kabanLocalSql = localSql;

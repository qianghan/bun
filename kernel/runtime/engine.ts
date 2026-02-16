import type { MatchResult, Entity } from "@/kernel/schema/entity";

export interface MatchEngine<TIntent, TEntity extends Entity> {
  match(intent: TIntent, entities: TEntity[], limit?: number): MatchResult<TEntity>[];
}

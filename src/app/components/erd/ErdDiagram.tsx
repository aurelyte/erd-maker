import { useMemo } from "react";
import { KeyRound, Link2 } from "lucide-react";
import { EntityCard } from "./EntityCard";
import { CrowsFootConnector } from "./CrowsFootConnector";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  type Entity,
  type Relationship,
  entityRect,
} from "./entity-data";

interface ErdDiagramProps {
  entities: Entity[];
  relationships: Relationship[];
  interactive?: boolean;
  onMove?: (id: string, x: number, y: number) => void;
  onEditEntity?: (id: string) => void;
  onDeleteEntity?: (id: string) => void;
  onEditRelationship?: (id: string) => void;
}

export function ErdDiagram({
  entities,
  relationships,
  interactive,
  onMove,
  onEditEntity,
  onDeleteEntity,
  onEditRelationship,
}: ErdDiagramProps) {
  const entityMap = useMemo(
    () => new Map(entities.map((entity) => [entity.id, entity])),
    [entities],
  );

  return (
    <div className="overflow-auto rounded-xl border border-border bg-muted/30 p-4">
      <div
        className="relative mx-auto"
        style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
      >
        <svg
          className="absolute inset-0"
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
        >
          {relationships.map((rel) => {
            const from = entityMap.get(rel.from);
            const to = entityMap.get(rel.to);
            if (!from || !to) return null;

            return (
              <g
                key={rel.id}
                className={interactive ? "cursor-pointer" : undefined}
                onClick={() => interactive && onEditRelationship?.(rel.id)}
              >
                <CrowsFootConnector
                  fromRect={entityRect(from)}
                  toRect={entityRect(to)}
                  fromCardinality={rel.fromCardinality}
                  toCardinality={rel.toCardinality}
                  label={rel.label}
                  identifying={rel.identifying}
                />
              </g>
            );
          })}
        </svg>

        {entities.map((entity) => (
          <EntityCard
            key={entity.id}
            entity={entity}
            interactive={interactive}
            onMove={onMove}
            onEdit={onEditEntity}
            onDelete={onDeleteEntity}
          />
        ))}

        {entities.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <p className="text-sm font-medium">Canvas is blank</p>
            <p className="text-xs">Click &quot;Add entity&quot; to create your first entity.</p>
          </div>
        )}
      </div>
    </div>
  );
}


export function ErdLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-2">
        <KeyRound className="size-3.5" /> Primary key
      </span>
      <span className="inline-flex items-center gap-2">
        <Link2 className="size-3.5" /> Foreign key (FK)
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="rounded border border-border px-1 text-[10px]">U</span>
        Unique
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="inline-block size-3 rounded border-2 border-dashed border-chart-4" />
        Weak entity
      </span>
      <span className="inline-flex items-center gap-2">
        <svg width="34" height="12">
          <line x1="0" y1="6" x2="34" y2="6" stroke="var(--chart-4)" strokeWidth={5} opacity={0.35} />
          <line x1="0" y1="6" x2="34" y2="6" stroke="var(--chart-4)" strokeWidth={2} />
        </svg>
        Identifying relationship
      </span>
      <span className="inline-flex items-center gap-2">
        <svg width="34" height="16">
          <line x1="4" y1="8" x2="24" y2="8" stroke="var(--foreground)" strokeWidth={2} />
          <line x1="8" y1="2" x2="8" y2="14" stroke="var(--foreground)" strokeWidth={2} />
          <line x1="24" y1="8" x2="34" y2="2" stroke="var(--foreground)" strokeWidth={2} />
          <line x1="24" y1="8" x2="34" y2="14" stroke="var(--foreground)" strokeWidth={2} />
        </svg>
        One to many
      </span>
    </div>
  );
}


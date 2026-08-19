import { useRef } from "react";
import { KeyRound, Link2, Pencil, Trash2, GripHorizontal } from "lucide-react";
import { Badge } from "../ui/badge";
import {
  type Entity,
  HEADER_HEIGHT,
  ROW_HEIGHT,
} from "./entity-data";

interface EntityCardProps {
  entity: Entity;
  interactive?: boolean;
  onMove?: (id: string, x: number, y: number) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

interface DragState {
  startX: number;
  startY: number;
  origX: number;
  origY: number;
}

export function EntityCard({
  entity,
  interactive,
  onMove,
  onEdit,
  onDelete,
}: EntityCardProps) {
  const dragRef = useRef<DragState | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !onMove) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: entity.x,
      origY: entity.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !onMove) return;
    const nextX = dragRef.current.origX + (e.clientX - dragRef.current.startX);
    const nextY = dragRef.current.origY + (e.clientY - dragRef.current.startY);
    onMove(entity.id, Math.max(0, Math.round(nextX)), Math.max(0, Math.round(nextY)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
  };

  return (
    <div
      className="absolute select-none"
      style={{ left: entity.x, top: entity.y, width: entity.width }}
    >
      <div
        className={
          entity.weak
            ? "rounded-lg border-2 border-dashed border-chart-4 p-1 shadow-sm"
            : ""
        }
      >
        <div className="overflow-hidden rounded-md border border-border bg-card shadow-sm">
          <div
            className={`flex items-center justify-between bg-primary px-3 text-primary-foreground ${
              interactive ? "cursor-grab active:cursor-grabbing" : ""
            }`}
            style={{ height: HEADER_HEIGHT }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          >
            <span className="flex items-center gap-2 tracking-wide">
              {interactive && <GripHorizontal className="size-4 opacity-60" />}
              {entity.name}
            </span>
            <span className="flex items-center gap-1">
              {entity.weak && (
                <Badge className="bg-chart-4 text-white">weak</Badge>
              )}
              {interactive && (
                <>
                  <button
                    type="button"
                    aria-label={`Edit ${entity.name}`}
                    className="rounded p-1 hover:bg-white/20"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onEdit?.(entity.id)}
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${entity.name}`}
                    className="rounded p-1 hover:bg-white/20"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onDelete?.(entity.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </>
              )}
            </span>
          </div>

          <div>
            {entity.attributes.map((attr, index) => {
              const isKey = attr.kind === "pk" || attr.partialKey;
              return (
                <div
                  key={`${attr.name}-${index}`}
                  className="flex items-center gap-2 px-3"
                  style={{
                    height: ROW_HEIGHT,
                    borderTop: index === 0 ? "none" : "1px solid var(--border)",
                  }}
                >
                  <span className="flex w-4 shrink-0 justify-center text-muted-foreground">
                    {isKey && <KeyRound className="size-3.5" />}
                    {attr.kind === "fk" && !attr.partialKey && (
                      <Link2 className="size-3.5" />
                    )}
                  </span>

                  <span
                    className={`flex-1 truncate ${
                      isKey ? "font-medium underline underline-offset-4" : ""
                    }`}
                    title={
                      attr.references
                        ? `${attr.name} → ${attr.references}`
                        : attr.name
                    }
                  >
                    {attr.name || <span className="text-muted-foreground italic">unnamed</span>}
                  </span>

                  <span className="flex shrink-0 items-center gap-1">
                    {attr.note && (
                      <Badge variant="secondary" className="text-[10px]">
                        {attr.note}
                      </Badge>
                    )}
                    {attr.kind === "unique" && (
                      <Badge variant="outline" className="text-[10px]">
                        U
                      </Badge>
                    )}
                    {attr.kind === "fk" && (
                      <Badge variant="outline" className="text-[10px]">
                        FK
                      </Badge>
                    )}
                    {attr.kind === "pk" && (
                      <Badge className="text-[10px]">PK</Badge>
                    )}
                  </span>
                </div>
              );
            })}
            {entity.attributes.length === 0 && (
              <div
                className="flex items-center px-3 text-muted-foreground italic"
                style={{ height: ROW_HEIGHT }}
              >
                no attributes
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


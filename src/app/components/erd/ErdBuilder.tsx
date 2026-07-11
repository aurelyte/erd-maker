import { useState } from "react";
import { Database, Plus, Share2, RotateCcw } from "lucide-react";
import { Button } from "../ui/button";
import { ErdDiagram, ErdLegend } from "./ErdDiagram";
import { EntityEditor } from "./EntityEditor";
import { RelationshipEditor } from "./RelationshipEditor";
import {
  type Entity,
  type Relationship,
  entities as seedEntities,
  relationships as seedRelationships,
} from "./entity-data";

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export function ErdBuilder() {
  const [entities, setEntities] = useState<Entity[]>(() => clone(seedEntities));
  const [relationships, setRelationships] = useState<Relationship[]>(() =>
    clone(seedRelationships),
  );

  const [entityDialog, setEntityDialog] = useState<{ open: boolean; entity: Entity | null }>({
    open: false,
    entity: null,
  });
  const [relDialog, setRelDialog] = useState<{ open: boolean; rel: Relationship | null }>({
    open: false,
    rel: null,
  });

  const moveEntity = (id: string, x: number, y: number) =>
    setEntities((prev) => prev.map((e) => (e.id === id ? { ...e, x, y } : e)));

  const saveEntity = (entity: Entity) => {
    setEntities((prev) => {
      const exists = prev.some((e) => e.id === entity.id);
      return exists ? prev.map((e) => (e.id === entity.id ? entity : e)) : [...prev, entity];
    });
    setEntityDialog({ open: false, entity: null });
  };

  const deleteEntity = (id: string) => {
    setEntities((prev) => prev.filter((e) => e.id !== id));
    setRelationships((prev) => prev.filter((r) => r.from !== id && r.to !== id));
  };

  const saveRelationship = (rel: Relationship) => {
    setRelationships((prev) => {
      const exists = prev.some((r) => r.id === rel.id);
      return exists ? prev.map((r) => (r.id === rel.id ? rel : r)) : [...prev, rel];
    });
    setRelDialog({ open: false, rel: null });
  };

  const deleteRelationship = (id: string) => {
    setRelationships((prev) => prev.filter((r) => r.id !== id));
    setRelDialog({ open: false, rel: null });
  };

  const reset = () => {
    setEntities(clone(seedEntities));
    setRelationships(clone(seedRelationships));
  };

  return (
    <div className="mx-auto flex max-w-[1220px] flex-col gap-5 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Database className="size-5" />
          </span>
          <div>
            <h1>ERD Maker</h1>
            <p className="text-muted-foreground">
              Drag entities to arrange · click a relationship line to edit
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setEntityDialog({ open: true, entity: null })}>
            <Plus className="size-4" /> Add entity
          </Button>
          <Button
            variant="secondary"
            onClick={() => setRelDialog({ open: true, rel: null })}
            disabled={entities.length < 2}
          >
            <Share2 className="size-4" /> Add relationship
          </Button>
          <Button variant="outline" onClick={reset}>
            <RotateCcw className="size-4" /> Reset
          </Button>
        </div>
      </header>

      <ErdLegend />

      <ErdDiagram
        entities={entities}
        relationships={relationships}
        interactive
        onMove={moveEntity}
        onEditEntity={(id) =>
          setEntityDialog({ open: true, entity: entities.find((e) => e.id === id) ?? null })
        }
        onDeleteEntity={deleteEntity}
        onEditRelationship={(id) =>
          setRelDialog({ open: true, rel: relationships.find((r) => r.id === id) ?? null })
        }
      />

      <EntityEditor
        open={entityDialog.open}
        entity={entityDialog.entity}
        onSave={saveEntity}
        onClose={() => setEntityDialog({ open: false, entity: null })}
      />

      <RelationshipEditor
        open={relDialog.open}
        relationship={relDialog.rel}
        entities={entities}
        onSave={saveRelationship}
        onDelete={deleteRelationship}
        onClose={() => setRelDialog({ open: false, rel: null })}
      />
    </div>
  );
}

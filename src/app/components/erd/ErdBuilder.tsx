import { useState } from "react";
import { Database, Plus, Share2, RotateCcw } from "lucide-react";
import { Button } from "../ui/button";
import { ErdDiagram, ErdLegend } from "./ErdDiagram";
import { EntityEditor } from "./EntityEditor";
import { RelationshipEditor } from "./RelationshipEditor";
import {
  type Entity,
  type Relationship,
  initialEntities,
  initialRelationships,
} from "./entity-data";

interface ModalState<T> {
  open: boolean;
  data: T | null;
}

export function ErdBuilder() {
  const [entities, setEntities] = useState<Entity[]>(() =>
    structuredClone(initialEntities),
  );
  const [relationships, setRelationships] = useState<Relationship[]>(() =>
    structuredClone(initialRelationships),
  );

  const [entityModal, setEntityModal] = useState<ModalState<Entity>>({
    open: false,
    data: null,
  });

  const [relationshipModal, setRelationshipModal] = useState<ModalState<Relationship>>({
    open: false,
    data: null,
  });

  const handleMoveEntity = (id: string, x: number, y: number) => {
    setEntities((prev) =>
      prev.map((entity) => (entity.id === id ? { ...entity, x, y } : entity)),
    );
  };

  const handleSaveEntity = (entity: Entity) => {
    setEntities((prev) => {
      const exists = prev.some((item) => item.id === entity.id);
      if (exists) {
        return prev.map((item) => (item.id === entity.id ? entity : item));
      }
      const index = prev.length;
      const col = index % 3;
      const row = Math.floor(index / 3);
      const defaultX = entity.x === 60 ? 40 + col * 360 : entity.x;
      const defaultY = entity.y === 60 ? 40 + row * 280 : entity.y;
      return [...prev, { ...entity, x: Math.min(defaultX, 800), y: Math.min(defaultY, 600) }];
    });
    setEntityModal({ open: false, data: null });
  };

  const handleDeleteEntity = (id: string) => {
    setEntities((prev) => prev.filter((entity) => entity.id !== id));
    setRelationships((prev) =>
      prev.filter((rel) => rel.from !== id && rel.to !== id),
    );
  };

  const handleSaveRelationship = (relationship: Relationship) => {
    setRelationships((prev) => {
      const exists = prev.some((item) => item.id === relationship.id);
      return exists
        ? prev.map((item) => (item.id === relationship.id ? relationship : item))
        : [...prev, relationship];
    });
    setRelationshipModal({ open: false, data: null });
  };

  const handleDeleteRelationship = (id: string) => {
    setRelationships((prev) => prev.filter((rel) => rel.id !== id));
    setRelationshipModal({ open: false, data: null });
  };

  const handleReset = () => {
    setEntities([]);
    setRelationships([]);
    setEntityModal({ open: false, data: null });
    setRelationshipModal({ open: false, data: null });
  };

  const handleOpenEntityEditor = (id?: string) => {
    const targetEntity = id ? entities.find((entity) => entity.id === id) ?? null : null;
    setEntityModal({ open: true, data: targetEntity });
  };

  const handleOpenRelationshipEditor = (id?: string) => {
    const targetRel = id ? relationships.find((rel) => rel.id === id) ?? null : null;
    setRelationshipModal({ open: true, data: targetRel });
  };

  const isCanvasEmpty = entities.length === 0 && relationships.length === 0;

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
              Drag entities to arrange or click a relationship line to edit
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => handleOpenEntityEditor()}>
            <Plus className="size-4" /> Add entity
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleOpenRelationshipEditor()}
            disabled={entities.length < 2}
          >
            <Share2 className="size-4" /> Add relationship
          </Button>
          <Button variant="outline" onClick={handleReset} disabled={isCanvasEmpty}>
            <RotateCcw className="size-4" /> Reset
          </Button>
        </div>
      </header>

      <ErdLegend />

      <ErdDiagram
        entities={entities}
        relationships={relationships}
        interactive
        onMove={handleMoveEntity}
        onEditEntity={handleOpenEntityEditor}
        onDeleteEntity={handleDeleteEntity}
        onEditRelationship={handleOpenRelationshipEditor}
      />

      <EntityEditor
        open={entityModal.open}
        entity={entityModal.data}
        onSave={handleSaveEntity}
        onClose={() => setEntityModal({ open: false, data: null })}
      />

      <RelationshipEditor
        open={relationshipModal.open}
        relationship={relationshipModal.data}
        entities={entities}
        onSave={handleSaveRelationship}
        onDelete={handleDeleteRelationship}
        onClose={() => setRelationshipModal({ open: false, data: null })}
      />
    </div>
  );
}



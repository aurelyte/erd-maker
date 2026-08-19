import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { type Attribute, type AttributeKind, type Entity, makeId } from "./entity-data";

interface EntityEditorProps {
  open: boolean;
  entity: Entity | null;
  onSave: (entity: Entity) => void;
  onClose: () => void;
}

interface EditableAttribute extends Attribute {
  _key: string;
}

const KIND_OPTIONS: { value: AttributeKind; label: string }[] = [
  { value: "normal", label: "Attribute" },
  { value: "pk", label: "Primary key" },
  { value: "fk", label: "Foreign key" },
  { value: "unique", label: "Unique" },
];

function createEmptyAttribute(): EditableAttribute {
  return { _key: makeId("attr"), name: "", kind: "normal" };
}

export function EntityEditor({ open, entity, onSave, onClose }: EntityEditorProps) {
  const [name, setName] = useState("");
  const [weak, setWeak] = useState(false);
  const [attributes, setAttributes] = useState<EditableAttribute[]>([]);

  useEffect(() => {
    if (!open) return;
    setName(entity?.name ?? "");
    setWeak(entity?.weak ?? false);
    setAttributes(
      (entity?.attributes ?? [{ name: "id", kind: "pk" }]).map((attr) => ({
        ...attr,
        _key: makeId("attr"),
      })),
    );
  }, [open, entity]);

  const handleUpdateAttribute = (key: string, patch: Partial<Attribute>) => {
    setAttributes((prev) =>
      prev.map((attr) => (attr._key === key ? { ...attr, ...patch } : attr)),
    );
  };

  const handleAddAttribute = () => {
    setAttributes((prev) => [...prev, createEmptyAttribute()]);
  };

  const handleRemoveAttribute = (key: string) => {
    setAttributes((prev) => prev.filter((attr) => attr._key !== key));
  };

  const handleSave = () => {
    const cleanedAttributes: Attribute[] = attributes
      .filter((attr) => attr.name.trim() !== "")
      .map(({ _key, ...rest }) => ({
        ...rest,
        name: rest.name.trim(),
        references: rest.kind === "fk" ? rest.references?.trim() || undefined : undefined,
        note: rest.note?.trim() || undefined,
      }));

    onSave({
      id: entity?.id ?? makeId("entity"),
      name: name.trim() || "UNTITLED",
      weak,
      x: entity?.x ?? 60,
      y: entity?.y ?? 60,
      width: entity?.width ?? 300,
      attributes: cleanedAttributes,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{entity ? "Edit entity" : "New entity"}</DialogTitle>
          <DialogDescription>
            Define the entity name, its attributes, and mark primary or foreign keys.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <Label htmlFor="entity-name">Entity name</Label>
              <Input
                id="entity-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. CUSTOMERS"
                className="mt-1"
              />
            </div>
            <label className="flex items-center gap-2 pb-2">
              <Switch checked={weak} onCheckedChange={setWeak} />
              <span>Weak entity</span>
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Attributes</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAddAttribute}
              >
                <Plus className="size-4" /> Add attribute
              </Button>
            </div>

            <div className="flex flex-col gap-2">
              {attributes.map((attr) => (
                <div
                  key={attr._key}
                  className="flex flex-wrap items-center gap-2 rounded-md border border-border p-2"
                >
                  <Input
                    value={attr.name}
                    onChange={(e) => handleUpdateAttribute(attr._key, { name: e.target.value })}
                    placeholder="attribute_name"
                    className="min-w-[140px] flex-1"
                  />
                  <Select
                    value={attr.kind}
                    onValueChange={(value) =>
                      handleUpdateAttribute(attr._key, { kind: value as AttributeKind })
                    }
                  >
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {KIND_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {attr.kind === "fk" && (
                    <Input
                      value={attr.references ?? ""}
                      onChange={(e) =>
                        handleUpdateAttribute(attr._key, { references: e.target.value })
                      }
                      placeholder="TABLE.id"
                      className="w-[140px]"
                    />
                  )}

                  <label className="flex items-center gap-1 whitespace-nowrap text-sm text-muted-foreground">
                    <Switch
                      checked={!!attr.partialKey}
                      onCheckedChange={(checked) =>
                        handleUpdateAttribute(attr._key, { partialKey: checked })
                      }
                    />
                    part of PK
                  </label>

                  <button
                    type="button"
                    aria-label="Remove attribute"
                    className="rounded p-1.5 text-muted-foreground hover:bg-accent"
                    onClick={() => handleRemoveAttribute(attr._key)}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
              {attributes.length === 0 && (
                <p className="text-sm text-muted-foreground">No attributes yet.</p>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save entity</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


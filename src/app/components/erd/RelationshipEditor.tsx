import { useEffect, useState } from "react";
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
import {
  type Cardinality,
  type Entity,
  type Relationship,
  makeId,
} from "./entity-data";

interface RelationshipEditorProps {
  open: boolean;
  relationship: Relationship | null;
  entities: Entity[];
  onSave: (rel: Relationship) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

const CARDINALITIES: { value: Cardinality; label: string }[] = [
  { value: "one", label: "exactly one ( | )" },
  { value: "zero-or-many", label: "zero or many ( ○< )" },
];

export function RelationshipEditor({
  open,
  relationship,
  entities,
  onSave,
  onDelete,
  onClose,
}: RelationshipEditorProps) {
  const [label, setLabel] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [fromCardinality, setFromCardinality] = useState<Cardinality>("one");
  const [toCardinality, setToCardinality] = useState<Cardinality>("zero-or-many");
  const [identifying, setIdentifying] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLabel(relationship?.label ?? "");
    setFrom(relationship?.from ?? entities[0]?.id ?? "");
    setTo(relationship?.to ?? entities[1]?.id ?? entities[0]?.id ?? "");
    setFromCardinality(relationship?.fromCardinality ?? "one");
    setToCardinality(relationship?.toCardinality ?? "zero-or-many");
    setIdentifying(relationship?.identifying ?? false);
  }, [open, relationship, entities]);

  const canSave = from && to && from !== to;

  const handleSave = () => {
    if (!canSave) return;
    onSave({
      id: relationship?.id ?? makeId("rel"),
      label: label.trim() || "relates to",
      from,
      to,
      fromCardinality,
      toCardinality,
      identifying,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{relationship ? "Edit relationship" : "New relationship"}</DialogTitle>
          <DialogDescription>
            Connect two entities and set their cardinalities (Crow's Foot notation).
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div>
            <Label htmlFor="rel-label">Label</Label>
            <Input
              id="rel-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Processes"
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>From (parent)</Label>
              <Select value={from} onValueChange={setFrom}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select entity" />
                </SelectTrigger>
                <SelectContent>
                  {entities.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>To (child)</Label>
              <Select value={to} onValueChange={setTo}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select entity" />
                </SelectTrigger>
                <SelectContent>
                  {entities.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>From cardinality</Label>
              <Select
                value={fromCardinality}
                onValueChange={(v) => setFromCardinality(v as Cardinality)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CARDINALITIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>To cardinality</Label>
              <Select
                value={toCardinality}
                onValueChange={(v) => setToCardinality(v as Cardinality)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CARDINALITIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <label className="flex items-center gap-2">
            <Switch checked={identifying} onCheckedChange={setIdentifying} />
            <span>Identifying relationship (double line)</span>
          </label>

          {from === to && from && (
            <p className="text-sm text-destructive">
              Choose two different entities.
            </p>
          )}
        </div>

        <DialogFooter className="sm:justify-between">
          {relationship && onDelete ? (
            <Button variant="destructive" onClick={() => onDelete(relationship.id)}>
              Delete
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!canSave}>
              Save
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

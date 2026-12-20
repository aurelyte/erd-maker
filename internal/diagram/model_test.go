package diagram

import (
	"reflect"
	"testing"
)

func apply(t *testing.T, editor *Editor, cmd Command) View {
	t.Helper()
	view, err := editor.Apply(cmd)
	if err != nil {
		t.Fatalf("%s: %v", cmd.Action, err)
	}
	return view
}

func TestEntityLifecycle(t *testing.T) {
	var e Editor
	v := apply(t, &e, Command{Action: "read"})
	if v.Entities == nil || v.Relationships == nil || v.CanUndo || v.CanRedo {
		t.Fatalf("unexpected empty view: %+v", v)
	}
	cmd := Command{Action: "entity", Entity: Entity{Name: " ", Weak: true, Attributes: []Attribute{
		{Name: " id ", Type: " int ", Kind: "pk", References: "stale"},
		{Name: " ", Kind: "normal"},
		{Name: "owner", Kind: "fk", References: " People.id ", PartialKey: true},
		{Name: "code", Kind: "unique"},
	}}}
	original := apply(t, &e, cmd).Entities[0]
	want := []Attribute{
		{Name: "id", Type: "int", Kind: "pk"},
		{Name: "owner", Kind: "fk", References: "People.id", PartialKey: true},
		{Name: "code", Kind: "unique"},
	}
	if original.Name != "UNTITLED" || !original.Weak || original.ID == "" || !reflect.DeepEqual(original.Attributes, want) {
		t.Fatalf("unexpected normalized entity: %+v", original)
	}

	apply(t, &e, Command{Action: "move", ID: original.ID, X: -15, Y: 61})
	updated := apply(t, &e, Command{Action: "entity", Entity: Entity{ID: original.ID, Name: " Items "}}).Entities[0]
	if updated.Name != "Items" || updated.X != -15 || updated.Y != 61 || updated.Weak || updated.Attributes == nil || len(updated.Attributes) != 0 {
		t.Fatalf("edit lost position or retained old attributes: %+v", updated)
	}
	apply(t, &e, Command{Action: "undo"})
	if got := apply(t, &e, Command{Action: "undo"}).Entities[0]; !reflect.DeepEqual(got, original) {
		t.Fatalf("undo did not restore entity: %+v", got)
	}
}

func TestRelationshipLifecycle(t *testing.T) {
	var e Editor
	add := Command{Action: "entity", Columns: 3}
	a := apply(t, &e, add).Entities[0]
	b := apply(t, &e, add).Entities[1]
	link := Relationship{From: a.ID, To: b.ID, FromCardinality: "one", ToCardinality: "zero-or-many"}
	v := apply(t, &e, Command{Action: "relationship", Relationship: link})
	r := v.Relationships[0].Relationship
	if r.ID == "" || r.Label != "relates to" {
		t.Fatalf("unexpected default: %+v", r)
	}
	r.Identifying, r.Label = true, " contains "
	r.FromCardinality, r.ToCardinality = "zero-or-many", "one"
	v = apply(t, &e, Command{Action: "relationship", Relationship: r})
	r.Label = "contains"
	if len(v.Relationships) != 1 || v.Relationships[0].Relationship != r {
		t.Fatalf("edit failed: %+v", v)
	}
	v = apply(t, &e, Command{Action: "deleteLink", ID: r.ID})
	if len(v.Relationships) != 0 || len(v.Entities) != 2 {
		t.Fatalf("delete affected entities: %+v", v)
	}
}

func TestHistoryAndCascade(t *testing.T) {
	var e Editor
	start := apply(t, &e, Command{Action: "example", Columns: 3})
	v := apply(t, &e, Command{Action: "deleteEntity", ID: "orders"})
	if len(v.Entities) != 2 || len(v.Relationships) != 0 {
		t.Fatalf("orphaned relationships: %+v", v)
	}
	v = apply(t, &e, Command{Action: "undo"})
	if !v.CanRedo || !reflect.DeepEqual(v.Relationships, start.Relationships) {
		t.Fatal("undo lost relationships")
	}
	v = apply(t, &e, Command{Action: "redo"})
	if v.CanRedo || len(v.Relationships) != 0 {
		t.Fatal("redo failed")
	}
	apply(t, &e, Command{Action: "undo"})
	v = apply(t, &e, Command{Action: "deleteEntity", ID: "customers"})
	if v.CanRedo || len(v.Relationships) != 1 || v.Relationships[0].ID != "contains" {
		t.Fatal("new edit should keep unrelated relationships and clear redo")
	}
	v = apply(t, &e, Command{Action: "reset"})
	if len(v.Entities)+len(v.Relationships) != 0 || !v.CanUndo {
		t.Fatal("reset failed")
	}
	v = apply(t, &e, Command{Action: "undo"})
	if len(v.Entities) != 2 || len(v.Relationships) != 1 {
		t.Fatal("reset could not be undone")
	}
}

func TestInvalidCommandsLeaveStateAndHistoryAlone(t *testing.T) {
	var e Editor
	apply(t, &e, Command{Action: "example", Columns: 1})
	apply(t, &e, Command{Action: "reset"})
	before := apply(t, &e, Command{Action: "undo"})
	for _, cmd := range []Command{
		{Action: "invalid"},
		{Action: "move", ID: "missing"},
		{Action: "deleteEntity", ID: "missing"},
		{Action: "deleteLink", ID: "missing"},
		{Action: "entity", Entity: Entity{ID: "missing"}},
		{Action: "entity", Entity: Entity{Attributes: []Attribute{{Name: "key", Kind: "bad"}}}},
		{Action: "relationship", Relationship: Relationship{From: "customers", To: "customers", FromCardinality: "one", ToCardinality: "one"}},
		{Action: "relationship", Relationship: Relationship{From: "customers", To: "missing", FromCardinality: "one", ToCardinality: "one"}},
		{Action: "relationship", Relationship: Relationship{From: "customers", To: "orders", FromCardinality: "one", ToCardinality: "none"}},
		{Action: "relationship", Relationship: Relationship{ID: "missing", From: "customers", To: "orders", FromCardinality: "one", ToCardinality: "one"}},
	} {
		if _, err := e.Apply(cmd); err == nil {
			t.Fatalf("accepted invalid command: %+v", cmd)
		}
		if got := apply(t, &e, Command{Action: "read"}); !reflect.DeepEqual(got, before) || len(e.undo) != 1 {
			t.Fatalf("failed command changed state: %+v", cmd)
		}
	}
}

func TestPreviewIsTransient(t *testing.T) {
	var e Editor
	before := apply(t, &e, Command{Action: "example", Columns: 3})
	move := Command{Action: "preview", ID: "orders", X: 600, Y: 70}
	preview := apply(t, &e, move)
	if reflect.DeepEqual(preview.Relationships, before.Relationships) {
		t.Fatal("connectors did not move")
	}
	if got := apply(t, &e, Command{Action: "read"}); !reflect.DeepEqual(got, before) {
		t.Fatal("preview changed saved state")
	}
	move.Action = "move"
	if got := apply(t, &e, move); !reflect.DeepEqual(got.Relationships, preview.Relationships) {
		t.Fatal("preview and final positions differ")
	}
	apply(t, &e, Command{Action: "undo"})
	if got := apply(t, &e, Command{Action: "undo"}); len(got.Entities) != 0 {
		t.Fatal("preview added a history entry")
	}
}

func TestHistoryLimit(t *testing.T) {
	var e Editor
	id := apply(t, &e, Command{Action: "entity"}).Entities[0].ID
	for i := 1; i <= 120; i++ {
		apply(t, &e, Command{Action: "move", ID: id, X: i})
	}
	for range 100 {
		apply(t, &e, Command{Action: "undo"})
	}
	v := apply(t, &e, Command{Action: "undo"})
	if v.CanUndo || v.Entities[0].X != 20 {
		t.Fatalf("unexpected oldest snapshot: %+v", v)
	}
}

func TestExampleLanguage(t *testing.T) {
	var editor Editor
	for _, tc := range []struct {
		lang, customer, order, label string
	}{
		{"", "Customers", "Orders", "places"},
		{"id", "Pelanggan", "Pesanan", "membuat"},
		{"en", "Customers", "Orders", "places"},
	} {
		view := apply(t, &editor, Command{Action: "example", Columns: 3, Language: tc.lang})
		customer, order, item := view.Entities[0], view.Entities[1], view.Entities[2]
		if customer.Name != tc.customer || order.Name != tc.order || view.Relationships[0].Label != tc.label {
			t.Errorf("wrong example for %q: %+v", tc.lang, view)
		}
		if order.Attributes[1].References != customer.Name+".id" || item.Attributes[0].References != order.Name+".id" {
			t.Errorf("inconsistent example references for %q", tc.lang)
		}
	}
	if got := apply(t, &editor, Command{Action: "undo"}).Entities[0].Name; got != "Pelanggan" {
		t.Errorf("undo restored %q instead of the Indonesian example", got)
	}
}

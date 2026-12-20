// Package diagram owns the editor state, its history and the geometry of the canvas.
package diagram

import (
	"errors"
	"slices"
	"strconv"
	"strings"
)

type Attribute struct {
	Name       string `json:"name"`
	Type       string `json:"type"`
	Kind       string `json:"kind"`
	References string `json:"references,omitempty"`
	PartialKey bool   `json:"partialKey,omitempty"`
}

type Entity struct {
	ID         string      `json:"id"`
	Name       string      `json:"name"`
	Weak       bool        `json:"weak,omitempty"`
	X          int         `json:"x"`
	Y          int         `json:"y"`
	Attributes []Attribute `json:"attributes"`
}

type Relationship struct {
	ID              string `json:"id"`
	Label           string `json:"label"`
	From            string `json:"from"`
	To              string `json:"to"`
	FromCardinality string `json:"fromCardinality"`
	ToCardinality   string `json:"toCardinality"`
	Identifying     bool   `json:"identifying,omitempty"`
}

type Command struct {
	Action       string       `json:"action"`
	Language     string       `json:"language"`
	Columns      int          `json:"columns"`
	Entity       Entity       `json:"entity"`
	Relationship Relationship `json:"relationship"`
	ID           string       `json:"id"`
	X            int          `json:"x"`
	Y            int          `json:"y"`
}

type diagram struct {
	entities []Entity
	links    []Relationship
}

// Editor's zero value is an empty canvas. Snapshots share immutable attribute
// lists. Editing an entity always creates a fresh list.
type Editor struct {
	current    diagram
	undo, redo []diagram
	nextID     int
}

func (e *Editor) id() string {
	e.nextID++
	return strconv.Itoa(e.nextID)
}

func (d diagram) entityIndex(id string) int {
	return slices.IndexFunc(d.entities, func(entity Entity) bool { return entity.ID == id })
}

func (d diagram) linkIndex(id string) int {
	return slices.IndexFunc(d.links, func(link Relationship) bool { return link.ID == id })
}

func (e *Editor) Apply(c Command) (View, error) {
	switch c.Action {
	case "read":
	case "undo":
		if n := len(e.undo); n > 0 {
			e.redo = append(e.redo, e.current)
			e.current, e.undo = e.undo[n-1], e.undo[:n-1]
		}
	case "redo":
		if n := len(e.redo); n > 0 {
			e.undo = append(e.undo, e.current)
			e.current, e.redo = e.redo[n-1], e.redo[:n-1]
		}
	default:
		next := diagram{slices.Clone(e.current.entities), slices.Clone(e.current.links)}
		if err := e.update(&next, c); err != nil {
			return View{}, err
		}
		if c.Action == "preview" {
			// During drag the browser only needs connector positions.
			return View{Relationships: next.connectors()}, nil
		}
		e.undo = append(e.undo, e.current)
		if len(e.undo) > 100 {
			e.undo = e.undo[1:]
		}
		e.current, e.redo = next, nil
	}
	entities := e.current.entities
	if entities == nil {
		entities = []Entity{}
	}
	return View{
		Entities:      entities,
		Relationships: e.current.connectors(),
		CanUndo:       len(e.undo) > 0,
		CanRedo:       len(e.redo) > 0,
		Width:         cardWidth,
		HeaderHeight:  headerHeight,
		RowHeight:     rowHeight,
	}, nil
}

func (e *Editor) update(d *diagram, c Command) error {
	switch c.Action {
	case "example":
		*d = example(c.Columns, c.Language)
	case "reset":
		*d = diagram{}
	case "entity":
		return e.saveEntity(d, c.Entity, c.Columns)
	case "relationship":
		return e.saveRelationship(d, c.Relationship)
	case "move", "preview":
		i := d.entityIndex(c.ID)
		if i < 0 {
			return errors.New("unknown entity")
		}
		d.entities[i].X, d.entities[i].Y = c.X, c.Y
	case "deleteEntity":
		i := d.entityIndex(c.ID)
		if i < 0 {
			return errors.New("unknown entity")
		}
		d.entities = slices.Delete(d.entities, i, i+1)
		d.links = slices.DeleteFunc(d.links, func(r Relationship) bool {
			return r.From == c.ID || r.To == c.ID
		})
	case "deleteLink":
		i := d.linkIndex(c.ID)
		if i < 0 {
			return errors.New("unknown relationship")
		}
		d.links = slices.Delete(d.links, i, i+1)
	default:
		return errors.New("unknown diagram command")
	}
	return nil
}

func (e *Editor) saveEntity(d *diagram, entity Entity, columns int) error {
	entity.Name = strings.TrimSpace(entity.Name)
	if entity.Name == "" {
		entity.Name = "UNTITLED"
	}
	attrs := make([]Attribute, 0, len(entity.Attributes))
	for _, a := range entity.Attributes {
		a.Name = strings.TrimSpace(a.Name)
		if a.Name == "" {
			continue
		}
		a.Type = strings.TrimSpace(a.Type)
		switch a.Kind {
		case "fk":
			a.References = strings.TrimSpace(a.References)
		case "normal", "pk", "unique":
			a.References = ""
		default:
			return errors.New("invalid attribute constraint")
		}
		attrs = append(attrs, a)
	}
	entity.Attributes = attrs
	if entity.ID == "" {
		entity.ID = e.id()
		entity.X, entity.Y = d.freePosition(columns, entity.height())
		d.entities = append(d.entities, entity)
		return nil
	}
	i := d.entityIndex(entity.ID)
	if i < 0 {
		return errors.New("unknown entity")
	}
	entity.X, entity.Y = d.entities[i].X, d.entities[i].Y
	d.entities[i] = entity
	return nil
}

func (e *Editor) saveRelationship(d *diagram, r Relationship) error {
	if r.From == r.To || d.entityIndex(r.From) < 0 || d.entityIndex(r.To) < 0 {
		return errors.New("select two different entities")
	}
	for _, cardinality := range []string{r.FromCardinality, r.ToCardinality} {
		if cardinality != "one" && cardinality != "zero-or-many" {
			return errors.New("invalid cardinality")
		}
	}
	r.Label = strings.TrimSpace(r.Label)
	if r.Label == "" {
		r.Label = "relates to"
	}
	if r.ID == "" {
		r.ID = e.id()
		d.links = append(d.links, r)
		return nil
	}
	i := d.linkIndex(r.ID)
	if i < 0 {
		return errors.New("unknown relationship")
	}
	d.links[i] = r
	return nil
}

package diagram

import "math"

const (
	cardWidth    = 280
	headerHeight = 44
	rowHeight    = 34
	columnGap    = 160
	rowGap       = 90
)

type Point struct {
	X float64 `json:"x"`
	Y float64 `json:"y"`
}

type Connector struct {
	Relationship
	Start Point   `json:"start"`
	End   Point   `json:"end"`
	Angle float64 `json:"angle"`
}

type View struct {
	Entities      []Entity    `json:"entities"`
	Relationships []Connector `json:"relationships"`
	CanUndo       bool        `json:"canUndo"`
	CanRedo       bool        `json:"canRedo"`
	Width         int         `json:"width"`
	HeaderHeight  int         `json:"headerHeight"`
	RowHeight     int         `json:"rowHeight"`
}

func (e Entity) height() int {
	// Even an empty card has one placeholder row.
	return headerHeight + max(1, len(e.Attributes))*rowHeight
}

// Try each column, skipping down to the next clear row when cards block all columns.
func (d diagram) freePosition(columns, height int) (int, int) {
	for y := 0; ; {
		next := math.MaxInt
		for col := range min(3, max(1, columns)) {
			x := col * (cardWidth + columnGap)
			blocked := false
			for _, other := range d.entities {
				bottom := other.Y + other.height()
				if x+cardWidth+20 > other.X && x < other.X+cardWidth+20 &&
					y+height+20 > other.Y && y < bottom+20 {
					next = min(next, bottom+rowGap)
					blocked = true
				}
			}
			if !blocked {
				return x, y
			}
		}
		y = next
	}
}

func (e Entity) center() Point {
	return Point{float64(e.X) + cardWidth/2, float64(e.Y) + float64(e.height())/2}
}

// edge intersects the ray toward target with the first side of the card.
func (e Entity) edge(target Point) Point {
	center := e.center()
	dx, dy := target.X-center.X, target.Y-center.Y
	scale := math.Max(math.Abs(dx)/(cardWidth/2), math.Abs(dy)*2/float64(e.height()))
	if scale == 0 {
		return center
	}
	return Point{center.X + dx/scale, center.Y + dy/scale}
}

func (d diagram) connectors() []Connector {
	entities := make(map[string]Entity, len(d.entities))
	for _, entity := range d.entities {
		entities[entity.ID] = entity
	}
	out := make([]Connector, len(d.links))
	for i, link := range d.links {
		a, b := entities[link.From], entities[link.To]
		start, end := a.edge(b.center()), b.edge(a.center())
		out[i] = Connector{link, start, end, math.Atan2(end.Y-start.Y, end.X-start.X) * 180 / math.Pi}
	}
	return out
}

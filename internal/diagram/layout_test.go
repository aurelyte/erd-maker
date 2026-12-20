package diagram

import "testing"

func TestConnectorGeometry(t *testing.T) {
	for _, test := range []struct {
		columns    int
		start, end Point
		angle      float64
	}{
		{3, Point{280, 90}, Point{440, 90}, 0},
		{1, Point{140, 180}, Point{140, 270}, 90},
	} {
		got := example(test.columns, "en").connectors()[0]
		if got.Start != test.start || got.End != test.end || got.Angle != test.angle {
			t.Errorf("columns %d: %+v", test.columns, got)
		}
	}
	empty := Entity{}
	if got := empty.edge(Point{500, 39}); got != (Point{280, 39}) {
		t.Errorf("empty card: %v", got)
	}
	if got := empty.edge(empty.center()); got != empty.center() {
		t.Errorf("coincident centers: %v", got)
	}
}

func TestPlacement(t *testing.T) {
	for _, columns := range []int{1, 3} {
		var e Editor
		add := Command{Action: "entity", Columns: columns}
		first := apply(t, &e, add).Entities[0]
		apply(t, &e, Command{Action: "move", ID: first.ID, X: 20, Y: 20})
		for i := 1; i < 14; i++ {
			add.Entity.Attributes = append(add.Entity.Attributes, Attribute{Name: "field", Kind: "normal"})
			v := apply(t, &e, add)
			newCard := v.Entities[i]
			if columns == 1 && newCard.X != 0 {
				t.Fatal("narrow screen placement used a second column")
			}
			for _, card := range v.Entities[:i] {
				if card.X+cardWidth > newCard.X && newCard.X+cardWidth > card.X &&
					card.Y+card.height() > newCard.Y && newCard.Y+newCard.height() > card.Y {
					t.Fatalf("overlap between cards %s and %s", card.ID, newCard.ID)
				}
			}
		}
		apply(t, &e, Command{Action: "deleteEntity", ID: first.ID})
		add.Entity.Attributes = nil
		if got := apply(t, &e, add).Entities[13]; got.X != 0 || got.Y != 0 {
			t.Fatal("vacant space was not reused")
		}
	}
}

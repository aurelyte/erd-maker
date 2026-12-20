package diagram

func example(columns int) diagram {
	d := diagram{
		entities: []Entity{
			{ID: "customers", Name: "Customers", Attributes: []Attribute{
				{Name: "id", Type: "int", Kind: "pk"},
				{Name: "name", Type: "varchar", Kind: "normal"},
				{Name: "email", Type: "varchar", Kind: "unique"},
				{Name: "created_at", Type: "timestamp", Kind: "normal"},
			}},
			{ID: "orders", Name: "Orders", Attributes: []Attribute{
				{Name: "id", Type: "int", Kind: "pk"},
				{Name: "customer_id", Type: "int", Kind: "fk", References: "Customers.id"},
				{Name: "status", Type: "varchar", Kind: "normal"},
				{Name: "total", Type: "decimal", Kind: "normal"},
			}},
			{ID: "items", Name: "Order_items", Weak: true, Attributes: []Attribute{
				{Name: "order_id", Type: "int", Kind: "fk", References: "Orders.id", PartialKey: true},
				{Name: "line_no", Type: "int", Kind: "pk", PartialKey: true},
				{Name: "product", Type: "varchar", Kind: "normal"},
				{Name: "quantity", Type: "int", Kind: "normal"},
			}},
		},
		links: []Relationship{
			{ID: "places", Label: "places", From: "customers", To: "orders", FromCardinality: "one", ToCardinality: "zero-or-many"},
			{ID: "contains", Label: "contains", From: "orders", To: "items", FromCardinality: "one", ToCardinality: "zero-or-many", Identifying: true},
		},
	}
	for i := range d.entities {
		entity := &d.entities[i]
		if columns == 1 {
			entity.Y = i * (entity.height() + rowGap)
		} else {
			entity.X = i * (cardWidth + columnGap)
		}
	}
	return d
}

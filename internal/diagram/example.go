package diagram

func example(columns int, language string) diagram {
	// Choose names once at creation so later language changes never rename data.
	local := func(en, id string) string {
		if language == "id" {
			return id
		}
		return en
	}
	customers := local("Customers", "Pelanggan")
	orders := local("Orders", "Pesanan")

	d := diagram{
		entities: []Entity{
			{ID: "customers", Name: customers, Attributes: []Attribute{
				{Name: "id", Type: "int", Kind: "pk"},
				{Name: local("name", "nama"), Type: "varchar", Kind: "normal"},
				{Name: "email", Type: "varchar", Kind: "unique"},
				{Name: local("created_at", "dibuat_pada"), Type: "timestamp", Kind: "normal"},
			}},
			{ID: "orders", Name: orders, Attributes: []Attribute{
				{Name: "id", Type: "int", Kind: "pk"},
				{Name: local("customer_id", "pelanggan_id"), Type: "int", Kind: "fk", References: customers + ".id"},
				{Name: "status", Type: "varchar", Kind: "normal"},
				{Name: "total", Type: "decimal", Kind: "normal"},
			}},
			{ID: "items", Name: local("Order_items", "Item_pesanan"), Weak: true, Attributes: []Attribute{
				{Name: local("order_id", "pesanan_id"), Type: "int", Kind: "fk", References: orders + ".id", PartialKey: true},
				{Name: local("line_no", "no_urut"), Type: "int", Kind: "pk", PartialKey: true},
				{Name: local("product", "produk"), Type: "varchar", Kind: "normal"},
				{Name: local("quantity", "jumlah"), Type: "int", Kind: "normal"},
			}},
		},
		links: []Relationship{
			{ID: "places", Label: local("places", "membuat"), From: "customers", To: "orders", FromCardinality: "one", ToCardinality: "zero-or-many"},
			{ID: "contains", Label: local("contains", "berisi"), From: "orders", To: "items", FromCardinality: "one", ToCardinality: "zero-or-many", Identifying: true},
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

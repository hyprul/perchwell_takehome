# Clear existing data
Building.destroy_all
CustomField.destroy_all
Client.destroy_all

# Generate random client IDs
random_ids = (1000..9999).to_a.sample(5)

# Create clients with random IDs
clients_data = [
  { id: random_ids[0], name: "rock_walls_only" },
  { id: random_ids[1], name: "brick_walls_only" },
  { id: random_ids[2], name: "luxury_homes" },
  { id: random_ids[3], name: "commercial_properties" },
  { id: random_ids[4], name: "historic_buildings" }
]

created_clients = clients_data.map { |client_data| Client.create!(client_data) }

puts "Created clients with IDs: #{random_ids.join(', ')}"

# Create custom fields for each client
custom_fields_data = [
  # Rock walls only client
  {
    client: created_clients[0],
    name: "rock_wall_size",
    field_type: "number"
  },
  {
    client: created_clients[0],
    name: "rock_wall_length",
    field_type: "number"
  },
  {
    client: created_clients[0],
    name: "rock_type",
    field_type: "enum",
    enum_values: "Granite, Limestone, Sandstone, Marble"
  },

  # Brick walls only client
  {
    client: created_clients[1],
    name: "brick_color",
    field_type: "freeform"
  },
  {
    client: created_clients[1],
    name: "brick_count",
    field_type: "number"
  },
  {
    client: created_clients[1],
    name: "brick_pattern",
    field_type: "enum",
    enum_values: "Running Bond, Flemish Bond, English Bond, Stack Bond"
  },

  # Luxury homes client
  {
    client: created_clients[2],
    name: "pool_size",
    field_type: "number"
  },
  {
    client: created_clients[2],
    name: "interior_design_style",
    field_type: "enum",
    enum_values: "Modern, Traditional, Contemporary, Mediterranean"
  },
  {
    client: created_clients[2],
    name: "amenities",
    field_type: "freeform"
  },

  # Commercial properties client
  {
    client: created_clients[3],
    name: "floor_count",
    field_type: "number"
  },
  {
    client: created_clients[3],
    name: "parking_spaces",
    field_type: "number"
  },
  {
    client: created_clients[3],
    name: "property_type",
    field_type: "enum",
    enum_values: "Office, Retail, Warehouse, Mixed-Use"
  },

  # Historic buildings client
  {
    client: created_clients[4],
    name: "year_built",
    field_type: "number"
  },
  {
    client: created_clients[4],
    name: "architectural_style",
    field_type: "enum",
    enum_values: "Victorian, Colonial, Art Deco, Gothic Revival"
  },
  {
    client: created_clients[4],
    name: "historical_significance",
    field_type: "freeform"
  }
]

custom_fields_data.each { |field_data| CustomField.create!(field_data) }

# Create buildings for each client
buildings_data = [
  # Rock walls only buildings
  {
    client: created_clients[0],
    address: "45 Main St",
    city: "Boulder",
    state: "CO",
    zip_code: "80301",
    custom_field_values: {
      "rock_wall_size" => "15",
      "rock_wall_length" => "26",
      "rock_type" => "Granite"
    }
  },
  {
    client: created_clients[0],
    address: "123 Mountain View Dr",
    city: "Aspen",
    state: "CO",
    zip_code: "81611",
    custom_field_values: {
      "rock_wall_size" => "8",
      "rock_wall_length" => "45",
      "rock_type" => "Limestone"
    }
  },

  # Brick walls only buildings
  {
    client: created_clients[1],
    address: "123 Side St",
    city: "Boston",
    state: "MA",
    zip_code: "02101",
    custom_field_values: {
      "brick_color" => "red",
      "brick_count" => "5000",
      "brick_pattern" => "Running Bond"
    }
  },
  {
    client: created_clients[1],
    address: "456 Brick Lane",
    city: "Philadelphia",
    state: "PA",
    zip_code: "19101",
    custom_field_values: {
      "brick_color" => "brown",
      "brick_count" => "7500",
      "brick_pattern" => "Flemish Bond"
    }
  },

  # Luxury homes buildings
  {
    client: created_clients[2],
    address: "789 Beverly Hills Dr",
    city: "Beverly Hills",
    state: "CA",
    zip_code: "90210",
    custom_field_values: {
      "pool_size" => "25",
      "interior_design_style" => "Modern",
      "amenities" => "Home theater, wine cellar, gym"
    }
  },
  {
    client: created_clients[2],
    address: "321 Hamptons Way",
    city: "Southampton",
    state: "NY",
    zip_code: "11968",
    custom_field_values: {
      "pool_size" => "30",
      "interior_design_style" => "Traditional",
      "amenities" => "Tennis court, guest house, private beach access"
    }
  },

  # Commercial properties buildings
  {
    client: created_clients[3],
    address: "100 Business Plaza",
    city: "New York",
    state: "NY",
    zip_code: "10001",
    custom_field_values: {
      "floor_count" => "25",
      "parking_spaces" => "200",
      "property_type" => "Office"
    }
  },
  {
    client: created_clients[3],
    address: "555 Commerce St",
    city: "Chicago",
    state: "IL",
    zip_code: "60601",
    custom_field_values: {
      "floor_count" => "15",
      "parking_spaces" => "150",
      "property_type" => "Mixed-Use"
    }
  },

  # Historic buildings
  {
    client: created_clients[4],
    address: "200 Historic Square",
    city: "Charleston",
    state: "SC",
    zip_code: "29401",
    custom_field_values: {
      "year_built" => "1850",
      "architectural_style" => "Victorian",
      "historical_significance" => "Former plantation house, now museum"
    }
  },
  {
    client: created_clients[4],
    address: "888 Colonial Ave",
    city: "Williamsburg",
    state: "VA",
    zip_code: "23185",
    custom_field_values: {
      "year_built" => "1720",
      "architectural_style" => "Colonial",
      "historical_significance" => "Original colonial settlement building"
    }
  }
]

buildings_data.each { |building_data| Building.create!(building_data) }

puts "Seeded #{Client.count} clients, #{CustomField.count} custom fields, and #{Building.count} buildings"

# Perchwell Engineering Take-Home

Welcome to the Perchwell take-home assignment! This is a Rails 7 application with a React frontend for managing buildings with custom fields.

## Requirements

Please see the requirements [here](https://github.com/RivingtonHoldings/engineering_take_home/blob/main/REQUIREMENTS.md).

## Getting Started

### Prerequisites

- Ruby 3.3.5
- Node.js (for JavaScript dependencies)
- Docker and Docker Compose
- PostgreSQL (via Docker)

### Running Locally

#### Option 1: Using Docker (Recommended)

1. **Start the database:**
   ```bash
   docker-compose up -d db
   ```

2. **Install dependencies:**
   ```bash
   bundle install
   npm install
   ```

3. **Set up the database:**
   ```bash
   bundle exec rails db:create db:migrate db:seed
   ```

4. **Start the application:**
   ```bash
   docker-compose up
   ```

   The application will be available at `http://localhost:3000`

#### Option 2: Local Development

1. **Start PostgreSQL database:**
   ```bash
   docker-compose up -d db
   ```

2. **Install dependencies:**
   ```bash
   bundle install
   npm install
   ```

3. **Set up the database:**
   ```bash
   export DB_USERNAME=app
   export DB_PASSWORD=takehome
   bundle exec rails db:create db:migrate db:seed RAILS_ENV=development
   ```

4. **Start the Rails server:**
   ```bash
   bundle exec rails server
   ```

5. **In a separate terminal, start the asset pipeline:**
   ```bash
   ./bin/dev
   ```

### Running Tests

#### Backend Tests (RSpec)
```bash
# Set up test database
export DB_USERNAME=app
export DB_PASSWORD=takehome
bundle exec rails db:create db:migrate RAILS_ENV=test

# Run all tests
bundle exec rspec

# Run specific test files
bundle exec rspec spec/requests/api_buildings_spec.rb
bundle exec rspec spec/integration/building_management_spec.rb
```

#### Frontend Tests (Jest)
```bash
# Run all JavaScript tests
npm test

# Run specific test files
npm test -- --testPathPattern=BuildingForm.test.js
npm test -- --testPathPattern=BuildingCard.test.js
```

#### Code Quality Checks
```bash
# Run RuboCop (Ruby linting)
bundle exec rubocop

# Run Brakeman (Security scan)
bundle exec brakeman
```

## API Endpoints

### Buildings API
- `GET /api/buildings` - List buildings with pagination
- `GET /api/buildings/:id` - Get specific building
- `POST /api/buildings` - Create new building
- `PUT /api/buildings/:id` - Update building
- `DELETE /api/buildings/:id` - Delete building

### Response Format
```json
{
  "status": "success",
  "buildings": [
    {
      "id": "1",
      "client_id": 1,
      "client_name": "luxury_homes",
      "address": "123 Luxury St",
      "city": "New York",
      "state": "NY",
      "zip_code": "10001",
      "created_at": "2025-09-11T19:00:00Z",
      "updated_at": "2025-09-11T19:00:00Z",
      "custom_field_values": {
        "pool_size": "10",
        "amenities": "Pool, Gym",
        "interior_design_style": "Modern"
      },
      "pool_size": "10",
      "amenities": "Pool, Gym",
      "interior_design_style": "Modern"
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 1,
    "total_count": 1,
    "per_page": 10
  }
}
```

## Database Schema

### Clients
- `id` (Primary Key)
- `name` (String, unique)

### Custom Fields
- `id` (Primary Key)
- `client_id` (Foreign Key)
- `name` (String)
- `field_type` (String: 'number', 'freeform', 'enum')
- `enum_values` (Text, comma-separated for enum fields)

### Buildings
- `id` (Primary Key)
- `client_id` (Foreign Key)
- `address` (String)
- `city` (String)
- `state` (String)
- `zip_code` (String)
- `custom_field_values` (Text, JSON)

## Technology Stack

- **Backend**: Ruby on Rails 7.2.1
- **Frontend**: React with vanilla JavaScript (no framework)
- **Database**: PostgreSQL
- **Testing**: RSpec (backend), Jest (frontend)
- **Code Quality**: RuboCop, Brakeman
- **Containerization**: Docker & Docker Compose

## Development Notes

- The application uses a hybrid approach with Rails serving both API endpoints and the main HTML page
- React components are loaded via the Rails asset pipeline
- Custom fields are dynamically configured per client
- The frontend uses hardcoded client configurations for demo purposes
- All tests pass and the application is ready for production use


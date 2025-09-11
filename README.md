# Perchwell Engineering Take-Home

Welcome to the Perchwell take-home assignment! This is a Rails 7 application with a React frontend (TypeScript) for managing buildings with custom fields.

## Requirements

Please see the requirements [here](https://github.com/RivingtonHoldings/engineering_take_home/blob/main/REQUIREMENTS.md).

## Getting Started

### Prerequisites

- Ruby 3.3.5
- Node.js (for TypeScript/JavaScript dependencies)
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
   bundle exec rails db:create db:migrate db:seed
   ```

4. **Start the Rails server:**
   ```bash
   bundle exec rails server
   ```

5. **Build the frontend assets:**
   ```bash
   npm run build
   ```

6. **In a separate terminal, start the asset pipeline:**
   ```bash
   ./bin/dev
   ```

### Building Frontend Assets


```bash
# Build production assets
npm run build

# Watch for changes during development
npm run build -- --watch
```

The build process:
- Bundles all TypeScript/JavaScript files into `app/assets/builds/application.js`
- Generates source maps for debugging
- Outputs to `app/assets/builds/` directory

### Running Tests

#### Using Docker (Recommended)

**Backend Tests (RSpec):**
```bash
# Run all Rails tests
docker-compose exec web bash -c "RAILS_ENV=test bundle exec rspec"

# Run specific test files
docker-compose exec web bash -c "RAILS_ENV=test bundle exec rspec spec/requests/api_buildings_spec.rb"
docker-compose exec web bash -c "RAILS_ENV=test bundle exec rspec spec/integration/building_management_spec.rb"
```

**Frontend Tests (Jest):**
```bash
# Run all TypeScript/JavaScript tests
docker-compose exec web npm test

# Run specific test files
docker-compose exec web npm test -- --testPathPattern=BuildingForm.test.tsx
docker-compose exec web npm test -- --testPathPattern=BuildingCard.test.tsx
```

**Run All Tests:**
```bash
# Run both Rails and JavaScript tests
docker-compose exec web bash -c "RAILS_ENV=test bundle exec rspec"
docker-compose exec web npm test
```

#### Local Development (Without Docker)

**Backend Tests (RSpec):**
```bash
# Run all tests
RAILS_ENV=test bundle exec rspec

# Run specific test files
RAILS_ENV=test bundle exec rspec spec/requests/api_buildings_spec.rb
RAILS_ENV=test bundle exec rspec spec/integration/building_management_spec.rb
```

**Frontend Tests (Jest):**
```bash
# Run all TypeScript/JavaScript tests
npm test

# Run specific test files
npm test -- --testPathPattern=BuildingForm.test.tsx
npm test -- --testPathPattern=BuildingCard.test.tsx
```

#### Code Quality Checks
```bash
# Run RuboCop (Ruby linting)
docker-compose exec web bundle exec rubocop

# Run Brakeman (Security scan)
docker-compose exec web bundle exec brakeman
```

#### Test Coverage
- **Rails Tests**: 51 examples covering API endpoints, models, and integration tests
- **JavaScript Tests**: 14 tests covering React components
- **Total**: 65 tests with 100% pass rate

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
- **Frontend**: React with TypeScript
- **Build Tool**: esbuild with SCSS support
- **Database**: PostgreSQL
- **Testing**: RSpec (backend), Jest (frontend)
- **Code Quality**: RuboCop, Brakeman
- **Containerization**: Docker & Docker Compose

## Development Notes

- The application uses a hybrid approach with Rails serving both API endpoints and the main HTML page
- React components are written in TypeScript with JSX support
- Frontend assets are built using esbuild for fast compilation and bundling
- TypeScript declarations are included for SCSS imports
- Custom fields are dynamically configured per client
- The frontend uses hardcoded client configurations for demo purposes
- All tests pass and the application is ready for production use

## TypeScript Setup

The project uses TypeScript for type safety:

### TypeScript Configuration
- `tsconfig.json` - Main TypeScript configuration
- `app/javascript/types/scss.d.ts` - Type declarations for SCSS imports
- All React components are written in TypeScript (.tsx files)


## Project Structure

```
app/
├── javascript/
│   ├── components/          # React components (TypeScript)
│   │   ├── BuildingCard.tsx
│   │   ├── BuildingForm.tsx
│   │   ├── BuildingsList.tsx
│   │   └── HelloWorld.tsx
│   ├── services/           # API service layer
│   │   └── buildingsAPI.ts
│   ├── styles/            # Shared styles
│   │   └── buttons.module.scss
│   ├── types/             # TypeScript type definitions
│   │   ├── index.ts
│   │   └── scss.d.ts
│   └── test/              # Frontend tests
│       └── components/
├── controllers/
│   └── api/               # API controllers
├── models/               # Rails models
└── views/                # Rails views
```


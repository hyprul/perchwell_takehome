require 'rails_helper'

RSpec.describe 'Building Management Integration', type: :request do
  let(:client) { Client.create!(name: 'integration_test_client') }

  before do
    # Set up custom fields for the client
    client.custom_fields.create!(name: 'test_number', field_type: 'number')
    client.custom_fields.create!(name: 'test_enum', field_type: 'enum', enum_values: 'Option1,Option2,Option3')
    client.custom_fields.create!(name: 'test_freeform', field_type: 'freeform')
  end

  describe 'Complete Building Lifecycle' do
    it 'allows creating, reading, updating, and deleting a building' do
      # 1. Create a building
      create_params = {
        building: {
          client_id: client.id,
          address: '123 Integration St',
          city: 'Test City',
          state: 'TS',
          zip_code: '12345',
          custom_field_values: {
            'test_number' => '42',
            'test_enum' => 'Option1',
            'test_freeform' => 'Integration test value'
          }
        }
      }

      post '/api/buildings', params: create_params, as: :json
      expect(response).to have_http_status(:created)

      created_building = JSON.parse(response.body)['building']
      building_id = created_building['id']

      # 2. Read the building
      get "/api/buildings/#{building_id}"
      expect(response).to have_http_status(:ok)

      building_data = JSON.parse(response.body)['building']
      expect(building_data['address']).to eq('123 Integration St')
      expect(building_data['test_number']).to eq('42')
      expect(building_data['test_enum']).to eq('Option1')
      expect(building_data['test_freeform']).to eq('Integration test value')

      # 3. Update the building
      update_params = {
        building: {
          address: '456 Updated St',
          custom_field_values: {
            'test_number' => '84',
            'test_enum' => 'Option2',
            'test_freeform' => 'Updated integration test value'
          }
        }
      }

      put "/api/buildings/#{building_id}", params: update_params, as: :json
      expect(response).to have_http_status(:ok)

      # Verify the update
      get "/api/buildings/#{building_id}"
      updated_building = JSON.parse(response.body)['building']
      expect(updated_building['address']).to eq('456 Updated St')
      expect(updated_building['test_number']).to eq('84')
      expect(updated_building['test_enum']).to eq('Option2')
      expect(updated_building['test_freeform']).to eq('Updated integration test value')

      # 4. Delete the building
      delete "/api/buildings/#{building_id}"
      expect(response).to have_http_status(:ok)

      # Verify deletion
      get "/api/buildings/#{building_id}"
      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'Custom Field Validation Integration' do
    it 'enforces custom field validation across the entire system' do
      # Test invalid number field
      invalid_params = {
        building: {
          client_id: client.id,
          address: '123 Test St',
          custom_field_values: {
            'test_number' => 'not_a_number',
            'test_enum' => 'Option1',
            'test_freeform' => 'Valid text'
          }
        }
      }

      post '/api/buildings', params: invalid_params, as: :json
      expect(response).to have_http_status(:unprocessable_entity)
      errors = JSON.parse(response.body)['errors']
      expect(errors).to include('test_number must be a valid number')

      # Test invalid enum field
      invalid_params[:building][:custom_field_values]['test_number'] = '42'
      invalid_params[:building][:custom_field_values]['test_enum'] = 'InvalidOption'

      post '/api/buildings', params: invalid_params, as: :json
      expect(response).to have_http_status(:unprocessable_entity)
      errors = JSON.parse(response.body)['errors']
      expect(errors).to include('test_enum must be one of: Option1, Option2, Option3')

      # Test unknown custom field
      invalid_params[:building][:custom_field_values]['test_enum'] = 'Option1'
      invalid_params[:building][:custom_field_values]['unknown_field'] = 'value'

      post '/api/buildings', params: invalid_params, as: :json
      expect(response).to have_http_status(:unprocessable_entity)
      errors = JSON.parse(response.body)['errors']
      expect(errors).to include('Unknown custom fields: unknown_field')
    end
  end

  describe 'Pagination Integration' do
    before do
      # Create multiple buildings for pagination testing
      25.times do |i|
        Building.create!(
          client: client,
          address: "#{i + 1} Pagination St",
          custom_field_values: { 'test_number' => (i + 1).to_s }
        )
      end
    end

    it 'handles pagination correctly across multiple pages' do
      # Test first page
      get '/api/buildings', params: { page: 1, per_page: 10 }
      expect(response).to have_http_status(:ok)

      first_page = JSON.parse(response.body)
      expect(first_page['buildings'].length).to eq(10)
      expect(first_page['pagination']['current_page']).to eq(1)
      expect(first_page['pagination']['total_pages']).to eq(3)
      expect(first_page['pagination']['total_count']).to eq(25)

      # Test second page
      get '/api/buildings', params: { page: 2, per_page: 10 }
      expect(response).to have_http_status(:ok)

      second_page = JSON.parse(response.body)
      expect(second_page['buildings'].length).to eq(10)
      expect(second_page['pagination']['current_page']).to eq(2)

      # Test last page
      get '/api/buildings', params: { page: 3, per_page: 10 }
      expect(response).to have_http_status(:ok)

      last_page = JSON.parse(response.body)
      expect(last_page['buildings'].length).to eq(5) # Remaining buildings
      expect(last_page['pagination']['current_page']).to eq(3)
    end
  end

  describe 'Multi-Client Integration' do
    let(:client2) { Client.create!(name: 'second_client') }

    before do
      # Set up different custom fields for second client
      client2.custom_fields.create!(name: 'different_field', field_type: 'freeform')
    end

    it 'handles buildings from different clients with different custom fields' do
      # Create building for first client
      building1_params = {
        building: {
          client_id: client.id,
          address: '123 First Client St',
          custom_field_values: {
            'test_number' => '100',
            'test_enum' => 'Option1',
            'test_freeform' => 'First client value'
          }
        }
      }

      post '/api/buildings', params: building1_params, as: :json
      expect(response).to have_http_status(:created)

      # Create building for second client
      building2_params = {
        building: {
          client_id: client2.id,
          address: '456 Second Client St',
          custom_field_values: {
            'different_field' => 'Second client value'
          }
        }
      }

      post '/api/buildings', params: building2_params, as: :json
      expect(response).to have_http_status(:created)

      # Verify both buildings exist and have correct custom fields
      get '/api/buildings'
      buildings = JSON.parse(response.body)['buildings']

      first_client_building = buildings.find { |b| b['client_name'] == 'integration_test_client' }
      second_client_building = buildings.find { |b| b['client_name'] == 'second_client' }

      expect(first_client_building['test_number']).to eq('100')
      expect(first_client_building['test_enum']).to eq('Option1')
      expect(first_client_building['test_freeform']).to eq('First client value')

      expect(second_client_building['different_field']).to eq('Second client value')
      expect(second_client_building['test_number']).to be_nil # Should not have first client's fields
    end
  end
end

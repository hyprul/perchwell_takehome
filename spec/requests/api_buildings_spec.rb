require 'rails_helper'

RSpec.describe Api::BuildingsController, type: :request do
  let(:client) { Client.create!(name: 'test_client') }
  let!(:custom_field) { client.custom_fields.create!(name: 'test_field', field_type: 'freeform') }
  let!(:building) { Building.create!(client: client, address: '123 Test St', custom_field_values: { 'test_field' => 'test_value' }) }

  describe 'GET /api/buildings' do
    before do
      # Create multiple buildings for pagination testing
      15.times do |i|
        Building.create!(
          client: client,
          address: "#{i + 1} Test St",
          custom_field_values: { 'test_field' => "value_#{i}" }
        )
      end
      # Create the test building after the others so it appears first (newest)
      Building.create!(client: client, address: '999 Test St', custom_field_values: { 'test_field' => 'test_value' })
    end

    it 'returns all buildings with pagination' do
      get '/api/buildings'

      expect(response).to have_http_status(:ok)
      json_response = JSON.parse(response.body)

      expect(json_response['status']).to eq('success')
      expect(json_response['buildings']).to be_an(Array)
      expect(json_response['buildings'].length).to eq(10) # default per_page
      expect(json_response['pagination']).to include(
        'current_page' => 1,
        'total_pages' => 2,
        'total_count' => 17, # 15 created in before block + 1 from let! + 1 extra test building
        'per_page' => 10
      )
    end

    it 'supports custom pagination parameters' do
      get '/api/buildings', params: { page: 2, per_page: 5 }

      expect(response).to have_http_status(:ok)
      json_response = JSON.parse(response.body)

      expect(json_response['pagination']).to include(
        'current_page' => 2,
        'per_page' => 5
      )
    end

    it 'includes custom field values in response' do
      get '/api/buildings'

      json_response = JSON.parse(response.body)
      # Find the building with the expected custom field value since ordering changed
      building_data = json_response['buildings'].find { |b| b['test_field'] == 'test_value' }

      expect(building_data).to be_present
      expect(building_data).to include('test_field' => 'test_value')
    end

    it 'includes client_id in response for edit workflow' do
      get '/api/buildings'

      json_response = JSON.parse(response.body)
      building_data = json_response['buildings'].first

      expect(building_data).to include('client_id')
      expect(building_data['client_id']).to eq(client.id)
      expect(building_data['client_name']).to eq('test_client')
    end

    it 'includes custom_field_values property for edit workflow' do
      get '/api/buildings'

      json_response = JSON.parse(response.body)
      building_data = json_response['buildings'].first

      expect(building_data).to include('custom_field_values')
      expect(building_data['custom_field_values']).to be_a(Hash)
    end

    it 'orders buildings by created_at descending (newest first)' do
      get '/api/buildings'

      json_response = JSON.parse(response.body)
      buildings = json_response['buildings']

      # Verify that buildings are ordered by created_at descending
      created_times = buildings.map { |b| Time.parse(b['created_at']) }
      expect(created_times).to eq(created_times.sort.reverse)
    end
  end

  describe 'GET /api/buildings/:id' do
    it 'returns a specific building' do
      get "/api/buildings/#{building.id}"

      expect(response).to have_http_status(:ok)
      json_response = JSON.parse(response.body)

      expect(json_response['status']).to eq('success')
      expect(json_response['building']['id']).to eq(building.id.to_s)
      expect(json_response['building']['address']).to eq('123 Test St')
      expect(json_response['building']['client_id']).to eq(client.id)
      expect(json_response['building']['client_name']).to eq('test_client')
    end

    it 'returns 404 for non-existent building' do
      get '/api/buildings/99999'

      expect(response).to have_http_status(:not_found)
      json_response = JSON.parse(response.body)
      expect(json_response['status']).to eq('error')
      expect(json_response['message']).to eq('Building not found')
    end
  end

  describe 'POST /api/buildings' do
    let(:valid_params) do
      {
        building: {
          client_id: client.id,
          address: '456 New St',
          city: 'Test City',
          state: 'TS',
          zip_code: '12345',
          custom_field_values: {
            'test_field' => 'new_value'
          }
        }
      }
    end

    it 'creates a new building' do
      expect {
        post '/api/buildings', params: valid_params, as: :json
      }.to change(Building, :count).by(1)

      expect(response).to have_http_status(:created)
      json_response = JSON.parse(response.body)

      expect(json_response['status']).to eq('success')
      expect(json_response['message']).to eq('Building created successfully')
      expect(json_response['building']['address']).to eq('456 New St')
    end

    it 'validates custom fields' do
      # Create a number field for validation testing
      client.custom_fields.create!(name: 'number_field', field_type: 'number')

      invalid_params = valid_params.deep_dup
      invalid_params[:building][:custom_field_values]['number_field'] = 'not_a_number'

      post '/api/buildings', params: invalid_params, as: :json

      expect(response).to have_http_status(:unprocessable_entity)
      json_response = JSON.parse(response.body)

      expect(json_response['status']).to eq('error')
      expect(json_response['message']).to eq('Custom field validation failed')
      expect(json_response['errors']).to include('number_field must be a valid number')
    end

    it 'validates required fields' do
      invalid_params = valid_params.deep_dup
      invalid_params[:building][:address] = ''

      post '/api/buildings', params: invalid_params, as: :json

      expect(response).to have_http_status(:unprocessable_entity)
      json_response = JSON.parse(response.body)

      expect(json_response['status']).to eq('error')
      expect(json_response['message']).to eq('Building creation failed')
      expect(json_response['errors']).to include("Address can't be blank")
    end
  end

  describe 'PUT /api/buildings/:id' do
    let(:update_params) do
      {
        building: {
          address: '789 Updated St',
          city: 'Updated City',
          custom_field_values: {
            'test_field' => 'updated_value'
          }
        }
      }
    end

    it 'updates an existing building' do
      put "/api/buildings/#{building.id}", params: update_params, as: :json

      expect(response).to have_http_status(:ok)
      json_response = JSON.parse(response.body)

      expect(json_response['status']).to eq('success')
      expect(json_response['message']).to eq('Building updated successfully')

      building.reload
      expect(building.address).to eq('789 Updated St')
      expect(building.city).to eq('Updated City')
      expect(building.custom_field_value('test_field')).to eq('updated_value')
    end

    it 'validates custom fields on update' do
      client.custom_fields.create!(name: 'enum_field', field_type: 'enum', enum_values: 'A,B,C')

      invalid_params = update_params.deep_dup
      invalid_params[:building][:custom_field_values]['enum_field'] = 'D'

      put "/api/buildings/#{building.id}", params: invalid_params, as: :json

      expect(response).to have_http_status(:unprocessable_entity)
      json_response = JSON.parse(response.body)

      expect(json_response['status']).to eq('error')
      expect(json_response['errors']).to include('enum_field must be one of: A, B, C')
    end
  end

  describe 'DELETE /api/buildings/:id' do
    it 'deletes a building' do
      expect {
        delete "/api/buildings/#{building.id}"
      }.to change(Building, :count).by(-1)

      expect(response).to have_http_status(:ok)
      json_response = JSON.parse(response.body)

      expect(json_response['status']).to eq('success')
      expect(json_response['message']).to eq('Building deleted successfully')
    end

    it 'returns 404 for non-existent building' do
      delete '/api/buildings/99999'

      expect(response).to have_http_status(:not_found)
      json_response = JSON.parse(response.body)
      expect(json_response['status']).to eq('error')
      expect(json_response['message']).to eq('Building not found')
    end
  end
end

require 'rails_helper'

RSpec.describe Client, type: :model do
  describe 'validations' do
    it 'validates presence of name' do
      client = Client.new
      expect(client).not_to be_valid
      expect(client.errors[:name]).to include("can't be blank")
    end

    it 'validates uniqueness of name' do
      Client.create!(name: 'test_client')
      duplicate_client = Client.new(name: 'test_client')
      expect(duplicate_client).not_to be_valid
      expect(duplicate_client.errors[:name]).to include('has already been taken')
    end
  end

  describe 'associations' do
    let(:client) { Client.create!(name: 'test_client') }

    it 'has many buildings' do
      expect(client.buildings).to be_empty
      building = client.buildings.create!(address: '123 Test St', custom_field_values: '{}')
      expect(client.buildings).to include(building)
    end

    it 'has many custom fields' do
      expect(client.custom_fields).to be_empty
      custom_field = client.custom_fields.create!(name: 'test_field', field_type: 'freeform')
      expect(client.custom_fields).to include(custom_field)
    end
  end

  describe 'methods' do
    let(:client) { Client.create!(name: 'test_client') }

    before do
      client.custom_fields.create!(name: 'field1', field_type: 'number')
      client.custom_fields.create!(name: 'field2', field_type: 'enum', enum_values: 'A,B,C')
    end

    it 'returns custom field names' do
      expect(client.custom_field_names).to match_array([ 'field1', 'field2' ])
    end

    it 'returns custom field configuration' do
      config = client.custom_field_config
      expect(config['field1']).to eq({ type: 'number', enum_values: nil })
      expect(config['field2']).to eq({ type: 'enum', enum_values: [ 'A', 'B', 'C' ] })
    end
  end
end

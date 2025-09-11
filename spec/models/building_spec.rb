require 'rails_helper'

RSpec.describe Building, type: :model do
  let(:client) { Client.create!(name: 'test_client') }
  let(:building) { Building.new(client: client, address: '123 Test St', custom_field_values: '{}') }

  describe 'validations' do
    it 'validates presence of address' do
      building.address = nil
      expect(building).not_to be_valid
      expect(building.errors[:address]).to include("can't be blank")
    end

    it 'validates presence of custom_field_values' do
      building.custom_field_values = nil
      expect(building).not_to be_valid
      expect(building.errors[:custom_field_values]).to include("can't be blank")
    end
  end

  describe 'associations' do
    it 'belongs to client' do
      building.save!
      expect(building.client).to eq(client)
    end
  end

  describe 'custom field methods' do
    let(:building) { Building.create!(client: client, address: '123 Test St', custom_field_values: '{"field1": "value1", "field2": "value2"}') }

    it 'parses custom field values from JSON' do
      expect(building.parsed_custom_field_values).to eq({ 'field1' => 'value1', 'field2' => 'value2' })
    end

    it 'handles invalid JSON gracefully' do
      building.custom_field_values = 'invalid json'
      expect(building.parsed_custom_field_values).to eq({})
    end

    it 'sets custom field values from hash' do
      building.custom_field_values = { 'field3' => 'value3' }
      expect(building.custom_field_values).to eq('{"field3":"value3"}')
    end

    it 'gets specific custom field value' do
      expect(building.custom_field_value('field1')).to eq('value1')
      expect(building.custom_field_value('nonexistent')).to be_nil
    end

    it 'sets specific custom field value' do
      building.set_custom_field_value('field1', 'new_value')
      expect(building.custom_field_value('field1')).to eq('new_value')
    end
  end

  describe 'custom field validation' do
    before do
      client.custom_fields.create!(name: 'number_field', field_type: 'number')
      client.custom_fields.create!(name: 'enum_field', field_type: 'enum', enum_values: 'A,B,C')
      client.custom_fields.create!(name: 'freeform_field', field_type: 'freeform')
    end

    it 'validates number fields' do
      building.custom_field_values = { 'number_field' => 'not_a_number' }
      errors = building.validate_custom_fields
      expect(errors).to include('number_field must be a valid number')
    end

    it 'accepts valid number fields' do
      building.custom_field_values = { 'number_field' => '123.45' }
      errors = building.validate_custom_fields
      expect(errors).not_to include('number_field must be a valid number')
    end

    it 'validates enum fields' do
      building.custom_field_values = { 'enum_field' => 'D' }
      errors = building.validate_custom_fields
      expect(errors).to include('enum_field must be one of: A, B, C')
    end

    it 'accepts valid enum values' do
      building.custom_field_values = { 'enum_field' => 'A' }
      errors = building.validate_custom_fields
      expect(errors).not_to include('enum_field must be one of: A, B, C')
    end

    it 'accepts any value for freeform fields' do
      building.custom_field_values = { 'freeform_field' => 'any text here' }
      errors = building.validate_custom_fields
      expect(errors).not_to include(/freeform_field/)
    end

    it 'rejects unknown custom fields' do
      building.custom_field_values = { 'unknown_field' => 'value' }
      errors = building.validate_custom_fields
      expect(errors).to include('Unknown custom fields: unknown_field')
    end

    it 'allows empty values for optional fields' do
      building.custom_field_values = { 'number_field' => '', 'enum_field' => '', 'freeform_field' => '' }
      errors = building.validate_custom_fields
      expect(errors).to be_empty
    end
  end
end

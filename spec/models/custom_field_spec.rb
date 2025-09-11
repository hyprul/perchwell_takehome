require 'rails_helper'

RSpec.describe CustomField, type: :model do
  let(:client) { Client.create!(name: 'test_client') }

  describe 'validations' do
    it 'validates presence of name' do
      custom_field = CustomField.new(client: client, field_type: 'freeform')
      expect(custom_field).not_to be_valid
      expect(custom_field.errors[:name]).to include("can't be blank")
    end

    it 'validates presence of field_type' do
      custom_field = CustomField.new(client: client, name: 'test_field')
      expect(custom_field).not_to be_valid
      expect(custom_field.errors[:field_type]).to include("can't be blank")
    end

    it 'validates inclusion of field_type' do
      custom_field = CustomField.new(client: client, name: 'test_field', field_type: 'invalid')
      expect(custom_field).not_to be_valid
      expect(custom_field.errors[:field_type]).to include('is not included in the list')
    end

    it 'validates uniqueness of name scoped to client' do
      CustomField.create!(client: client, name: 'test_field', field_type: 'freeform')
      duplicate_field = CustomField.new(client: client, name: 'test_field', field_type: 'number')
      expect(duplicate_field).not_to be_valid
      expect(duplicate_field.errors[:name]).to include('has already been taken')
    end

    it 'validates presence of enum_values for enum fields' do
      custom_field = CustomField.new(client: client, name: 'test_field', field_type: 'enum')
      expect(custom_field).not_to be_valid
      expect(custom_field.errors[:enum_values]).to include("can't be blank")
    end

    it 'allows enum fields without enum_values validation for non-enum types' do
      custom_field = CustomField.new(client: client, name: 'test_field', field_type: 'freeform')
      expect(custom_field).to be_valid
    end
  end

  describe 'associations' do
    it 'belongs to client' do
      custom_field = CustomField.create!(client: client, name: 'test_field', field_type: 'freeform')
      expect(custom_field.client).to eq(client)
    end
  end

  describe 'field types' do
    it 'accepts valid field types' do
      %w[number freeform enum].each do |type|
        custom_field = CustomField.new(client: client, name: "field_#{type}", field_type: type)
        if type == 'enum'
          custom_field.enum_values = 'A,B,C'
        end
        expect(custom_field).to be_valid
      end
    end
  end
end

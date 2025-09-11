class Client < ApplicationRecord
  has_many :buildings, dependent: :destroy
  has_many :custom_fields, dependent: :destroy

  validates :name, presence: true, uniqueness: true

  # Get all custom field names for this client
  def custom_field_names
    custom_fields.pluck(:name)
  end

  # Get custom field configuration as a hash
  def custom_field_config
    custom_fields.each_with_object({}) do |field, config|
      config[field.name] = {
        type: field.field_type,
        enum_values: field.enum_values&.split(',')&.map(&:strip)
      }
    end
  end
end

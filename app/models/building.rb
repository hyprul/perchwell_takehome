class Building < ApplicationRecord
  belongs_to :client

  validates :address, presence: true
  validates :custom_field_values, presence: true

  # Parse custom field values from JSON string
  def parsed_custom_field_values
    @parsed_custom_field_values ||= JSON.parse(custom_field_values || '{}')
  rescue JSON::ParserError
    {}
  end

  # Set custom field values from hash
  def custom_field_values=(values)
    if values.is_a?(Hash)
      super(values.to_json)
    else
      super(values)
    end
  end

  # Validate custom field values against client's custom field configuration
  def validate_custom_fields
    errors = []
    client.custom_fields.each do |field|
      value = parsed_custom_field_values[field.name]
      
      case field.field_type
      when 'number'
        if value.present? && !value.to_s.match?(/\A-?\d+(\.\d+)?\z/)
          errors << "#{field.name} must be a valid number"
        end
      when 'enum'
        if value.present?
          allowed_values = field.enum_values.split(',').map(&:strip)
          unless allowed_values.include?(value)
            errors << "#{field.name} must be one of: #{allowed_values.join(', ')}"
          end
        end
      when 'freeform'
        # Freeform fields accept any string value
      end
    end

    # Check for extra fields not defined by client
    extra_fields = parsed_custom_field_values.keys - client.custom_field_names
    if extra_fields.any?
      errors << "Unknown custom fields: #{extra_fields.join(', ')}"
    end

    errors
  end

  # Get a specific custom field value
  def custom_field_value(field_name)
    parsed_custom_field_values[field_name]
  end

  # Set a specific custom field value
  def set_custom_field_value(field_name, value)
    current_values = parsed_custom_field_values
    current_values[field_name] = value
    self.custom_field_values = current_values
  end
end

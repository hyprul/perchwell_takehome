class CustomField < ApplicationRecord
  belongs_to :client

  validates :name, presence: true, uniqueness: { scope: :client_id }
  validates :field_type, presence: true, inclusion: { in: %w[number freeform enum] }
  validates :enum_values, presence: true, if: :enum_type?

  private

  def enum_type?
    field_type == 'enum'
  end
end

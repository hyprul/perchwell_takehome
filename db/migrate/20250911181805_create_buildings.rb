class CreateBuildings < ActiveRecord::Migration[7.2]
  def change
    create_table :buildings do |t|
      t.references :client, null: false, foreign_key: true
      t.string :address, null: false
      t.string :city
      t.string :state
      t.string :zip_code
      t.text :custom_field_values

      t.timestamps
    end
    
    add_index :buildings, [:city, :state]
    add_index :buildings, :zip_code
  end
end

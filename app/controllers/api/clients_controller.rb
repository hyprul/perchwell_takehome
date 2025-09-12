class Api::ClientsController < ApplicationController
  protect_from_forgery with: :null_session

  # GET /api/clients
  def index
    clients = Client.all.map do |client|
      {
        id: client.id,
        name: client.name,
        created_at: client.created_at,
        updated_at: client.updated_at
      }
    end
    
    render json: {
      status: "success",
      clients: clients
    }
  end

  # GET /api/clients/:id/custom_fields
  def custom_fields
    client = Client.find(params[:id])
    render json: {
      status: "success",
      custom_fields: client.custom_fields.map do |field|
        {
          name: field.name,
          type: field.field_type,
          label: field.name.humanize,
          options: field.enum_values&.split(",")&.map(&:strip)
        }
      end
    }
  rescue ActiveRecord::RecordNotFound
    render json: {
      status: "error",
      message: "Client not found"
    }, status: :not_found
  end
end

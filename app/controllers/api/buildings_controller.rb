class Api::BuildingsController < ApplicationController
  protect_from_forgery with: :null_session
  before_action :set_building, only: [ :show, :update, :destroy ]

  # GET /api/buildings
  def index
    page = params[:page]&.to_i || 1
    per_page = params[:per_page]&.to_i || 10
    offset = (page - 1) * per_page

    @buildings = Building.includes(:client, client: :custom_fields)
                        .order(created_at: :desc)
                        .limit(per_page)
                        .offset(offset)

    total_count = Building.count
    render json: {
      status: "success",
      buildings: @buildings.map { |building| building_json(building) },
      pagination: {
        current_page: page,
        total_pages: (total_count.to_f / per_page).ceil,
        total_count: total_count,
        per_page: per_page
      }
    }
  end

  # GET /api/buildings/:id
  def show
    render json: {
      status: "success",
      building: building_json(@building)
    }
  end

  # POST /api/buildings
  def create
    @building = Building.new(building_params)
    if @building.valid?
      # Validate custom fields only if basic validation passes
      custom_field_errors = @building.validate_custom_fields
      if custom_field_errors.any?
        render json: {
          status: "error",
          message: "Custom field validation failed",
          errors: custom_field_errors
        }, status: :unprocessable_entity
        return
      end
    end

    if @building.save
      render json: {
        status: "success",
        message: "Building created successfully",
        building: building_json(@building)
      }, status: :created
    else
      render json: {
        status: "error",
        message: "Building creation failed",
        errors: @building.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /api/buildings/:id
  def update
    @building.assign_attributes(building_params)
    if @building.valid?
      # Validate custom fields only if basic validation passes
      custom_field_errors = @building.validate_custom_fields
      if custom_field_errors.any?
        render json: {
          status: "error",
          message: "Custom field validation failed",
          errors: custom_field_errors
        }, status: :unprocessable_entity
        return
      end
    end

    if @building.save
      render json: {
        status: "success",
        message: "Building updated successfully",
        building: building_json(@building)
      }
    else
      render json: {
        status: "error",
        message: "Building update failed",
        errors: @building.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # DELETE /api/buildings/:id
  def destroy
    @building.destroy
    render json: {
      status: "success",
      message: "Building deleted successfully"
    }
  end

  private

  def set_building
    @building = Building.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: {
      status: "error",
      message: "Building not found"
    }, status: :not_found
  end

  def building_params
    params.require(:building).permit(:client_id, :address, :city, :state, :zip_code, custom_field_values: {})
  end

  def building_json(building)
    {
      id: building.id.to_s,
      client_id: building.client_id,
      client_name: building.client.name,
      address: building.address,
      city: building.city,
      state: building.state,
      zip_code: building.zip_code,
      created_at: building.created_at,
      updated_at: building.updated_at,
      custom_field_values: building.parsed_custom_field_values
    }.merge(building.parsed_custom_field_values)
  end
end

class ApplicationController < ActionController::Base
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  # Skip browser check in test environment
  allow_browser versions: :modern unless Rails.env.test?
end

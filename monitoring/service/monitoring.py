
from flask import Flask
from flask_cors import CORS
import logging
import os
from database import init_database, test_connection
from routes import api_bp

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

def create_app() -> Flask:
    """Application factory pattern"""
    app = Flask(__name__)

    # Enable CORS
    CORS(app)

    # Register blueprints
    app.register_blueprint(api_bp)

    # Initialize database
    with app.app_context():
        try:
            init_database()
            if test_connection():
                app.logger.info("Database connection successful")
            else:
                app.logger.error("Database connection failed")
        except Exception as e:
            app.logger.error(f"Database initialization failed: {e}")
            raise

    return app

# Create application instance
app = create_app()

if __name__ == '__main__':
    # Get port from environment or default to 5000
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=os.getenv('FLASK_DEBUG', 'False').lower() == 'true')
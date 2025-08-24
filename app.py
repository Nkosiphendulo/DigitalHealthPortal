from flask import Flask, render_template, request, redirect, url_for, session, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from routes.booking import booking_bp
from routes.records import records_bp
from services.supabase_service import supabase
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.secret_key = "your_secret_key"  # Required for session management

# Configure SQLAlchemy
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///bookings.db'  # Replace with your database URI
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Register blueprints
app.register_blueprint(booking_bp, url_prefix="/booking")
app.register_blueprint(records_bp, url_prefix="/records")

# Root route
@app.route("/")
def home():
    return redirect(url_for("login"))

# Updated login route to handle both admin and nurse logins.
@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        email = request.form.get("email")
        password = request.form.get("password")

        # Check if the user is an admin
        admin_response = supabase.table("admin").select("*").eq("email", email).execute()
        if admin_response.data and check_password_hash(admin_response.data[0]["password"], password):
            session["user"] = "admin"
            return redirect(url_for("admin_home"))

        # Check if the user is a nurse
        nurse_response = supabase.table("nurse").select("*").eq("email", email).execute()
        if nurse_response.data and check_password_hash(nurse_response.data[0]["password"], password):
            session["user"] = "nurse"
            return redirect(url_for("nurse_home"))

        return "Invalid credentials", 401
    return render_template("login.html")

# Admin home route
@app.route("/admin-home")
def admin_home():
    if "user" not in session or session["user"] != "admin":
        return redirect(url_for("login"))
    return render_template("admin_home.html")

# Nurse home route
@app.route("/nurse-home")
def nurse_home():
    if "user" not in session or session["user"] != "nurse":
        return redirect(url_for("login"))
    return render_template("nurse_home.html")

# Logout route
@app.route("/logout")
def logout():
    session.pop("user", None)
    return redirect(url_for("home"))

# Appointments route
@app.route("/appointments")
def appointments():
    return render_template("appointments.html")

# Define the Booking model
class Booking(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    date = db.Column(db.String(10), nullable=False)
    time = db.Column(db.String(5), nullable=False)
    status = db.Column(db.String(20), default="Pending")

# Create the database tables (run this once during setup)
with app.app_context():
    db.create_all()

# API endpoint to create a new booking
@app.route("/api/bookings", methods=["POST"])
def create_booking():
    data = request.json
    # Validate data
    required_fields = ["full_name", "student_number", "email", "date", "time"]
    if not all(field in data for field in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    # Insert into Supabase
    response = supabase.table("bookings").insert(data).execute()
    if response.error:
        return jsonify({"error": response.error.message}), 500

    return jsonify({"message": "Booking created successfully"}), 201

# API endpoint to fetch all bookings
@app.route("/api/bookings", methods=["GET"])
def get_bookings():
    response = supabase.table("bookings").select("*").execute()
    if response.error:
        return jsonify({"error": response.error.message}), 500

    return jsonify(response.data), 200

# API endpoint to cancel a booking
@app.route("/api/bookings/<int:booking_id>", methods=["DELETE"])
def cancel_booking(booking_id):
    response = supabase.table("bookings").delete().eq("id", booking_id).execute()
    if response.error:
        return jsonify({"error": response.error.message}), 500

    return jsonify({"message": "Booking canceled successfully"}), 200

# API endpoint to check in a booking
@app.route("/api/bookings/<int:booking_id>/check-in", methods=["PUT"])
def check_in_booking(booking_id):
    response = supabase.table("bookings").update({"status": "Checked-In"}).eq("id", booking_id).execute()
    if response.error:
        return jsonify({"error": response.error.message}), 500

    return jsonify({"message": "Patient checked in successfully"}), 200

if __name__ == "__main__":
    app.run(debug=True)

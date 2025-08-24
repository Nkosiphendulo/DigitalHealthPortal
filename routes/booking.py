from flask import Blueprint, render_template, request, redirect, url_for
from services.supabase_service import supabase

booking_bp = Blueprint("booking_bp", __name__)

@booking_bp.route("/", methods=["GET"])
def get_bookings():
    return "Booking list"

@booking_bp.route("/appointments", methods=["GET"])
def get_appointments():
    response = supabase.table("appointments").select("*").execute()
    return render_template("appointments.html", appointments=response.data)

@booking_bp.route("/appointments/<int:appointment_id>/update", methods=["POST"])
def update_appointment(appointment_id):
    status = request.form.get("status")
    supabase.table("appointments").update({"status": status}).eq("id", appointment_id).execute()
    return redirect(url_for("booking_bp.get_appointments"))

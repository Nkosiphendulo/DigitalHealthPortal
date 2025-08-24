from flask import Blueprint, render_template, request, redirect, url_for, jsonify
from services.supabase_service import supabase

records_bp = Blueprint("records_bp", __name__)

@records_bp.route("/records", methods=["GET"])
def get_records():
    response = supabase.table("patient_records").select("*").execute()
    return render_template("records.html", records=response.data)

# API: Search by email in profile, check for patient record
@records_bp.route("/api/patient-lookup", methods=["GET"])
def patient_lookup():
    email = request.args.get("email")
    if not email:
        return jsonify({"error": "Email is required"}), 400
    # Find profile
    profile_resp = supabase.table("profile").select("*").eq("email", email).execute()
    if not profile_resp.data:
        return jsonify({"error": "No profile found for this email"}), 404
    profile = profile_resp.data[0]
    # Check for patient record
    record_resp = supabase.table("patient_records").select("*").eq("email", email).execute()
    record = record_resp.data[0] if record_resp.data else None
    return jsonify({"profile": profile, "record": record}), 200

# API: Create new patient record
@records_bp.route("/api/patient-record", methods=["POST"])
def create_patient_record():
    data = request.json
    required = ["patient_id", "nurse_id", "visit_date", "symptoms", "diagnosis", "treatment", "notes", "follow_up_date"]
    if not all(field in data for field in required):
        return jsonify({"error": "Missing required fields"}), 400
    # Add email for lookup
    if "email" not in data:
        return jsonify({"error": "Email is required"}), 400
    # Insert
    response = supabase.table("patient_records").insert(data).execute()
    if response.error:
        return jsonify({"error": response.error.message}), 500
    return jsonify({"message": "Patient record created"}), 201

# API: Update patient record by id
@records_bp.route("/api/patient-record/<int:record_id>", methods=["PUT"])
def update_patient_record(record_id):
    data = request.json
    allowed = ["diagnosis", "treatment", "notes", "follow_up_date", "visit_date", "symptoms"]
    update_data = {k: v for k, v in data.items() if k in allowed}
    if not update_data:
        return jsonify({"error": "No data to update"}), 400
    response = supabase.table("patient_records").update(update_data).eq("id", record_id).execute()
    if response.error:
        return jsonify({"error": response.error.message}), 500
    return jsonify({"message": "Record updated successfully"}), 200

@records_bp.route("/records/<int:record_id>/update", methods=["POST"])
def update_record(record_id):
    data = {
        "diagnosis": request.form.get("diagnosis"),
        "treatment": request.form.get("treatment"),
        "note": request.form.get("note"),
        "date": request.form.get("date")
    }
    supabase.table("patient_records").update(data).eq("id", record_id).execute()
    return redirect(url_for("records_bp.get_records"))

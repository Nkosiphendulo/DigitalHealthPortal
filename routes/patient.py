from flask import Blueprint

patient_bp = Blueprint("patient", __name__)

@patient_bp.route("/", methods=["GET"])
def get_patients():
    return "Patient list"

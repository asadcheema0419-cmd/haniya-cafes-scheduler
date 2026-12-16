from datetime import datetime
from flask import Flask, jsonify, request
from flask_cors import CORS
from database import get_connection, init_db

app = Flask(__name__)
CORS(app)
app.config["DATABASE"] = None  


def db():
    return get_connection(app.config["DATABASE"])


# ---------------------------------------------------------------
# STAFF
# ---------------------------------------------------------------

#GET method staff
@app.route("/staff", methods=["GET"])
def get_staff():
    search = request.args.get("search", "")
    status = request.args.get("status", "")
    sort = request.args.get("sort", "name")
    if sort not in ("name", "role", "id"):
        sort = "name"
    query = "SELECT * FROM staff WHERE name LIKE ?"
    params = ["%" + search + "%"]
    if status:
        query += " AND status = ?"
        params.append(status)
    query += " ORDER BY " + sort
    conn = db()
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

#Validation Method staff Guidance Brother 
def validate_staff(data):
    name = (data.get("name") or "").strip()
    phone = (data.get("phone") or "").strip()
    role = (data.get("role") or "").strip()
    if not name:
        return "Name cannot be empty"
    if not (phone.isdigit() and len(phone) == 11):
        return "Phone must be exactly 11 digits"
    if not role:
        return "Role cannot be empty"
    return None

#Create method staff 
@app.route("/staff", methods=["POST"])
def add_staff():
    data = request.get_json() or {}
    error = validate_staff(data)
    if error:
        return jsonify({"error": error}), 400
    conn = db()
    cur = conn.execute(
        "INSERT INTO staff (name, phone, role) VALUES (?, ?, ?)",
        (data["name"].strip(), data["phone"].strip(), data["role"].strip()),
    )
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"id": new_id, "message": "Staff member added"}), 201

#Edit method staff 
@app.route("/staff/<int:staff_id>", methods=["GET"])
def get_one_staff(staff_id):
    conn = db()
    row = conn.execute("SELECT * FROM staff WHERE id = ?", (staff_id,)).fetchone()
    conn.close()
    if row is None:
        return jsonify({"error": "Staff member not found"}), 404
    return jsonify(dict(row))

#Update method staff
@app.route("/staff/<int:staff_id>", methods=["PUT"])
def update_staff(staff_id):
    data = request.get_json() or {}
    error = validate_staff(data)
    if error:
        return jsonify({"error": error}), 400
    status = data.get("status", "Active")
    if status not in ("Active", "Inactive"):
        return jsonify({"error": "Status must be Active or Inactive"}), 400
    conn = db()
    cur = conn.execute(
        "UPDATE staff SET name=?, phone=?, role=?, status=? WHERE id=?",
        (data["name"].strip(), data["phone"].strip(), data["role"].strip(), status, staff_id),
    )
    conn.commit()
    changed = cur.rowcount
    conn.close()
    if changed == 0:
        return jsonify({"error": "Staff member not found"}), 404
    return jsonify({"message": "Staff member updated"})

#delete method staff
@app.route("/staff/<int:staff_id>", methods=["DELETE"])
def delete_staff(staff_id):
    conn = db()
    count = conn.execute(
        "SELECT COUNT(*) FROM shifts WHERE staff_id = ?", (staff_id,)
    ).fetchone()[0]
    if count > 0:
        conn.close()
        return jsonify({"error": "Remove this staff member's shifts first"}), 400
    cur = conn.execute("DELETE FROM staff WHERE id = ?", (staff_id,))
    conn.commit()
    changed = cur.rowcount
    conn.close()
    if changed == 0:
        return jsonify({"error": "Staff member not found"}), 404
    return jsonify({"message": "Staff member deleted"})


# ---------------------------------------------------------------
# SHIFTS
# ---------------------------------------------------------------

#Validation method shift
def validate_shift(data, exclude_id=None):
    try:
        staff_id = int(data.get("staff_id"))
        datetime.strptime(data.get("shift_date"), "%Y-%m-%d")
        start = datetime.strptime(data.get("start_time"), "%H:%M")
        end = datetime.strptime(data.get("end_time"), "%H:%M")
    except (TypeError, ValueError):
        return "Staff, date (YYYY-MM-DD) and time (HH:MM) must be valid"
    conn = db()
    staff = conn.execute("SELECT * FROM staff WHERE id = ?", (staff_id,)).fetchone()
    conn.close()
    if staff is None:
        return "This staff member does not exist"
    if end <= start:
        return "End time must be after start time"
    if staff["status"] != "Active":
        return "Inactive staff cannot be given a shift"
    conn = db()
    clash = conn.execute(
        """SELECT id FROM shifts
           WHERE staff_id = ? AND shift_date = ? AND id != ?
           AND start_time < ? AND end_time > ?""",
        (staff_id, data["shift_date"], exclude_id or 0, data["end_time"], data["start_time"]),
    ).fetchone()
    conn.close()
    if clash:
        return "This staff member already has a shift at this time"
    return None

#Get method shift Guidance brother 
@app.route("/shifts", methods=["GET"])
def get_shifts():
    date = request.args.get("date", "")
    sort = request.args.get("sort", "date")
    order = "shifts.start_time" if sort == "time" else "shifts.shift_date, shifts.start_time"
    query = """SELECT shifts.*, staff.name AS staff_name
               FROM shifts JOIN staff ON shifts.staff_id = staff.id"""
    params = []
    if date:
        query += " WHERE shifts.shift_date = ?"
        params.append(date)
    query += " ORDER BY " + order
    conn = db()
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

#create method shift
@app.route("/shifts", methods=["POST"])
def add_shift():
    data = request.get_json() or {}
    error = validate_shift(data)
    if error:
        return jsonify({"error": error}), 400
    conn = db()
    cur = conn.execute(
        "INSERT INTO shifts (staff_id, shift_date, start_time, end_time) VALUES (?, ?, ?, ?)",
        (int(data["staff_id"]), data["shift_date"], data["start_time"], data["end_time"]),
    )
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return jsonify({"id": new_id, "message": "Shift scheduled"}), 201

#Update method shift guidance brother 
@app.route("/shifts/<int:shift_id>", methods=["PUT"])
def update_shift(shift_id):
    data = request.get_json() or {}
    error = validate_shift(data, exclude_id=shift_id)
    if error:
        return jsonify({"error": error}), 400
    conn = db()
    cur = conn.execute(
        "UPDATE shifts SET staff_id=?, shift_date=?, start_time=?, end_time=? WHERE id=?",
        (int(data["staff_id"]), data["shift_date"], data["start_time"], data["end_time"], shift_id),
    )
    conn.commit()
    changed = cur.rowcount
    conn.close()
    if changed == 0:
        return jsonify({"error": "Shift not found"}), 404
    return jsonify({"message": "Shift updated"})

#Delete method shift
@app.route("/shifts/<int:shift_id>", methods=["DELETE"])
def delete_shift(shift_id):
    conn = db()
    cur = conn.execute("DELETE FROM shifts WHERE id = ?", (shift_id,))
    conn.commit()
    changed = cur.rowcount
    conn.close()
    if changed == 0:
        return jsonify({"error": "Shift not found"}), 404
    return jsonify({"message": "Shift deleted"})


if __name__ == "__main__":
    init_db()
    app.run(debug=True)
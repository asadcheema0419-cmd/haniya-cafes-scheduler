def make_staff(client, name="Ali", phone="03001234567", role="Barista"):
    r = client.post("/staff", json={"name": name, "phone": phone, "role": role})
    return r.get_json()["id"]


def shift_data(staff_id, start="09:00", end="17:00"):
    return {"staff_id": staff_id, "shift_date": "2026-12-01",
            "start_time": start, "end_time": end}


def test_create_staff(client):
    r = client.post("/staff", json={"name": "Ali", "phone": "03001234567", "role": "Cook"})
    assert r.status_code == 201


def test_create_staff_bad_phone(client):
    r = client.post("/staff", json={"name": "Ali", "phone": "123", "role": "Cook"})
    assert r.status_code == 400


def test_create_staff_empty_name(client):
    r = client.post("/staff", json={"name": "", "phone": "03001234567", "role": "Cook"})
    assert r.status_code == 400


def test_read_staff(client):
    make_staff(client)
    r = client.get("/staff")
    assert r.status_code == 200
    assert len(r.get_json()) == 1


def test_update_staff(client):
    sid = make_staff(client)
    r = client.put(f"/staff/{sid}", json={"name": "Ali Khan", "phone": "03001234567",
                                          "role": "Cook", "status": "Active"})
    assert r.status_code == 200
    assert client.get(f"/staff/{sid}").get_json()["role"] == "Cook"


def test_delete_staff(client):
    sid = make_staff(client)
    assert client.delete(f"/staff/{sid}").status_code == 200
    assert client.get(f"/staff/{sid}").status_code == 404


def test_create_shift(client):
    sid = make_staff(client)
    assert client.post("/shifts", json=shift_data(sid)).status_code == 201


def test_shift_end_before_start(client):
    sid = make_staff(client)
    r = client.post("/shifts", json=shift_data(sid, start="17:00", end="09:00"))
    assert r.status_code == 400


def test_shift_overlap_rejected(client):
    sid = make_staff(client)
    client.post("/shifts", json=shift_data(sid))
    r = client.post("/shifts", json=shift_data(sid, start="12:00", end="20:00"))
    assert r.status_code == 400


def test_inactive_staff_gets_no_shift(client):
    sid = make_staff(client)
    client.put(f"/staff/{sid}", json={"name": "Ali", "phone": "03001234567",
                                      "role": "Barista", "status": "Inactive"})
    assert client.post("/shifts", json=shift_data(sid)).status_code == 400


def test_search_staff(client):
    make_staff(client, name="Ali")
    make_staff(client, name="Sara")
    r = client.get("/staff?search=Sar")
    assert len(r.get_json()) == 1

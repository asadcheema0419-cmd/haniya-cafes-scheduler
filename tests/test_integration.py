def test_full_cafe_flow(client):
    # 1. Staff create
    r = client.post("/staff", json={"name": "Sara", "phone": "03111234567", "role": "Cashier"})
    assert r.status_code == 201
    staff_id = r.get_json()["id"]

    # 2. Shift create
    shift = {"staff_id": staff_id, "shift_date": "2026-12-02",
             "start_time": "10:00", "end_time": "18:00"}
    r = client.post("/shifts", json=shift)
    assert r.status_code == 201
    shift_id = r.get_json()["id"]

    shifts = client.get("/shifts").get_json()
    assert shifts[0]["staff_name"] == "Sara"

    assert client.delete(f"/staff/{staff_id}").status_code == 400

    assert client.delete(f"/shifts/{shift_id}").status_code == 200

  
    assert client.delete(f"/staff/{staff_id}").status_code == 200

    
    assert client.get(f"/staff/{staff_id}").status_code == 404

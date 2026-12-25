"""Booking report: saves bookings to CSV and prints totals.
pip install mysql-connector-python   then   python report.py"""
import csv, collections, mysql.connector

db = mysql.connector.connect(host="localhost", user="root", password="", database="ara_dental")
cur = db.cursor()
cur.execute("SELECT ref,name,age,contact,email,d,t,procedure_name,status FROM bookings ORDER BY d,t")
rows = cur.fetchall()

def safe(v):  # stop spreadsheet formulas typed into the form
    v = "" if v is None else str(v)
    return "'" + v if v.startswith(("=", "+", "-", "@")) else v

with open("ara_report.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow([c[0] for c in cur.description])
    w.writerows([[safe(v) for v in r] for r in rows])

print("Total bookings:", len(rows))
for name, n in collections.Counter(r[7] for r in rows if r[8] != "Cancelled").most_common():
    print(f"  {name}: {n}")
db.close()

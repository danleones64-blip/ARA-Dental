ARA Dental booking site

1. Install XAMPP, then start Apache and MySQL.
2. Copy the ara-dental folder into C:\xampp\htdocs
3. Open http://localhost/phpmyadmin > Import > choose database.sql
4. Patients: http://localhost/ara-dental/
   Staff:    http://localhost/ara-dental/admin.html
   Password: AdminAraDental  (change it in Settings)

Before going live
- Replace "Dentist 1/2" (admin > Dentists) and the address in index.html.
- Time slots are set in api.php (SLOTS): hourly 9-11 AM and 1-4 PM.
- Use HTTPS hosting and set a real MySQL password in api.php: this stores patient data.
- "Save as PDF" opens the print window; choose Save as PDF.

Node.js option (instead of PHP)
  Start MySQL, import database.sql, then in this folder run:
  npm install
  npm start        then open http://localhost:3000  (staff: /admin.html)

Python report
  pip install mysql-connector-python
  python report.py

Optional: add a clinic photo named hero.jpg to this folder for the home page background.

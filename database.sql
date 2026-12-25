CREATE DATABASE IF NOT EXISTS ara_dental CHARACTER SET utf8mb4;
USE ara_dental;
CREATE TABLE settings(k VARCHAR(30) PRIMARY KEY, v VARCHAR(255));
CREATE TABLE procedures(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80) UNIQUE);
INSERT INTO procedures(name) VALUES('Consult'),('Cleaning'),('Pasta'),('Restoration'),('RCT'),('Extraction');
CREATE TABLE dentists(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(80));
INSERT INTO dentists(name) VALUES('Dentist 1'),('Dentist 2');
CREATE TABLE duty(d DATE PRIMARY KEY, ids VARCHAR(255));
CREATE TABLE bookings(id INT AUTO_INCREMENT PRIMARY KEY, ref CHAR(8) UNIQUE,
 name VARCHAR(100), age INT, contact VARCHAR(20), email VARCHAR(120),
 d DATE, t CHAR(5), procedure_name VARCHAR(80),
 status VARCHAR(10) DEFAULT 'Booked',
 slot VARCHAR(20) UNIQUE); -- NULL once cancelled, so the time frees up

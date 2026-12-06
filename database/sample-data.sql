-- Optional sample data. Run schema.sql first.
-- The Spring Boot app also seeds similar data automatically on first start;
-- use ONE of the two (set app.seed-sample-data=false if you load this file).
USE property_db;

INSERT INTO properties (property_code, property_name, property_type, address, city, manager_name, active) VALUES
 ('PR-001','Lakeview Residency','Apartment','12 Lake Road, Indiranagar','Bengaluru','Anita Rao',1),
 ('PR-002','Green Park Villas','Villa','45 Park Avenue, Whitefield','Bengaluru','Rahul Mehta',1);

INSERT INTO rental_units (property_id, unit_number, floor_no, bedrooms, monthly_rent, unit_status) VALUES
 (1,'A-101',1,2,25000.00,'Occupied'),
 (1,'A-102',1,1,18000.00,'Vacant'),
 (1,'B-201',2,3,32000.00,'Occupied'),
 (2,'V-01',0,4,55000.00,'Vacant');

INSERT INTO tenants (tenant_code, full_name, phone, email, current_address) VALUES
 ('TN-001','Priya Sharma','9876543210','priya@example.com','22 MG Road, Mysuru'),
 ('TN-002','Arjun Nair','9123456780','arjun@example.com','8 Beach Road, Kochi'),
 ('TN-003','Meera Iyer','9988776655','meera@example.com','17 Temple Street, Chennai');

INSERT INTO leases (lease_number, unit_id, tenant_id, start_date, end_date, monthly_rent, deposit_amount, lease_status) VALUES
 ('L-2026-001',1,1,DATE_SUB(CURDATE(), INTERVAL 5 MONTH),DATE_ADD(CURDATE(), INTERVAL 20 DAY),25000.00,50000.00,'Active'),
 ('L-2026-002',3,2,DATE_SUB(CURDATE(), INTERVAL 2 MONTH),DATE_ADD(CURDATE(), INTERVAL 10 MONTH),32000.00,64000.00,'Active');

INSERT INTO maintenance_requests (unit_id, tenant_id, request_date, issue_category, description, priority, status) VALUES
 (1,1,DATE_SUB(CURDATE(), INTERVAL 2 DAY),'Plumbing','Kitchen tap is leaking','High','Open'),
 (3,2,DATE_SUB(CURDATE(), INTERVAL 2 DAY),'Electrical','Bedroom light keeps flickering','Medium','Assigned');

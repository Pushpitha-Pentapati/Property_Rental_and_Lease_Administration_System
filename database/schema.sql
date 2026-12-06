-- Property Administration System - MySQL 8 schema (InnoDB)
-- The Spring Boot app creates these tables automatically (ddl-auto=update);
-- this script is the same design, for submission / MySQL Workbench.

CREATE DATABASE IF NOT EXISTS property_db;
USE property_db;

CREATE TABLE IF NOT EXISTS properties (
  property_id    BIGINT       NOT NULL AUTO_INCREMENT,
  property_code  VARCHAR(20)  NOT NULL,
  property_name  VARCHAR(100) NOT NULL,
  property_type  VARCHAR(30)  NOT NULL,
  address        VARCHAR(200) NOT NULL,
  city           VARCHAR(60)  NOT NULL,
  manager_name   VARCHAR(80)  NOT NULL,
  active         BIT(1)       NOT NULL DEFAULT b'1',
  PRIMARY KEY (property_id),
  UNIQUE KEY uk_property_code (property_code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rental_units (
  unit_id       BIGINT        NOT NULL AUTO_INCREMENT,
  property_id   BIGINT        NOT NULL,
  unit_number   VARCHAR(20)   NOT NULL,
  floor_no      INT           NOT NULL,
  bedrooms      INT           NOT NULL,
  monthly_rent  DECIMAL(10,2) NOT NULL,
  unit_status   VARCHAR(20)   NOT NULL DEFAULT 'Vacant',
  PRIMARY KEY (unit_id),
  UNIQUE KEY uk_unit_per_property (property_id, unit_number),
  CONSTRAINT fk_unit_property FOREIGN KEY (property_id) REFERENCES properties (property_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tenants (
  tenant_id        BIGINT       NOT NULL AUTO_INCREMENT,
  tenant_code      VARCHAR(20)  NOT NULL,
  full_name        VARCHAR(100) NOT NULL,
  phone            VARCHAR(20)  NOT NULL,
  email            VARCHAR(100) NOT NULL,
  current_address  VARCHAR(200) NOT NULL,
  PRIMARY KEY (tenant_id),
  UNIQUE KEY uk_tenant_code (tenant_code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS leases (
  lease_id        BIGINT        NOT NULL AUTO_INCREMENT,
  lease_number    VARCHAR(30)   NOT NULL,
  unit_id         BIGINT        NOT NULL,
  tenant_id       BIGINT        NOT NULL,
  start_date      DATE          NOT NULL,
  end_date        DATE          NOT NULL,
  monthly_rent    DECIMAL(10,2) NOT NULL,
  deposit_amount  DECIMAL(10,2) NOT NULL,
  lease_status    VARCHAR(20)   NOT NULL DEFAULT 'Active',
  PRIMARY KEY (lease_id),
  UNIQUE KEY uk_lease_number (lease_number),
  CONSTRAINT fk_lease_unit   FOREIGN KEY (unit_id)   REFERENCES rental_units (unit_id),
  CONSTRAINT fk_lease_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (tenant_id),
  CONSTRAINT chk_lease_dates CHECK (end_date > start_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS maintenance_requests (
  request_id        BIGINT       NOT NULL AUTO_INCREMENT,
  unit_id           BIGINT       NOT NULL,
  tenant_id         BIGINT       NOT NULL,
  request_date      DATE         NOT NULL,
  issue_category    VARCHAR(50)  NOT NULL,
  description       VARCHAR(500) NOT NULL,
  priority          VARCHAR(10)  NOT NULL,
  status            VARCHAR(20)  NOT NULL DEFAULT 'Open',
  resolution_notes  VARCHAR(500) NULL,
  PRIMARY KEY (request_id),
  CONSTRAINT fk_req_unit   FOREIGN KEY (unit_id)   REFERENCES rental_units (unit_id),
  CONSTRAINT fk_req_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (tenant_id)
) ENGINE=InnoDB;

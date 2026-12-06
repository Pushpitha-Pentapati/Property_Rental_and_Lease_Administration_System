# ER diagram

Paste the block below into https://mermaid.live to export it as PNG/SVG for your report
(GitHub also renders it automatically).

Crow's-foot notation: `||` = exactly one, `o{` = zero or many.
A property may have no units yet, a unit may have no leases or requests yet, and a tenant may have no leases yet
(these "zero or many" ends are the optional sides of the relationships).

```mermaid
erDiagram
    PROPERTIES ||--o{ RENTAL_UNITS : "contains"
    RENTAL_UNITS ||--o{ LEASES : "is leased through"
    TENANTS ||--o{ LEASES : "signs"
    RENTAL_UNITS ||--o{ MAINTENANCE_REQUESTS : "has"
    TENANTS ||--o{ MAINTENANCE_REQUESTS : "reports"

    PROPERTIES {
        bigint property_id PK
        varchar property_code UK
        varchar property_name
        varchar property_type
        varchar address
        varchar city
        varchar manager_name
        bit active
    }
    RENTAL_UNITS {
        bigint unit_id PK
        bigint property_id FK
        varchar unit_number
        int floor_no
        int bedrooms
        decimal monthly_rent
        varchar unit_status
    }
    TENANTS {
        bigint tenant_id PK
        varchar tenant_code UK
        varchar full_name
        varchar phone
        varchar email
        varchar current_address
    }
    LEASES {
        bigint lease_id PK
        varchar lease_number UK
        bigint unit_id FK
        bigint tenant_id FK
        date start_date
        date end_date
        decimal monthly_rent
        decimal deposit_amount
        varchar lease_status
    }
    MAINTENANCE_REQUESTS {
        bigint request_id PK
        bigint unit_id FK
        bigint tenant_id FK
        date request_date
        varchar issue_category
        varchar description
        varchar priority
        varchar status
        varchar resolution_notes
    }
```

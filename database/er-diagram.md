# DineSmart Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Order : places
    User ||--o{ Reservation : makes
    Category ||--o{ MenuItem : contains
    RestaurantTable ||--o{ Order : serves
    RestaurantTable ||--o{ Reservation : booked_for
    Order ||--|{ OrderItem : includes
    MenuItem ||--o{ OrderItem : referenced_in
    Order ||--o{ Payment : settled_by
    Order ||--o| Invoice : billed_with
```

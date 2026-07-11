# Entity Relationship Diagram (ERD) Specification

## Database

**Name:** `midnight_meridian`

## Notation

Use **Crow's Foot notation**.

------------------------------------------------------------------------

# Entities

## USERS

**Primary Key** - id

**Attributes** - username (Unique) - password_hash - full_name - role -
is_active - created_at - updated_at

------------------------------------------------------------------------

## PRODUCTS

**Primary Key** - id

**Attributes** - name - brand - model_type - price - discount_percent -
stock - warranty_months - category_id - is_active - created_at -
updated_at

> Note: Products currently have **no foreign-key relationship** with
> other entities because purchased items are stored as JSON.

------------------------------------------------------------------------

## TRANSACTIONS

**Primary Key** - id

**Foreign Key** - cashier_id → USERS.id

**Attributes** - transaction_number (Unique) - customer_name -
subtotal - discount_percent - discount_amount - tax_percent -
tax_amount - total_amount - payment_amount - change_amount - status -
notes - items (JSONB) - created_at

------------------------------------------------------------------------

## RETURNS (Weak Entity)

Represent this as a **weak entity**.

**Composite Primary Key** - transaction_id - return_number

**Foreign Keys** - transaction_id → TRANSACTIONS.id - processed_by →
USERS.id

**Attributes** - return_reason - return_type - total_refund_amount -
status - notes - items (JSONB) - created_at

------------------------------------------------------------------------

# Relationships

## USERS → TRANSACTIONS

Relationship name: **Processes**

Cardinality: - One USER can process many TRANSACTIONS. - Every
TRANSACTION is processed by exactly one USER.

Crow's Foot:

    USERS (1) ───────────< (0..*) TRANSACTIONS

------------------------------------------------------------------------

## USERS → RETURNS

Relationship name: **Processes Return**

Cardinality: - One USER can process many RETURNS. - Every RETURN is
processed by exactly one USER.

Crow's Foot:

    USERS (1) ───────────< (0..*) RETURNS

------------------------------------------------------------------------

## TRANSACTIONS → RETURNS

This is an **Identifying Relationship** because `transaction_id` is
both: - a Foreign Key - part of the Composite Primary Key

The RETURNS entity depends on TRANSACTIONS.

Cardinality: - One TRANSACTION can have zero or many RETURNS. - Every
RETURN belongs to exactly one TRANSACTION.

Crow's Foot:

    TRANSACTIONS (1) ═══════════< (0..*) RETURNS

Use a solid identifying relationship and render RETURNS as a weak
entity.

------------------------------------------------------------------------

# Layout Recommendation

Arrange the ERD like this:

``` text
                  USERS
                 /     \
                /       \
               /         \
      TRANSACTIONS     RETURNS
            ║             ^
            ║             |
            ╚═════════════╝
          (Identifying Relationship)

        PRODUCTS
   (Standalone Entity)
```

------------------------------------------------------------------------

# Visual Rules

-   Use Crow's Foot notation.
-   Show Primary Keys clearly.
-   Mark Foreign Keys.
-   Show RETURNS as a weak entity.
-   Show the relationship between TRANSACTIONS and RETURNS as an
    identifying relationship.
-   Place PRODUCTS separately because it has no implemented foreign-key
    relationships.
-   Do not invent relationships that are not present in the schema.
-   Keep the diagram clean with minimal crossing lines.

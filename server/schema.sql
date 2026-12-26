BEGIN;
CREATE TABLE IF NOT EXISTS products (
 id integer PRIMARY KEY CHECK(id > 0),
 name text NOT NULL,
 category text NOT NULL CHECK(category IN ('Phones','Computers','Audio','Wearables','Accessories','Networking')),
 description text NOT NULL,
 specs text[] NOT NULL,
 price_afn integer NOT NULL CHECK(price_afn >= 0),
 stock integer NOT NULL CHECK(stock >= 0),
 image_cell integer NOT NULL CHECK(image_cell BETWEEN 0 AND 11),
 featured boolean NOT NULL DEFAULT false,
 active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS store_settings (
 id integer PRIMARY KEY CHECK(id=1),
 sample_catalog boolean NOT NULL DEFAULT true,
 whatsapp_phone text CHECK(whatsapp_phone ~ '^[1-9][0-9]{7,14}$')
);
CREATE TABLE IF NOT EXISTS orders (
 id uuid PRIMARY KEY,
 customer_name text NOT NULL,
 phone text NOT NULL,
 city text NOT NULL,
 note text NOT NULL,
 total_afn integer NOT NULL CHECK(total_afn >= 0),
 status text NOT NULL DEFAULT 'inquiry' CHECK (status IN ('inquiry','confirmed','cancelled','fulfilled')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS order_items (
 order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
 product_id integer NOT NULL REFERENCES products(id),
 product_name text NOT NULL,
 quantity integer NOT NULL CHECK(quantity>0),
 unit_price_afn integer NOT NULL CHECK(unit_price_afn>=0),
 PRIMARY KEY(order_id,product_id)
);
COMMIT;

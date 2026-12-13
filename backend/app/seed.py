"""
Seeds the database with starter products, including the new
mens_accessories / womens_accessories / couples categories.

Run with: python -m app.seed
"""
from app.core.database import SessionLocal, engine, Base
from app.models.product import Product
from app.models.user import User
from app.core.security import hash_password

Base.metadata.create_all(bind=engine)

MENS_COLORS = [
    {"name": "Olive", "hex": "#5C6B47"},
    {"name": "Black", "hex": "#0A0A0A"},
    {"name": "Cream", "hex": "#EFEAE0"},
    {"name": "Rust", "hex": "#9C5F3C"},
    {"name": "Stone", "hex": "#A8A296"},
]

WOMENS_COLORS = [
    {"name": "Blush", "hex": "#F4A7B9"},
    {"name": "Lavender", "hex": "#C4B5E0"},
    {"name": "White", "hex": "#FAFAFA"},
    {"name": "Sage", "hex": "#8FAF8C"},
    {"name": "Dusty Rose", "hex": "#D4847A"},
]

PRODUCTS = [
    # Men's tees
    {"name": "Fieldwork Tee", "category": "mens", "price": 24, "style": "Crew Neck", "colors": [MENS_COLORS[0], MENS_COLORS[1], MENS_COLORS[4]], "tag": "Bestseller"},
    {"name": "Notch Tee", "category": "mens", "price": 26, "style": "V-Neck", "colors": [MENS_COLORS[1], MENS_COLORS[2]], "tag": "New"},
    {"name": "Drift Oversized", "category": "mens", "price": 29, "style": "Oversized", "colors": [MENS_COLORS[3], MENS_COLORS[1], MENS_COLORS[0]], "tag": ""},
    {"name": "Anchor Slim", "category": "mens", "price": 25, "style": "Slim Fit", "colors": [MENS_COLORS[2], MENS_COLORS[4], MENS_COLORS[1]], "tag": ""},

    # Women's tees
    {"name": "Bloom Crop", "category": "womens", "price": 26, "style": "Crop Top", "colors": [WOMENS_COLORS[0], WOMENS_COLORS[2], WOMENS_COLORS[4]], "tag": "Bestseller"},
    {"name": "Petal V-Neck", "category": "womens", "price": 24, "style": "Fitted V-Neck", "colors": [WOMENS_COLORS[1], WOMENS_COLORS[0]], "tag": "New"},
    {"name": "Cloud Oversized", "category": "womens", "price": 28, "style": "Oversized", "colors": [WOMENS_COLORS[2], WOMENS_COLORS[1], WOMENS_COLORS[3]], "tag": ""},

    # Men's accessories
    {"name": "Canvas Cap", "category": "mens_accessories", "price": 16, "style": "Cap", "colors": [MENS_COLORS[1], MENS_COLORS[4]], "tag": "Popular"},
    {"name": "Webbing Belt", "category": "mens_accessories", "price": 14, "style": "Belt", "colors": [MENS_COLORS[1], MENS_COLORS[3]], "tag": ""},
    {"name": "Crew Socks (3-pack)", "category": "mens_accessories", "price": 12, "style": "Socks", "colors": [MENS_COLORS[2]], "tag": ""},

    # Women's accessories
    {"name": "Mini Tote Bag", "category": "womens_accessories", "price": 18, "style": "Bag", "colors": [WOMENS_COLORS[0], WOMENS_COLORS[2]], "tag": "Popular"},
    {"name": "Scrunchie Set", "category": "womens_accessories", "price": 9, "style": "Hair Accessory", "colors": [WOMENS_COLORS[1], WOMENS_COLORS[4]], "tag": "New"},
    {"name": "Beaded Bracelet", "category": "womens_accessories", "price": 11, "style": "Jewelry", "colors": [WOMENS_COLORS[3]], "tag": ""},

    # Couples
    {"name": "His & Hers Tee Set", "category": "couples", "price": 44, "style": "Matching Crew", "colors": [MENS_COLORS[1], WOMENS_COLORS[2]], "tag": "Bestseller"},
    {"name": "Soulmate Hoodie Duo", "category": "couples", "price": 68, "style": "Matching Hoodie", "colors": [MENS_COLORS[0], WOMENS_COLORS[0]], "tag": "New"},
]


def seed():
    db = SessionLocal()
    try:
        existing = db.query(Product).count()
        if existing == 0:
            for p in PRODUCTS:
                db.add(Product(**p, in_stock=True))
            db.commit()
            print(f"✓ Seeded {len(PRODUCTS)} products.")
        else:
            print(f"Products table already has {existing} rows — skipping product seed.")

        admin_email = "admin@onwly.com"
        admin = db.query(User).filter(User.email == admin_email).first()
        if not admin:
            admin = User(
                email=admin_email,
                password_hash=hash_password("Admin@123"),
                name="Onwly Admin",
                phone="9999999999",
                role="admin",
                wallet_balance=0,
            )
            db.add(admin)
            db.commit()
            print(f"✓ Created admin account → email: {admin_email}  password: Admin@123")
            print("  ⚠️  Change this password immediately after first login.")
        else:
            print("Admin account already exists — skipping.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()

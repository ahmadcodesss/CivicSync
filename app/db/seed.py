
from sqlmodel import Session, select

from app.db.session import engine
from app.models.category import Category
from app.models.area import Area

CATEGORIES = ["Electricity", "Gas", "Water", "Sewerage", "Garbage"]

AREAS = [
    ("Johar Town", "Lahore"),
    ("Model Town", "Lahore"),
    ("Gulberg", "Lahore"),
    ("Iqbal Town", "Lahore"),
    ("Samanabad", "Lahore"),
    ("Shalimar", "Lahore"),
]


def seed() -> None:
    with Session(engine) as session:
        existing_categories = set(session.exec(select(Category.name)).all())
        added_categories = 0
        for name in CATEGORIES:
            if name not in existing_categories:
                session.add(Category(name=name))
                added_categories += 1

        existing_areas = set(session.exec(select(Area.name, Area.city)).all())
        added_areas = 0
        for name, city in AREAS:
            if (name, city) not in existing_areas:
                session.add(Area(name=name, city=city))
                added_areas += 1

        session.commit()

    print(f"Seed complete: {added_categories} categories and {added_areas} areas added.")


if __name__ == "__main__":
    seed()
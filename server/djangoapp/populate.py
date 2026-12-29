from djangoapp.models import CarMake, CarModel


def initiate():
    car_data = {
        "Toyota": {
            "description": (
                "Japanese automobile manufacturer known for reliability."
            ),
            "models": [
                ("Corolla", "SEDAN", 2020),
                ("Camry", "SEDAN", 2022),
                ("RAV4", "SUV", 2021),
                ("Highlander", "SUV", 2023),
            ]
        },
        "Honda": {
            "description": (
                "Japanese automobile manufacturer known for "
                "efficient vehicles."
            ),
            "models": [
                ("Civic", "SEDAN", 2020),
                ("Accord", "SEDAN", 2022),
                ("CR-V", "SUV", 2021),
                ("HR-V", "SUV", 2023),
            ]
        },
        "Ford": {
            "description": "American automobile manufacturer.",
            "models": [
                ("Mustang", "COUPE", 2020),
                ("Explorer", "SUV", 2022),
                ("Escape", "SUV", 2021),
                ("F-150", "TRUCK", 2023),
            ]
        },
        "BMW": {
            "description": "German luxury automobile manufacturer.",
            "models": [
                ("3 Series", "SEDAN", 2020),
                ("5 Series", "SEDAN", 2022),
                ("X3", "SUV", 2021),
                ("X5", "SUV", 2023),
            ]
        },
        "Hyundai": {
            "description": "South Korean automobile manufacturer.",
            "models": [
                ("Elantra", "SEDAN", 2020),
                ("Sonata", "SEDAN", 2022),
                ("Tucson", "SUV", 2021),
                ("Kona", "SUV", 2023),
            ]
        },
    }

    for make_name, details in car_data.items():
        make, created = CarMake.objects.get_or_create(
            name=make_name,
            defaults={"description": details["description"]}
        )

        for model_name, model_type, year in details["models"]:
            CarModel.objects.get_or_create(
                car_make=make,
                name=model_name,
                defaults={
                    "type": model_type,
                    "year": year
                }
            )

    print("Car makes and models populated successfully!")

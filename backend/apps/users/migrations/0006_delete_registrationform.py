from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("users", "0005_registrationform"),
    ]

    operations = [
        migrations.DeleteModel(
            name="RegistrationForm",
        ),
    ]

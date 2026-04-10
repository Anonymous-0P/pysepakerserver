from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("requests", "0007_add_community_fields"),
    ]

    operations = [
        migrations.AddField(
            model_name="speakerrequest",
            name="talk_format",
            field=models.CharField(
                choices=[("in_person", "In person"), ("virtual", "Virtual")],
                default="in_person",
                max_length=20,
            ),
        ),
    ]

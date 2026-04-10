from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("requests", "0006_speakerrequest_audience_size_speakerrequest_city_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="speakerrequest",
            name="current_location",
            field=models.CharField(blank=True, default="", max_length=120),
        ),
        migrations.AddField(
            model_name="speakerrequest",
            name="python_community",
            field=models.CharField(blank=True, default="", max_length=120),
        ),
    ]

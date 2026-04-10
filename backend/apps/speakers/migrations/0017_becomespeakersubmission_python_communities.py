from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("speakers", "0016_becomespeakersubmission_psf_flags"),
    ]

    operations = [
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="python_communities",
            field=models.TextField(blank=True, default=""),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="python_package_contributions",
            field=models.TextField(blank=True, default=""),
        ),
    ]

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("speakers", "0014_becomespeakersubmission_community_psf_fields"),
    ]

    operations = [
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="community_roles",
            field=models.CharField(blank=True, default="", max_length=220),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="mentorship_experience",
            field=models.CharField(blank=True, default="", max_length=10),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="mentorship_details",
            field=models.CharField(blank=True, default="", max_length=220),
        ),
    ]

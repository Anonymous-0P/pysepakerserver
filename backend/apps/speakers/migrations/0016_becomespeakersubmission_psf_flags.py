from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("speakers", "0015_becomespeakersubmission_community_roles_mentorship"),
    ]

    operations = [
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="is_psf_member",
            field=models.CharField(blank=True, default="", max_length=10),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="is_psf_fellow",
            field=models.CharField(blank=True, default="", max_length=10),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="is_psf_community_award_winner",
            field=models.CharField(blank=True, default="", max_length=10),
        ),
    ]

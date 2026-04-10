from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("speakers", "0013_alter_becomespeakersubmission_status"),
    ]

    operations = [
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="is_community_member",
            field=models.CharField(blank=True, default="", max_length=10),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="community_name",
            field=models.CharField(blank=True, default="", max_length=200),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="is_psf_board_member",
            field=models.CharField(blank=True, default="", max_length=10),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="psf_contribution_type",
            field=models.CharField(blank=True, default="", max_length=40),
        ),
    ]

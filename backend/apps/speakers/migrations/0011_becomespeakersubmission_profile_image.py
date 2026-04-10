from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("speakers", "0010_becomespeakersubmission_additional_video_url_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="profile_image",
            field=models.ImageField(blank=True, null=True, upload_to="speaker_submissions/"),
        ),
    ]
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("users", "0003_alter_userprofile_role"),
    ]

    operations = [
        migrations.AddField(
            model_name="userprofile",
            name="organizer_community_affiliation",
            field=models.CharField(blank=True, default="", max_length=10),
        ),
        migrations.AddField(
            model_name="userprofile",
            name="organizer_community_name",
            field=models.CharField(blank=True, default="", max_length=200),
        ),
    ]

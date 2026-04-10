from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("speakers", "0017_becomespeakersubmission_python_communities"),
    ]

    operations = [
        migrations.AlterField(
            model_name="becomespeakersubmission",
            name="psf_contribution_type",
            field=models.CharField(
                blank=True,
                default="",
                max_length=40,
                choices=[
                    ("basic", "Basic"),
                    ("contributing", "Contributing"),
                    ("supporting", "Supporting"),
                ],
            ),
        ),
    ]

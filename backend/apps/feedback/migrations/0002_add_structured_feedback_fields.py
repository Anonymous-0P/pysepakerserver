from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("feedback", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="organizerfeedback",
            name="overall_rating",
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="organizerfeedback",
            name="content_relevance_rating",
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="organizerfeedback",
            name="delivery_clarity_rating",
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="organizerfeedback",
            name="time_management_score",
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="organizerfeedback",
            name="audience_engagement",
            field=models.BooleanField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="organizerfeedback",
            name="engagement_methods",
            field=models.JSONField(blank=True, default=list),
        ),
        migrations.AddField(
            model_name="organizerfeedback",
            name="invite_again",
            field=models.BooleanField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="organizerfeedback",
            name="session_descriptor",
            field=models.CharField(blank=True, default="", max_length=120),
        ),
        migrations.AddField(
            model_name="speakerfeedback",
            name="organizer_support_rating",
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="speakerfeedback",
            name="communication_clarity_rating",
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="speakerfeedback",
            name="venue_ready",
            field=models.BooleanField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="speakerfeedback",
            name="venue_issues",
            field=models.JSONField(blank=True, default=list),
        ),
        migrations.AddField(
            model_name="speakerfeedback",
            name="schedule_rating",
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="speakerfeedback",
            name="host_coordination_rating",
            field=models.PositiveSmallIntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="speakerfeedback",
            name="speak_again",
            field=models.BooleanField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="speakerfeedback",
            name="highlight_tags",
            field=models.JSONField(blank=True, default=list),
        ),
    ]

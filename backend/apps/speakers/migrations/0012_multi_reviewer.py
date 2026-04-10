from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ("speakers", "0011_becomespeakersubmission_profile_image"),
    ]

    operations = [
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="review_approvals",
            field=models.PositiveSmallIntegerField(default=0),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="review_rejections",
            field=models.PositiveSmallIntegerField(default=0),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="review_needs_review",
            field=models.PositiveSmallIntegerField(default=0),
        ),
        migrations.AddField(
            model_name="becomespeakersubmission",
            name="review_completed_count",
            field=models.PositiveSmallIntegerField(default=0),
        ),
        migrations.CreateModel(
            name="ReviewerAssignment",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("status", models.CharField(choices=[("assigned", "Assigned"), ("completed", "Completed")], default="assigned", max_length=20)),
                ("assigned_at", models.DateTimeField(auto_now_add=True)),
                ("completed_at", models.DateTimeField(blank=True, null=True)),
                ("reviewer", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="speaker_review_assignments", to="auth.user")),
                ("submission", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="review_assignments", to="speakers.becomespeakersubmission")),
            ],
            options={
                "unique_together": {("submission", "reviewer")},
            },
        ),
        migrations.CreateModel(
            name="ReviewerEvaluation",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("profile_completeness", models.CharField(choices=[("pass", "Pass"), ("fail", "Fail")], max_length=10)),
                ("python_expertise", models.CharField(choices=[("strong", "Strong"), ("moderate", "Moderate"), ("weak", "Weak")], max_length=10)),
                ("technical_experience", models.CharField(choices=[("strong", "Strong"), ("moderate", "Moderate"), ("weak", "Weak")], max_length=10)),
                ("speaking_capability", models.CharField(choices=[("strong", "Strong"), ("moderate", "Moderate"), ("weak", "Weak")], max_length=10)),
                ("community_involvement", models.CharField(choices=[("strong", "Strong"), ("moderate", "Moderate"), ("weak", "Weak")], max_length=10)),
                ("topic_quality", models.CharField(choices=[("strong", "Strong"), ("moderate", "Moderate"), ("weak", "Weak")], max_length=10)),
                ("professionalism", models.CharField(choices=[("pass", "Pass"), ("fail", "Fail")], max_length=10)),
                ("overall_decision", models.CharField(choices=[("approve", "Approve"), ("reject", "Reject"), ("needs_review", "Needs Further Review")], max_length=15)),
                ("confidence", models.CharField(choices=[("high", "High"), ("medium", "Medium"), ("low", "Low")], max_length=10)),
                ("notes", models.TextField(blank=True, default="")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("reviewer", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="speaker_reviews", to="auth.user")),
                ("submission", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="reviews", to="speakers.becomespeakersubmission")),
            ],
            options={
                "unique_together": {("submission", "reviewer")},
            },
        ),
    ]

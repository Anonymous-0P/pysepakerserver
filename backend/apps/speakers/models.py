from django.db import models
from django.contrib.auth.models import User


PSF_CONTRIBUTION_CHOICES = [
    ("basic", "Basic"),
    ("contributing", "Contributing"),
    ("supporting", "Supporting"),
]


class SpeakerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=200)
    email = models.EmailField()

    headline = models.CharField(max_length=220, blank=True, default="")
    affiliation = models.CharField(max_length=220, blank=True, default="")
    city = models.CharField(max_length=120, blank=True, default="")

    profile_image = models.ImageField(upload_to="speakers/", null=True, blank=True)

    country = models.CharField(max_length=100)
    bio = models.TextField()
    python_expertise = models.CharField(max_length=200)
    experience_years = models.PositiveIntegerField()
    available_lectures = models.JSONField(default=list, blank=True)
    linkedin_url = models.URLField(blank=True, null=True)
    github_url = models.URLField(blank=True, null=True)

    is_approved = models.BooleanField(default=False)

    video_1 = models.URLField(blank=True, null=True)
    video_2 = models.URLField(blank=True, null=True)
    video_3 = models.URLField(blank=True, null=True)

    # activity timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


# ⭐ NEW MODEL — moderation pipeline
class BecomeSpeakerSubmission(models.Model):

    STATUS_CHOICES = [
        ("submitted", "Submitted"),
        ("under_review", "Under Review"),
        ("needs_more_review", "Needs More Review"),
        ("ready_for_admin", "Ready for Admin"),
        # legacy status kept to avoid breaking existing data
        ("employee_approved", "Employee Approved"),
        ("admin_approved", "Admin Approved"),
        ("rejected", "Rejected"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)

    name = models.CharField(max_length=200)
    email = models.EmailField()
    bio = models.TextField()
    python_expertise = models.CharField(max_length=200)
    experience_years = models.PositiveIntegerField()
    title = models.CharField(max_length=40, blank=True, default="")
    first_name = models.CharField(max_length=120, blank=True, default="")
    middle_name = models.CharField(max_length=120, blank=True, default="")
    last_name = models.CharField(max_length=120, blank=True, default="")
    personal_url = models.URLField(blank=True, null=True)
    mobile_phone = models.CharField(max_length=50, blank=True, default="")
    employer = models.CharField(max_length=220, blank=True, default="")
    city = models.CharField(max_length=120, blank=True, default="")
    state = models.CharField(max_length=120, blank=True, default="")
    country = models.CharField(max_length=120, blank=True, default="")
    postal_code = models.CharField(max_length=40, blank=True, default="")
    headline = models.CharField(max_length=220, blank=True, default="")
    profile_image_url = models.URLField(blank=True, null=True)
    profile_image = models.ImageField(upload_to="speaker_submissions/", null=True, blank=True)
    primary_specialty = models.CharField(max_length=200, blank=True, default="")
    secondary_specialty = models.CharField(max_length=200, blank=True, default="")
    linkedin_url = models.URLField(blank=True, null=True)
    github_url = models.URLField(blank=True, null=True)
    lecture_video_url = models.URLField(blank=True, null=True)
    talk_slides_url = models.URLField(blank=True, null=True)
    additional_video_url = models.URLField(blank=True, null=True)
    available_lectures = models.JSONField(default=list, blank=True)
    recent_talks = models.TextField(blank=True, default="")
    is_community_member = models.CharField(max_length=10, blank=True, default="")
    community_name = models.CharField(max_length=200, blank=True, default="")
    python_communities = models.TextField(blank=True, default="")
    python_package_contributions = models.TextField(blank=True, default="")
    is_psf_member = models.CharField(max_length=10, blank=True, default="")
    is_psf_board_member = models.CharField(max_length=10, blank=True, default="")
    is_psf_fellow = models.CharField(max_length=10, blank=True, default="")
    is_psf_community_award_winner = models.CharField(max_length=10, blank=True, default="")
    psf_contribution_type = models.CharField(
        max_length=40,
        blank=True,
        default="",
        choices=PSF_CONTRIBUTION_CHOICES,
    )
    community_roles = models.CharField(max_length=220, blank=True, default="")
    mentorship_experience = models.CharField(max_length=10, blank=True, default="")
    mentorship_details = models.CharField(max_length=220, blank=True, default="")

    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default="submitted")

    employee_reviewed_at = models.DateTimeField(null=True, blank=True)
    admin_reviewed_at = models.DateTimeField(null=True, blank=True)

    review_approvals = models.PositiveSmallIntegerField(default=0)
    review_rejections = models.PositiveSmallIntegerField(default=0)
    review_needs_review = models.PositiveSmallIntegerField(default=0)
    review_completed_count = models.PositiveSmallIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.status}"

    def recompute_review_status(self, required_reviews=4):
        if self.status in {"admin_approved", "rejected"}:
            return

        approvals = self.reviews.filter(overall_decision="approve").count()
        rejections = self.reviews.filter(overall_decision="reject").count()
        needs_review = self.reviews.filter(overall_decision="needs_review").count()
        total = approvals + rejections + needs_review

        self.review_approvals = approvals
        self.review_rejections = rejections
        self.review_needs_review = needs_review
        self.review_completed_count = total

        if total < required_reviews:
            self.status = "under_review"
        else:
            if approvals >= 3:
                self.status = "ready_for_admin"
            elif approvals == 2:
                self.status = "needs_more_review"
            else:
                self.status = "rejected"

        self.save(
            update_fields=[
                "review_approvals",
                "review_rejections",
                "review_needs_review",
                "review_completed_count",
                "status",
            ]
        )


class ReviewerAssignment(models.Model):
    STATUS_CHOICES = [
        ("assigned", "Assigned"),
        ("completed", "Completed"),
    ]

    submission = models.ForeignKey(
        BecomeSpeakerSubmission,
        on_delete=models.CASCADE,
        related_name="review_assignments",
    )
    reviewer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="speaker_review_assignments",
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="assigned")
    assigned_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ("submission", "reviewer")

    def __str__(self):
        return f"{self.submission_id} -> {self.reviewer.username} ({self.status})"


class ReviewerEvaluation(models.Model):
    PASS_FAIL_CHOICES = [
        ("pass", "Pass"),
        ("fail", "Fail"),
    ]

    RATING_CHOICES = [
        ("strong", "Strong"),
        ("moderate", "Moderate"),
        ("weak", "Weak"),
    ]

    DECISION_CHOICES = [
        ("approve", "Approve"),
        ("reject", "Reject"),
        ("needs_review", "Needs Further Review"),
    ]

    CONFIDENCE_CHOICES = [
        ("high", "High"),
        ("medium", "Medium"),
        ("low", "Low"),
    ]

    submission = models.ForeignKey(
        BecomeSpeakerSubmission,
        on_delete=models.CASCADE,
        related_name="reviews",
    )
    reviewer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="speaker_reviews",
    )

    profile_completeness = models.CharField(max_length=10, choices=PASS_FAIL_CHOICES)
    python_expertise = models.CharField(max_length=10, choices=RATING_CHOICES)
    technical_experience = models.CharField(max_length=10, choices=RATING_CHOICES)
    speaking_capability = models.CharField(max_length=10, choices=RATING_CHOICES)
    community_involvement = models.CharField(max_length=10, choices=RATING_CHOICES)
    topic_quality = models.CharField(max_length=10, choices=RATING_CHOICES)
    professionalism = models.CharField(max_length=10, choices=PASS_FAIL_CHOICES)

    overall_decision = models.CharField(max_length=15, choices=DECISION_CHOICES)
    confidence = models.CharField(max_length=10, choices=CONFIDENCE_CHOICES)
    notes = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("submission", "reviewer")

    def __str__(self):
        return f"{self.submission_id} -> {self.reviewer.username} ({self.overall_decision})"

from django.db import models


class CandidateProfile(models.Model):
    name = models.CharField(max_length=200)
    email = models.EmailField(blank=True)

    education = models.TextField(blank=True)
    skills = models.TextField(blank=True)
    previous_companies = models.TextField(blank=True)
    interests = models.TextField(blank=True)
    resume_text = models.TextField(blank=True)

    resume = models.FileField(
        upload_to='resumes/',
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
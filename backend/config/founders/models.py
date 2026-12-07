from django.db import models


class Founder(models.Model):
    startup = models.ForeignKey(
        'startups.Startup',
        on_delete=models.CASCADE,
        related_name='founders'
    )

    name = models.CharField(max_length=200)
    role = models.CharField(max_length=100, blank=True)
    linkedin_url = models.URLField(blank=True)
    email = models.EmailField(blank=True)
    email_source = models.URLField(blank=True)
    bio = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
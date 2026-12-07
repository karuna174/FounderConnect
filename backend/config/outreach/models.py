from django.db import models


class Outreach(models.Model):

    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('sent', 'Sent'),
        ('replied', 'Replied'),
        ('no_reply', 'No Reply'),
    ]

    candidate = models.ForeignKey(
        'profiles.CandidateProfile',
        on_delete=models.CASCADE,
        related_name='outreach_emails'
    )

    founder = models.ForeignKey(
        'founders.Founder',
        on_delete=models.CASCADE,
        related_name='outreach_emails'
    )

    subject = models.CharField(max_length=255)
    email_body = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='draft'
    )

    sent_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.subject
from django.contrib import admin
from .models import Outreach


@admin.register(Outreach)
class OutreachAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'subject',
        'candidate',
        'founder',
        'status',
        'created_at'
    )

    list_filter = ('status',)
    search_fields = (
        'subject',
        'candidate__name',
        'founder__name'
    )

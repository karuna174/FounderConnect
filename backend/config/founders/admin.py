
from django.contrib import admin
from .models import Founder


@admin.register(Founder)
class FounderAdmin(admin.ModelAdmin):
    list_display = ('name', 'role', 'startup', 'email')
    search_fields = ('name', 'role', 'startup__name')
    list_filter = ('role',)

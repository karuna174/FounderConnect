
from django.contrib import admin
from .models import Startup


@admin.register(Startup)
class StartupAdmin(admin.ModelAdmin):
    list_display = ('name', 'industry', 'location', 'stage')
    search_fields = ('name', 'industry', 'location')
    list_filter = ('industry', 'stage')

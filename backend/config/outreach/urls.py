
from django.urls import path
from . import views

urlpatterns = [
    path('', views.outreach_list, name='outreach-list'),
    path('generate/', views.generate_email, name='generate-email'),
    path(
        '<int:outreach_id>/status/',
        views.update_outreach_status,
        name='update-outreach-status'
    ),
]

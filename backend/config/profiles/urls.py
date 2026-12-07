from django.urls import path
from . import views

urlpatterns=[
    path('',views.candidate_profile,name='candidate-profiles'),
    
]
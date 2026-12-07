from . import views
from django.urls import path

urlpatterns=[
    path('',views.founder_list,name='founder-list'),
    path('match/',views.founder_matches,name='founder-matches',)
]
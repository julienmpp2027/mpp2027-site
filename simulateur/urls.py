from django.urls import path
from django_distill import distill_path
from . import views

app_name = 'simulateur'

def get_no_param():
    return None

urlpatterns = [
    # Page d'accueil des simulateurs
    distill_path('', views.accueil, name='accueil', distill_func=get_no_param),
    # Le simulateur Retraite
    distill_path('retraite/', views.retraite, name='retraite', distill_func=get_no_param),
    # Le simulateur Pouvoir d'Achat
    distill_path('pouvoir-achat/', views.pouvoir_achat, name='pouvoir_achat', distill_func=get_no_param),
]
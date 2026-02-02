from django.urls import path
from django_distill import distill_path
from . import views

app_name = 'core'

# Fonction qui dit : "Cette page n'a pas de paramètre, génère-la une seule fois"
def get_index():
    return None

urlpatterns = [
    # Utilisation de distill_path au lieu de path pour l'export statique
    distill_path('', views.index, name='index', distill_func=get_index),
]
from django.contrib import admin
from django.urls import path, include
# On importe la fonction pour dire à distill quelles pages générer
from django_distill import distill_path 

urlpatterns = [
    # L'admin peut servir en local pour voir des trucs, mais sera inutile en statique
    path('admin/', admin.site.urls),
    
    # On inclut les URLs de nos deux applications
    path('', include('core.urls')),
    path('simulateur/', include('simulateur.urls')),
]
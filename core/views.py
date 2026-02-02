from django.shortcuts import render

# Create your views here.
from django.shortcuts import render

def index(request):
    # On rend simplement le template de l'accueil
    return render(request, 'core/index.html')
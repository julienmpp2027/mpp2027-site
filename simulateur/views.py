from django.shortcuts import render

# Create your views here.
from django.shortcuts import render
# On importe tes fichiers de règles copiés plus tôt
from .regles_retraite import CONSTANTES as C_RETRAITE
from .regles_pouvoir_achat import CONSTANTES_PA as C_PA

def accueil(request):
    return render(request, 'simulateur/accueil.html')

def retraite(request):
    # On passe les constantes au template
    context = {
        'config': C_RETRAITE
    }
    return render(request, 'simulateur/retraite.html', context)

def pouvoir_achat(request):
    context = {
        'config': C_PA
    }
    return render(request, 'simulateur/pa_index.html', context)
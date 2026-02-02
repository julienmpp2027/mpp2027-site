"""
Django settings for mpp2027_static project.
Optimisé pour la génération de site statique via django-distill.
"""

from pathlib import Path
import os

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent

# ==============================================================================
# CONFIGURATION BASIQUE
# ==============================================================================

# Clé secrète (Peu importe sa complexité ici car le site sera statique HTML)
SECRET_KEY = 'django-insecure-static-build-key-change-me-if-needed'

# Toujours True en phase de développement/génération
DEBUG = True

ALLOWED_HOSTS = ['*']


# ==============================================================================
# APPLICATIONS INSTALLÉES
# ==============================================================================

INSTALLED_APPS = [
    # Apps Django par défaut (nécessaires pour le moteur de template)
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # L'outil magique pour exporter en HTML
    'django_distill',

    # Tes applications
    'core',         # Pour l'accueil et le manifeste
    'simulateur',   # Pour les pages de simulation
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'mpp2027.urls'  # Vérifie que ton dossier projet s'appelle bien mpp2027_static

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [BASE_DIR / 'templates'], # Dossier global pour tes templates de base
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
                # On pourra rajouter ici un processeur pour les variables globales du manifeste si besoin
            ],
        },
    },
]

WSGI_APPLICATION = 'mpp2027.wsgi.application'


# ==============================================================================
# BASE DE DONNÉES (SQLite simple pour le dev local)
# ==============================================================================

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}


# ==============================================================================
# INTERNATIONALISATION
# ==============================================================================

LANGUAGE_CODE = 'fr-fr'
TIME_ZONE = 'Europe/Paris'
USE_I18N = True
USE_TZ = True


# ==============================================================================
# FICHIERS STATIQUES (CSS, JS, IMAGES)
# ==============================================================================

STATIC_URL = 'static/'

# Où Django cherche tes fichiers CSS/IMG pendant le développement
STATICFILES_DIRS = [
    BASE_DIR / 'static',
]

# Où Django rassemblera tout pour l'export final (indispensable pour distill)
STATIC_ROOT = BASE_DIR / 'staticfiles'

# ==============================================================================
# DEFAULT PRIMARY KEY FIELD TYPE
# ==============================================================================

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
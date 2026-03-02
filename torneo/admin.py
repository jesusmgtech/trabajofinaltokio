# Registro de modelos en Admin de Django

from django.contrib import admin
from .models import Usuario, Jugador, Juego, Registro, Resultado

admin.site.register(Usuario)
admin.site.register(Jugador)
admin.site.register(Juego)
admin.site.register(Registro)
admin.site.register(Resultado)